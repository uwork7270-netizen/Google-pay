import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  FileSpreadsheet,
  LogOut,
  Plus,
  RefreshCw,
  Upload,
  AlertCircle,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { Transaction } from '../types';
import {
  getAccessToken,
  getCurrentUser,
  googleSignIn,
  initAuth,
  logoutGoogle,
} from '../utils/googleAuth';
import {
  createTransactionsSpreadsheet,
  DriveSpreadsheetFile,
  getSpreadsheetMetadata,
  listSpreadsheets,
  readSheetValues,
  SpreadsheetMetadata,
  syncTransactionsToSheet,
} from '../utils/googleSheets';

interface GoogleSheetsScreenProps {
  transactions: Transaction[];
  onBack: () => void;
}

interface PendingConfirmAction {
  title: string;
  description: string;
  confirmLabel: string;
  tone?: 'primary' | 'danger';
  execute: () => Promise<void>;
}

export const GoogleSheetsScreen: React.FC<GoogleSheetsScreenProps> = ({
  transactions,
  onBack,
}) => {
  const [user, setUser] = useState<User | null>(() => getCurrentUser());
  const [token, setToken] = useState<string | null>(() => getAccessToken());
  const [needsAuth, setNeedsAuth] = useState<boolean>(() => !getAccessToken());
  const [isSigningIn, setIsSigningIn] = useState(false);

  const [spreadsheets, setSpreadsheets] = useState<DriveSpreadsheetFile[]>([]);
  const [loadingList, setLoadingList] = useState(false);

  const [selectedMeta, setSelectedMeta] = useState<SpreadsheetMetadata | null>(null);
  const [activeTabTitle, setActiveTabTitle] = useState<string>('');
  const [sheetRows, setSheetRows] = useState<string[][]>([]);
  const [loadingSheet, setLoadingSheet] = useState(false);

  const [newSheetTitle, setNewSheetTitle] = useState('Google Pay Transactions');
  const [createFormOpen, setCreateFormOpen] = useState(false);

  const [confirmAction, setConfirmAction] = useState<PendingConfirmAction | null>(null);
  const [executingConfirm, setExecutingConfirm] = useState(false);

  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadFiles = useCallback(async (accessToken: string) => {
    setLoadingList(true);
    setErrorMessage(null);
    try {
      const files = await listSpreadsheets(accessToken);
      setSpreadsheets(files);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to load spreadsheets.';
      setErrorMessage(msg);
      if (msg.includes('401') || msg.toLowerCase().includes('unauthenticated')) {
        setNeedsAuth(true);
        setToken(null);
      }
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = initAuth(
      (authedUser, accessToken) => {
        setUser(authedUser);
        setToken(accessToken);
        setNeedsAuth(false);
        loadFiles(accessToken);
      },
      () => {
        setNeedsAuth(true);
        setToken(null);
      }
    );
    return () => unsubscribe();
  }, [loadFiles]);

  const handleGoogleSignIn = async () => {
    setIsSigningIn(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const result = await googleSignIn();
      setUser(result.user);
      setToken(result.accessToken);
      setNeedsAuth(false);
      await loadFiles(result.accessToken);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Sign-in was cancelled or failed.'
      );
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await logoutGoogle();
    setUser(null);
    setToken(null);
    setNeedsAuth(true);
    setSpreadsheets([]);
    setSelectedMeta(null);
    setSheetRows([]);
    setStatusMessage(null);
    setErrorMessage(null);
  };

  const handleOpenSpreadsheet = async (spreadsheetId: string) => {
    const activeToken = token || getAccessToken();
    if (!activeToken) {
      setNeedsAuth(true);
      return;
    }
    setLoadingSheet(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const meta = await getSpreadsheetMetadata(activeToken, spreadsheetId);
      setSelectedMeta(meta);
      const firstTab = meta.sheets[0]?.title || '';
      setActiveTabTitle(firstTab);
      if (firstTab) {
        const rows = await readSheetValues(activeToken, spreadsheetId, firstTab);
        setSheetRows(rows);
      } else {
        setSheetRows([]);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Unable to open this spreadsheet.'
      );
    } finally {
      setLoadingSheet(false);
    }
  };

  const handleSelectTab = async (tabTitle: string) => {
    const activeToken = token || getAccessToken();
    if (!activeToken || !selectedMeta) return;
    setActiveTabTitle(tabTitle);
    setLoadingSheet(true);
    setErrorMessage(null);
    try {
      const rows = await readSheetValues(activeToken, selectedMeta.spreadsheetId, tabTitle);
      setSheetRows(rows);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Could not read sheet tab.');
    } finally {
      setLoadingSheet(false);
    }
  };

  const requestCreateSpreadsheet = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = newSheetTitle.trim() || 'Google Pay Transactions';
    setConfirmAction({
      title: 'Create new Google Sheet?',
      description: `This will create a new spreadsheet named "${cleanTitle}" in your Google Drive and write ${transactions.length} transaction record(s) to it.`,
      confirmLabel: 'Create & export',
      tone: 'primary',
      execute: async () => {
        const activeToken = token || getAccessToken();
        if (!activeToken) {
          setNeedsAuth(true);
          return;
        }
        const created = await createTransactionsSpreadsheet(
          activeToken,
          cleanTitle,
          transactions
        );
        setCreateFormOpen(false);
        setStatusMessage(
          `Created "${created.title}" with ${transactions.length} transactions.`
        );
        await loadFiles(activeToken);
        await handleOpenSpreadsheet(created.spreadsheetId);
      },
    });
  };

  const requestSyncToCurrentTab = (mode: 'append' | 'replace') => {
    if (!selectedMeta || !activeTabTitle) return;
    setConfirmAction({
      title:
        mode === 'replace'
          ? `Replace all data in "${activeTabTitle}"?`
          : `Append transactions to "${activeTabTitle}"?`,
      description:
        mode === 'replace'
          ? `This will clear existing cells in "${selectedMeta.title}" → tab "${activeTabTitle}" and write ${transactions.length} transaction row(s). This overwrites current tab contents.`
          : `This will append ${transactions.length} transaction row(s) to "${selectedMeta.title}" → tab "${activeTabTitle}".`,
      confirmLabel: mode === 'replace' ? 'Replace sheet data' : 'Append rows',
      tone: mode === 'replace' ? 'danger' : 'primary',
      execute: async () => {
        const activeToken = token || getAccessToken();
        if (!activeToken) {
          setNeedsAuth(true);
          return;
        }
        await syncTransactionsToSheet(
          activeToken,
          selectedMeta.spreadsheetId,
          activeTabTitle,
          transactions,
          mode
        );
        const updatedRows = await readSheetValues(
          activeToken,
          selectedMeta.spreadsheetId,
          activeTabTitle
        );
        setSheetRows(updatedRows);
        setStatusMessage(
          mode === 'replace'
            ? `Replaced "${activeTabTitle}" with ${transactions.length} transactions.`
            : `Appended ${transactions.length} transactions to "${activeTabTitle}".`
        );
      },
    });
  };

  const handleConfirmExecute = async () => {
    if (!confirmAction) return;
    setExecutingConfirm(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      await confirmAction.execute();
      setConfirmAction(null);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Operation failed. Please try again.'
      );
      setConfirmAction(null);
    } finally {
      setExecutingConfirm(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-white text-[#1f1f1f]">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-white border-b border-[#e8eaed] px-2 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={selectedMeta ? () => setSelectedMeta(null) : onBack}
            aria-label="Go back"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#1f1f1f] hover:bg-[#f1f3f4]"
          >
            <ArrowLeft className="w-[21px] h-[21px]" strokeWidth={2.2} />
          </button>
          <div className="min-w-0">
            <h1 className="text-[18px] font-medium text-[#1f1f1f] truncate">
              {selectedMeta ? selectedMeta.title : 'Google Sheets'}
            </h1>
            <p className="text-[12px] text-[#5f6368] truncate">
              {selectedMeta
                ? `Tab: ${activeTabTitle || 'Loading...'}`
                : 'Export & view transaction spreadsheets'}
            </p>
          </div>
        </div>

        {!needsAuth && (
          <button
            type="button"
            onClick={handleSignOut}
            aria-label="Sign out of Google"
            className="w-10 h-10 rounded-full flex items-center justify-center text-[#5f6368] hover:bg-[#f1f3f4]"
          >
            <LogOut className="w-[19px] h-[19px]" />
          </button>
        )}
      </header>

      <main className="flex-1 px-4 py-5 space-y-4">
        {/* Status & Error Banners */}
        {statusMessage && (
          <div className="rounded-2xl bg-[#e6f4ea] border border-[#ceead6] px-4 py-3 flex items-start gap-2.5 text-[#137333] text-[13.5px]">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="flex-1">{statusMessage}</span>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              aria-label="Dismiss message"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {errorMessage && (
          <div className="rounded-2xl bg-[#fce8e6] border border-[#f5c6c2] px-4 py-3 flex items-start gap-2.5 text-[#c5221f] text-[13.5px]">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span className="flex-1">{errorMessage}</span>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              aria-label="Dismiss error"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Auth Gate: Official "Sign in with Google" Button */}
        {needsAuth ? (
          <div className="rounded-[24px] bg-[#f8f9fc] border border-[#e3eaf5] p-6 text-center mt-4">
            <div className="w-14 h-14 rounded-2xl bg-[#e6f4ea] text-[#188038] flex items-center justify-center mx-auto mb-4">
              <FileSpreadsheet className="w-7 h-7" />
            </div>
            <h2 className="text-[19px] font-medium text-[#1f1f1f]">
              Connect Google Sheets
            </h2>
            <p className="text-[13.5px] text-[#5f6368] mt-1.5 leading-relaxed">
              Sign in with your Google account to browse your spreadsheets and export your{' '}
              {transactions.length} recorded transactions with your confirmation.
            </p>

            {/* Official Material "Sign in with Google" Button */}
            <button
              type="button"
              disabled={isSigningIn}
              onClick={handleGoogleSignIn}
              className="mt-6 inline-flex items-center justify-center gap-3 h-[44px] px-5 rounded-full bg-white border border-[#747775] hover:bg-[#f8f9fa] active:bg-[#eef2f6] shadow-[0_1px_2px_rgba(0,0,0,0.08)] text-[#1f1f1f] text-[14px] font-medium transition-colors disabled:opacity-60"
            >
              <svg
                version="1.1"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 48 48"
                className="w-[20px] h-[20px] block shrink-0"
                aria-hidden="true"
              >
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                />
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                />
                <path
                  fill="#FBBC05"
                  d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                />
                <path
                  fill="#34A853"
                  d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                />
                <path fill="none" d="M0 0h48v48H0z" />
              </svg>
              <span>{isSigningIn ? 'Signing in...' : 'Sign in with Google'}</span>
            </button>
          </div>
        ) : !selectedMeta ? (
          /* SPREADSHEET LIST VIEW */
          <>
            {/* Connected User Bar */}
            <div className="rounded-2xl bg-[#f8f9fc] border border-[#e3eaf5] px-4 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[12px] text-[#5f6368]">Connected Google account</p>
                <p className="text-[14px] font-medium text-[#1f1f1f] truncate">
                  {user?.email || user?.displayName || 'Signed in'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => token && loadFiles(token)}
                disabled={loadingList}
                aria-label="Refresh spreadsheets"
                className="w-9 h-9 rounded-full bg-white border border-[#dadce0] flex items-center justify-center text-[#1a73e8] shrink-0"
              >
                <RefreshCw className={`w-4 h-4 ${loadingList ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {/* Create New Sheet Card */}
            {!createFormOpen ? (
              <button
                type="button"
                onClick={() => setCreateFormOpen(true)}
                className="w-full h-12 rounded-full bg-[#1a73e8] hover:bg-[#1765cc] text-white font-medium text-[14.5px] flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
              >
                <Plus className="w-4 h-4" strokeWidth={2.5} />
                <span>Create new transactions sheet</span>
              </button>
            ) : (
              <form
                onSubmit={requestCreateSpreadsheet}
                className="rounded-2xl bg-[#f8f9fc] border border-[#dce6f7] p-4 space-y-3"
              >
                <label className="block text-[12.5px] font-medium text-[#444746]">
                  New spreadsheet title
                </label>
                <input
                  type="text"
                  required
                  value={newSheetTitle}
                  onChange={(e) => setNewSheetTitle(e.target.value)}
                  placeholder="Google Pay Transactions"
                  className="w-full h-11 rounded-xl border border-[#c4c7c5] bg-white px-3.5 text-[14.5px] focus:outline-none focus:border-[#1a73e8]"
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setCreateFormOpen(false)}
                    className="px-4 py-2 rounded-full text-[13.5px] font-medium text-[#5f6368] hover:bg-[#e8eaed]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-full text-[13.5px] font-medium bg-[#1a73e8] text-white"
                  >
                    Create &amp; export
                  </button>
                </div>
              </form>
            )}

            {/* Existing Google Spreadsheets */}
            <div>
              <h2 className="text-[15px] font-medium text-[#1f1f1f] mb-2.5">
                Your Google Sheets ({spreadsheets.length})
              </h2>

              {loadingList ? (
                <div className="py-10 text-center text-[13.5px] text-[#5f6368]">
                  Loading your spreadsheets...
                </div>
              ) : spreadsheets.length === 0 ? (
                <div className="rounded-2xl border border-[#e8eaed] p-6 text-center text-[13.5px] text-[#5f6368]">
                  No spreadsheets found in your Google Drive yet. Create a new one above to export your transactions.
                </div>
              ) : (
                <div className="space-y-2">
                  {spreadsheets.map((file) => (
                    <button
                      key={file.id}
                      type="button"
                      onClick={() => handleOpenSpreadsheet(file.id)}
                      className="w-full flex items-center gap-3.5 p-3.5 rounded-2xl border border-[#e6eaf0] bg-white hover:bg-[#f8f9fc] text-left transition-colors"
                    >
                      <div className="w-10 h-10 rounded-xl bg-[#e6f4ea] text-[#188038] flex items-center justify-center shrink-0">
                        <FileSpreadsheet className="w-5 h-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[14.5px] font-medium text-[#1f1f1f] truncate">
                          {file.name}
                        </p>
                        {file.modifiedTime && (
                          <p className="text-[12px] text-[#5f6368] mt-0.5">
                            Updated {new Date(file.modifiedTime).toLocaleDateString('en-IN')}
                          </p>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </>
        ) : (
          /* SELECTED SPREADSHEET VIEW + DYNAMIC TAB SELECTOR + SYNC ACTIONS */
          <>
            {/* Dynamic Sheet Tab Selector (never hardcodes Sheet1) */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
              {selectedMeta.sheets.map((tab) => (
                <button
                  key={tab.sheetId}
                  type="button"
                  onClick={() => handleSelectTab(tab.title)}
                  className={`px-3.5 py-1.5 rounded-full text-[13px] font-medium whitespace-nowrap border transition-colors ${
                    activeTabTitle === tab.title
                      ? 'bg-[#e8f0fe] border-[#1a73e8]/40 text-[#0b57d0]'
                      : 'bg-white border-[#dadce0] text-[#444746] hover:bg-[#f8f9fa]'
                  }`}
                >
                  {tab.title}
                </button>
              ))}
            </div>

            {/* Sync Action Buttons (trigger explicit confirmation modal) */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => requestSyncToCurrentTab('append')}
                className="h-11 rounded-full bg-[#1a73e8] hover:bg-[#1765cc] text-white text-[13.5px] font-medium flex items-center justify-center gap-1.5 px-3"
              >
                <Upload className="w-4 h-4 shrink-0" />
                <span>Append ({transactions.length})</span>
              </button>
              <button
                type="button"
                onClick={() => requestSyncToCurrentTab('replace')}
                className="h-11 rounded-full border border-[#dadce0] bg-white hover:bg-[#f8f9fa] text-[#1f1f1f] text-[13.5px] font-medium flex items-center justify-center gap-1.5 px-3"
              >
                <RefreshCw className="w-4 h-4 shrink-0" />
                <span>Replace tab</span>
              </button>
            </div>

            {/* Sheet Data Table Preview */}
            <div className="rounded-2xl border border-[#e0e3e7] overflow-hidden bg-white">
              {loadingSheet ? (
                <div className="py-12 text-center text-[13.5px] text-[#5f6368]">
                  Loading sheet rows...
                </div>
              ) : sheetRows.length === 0 ? (
                <div className="py-12 px-4 text-center text-[13.5px] text-[#5f6368]">
                  This tab is empty. Tap <strong>Append</strong> above to export your transactions.
                </div>
              ) : (
                <div className="overflow-x-auto max-h-[420px]">
                  <table className="w-full text-left border-collapse text-[12.5px]">
                    <thead className="bg-[#f4f7fc] sticky top-0">
                      <tr>
                        {sheetRows[0].map((cell, idx) => (
                          <th
                            key={idx}
                            className="px-3 py-2.5 font-semibold text-[#1f1f1f] border-b border-[#e0e3e7] whitespace-nowrap"
                          >
                            {cell || `Col ${idx + 1}`}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#f1f3f4]">
                      {sheetRows.slice(1).map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-[#f8f9fa]">
                          {sheetRows[0].map((_, cIdx) => (
                            <td
                              key={cIdx}
                              className="px-3 py-2 text-[#3c4043] whitespace-nowrap"
                            >
                              {row[cIdx] ?? ''}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </main>

      {/* MANDATORY EXPLICIT CONFIRMATION DIALOG FOR MUTATING OPERATIONS */}
      {confirmAction && (
        <div
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center px-5"
          onClick={() => !executingConfirm && setConfirmAction(null)}
        >
          <div
            className="w-full max-w-[360px] rounded-[24px] bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-[18px] font-semibold text-[#1f1f1f]">
              {confirmAction.title}
            </h3>
            <p className="text-[14px] text-[#444746] leading-relaxed mt-2">
              {confirmAction.description}
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={executingConfirm}
                onClick={() => setConfirmAction(null)}
                className="px-4 py-2 rounded-full text-[14px] font-medium text-[#5f6368] hover:bg-[#f1f3f4] disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={executingConfirm}
                onClick={handleConfirmExecute}
                className={`px-5 py-2 rounded-full text-[14px] font-medium text-white disabled:opacity-60 ${
                  confirmAction.tone === 'danger'
                    ? 'bg-[#d93025] hover:bg-[#c5221f]'
                    : 'bg-[#1a73e8] hover:bg-[#1765cc]'
                }`}
              >
                {executingConfirm ? 'Saving...' : confirmAction.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
