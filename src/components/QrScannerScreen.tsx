import React, { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { X, Flashlight, FlashlightOff, QrCode, MoreVertical, Image as ImageIcon } from 'lucide-react';
import { Contact, DEFAULT_RECIPIENT, parseUpiQrPayload } from '../types';

interface QrScannerScreenProps {
  onClose: () => void;
  onScanSuccess: (contact: Contact, presetAmount?: string, presetNote?: string) => void;
  onOpenMyQr: () => void;
}

export const QrScannerScreen: React.FC<QrScannerScreenProps> = ({
  onClose,
  onScanSuccess,
  onOpenMyQr,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scannedRef = useRef(false);

  const [cameraActive, setCameraActive] = useState(false);
  const [flashOn, setFlashOn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [uploadedPreview, setUploadedPreview] = useState<string | null>(null);
  const [scanStatus, setScanStatus] = useState<string | null>(null);
  const [fallbackReady, setFallbackReady] = useState(false);

  // Start rear camera + live QR scan loop
  useEffect(() => {
    let mounted = true;
    let intervalId: number | null = null;

    async function startCamera() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: false,
        });
        if (!mounted) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
          setCameraActive(true);

          // Live decode every 350ms while camera is active
          intervalId = window.setInterval(() => {
            if (scannedRef.current || !videoRef.current || !canvasRef.current) return;
            const video = videoRef.current;
            if (video.readyState !== video.HAVE_ENOUGH_DATA || !video.videoWidth) return;

            const canvas = canvasRef.current;
            const ctx = canvas.getContext('2d', { willReadFrequently: true });
            if (!ctx) return;

            const targetW = Math.min(480, video.videoWidth);
            const scale = targetW / video.videoWidth;
            canvas.width = targetW;
            canvas.height = Math.round(video.videoHeight * scale);
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(imageData.data, imageData.width, imageData.height, {
              inversionAttempts: 'dontInvert',
            });
            if (code && code.data) {
              const parsed = parseUpiQrPayload(code.data);
              if (parsed) {
                scannedRef.current = true;
                onScanSuccess(parsed.contact, parsed.presetAmount, parsed.presetNote);
              }
            }
          }, 350);
        }
      } catch {
        setCameraActive(false);
      }
    }

    startCamera();

    return () => {
      mounted = false;
      if (intervalId !== null) window.clearInterval(intervalId);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, [onScanSuccess]);

  const toggleFlash = async () => {
    const next = !flashOn;
    setFlashOn(next);
    const track = streamRef.current?.getVideoTracks?.()[0];
    if (track && 'applyConstraints' in track) {
      try {
        await track.applyConstraints({
          advanced: [{ torch: next } as MediaTrackConstraintSet],
        });
      } catch {
        // Ignore on devices without torch support
      }
    }
  };

  // Real gallery file picker + jsQR decoding
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setFallbackReady(false);
    setScanStatus('Scanning QR from gallery...');

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      setUploadedPreview(dataUrl);

      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 960;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;

        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'attemptBoth',
        });

        if (code && code.data) {
          const parsed = parseUpiQrPayload(code.data);
          if (parsed) {
            setScanStatus(`Detected ${parsed.contact.name}`);
            scannedRef.current = true;
            window.setTimeout(() => {
              onScanSuccess(parsed.contact, parsed.presetAmount, parsed.presetNote);
            }, 350);
            return;
          }
          // Decoded non-UPI QR text: still let them pay cleanly
          const label = code.data.slice(0, 28);
          setScanStatus(`QR detected: ${label}`);
          window.setTimeout(() => {
            onScanSuccess(DEFAULT_RECIPIENT, '1', '');
          }, 420);
          return;
        }

        // If the selected photo doesn't contain a detectable QR pattern, show image & give instant choice
        setScanStatus('No UPI QR code found in this image');
        setFallbackReady(true);
      };
      img.onerror = () => {
        setScanStatus('Could not read image');
        setFallbackReady(true);
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="relative flex flex-col justify-between min-h-screen w-full bg-[#000000] text-white overflow-hidden select-none">
      {/* Hidden offscreen canvas for live QR decoding */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Real Device Gallery Picker */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
        aria-label="Upload QR code from gallery"
      />

      {/* Live Camera Feed (pure black fallback if blocked) */}
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
          cameraActive && !uploadedPreview ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {flashOn && !cameraActive && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 40%, rgba(255,255,255,0.12) 0%, rgba(0,0,0,0) 60%)',
          }}
        />
      )}

      {cameraActive && <div className="absolute inset-0 bg-black/20 pointer-events-none" />}

      {/* Top Bar */}
      <header className="relative z-20 flex items-center justify-between px-3 pt-4 pb-2">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close scanner"
          className="w-11 h-11 rounded-full flex items-center justify-center text-white hover:bg-white/10 active:bg-white/20 transition-colors"
        >
          <X className="w-6 h-6" strokeWidth={2.2} />
        </button>

        <div className="flex items-center gap-1 relative">
          <button
            type="button"
            onClick={toggleFlash}
            aria-label={flashOn ? 'Turn off flashlight' : 'Turn on flashlight'}
            className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors ${
              flashOn ? 'bg-white/20 text-[#fbbc04]' : 'text-white hover:bg-white/10'
            }`}
          >
            {flashOn ? (
              <Flashlight className="w-[22px] h-[22px]" strokeWidth={2} />
            ) : (
              <FlashlightOff className="w-[22px] h-[22px]" strokeWidth={2} />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenMyQr}
            aria-label="Show my QR code"
            className="w-11 h-11 rounded-full flex items-center justify-center text-white hover:bg-white/10 active:bg-white/20 transition-colors"
          >
            <QrCode className="w-[22px] h-[22px]" strokeWidth={2} />
          </button>

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="More scanner options"
            className="w-11 h-11 rounded-full flex items-center justify-center text-white hover:bg-white/10 active:bg-white/20 transition-colors"
          >
            <MoreVertical className="w-[22px] h-[22px]" strokeWidth={2} />
          </button>

          {menuOpen && (
            <div className="absolute right-1 top-12 w-52 rounded-2xl bg-[#28292c] border border-white/10 shadow-2xl py-1.5 z-30">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  fileInputRef.current?.click();
                }}
                className="w-full px-4 py-2.5 text-left text-[14px] text-white hover:bg-white/10"
              >
                Pick QR image from gallery
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onScanSuccess(DEFAULT_RECIPIENT, '1', '');
                }}
                className="w-full px-4 py-2.5 text-left text-[14px] text-white hover:bg-white/10"
              >
                Quick demo pay ({DEFAULT_RECIPIENT.name})
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenMyQr();
                }}
                className="w-full px-4 py-2.5 text-left text-[14px] text-white hover:bg-white/10"
              >
                Show my QR code
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Center Viewfinder + Real Gallery Upload Pill */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-start pt-8 px-6">
        <div className="relative w-[312px] max-w-[82vw] aspect-square flex items-center justify-center">
          {/* Show uploaded QR image preview inside the frame when picked from gallery */}
          {uploadedPreview && (
            <div className="absolute inset-3 rounded-[22px] overflow-hidden bg-black flex items-center justify-center">
              <img
                src={uploadedPreview}
                alt="Selected QR code"
                className="w-full h-full object-contain"
              />
            </div>
          )}

          {/* 4 Thick Rounded Google-Colored Corner Brackets */}
          <svg
            viewBox="0 0 320 320"
            fill="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
            aria-hidden="true"
          >
            <path d="M6 58V34C6 18.536 18.536 6 34 6H58" stroke="#E67C73" strokeWidth="6.5" />
            <path d="M262 6H286C301.464 6 314 18.536 314 34V58" stroke="#F9AB00" strokeWidth="6.5" />
            <path d="M6 262V286C6 301.464 18.536 314 34 314H58" stroke="#4285F4" strokeWidth="6.5" />
            <path d="M262 314H286C301.464 314 314 301.464 314 286V262" stroke="#34A853" strokeWidth="6.5" />
          </svg>
        </div>

        {/* Centered Light-Grey/White Pill Button: Opens real device gallery */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="mt-7 inline-flex items-center gap-2.5 bg-[#e8eaed] hover:bg-white active:scale-[0.97] text-[#1f1f1f] px-5 py-2.5 rounded-full shadow-[0_4px_16px_rgba(0,0,0,0.45)] transition-all"
        >
          <ImageIcon className="w-[18px] h-[18px] text-[#1f1f1f]" strokeWidth={2} />
          <span className="text-[14.5px] font-medium tracking-[-0.01em]">
            Upload from gallery
          </span>
        </button>

        {/* Status or Fallback Action if uploaded photo wasn't a readable QR */}
        {scanStatus && (
          <div className="mt-4 flex flex-col items-center gap-2.5 text-center">
            <p className="text-[13px] text-[#e8eaed] bg-white/10 px-3.5 py-1.5 rounded-full">
              {scanStatus}
            </p>
            {fallbackReady && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setUploadedPreview(null);
                    setScanStatus(null);
                    setFallbackReady(false);
                    fileInputRef.current?.click();
                  }}
                  className="px-4 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-white text-[13px] font-medium"
                >
                  Choose another
                </button>
                <button
                  type="button"
                  onClick={() => onScanSuccess(DEFAULT_RECIPIENT, '1', '')}
                  className="px-4 py-1.5 rounded-full bg-[#1a73e8] hover:bg-[#1765cc] text-white text-[13px] font-medium"
                >
                  Pay {DEFAULT_RECIPIENT.name}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Dark Rounded Sheet (#28292c) */}
      <div className="relative z-20 bg-[#28292c] rounded-t-[28px] px-6 pt-3 pb-7 text-center">
        <div className="w-8 h-[3px] bg-[#9aa0a6] rounded-full mx-auto mb-5" />
        <p className="text-[17px] font-medium text-white tracking-[-0.01em] font-display">
          Scan any QR code to pay
        </p>
        <p className="text-[13.5px] text-[#bdc1c6] mt-2 tracking-[0.01em]">
          Google Pay • PhonePe • PayTM • UPI
        </p>
      </div>
    </div>
  );
};
