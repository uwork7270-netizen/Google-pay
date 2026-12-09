import React, { useRef, useState } from 'react';
import { X, Upload, Check } from 'lucide-react';
import { BankAccount, BankBrand, UNLIMITED_BALANCE } from '../types';
import { BankLogoCard } from './Illustrations';

interface AddBankModalProps {
  onClose: () => void;
  onAddBank: (bank: BankAccount) => void;
  defaultAccountHolderName?: string;
}

const PRESET_BRANDS: { brand: BankBrand; label: string; defaultName: string; upiSuffix: string }[] = [
  { brand: 'sbi', label: 'SBI', defaultName: 'State Bank of India', upiSuffix: 'oksbi' },
  { brand: 'hdfc', label: 'HDFC', defaultName: 'HDFC Bank', upiSuffix: 'okhdfcbank' },
  { brand: 'slice', label: 'Slice', defaultName: 'Slice Small Finance Bank', upiSuffix: 'okhdfcbank' },
  { brand: 'jio', label: 'Jio', defaultName: 'Jio Payments Bank', upiSuffix: 'okicici' },
  { brand: 'icici', label: 'ICICI', defaultName: 'ICICI Bank', upiSuffix: 'okicici' },
  { brand: 'axis', label: 'Axis', defaultName: 'Axis Bank', upiSuffix: 'okaxis' },
  { brand: 'pnb', label: 'PNB', defaultName: 'Punjab National Bank', upiSuffix: 'okpnb' },
  { brand: 'kotak', label: 'Kotak', defaultName: 'Kotak Mahindra Bank', upiSuffix: 'okkotak' },
];

function compressLogoFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxSide = 160;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(typeof reader.result === 'string' ? reader.result : '');
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/png', 0.9));
      };
      img.onerror = reject;
      img.src = typeof reader.result === 'string' ? reader.result : '';
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export const AddBankModal: React.FC<AddBankModalProps> = ({
  onClose,
  onAddBank,
  defaultAccountHolderName = '',
}) => {
  const logoInputRef = useRef<HTMLInputElement | null>(null);
  const [brand, setBrand] = useState<BankBrand>('sbi');
  const [customLogoDataUrl, setCustomLogoDataUrl] = useState<string | undefined>(undefined);
  const [bankName, setBankName] = useState('');
  const [accountHolderName, setAccountHolderName] = useState(defaultAccountHolderName);
  const [last4, setLast4] = useState(() => String(Math.floor(1000 + Math.random() * 9000)));
  const [upiHandle, setUpiHandle] = useState('');

  const handleSelectPreset = (preset: (typeof PRESET_BRANDS)[number]) => {
    setBrand(preset.brand);
    setCustomLogoDataUrl(undefined);
    setBankName(preset.defaultName);
    const baseUser = (accountHolderName || 'user').toLowerCase().replace(/[^a-z0-9]/g, '');
    setUpiHandle(`${baseUser}${last4}@${preset.upiSuffix}`);
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressLogoFile(file);
      setCustomLogoDataUrl(dataUrl);
      setBrand('custom');
    } catch {
      // Ignore invalid image files
    }
  };

  const isValid = bankName.trim().length >= 2 && accountHolderName.trim().length >= 2;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;

    const cleanLast4 = last4.replace(/\D/g, '').slice(-4).padStart(4, '0');
    const cleanName = bankName.trim();
    const cleanHolder = accountHolderName.trim();
    const defaultHandle = `${cleanHolder.toLowerCase().replace(/[^a-z0-9]/g, '') || 'user'}${cleanLast4}@okupi`;

    const newBank: BankAccount = {
      id: `bank-${Date.now()}`,
      name: cleanName,
      shortName: cleanName,
      accountHolderName: cleanHolder,
      last4: cleanLast4,
      brand: customLogoDataUrl ? 'custom' : brand,
      customLogoDataUrl,
      accountType: 'Savings account',
      balance: UNLIMITED_BALANCE,
      upiHandle: upiHandle.trim() || defaultHandle,
    };

    onAddBank(newBank);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/50 flex items-end justify-center"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[430px] bg-white rounded-t-[28px] px-5 pt-3 pb-7 max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-[#dadce0] rounded-full mx-auto mb-4" />

        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-[19px] font-semibold text-[#1f1f1f] font-display">
              Add bank account
            </h2>
            <p className="text-[12.5px] text-[#5f6368]">
              Upload bank logo, enter bank &amp; account name, and UPI ID
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close add bank modal"
            className="w-9 h-9 rounded-full hover:bg-[#f1f3f4] flex items-center justify-center text-[#5f6368]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Live Logo Preview + Upload Logo Image Button */}
          <div className="flex items-center gap-4 p-3.5 rounded-2xl bg-[#f8f9fc] border border-[#e6eaf0]">
            <BankLogoCard
              brand={brand}
              bankName={bankName}
              customLogoDataUrl={customLogoDataUrl}
              className="w-[76px] h-[48px]"
            />
            <div className="flex-1 min-w-0">
              <p className="text-[13.5px] font-medium text-[#1f1f1f]">Bank logo image</p>
              <p className="text-[11.5px] text-[#5f6368] mt-0.5">
                Upload from gallery or pick a bank below
              </p>
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#e8f0fe] hover:bg-[#d3e3fd] text-[#0b57d0] text-[12.5px] font-medium transition-colors"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>{customLogoDataUrl ? 'Change logo image' : 'Upload logo image'}</span>
              </button>
            </div>
          </div>

          {/* Quick Bank Logo Presets */}
          <div>
            <p className="text-[12px] font-medium text-[#5f6368] mb-2">Or select preset bank logo</p>
            <div className="grid grid-cols-4 gap-2">
              {PRESET_BRANDS.map((p) => {
                const active = !customLogoDataUrl && brand === p.brand;
                return (
                  <button
                    key={p.brand}
                    type="button"
                    onClick={() => handleSelectPreset(p)}
                    className={`relative py-2 px-2 rounded-xl border text-[12.5px] font-medium transition-all ${
                      active
                        ? 'border-[#1a73e8] bg-[#e8f0fe] text-[#0b57d0]'
                        : 'border-[#dadce0] bg-white text-[#3c4043] hover:bg-[#f8f9fa]'
                    }`}
                  >
                    {p.label}
                    {active && (
                      <Check className="w-3 h-3 text-[#1a73e8] absolute top-1 right-1" strokeWidth={3} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bank Name */}
          <div>
            <label className="block text-[12.5px] font-medium text-[#444746] mb-1">
              Bank name *
            </label>
            <input
              type="text"
              required
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              placeholder="e.g. State Bank of India, HDFC Bank, Axis Bank"
              className="w-full h-11 rounded-xl border border-[#c4c7c5] px-3.5 text-[14.5px] text-[#1f1f1f] focus:outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8]"
            />
          </div>

          {/* Account Name & Last 4 Digits */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="col-span-2">
              <label className="block text-[12.5px] font-medium text-[#444746] mb-1">
                Account name *
              </label>
              <input
                type="text"
                required
                value={accountHolderName}
                onChange={(e) => setAccountHolderName(e.target.value)}
                placeholder="Account holder name"
                className="w-full h-11 rounded-xl border border-[#c4c7c5] px-3.5 text-[14.5px] text-[#1f1f1f] focus:outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8]"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-medium text-[#444746] mb-1">
                Last 4 digits
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={last4}
                onChange={(e) => setLast4(e.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="4521"
                className="w-full h-11 rounded-xl border border-[#c4c7c5] px-3 text-[14.5px] tabular-nums text-[#1f1f1f] focus:outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8]"
              />
            </div>
          </div>

          {/* UPI ID */}
          <div>
            <label className="block text-[12.5px] font-medium text-[#444746] mb-1">
              UPI ID
            </label>
            <input
              type="text"
              value={upiHandle}
              onChange={(e) => setUpiHandle(e.target.value)}
              placeholder="e.g. yourname@oksbi"
              className="w-full h-11 rounded-xl border border-[#c4c7c5] px-3.5 text-[14.5px] text-[#1f1f1f] focus:outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8]"
            />
          </div>

          <button
            type="submit"
            disabled={!isValid}
            className={`w-full h-12 rounded-full font-medium text-[15.5px] font-display transition-all mt-2 ${
              isValid
                ? 'bg-[#1a73e8] hover:bg-[#1765cc] text-white shadow-[0_4px_12px_rgba(26,115,232,0.28)] active:scale-[0.98]'
                : 'bg-[#e8eaed] text-[#80868b] cursor-not-allowed'
            }`}
          >
            Add bank account
          </button>
        </form>
      </div>
    </div>
  );
};
