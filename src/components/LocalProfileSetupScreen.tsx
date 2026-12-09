import React, { useMemo, useRef, useState } from 'react';
import { Camera, CheckCircle2, ShieldCheck } from 'lucide-react';
import {
  buildPrimaryUpiId,
  formatIndianPhone,
  UserProfile,
} from '../types';
import { PoweredByUpi } from './Illustrations';

interface LocalProfileSetupScreenProps {
  onComplete: (profile: UserProfile) => void;
}

const UPI_BANK_SUFFIXES = [
  { id: 'okhdfcbank', label: '@okhdfcbank' },
  { id: 'oksbi', label: '@oksbi' },
  { id: 'okaxis', label: '@okaxis' },
  { id: 'okicici', label: '@okicici' },
];

function compressAvatar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const size = 240;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(typeof reader.result === 'string' ? reader.result : '');
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.88));
      };
      img.onerror = reject;
      img.src = typeof reader.result === 'string' ? reader.result : '';
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export const LocalProfileSetupScreen: React.FC<LocalProfileSetupScreenProps> = ({
  onComplete,
}) => {
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const [name, setName] = useState('');
  const [phoneDigits, setPhoneDigits] = useState('');
  const [upiSuffix, setUpiSuffix] = useState('okhdfcbank');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);

  const generatedUpi = useMemo(() => {
    if (!name.trim() && phoneDigits.length < 4) return '';
    return buildPrimaryUpiId(name.trim() || 'user', phoneDigits, upiSuffix);
  }, [name, phoneDigits, upiSuffix]);

  const initial = (name.trim().charAt(0) || 'G').toUpperCase();
  const isValid = name.trim().length >= 2 && phoneDigits.length === 10;

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressAvatar(file);
      setPhotoDataUrl(dataUrl);
    } catch {
      // Ignore invalid image
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;

    const cleanName = name.trim();
    const formattedPhone = formatIndianPhone(phoneDigits);
    const upiId = buildPrimaryUpiId(cleanName, phoneDigits, upiSuffix);

    onComplete({
      name: cleanName,
      phone: formattedPhone,
      upiId,
      photoDataUrl,
    });
  };

  return (
    <div className="min-h-screen bg-white flex flex-col justify-between px-6 pt-10 pb-8 text-[#1f1f1f]">
      <div>
        {/* Brand Top Mark */}
        <div className="flex items-center gap-2.5 mb-7">
          <div className="w-10 h-10 rounded-full bg-[#e8f0fe] flex items-center justify-center">
            <span className="text-[22px] font-semibold text-[#1a73e8] leading-none">₹</span>
          </div>
          <span className="text-[22px] font-medium tracking-[-0.02em] text-[#1f1f1f]">
            Google Pay
          </span>
        </div>

        <h1 className="text-[26px] font-normal text-[#1f1f1f] leading-tight">
          Set up your profile
        </h1>
        <p className="text-[14px] text-[#5f6368] mt-1.5 leading-relaxed">
          Enter your name and mobile number to automatically create your UPI ID on this device.
        </p>

        {/* Optional Profile Photo Picker */}
        <div className="mt-6 flex items-center gap-4">
          <input
            ref={photoInputRef}
            type="file"
            accept="image/*"
            onChange={handlePhotoSelect}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => photoInputRef.current?.click()}
            className="relative shrink-0"
            aria-label="Add profile photo"
          >
            <div className="w-[62px] h-[62px] rounded-full bg-[#eb5424] text-white text-[24px] font-medium flex items-center justify-center overflow-hidden ring-2 ring-[#e8f0fe]">
              {photoDataUrl ? (
                <img src={photoDataUrl} alt="Profile preview" className="w-full h-full object-cover" />
              ) : (
                initial
              )}
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-[#1a73e8] text-white flex items-center justify-center ring-2 ring-white">
              <Camera className="w-3.5 h-3.5" />
            </span>
          </button>
          <div>
            <p className="text-[14px] font-medium text-[#1f1f1f]">Profile photo (optional)</p>
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              className="text-[13px] font-medium text-[#1a73e8] mt-0.5"
            >
              {photoDataUrl ? 'Change photo' : 'Upload from gallery'}
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="setup-name" className="block text-[13px] font-medium text-[#444746] mb-1.5">
              Your name
            </label>
            <input
              id="setup-name"
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Rahul Sharma"
              className="w-full h-12 rounded-xl border border-[#c4c7c5] px-4 text-[16px] text-[#1f1f1f] placeholder:text-[#80868b] focus:outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8]"
            />
          </div>

          <div>
            <label htmlFor="setup-phone" className="block text-[13px] font-medium text-[#444746] mb-1.5">
              Mobile number
            </label>
            <div className="flex items-center h-12 rounded-xl border border-[#c4c7c5] focus-within:border-[#1a73e8] focus-within:ring-1 focus-within:ring-[#1a73e8] overflow-hidden">
              <span className="px-3.5 text-[15.5px] font-medium text-[#444746] border-r border-[#e0e3e7] h-full flex items-center bg-[#f8f9fa]">
                +91
              </span>
              <input
                id="setup-phone"
                type="tel"
                inputMode="numeric"
                maxLength={10}
                required
                value={phoneDigits}
                onChange={(e) => setPhoneDigits(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="10-digit mobile number"
                className="flex-1 h-full px-3.5 text-[16px] text-[#1f1f1f] placeholder:text-[#80868b] focus:outline-none"
              />
            </div>
          </div>

          {/* Bank Handle Suffix Selector */}
          <div>
            <p className="text-[12.5px] font-medium text-[#5f6368] mb-2">Choose UPI handle</p>
            <div className="grid grid-cols-2 gap-2">
              {UPI_BANK_SUFFIXES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setUpiSuffix(s.id)}
                  className={`h-9 rounded-xl border text-[13px] font-medium transition-colors ${
                    upiSuffix === s.id
                      ? 'border-[#1a73e8] bg-[#e8f0fe] text-[#0b57d0]'
                      : 'border-[#dadce0] bg-white text-[#444746] hover:bg-[#f8f9fa]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Auto-Created UPI ID Preview */}
          {generatedUpi && (
            <div className="rounded-2xl bg-[#f4f7fc] border border-[#dce6f7] p-3.5 flex items-start gap-2.5">
              <CheckCircle2 className="w-[18px] h-[18px] text-[#188038] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <p className="text-[12px] text-[#5f6368]">Your auto-created UPI ID</p>
                <p className="text-[14.5px] font-semibold text-[#1f1f1f] truncate mt-0.5">
                  {generatedUpi}
                </p>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={!isValid}
            className={`w-full h-12 rounded-full text-[15.5px] font-medium transition-all mt-2 ${
              isValid
                ? 'bg-[#1a73e8] hover:bg-[#1765cc] text-white active:scale-[0.98]'
                : 'bg-[#e8eaed] text-[#80868b] cursor-not-allowed'
            }`}
          >
            Continue
          </button>
        </form>
      </div>

      <div className="pt-8 space-y-3">
        <div className="flex items-center justify-center gap-1.5 text-[12px] text-[#5f6368]">
          <ShieldCheck className="w-4 h-4 text-[#188038]" />
          <span>Saved locally on your device only</span>
        </div>
        <PoweredByUpi compact />
      </div>
    </div>
  );
};
