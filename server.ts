import 'dotenv/config';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Non-sensitive app ON/OFF state file (stores only online flag & timestamp — never credentials or user data)
const STATE_FILE = path.resolve(__dirname, '.app-online-state.json');

interface AppOnlineState {
  isOnline: boolean;
  updatedAt: string;
}

function loadAppState(): AppOnlineState {
  try {
    if (fs.existsSync(STATE_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(STATE_FILE, 'utf8'));
      if (typeof parsed?.isOnline === 'boolean') {
        return {
          isOnline: parsed.isOnline,
          updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
        };
      }
    }
  } catch {
    // Fallback to online
  }
  return { isOnline: true, updatedAt: new Date().toISOString() };
}

function saveAppState(state: AppOnlineState): void {
  try {
    fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf8');
  } catch {
    // Keep in-memory state if filesystem is read-only
  }
}

let appState: AppOnlineState = loadAppState();

// In-memory claimed admin password hash (scrypt) used only when process.env.ADMIN_PASSCODE is unset
let claimedAdminCreds: { salt: string; hashHex: string } | null = null;

// In-memory Bearer session tokens (never stored in cookies or localStorage)
const SESSION_TTL_MS = 4 * 60 * 60 * 1000;
const activeSessions = new Map<string, number>();

// Simple in-memory rate limit for admin login attempts
const LOGIN_WINDOW_MS = 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 8;
let loginWindowStart = Date.now();
let loginAttemptsInWindow = 0;

function getEnvPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

function getAuthMode(): 'env' | 'claimed' | 'unclaimed' {
  if (getEnvPasscode().length > 0) return 'env';
  if (claimedAdminCreds !== null) return 'claimed';
  return 'unclaimed';
}

function sha256Buffer(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

function hashPasswordScrypt(password: string): { salt: string; hashHex: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64);
  return { salt, hashHex: derived.toString('hex') };
}

function verifyPassword(candidate: string): boolean {
  const envPass = getEnvPasscode();
  if (envPass.length > 0) {
    return crypto.timingSafeEqual(sha256Buffer(candidate), sha256Buffer(envPass));
  }
  if (!claimedAdminCreds) return false;
  const derived = crypto.scryptSync(candidate, claimedAdminCreds.salt, 64);
  const stored = Buffer.from(claimedAdminCreds.hashHex, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

function createSessionToken(): string {
  const now = Date.now();
  for (const [token, exp] of activeSessions.entries()) {
    if (exp <= now) activeSessions.delete(token);
  }
  const token = crypto.randomBytes(32).toString('hex');
  activeSessions.set(token, now + SESSION_TTL_MS);
  return token;
}

function extractBearerToken(req: Request): string | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  return token.length > 0 ? token : null;
}

function isValidSession(req: Request): boolean {
  const token = extractBearerToken(req);
  if (!token) return false;
  const exp = activeSessions.get(token);
  if (!exp) return false;
  if (exp <= Date.now()) {
    activeSessions.delete(token);
    return false;
  }
  return true;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!isValidSession(req)) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  next();
}

function checkLoginRateLimit(): boolean {
  const now = Date.now();
  if (now - loginWindowStart > LOGIN_WINDOW_MS) {
    loginWindowStart = now;
    loginAttemptsInWindow = 0;
  }
  loginAttemptsInWindow += 1;
  return loginAttemptsInWindow <= MAX_LOGIN_ATTEMPTS;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  // Public read-only status endpoint (collects zero visitor data)
  app.get('/api/app-status', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      isOnline: appState.isOnline,
      updatedAt: appState.updatedAt,
    });
  });

  // Admin auth state check
  app.get('/api/admin/state', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      authMode: getAuthMode(),
      authenticated: isValidSession(req),
      isOnline: appState.isOnline,
      updatedAt: appState.updatedAt,
    });
  });

  // One-time first-run admin password claim (only active when ADMIN_PASSCODE is unset and unclaimed)
  app.post('/api/admin/claim', (req: Request, res: Response) => {
    if (getAuthMode() !== 'unclaimed') {
      res.status(409).json({ error: 'Admin password is already configured.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }

    claimedAdminCreds = hashPasswordScrypt(password);
    const token = createSessionToken();
    res.json({
      token,
      authMode: getAuthMode(),
      isOnline: appState.isOnline,
      updatedAt: appState.updatedAt,
    });
  });

  // Admin login
  app.post('/api/admin/login', (req: Request, res: Response) => {
    if (!checkLoginRateLimit()) {
      res.status(429).json({ error: 'Too many attempts. Please wait a minute.' });
      return;
    }
    if (getAuthMode() === 'unclaimed') {
      res.status(400).json({ error: 'Please set an admin password first.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
    if (!password || !verifyPassword(password)) {
      res.status(401).json({ error: 'Incorrect password.' });
      return;
    }

    const token = createSessionToken();
    res.json({
      token,
      authMode: getAuthMode(),
      isOnline: appState.isOnline,
      updatedAt: appState.updatedAt,
    });
  });

  // Protected global web app ON / OFF toggle
  app.post('/api/admin/toggle', requireAdmin, (req: Request, res: Response) => {
    if (typeof req.body?.isOnline !== 'boolean') {
      res.status(400).json({ error: 'isOnline must be a boolean.' });
      return;
    }
    appState = {
      isOnline: req.body.isOnline,
      updatedAt: new Date().toISOString(),
    };
    saveAppState(appState);
    res.json({
      isOnline: appState.isOnline,
      updatedAt: appState.updatedAt,
    });
  });

  // Logout
  app.post('/api/admin/logout', (req: Request, res: Response) => {
    const token = extractBearerToken(req);
    if (token) activeSessions.delete(token);
    res.json({ ok: true });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
