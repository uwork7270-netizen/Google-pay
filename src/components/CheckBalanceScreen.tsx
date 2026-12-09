import React, { useState } from 'react';
import { ArrowLeft, MoreVertical, Check, Plus, Trash2 } from 'lucide-react';
import { BankAccount, formatINR } from '../types';
import { BankLogoCard, PoweredByUpi, ScallopedRupeeLoader } from './Illustrations';

interface CheckBalanceScreenProps {
  banks: BankAccount[];
  onBack: () => void;
  onSelectBank: (bank: BankAccount) => void;
  onOpenAddBank: () => void;
  onDeleteBank: (bankId: string) => void;
}

export const CheckBalanceScreen: React.FC<CheckBalanceScreenProps> = ({
  banks,
  onBack,
  onSelectBank,
  onOpenAddBank,
  onDeleteBank,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="flex flex-col min-h-screen bg-white text-[#1f1f1f]">
      {/* Top Bar */}
      <header className="flex items-center justify-between px-2 pt-3 pb-1 relative">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="w-11 h-11 rounded-full flex items-center justify-center text-[#1f1f1f] hover:bg-[#f1f3f4] active:bg-[#e8eaed] transition-colors"
        >
          <ArrowLeft className="w-[22px] h-[22px]" strokeWidth={2.1} />
        </button>

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="More options"
          className="w-11 h-11 rounded-full flex items-center justify-center text-[#1f1f1f] hover:bg-[#f1f3f4] active:bg-[#e8eaed] transition-colors"
        >
          <MoreVertical className="w-[21px] h-[21px]" strokeWidth={2} />
        </button>

        {menuOpen && (
          <div className="absolute right-4 top-14 w-48 rounded-2xl bg-white border border-[#e8eaed] shadow-lg py-1.5 z-20">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                onOpenAddBank();
              }}
              className="w-full px-4 py-2.5 text-left text-[14px] text-[#1a73e8] font-medium hover:bg-[#f8f9fa]"
            >
              + Add bank account
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="w-full px-4 py-2.5 text-left text-[14px] text-[#1f1f1f] hover:bg-[#f8f9fa]"
            >
              Get help
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 px-5 pt-3">
        <h1 className="text-[28px] font-normal text-[#1f1f1f] font-display tracking-[-0.02em] mb-6 px-1">
          Check balance
        </h1>

        <div className="space-y-3.5">
          {banks.map((bank) => (
            <div
              key={bank.id}
              className="flex items-center gap-2 rounded-2xl hover:bg-[#f8f9fa] transition-colors pr-1"
            >
              <button
                type="button"
                onClick={() => onSelectBank(bank)}
                className="flex-1 flex items-center gap-4 py-2 px-1.5 text-left min-w-0 active:scale-[0.99] transition-transform"
              >
                <BankLogoCard
                  brand={bank.brand}
                  bankName={bank.name}
                  customLogoDataUrl={bank.customLogoDataUrl}
                  className="w-[78px] h-[50px]"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-[16px] font-medium text-[#1f1f1f] leading-snug tabular-nums truncate">
                    {bank.name} {bank.last4}
                  </p>
                  <p className="text-[12.5px] text-[#5f6368] truncate mt-0.5">
                    {bank.accountHolderName} • {bank.upiHandle}
                  </p>
                </div>
              </button>

              {banks.length > 1 && (
                <button
                  type="button"
                  onClick={() => onDeleteBank(bank.id)}
                  aria-label={`Delete ${bank.name}`}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-[#5f6368] hover:text-[#d93025] hover:bg-[#fce8e6] transition-colors shrink-0"
                >
                  <Trash2 className="w-[18px] h-[18px]" strokeWidth={1.9} />
                </button>
              )}
            </div>
          ))}
        </div>

        {/* Add Bank Account Row */}
        <button
          type="button"
          onClick={onOpenAddBank}
          className="mt-5 w-full flex items-center gap-4 py-3 px-2.5 rounded-2xl border border-dashed border-[#a8c7fa] bg-[#f8fbff] hover:bg-[#edf4ff] active:scale-[0.99] transition-all text-left"
        >
          <div className="w-[72px] h-[46px] rounded-[8px] bg-[#e8f0fe] text-[#1a73e8] flex items-center justify-center shrink-0">
            <Plus className="w-6 h-6" strokeWidth={2.2} />
          </div>
          <div>
            <p className="text-[15.5px] font-medium text-[#0b57d0]">Add bank account</p>
            <p className="text-[12px] text-[#5f6368]">
              Add logo, bank name, account name &amp; UPI ID
            </p>
          </div>
        </button>
      </main>

      {/* Footer: POWERED BY UPI */}
      <footer className="pb-7 pt-6">
        <PoweredByUpi />
      </footer>
    </div>
  );
};

export const BalanceLoaderScreen: React.FC<{ bank: BankAccount }> = ({ bank }) => (
  <div className="flex flex-col items-center justify-center min-h-screen bg-white px-6 text-center">
    <ScallopedRupeeLoader />
    <p className="text-[15.5px] text-[#5f6368] mt-8">Fetching bank balance from</p>
    <p className="text-[20px] font-normal text-[#1f1f1f] font-display mt-1">
      {bank.name}
    </p>
  </div>
);

interface BalanceResultScreenProps {
  bank: BankAccount;
  onDone: () => void;
}

export const BalanceResultScreen: React.FC<BalanceResultScreenProps> = ({ bank, onDone }) => (
  <div className="flex flex-col justify-between min-h-screen bg-white text-[#1f1f1f] px-6 py-8">
    <div />

    <div className="flex flex-col items-center text-center">
      <div className="relative flex items-center justify-center mb-6">
        <span className="absolute w-[74px] h-[74px] rounded-full bg-[#1a73e8]/25 animate-gpay-pulse-ring" />
        <div className="w-[68px] h-[68px] rounded-full bg-gradient-to-b from-[#2c7ef2] to-[#1565d8] flex items-center justify-center shadow-[0_6px_18px_rgba(26,115,232,0.28)]">
          <Check className="w-9 h-9 text-white" strokeWidth={3.2} />
        </div>
      </div>

      <p className="text-[14px] font-medium text-[#188038] mb-2">
        Bank balance fetched successfully
      </p>

      <p className="text-[36px] font-normal text-[#1f1f1f] font-display tabular-nums tracking-[-0.02em] leading-tight mt-1">
        ₹{formatINR(bank.balance, true)}
      </p>
      <p className="text-[12.5px] text-[#5f6368] mt-1">Available balance • Unlimited</p>

      <div className="mt-6 flex items-center gap-3.5 px-4 py-3 rounded-2xl bg-[#f8f9fc] border border-[#e8eaed]">
        <BankLogoCard
          brand={bank.brand}
          bankName={bank.name}
          customLogoDataUrl={bank.customLogoDataUrl}
          className="w-[66px] h-[42px]"
        />
        <div className="text-left">
          <p className="text-[14.5px] font-medium text-[#1f1f1f]">{bank.name}</p>
          <p className="text-[12.5px] text-[#5f6368] tabular-nums">
            {bank.accountHolderName} ••••{bank.last4}
          </p>
        </div>
      </div>
    </div>

    <div className="space-y-6">
      <PoweredByUpi />
      <button
        type="button"
        onClick={onDone}
        className="w-full h-12 rounded-full border border-[#747775] text-[#1a73e8] font-medium text-[15px] hover:bg-[#e8f0fe]/40 active:scale-[0.98] transition-all"
      >
        Done
      </button>
    </div>
  </div>
);
