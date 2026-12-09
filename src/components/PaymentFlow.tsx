import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  ArrowLeft,
  Info,
  MoreVertical,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Delete,
  Share2,
  ListChecks,
  Copy,
  Check,
  CheckCircle2,
  UserRound,
  HelpCircle,
  Users,
  Plus,
  Pencil,
} from 'lucide-react';
import {
  BankAccount,
  Contact,
  formatINR,
  formatReceiptDate,
  Transaction,
} from '../types';
import {
  BankLogoCard,
  GreenShieldCheck,
  HdfcUpiLockup,
  PaidConfettiBadge,
  PoweredByUpi,
  ScallopedRupeeLoader,
  UpiLogoMark,
} from './Illustrations';
import { playKeyTap, unlockAudioContext } from '../utils/audio';

function formatShortDetailDate(iso: string): string {
  const date = new Date(iso);
  const day = date.getDate();
  const month = date.toLocaleString('en-IN', { month: 'short' });
  const year = date.getFullYear();
  let hours = date.getHours();
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const ampm = hours >= 12 ? 'pm' : 'am';
  hours = hours % 12 || 12;
  return `${day} ${month} ${year}, ${hours}:${minutes} ${ampm}`;
}

function maskUpiHandle(upiId: string): string {
  const atIdx = upiId.indexOf('@');
  if (atIdx <= 4) return upiId;
  return `••••${upiId.slice(atIdx - 4)}`;
}

/* ============================================================================
 * STEP A & B: AMOUNT ENTRY SCREEN + "SELECT PAYMENT METHOD" BOTTOM SHEET
 * ============================================================================ */

interface AmountEntryScreenProps {
  recipient: Contact;
  amount: string;
  note: string;
  banks: BankAccount[];
  selectedBank: BankAccount;
  onChangeAmount: (val: string) => void;
  onChangeNote: (val: string) => void;
  onUpdateRecipientName: (newName: string) => void;
  onSelectBank: (bank: BankAccount) => void;
  onClose: () => void;
  onProceedToPin: () => void;
  onCheckBankBalance: (bank: BankAccount) => void;
  onOpenAddBank: () => void;
}

export const AmountEntryScreen: React.FC<AmountEntryScreenProps> = ({
  recipient,
  amount,
  note,
  banks,
  selectedBank,
  onChangeAmount,
  onChangeNote,
  onUpdateRecipientName,
  onSelectBank,
  onClose,
  onProceedToPin,
  onCheckBankBalance,
  onOpenAddBank,
}) => {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [bankPickerExpanded, setBankPickerExpanded] = useState(false);
  const [editingNote, setEditingNote] = useState(Boolean(note));
  const [editingName, setEditingName] = useState(false);
  const [draftRecipientName, setDraftRecipientName] = useState(recipient.name);
  const [infoOpen, setInfoOpen] = useState(false);
  const [inputFocused, setInputFocused] = useState(true);
  const amountInputRef = useRef<HTMLInputElement | null>(null);

  const numericAmount = parseFloat(amount) || 0;
  // Unlimited money: allow any positive amount up to 99 crore
  const isValidAmount = numericAmount > 0 && numericAmount <= 999999999;

  useEffect(() => {
    const timer = setTimeout(() => {
      amountInputRef.current?.focus();
    }, 80);
    return () => clearTimeout(timer);
  }, []);

  const handleAmountChange = (raw: string) => {
    let cleaned = raw.replace(/[^0-9.]/g, '');
    const parts = cleaned.split('.');
    if (parts.length > 2) {
      cleaned = `${parts[0]}.${parts.slice(1).join('')}`;
    }
    if (parts[1] && parts[1].length > 2) {
      cleaned = `${parts[0]}.${parts[1].slice(0, 2)}`;
    }
    if (cleaned.length > 1 && cleaned.startsWith('0') && cleaned[1] !== '.') {
      cleaned = cleaned.replace(/^0+/, '') || '0';
    }
    if (parseFloat(cleaned) > 999999999) return;
    onChangeAmount(cleaned);
  };

  const handleOpenSheet = () => {
    if (!isValidAmount) return;
    amountInputRef.current?.blur();
    setSheetOpen(true);
  };

  const displayInputWidth = `${Math.max(1, (amount || '0').length)}ch`;
  const amountFontSize = (amount || '').length > 7 ? 'text-[38px]' : (amount || '').length > 5 ? 'text-[46px]' : 'text-[54px]';

  return (
    <div className="relative flex flex-col justify-between min-h-screen bg-white text-[#1f1f1f]">
      {/* Top Bar */}
      <header className="flex items-center justify-between px-2 pt-3 pb-1">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close payment"
          className="w-11 h-11 rounded-full flex items-center justify-center text-[#1f1f1f] hover:bg-[#f1f3f4] active:bg-[#e8eaed] transition-colors"
        >
          <X className="w-[22px] h-[22px]" strokeWidth={2.1} />
        </button>

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => setInfoOpen((prev) => !prev)}
            aria-label="Recipient info"
            className="w-11 h-11 rounded-full flex items-center justify-center text-[#444746] hover:bg-[#f1f3f4] transition-colors"
          >
            <Info className="w-[21px] h-[21px]" strokeWidth={1.9} />
          </button>
          <button
            type="button"
            onClick={() => setInfoOpen((prev) => !prev)}
            aria-label="More options"
            className="w-11 h-11 rounded-full flex items-center justify-center text-[#444746] hover:bg-[#f1f3f4] transition-colors"
          >
            <MoreVertical className="w-[21px] h-[21px]" strokeWidth={2} />
          </button>
        </div>
      </header>

      {infoOpen && (
        <div className="mx-5 mt-1 p-3.5 rounded-2xl bg-[#f8f9fc] border border-[#e8eaed] text-[12.5px] text-[#444746] flex items-start justify-between gap-3">
          <div>
            <p className="font-medium text-[#1f1f1f]">Verified UPI Recipient</p>
            <p className="mt-0.5">
              Banking name is verified directly from NPCI rails before debiting your account.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setInfoOpen(false)}
            className="text-[#5f6368] p-1"
            aria-label="Dismiss info"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Center Recipient Details + Big Amount Input */}
      <main
        className={`flex-1 flex flex-col items-center px-6 transition-all duration-200 ${
          sheetOpen ? 'pt-10' : 'justify-center -mt-12'
        }`}
      >
        <div
          className="w-[62px] h-[62px] rounded-full flex items-center justify-center text-white font-display font-medium text-[26px] shadow-[0_3px_10px_rgba(0,0,0,0.12)]"
          style={{ backgroundColor: recipient.avatarBg }}
        >
          {recipient.avatarLetter}
        </div>

        {editingName ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const clean = draftRecipientName.trim();
              if (clean) {
                onUpdateRecipientName(clean);
              }
              setEditingName(false);
            }}
            className="mt-3 flex items-center justify-center gap-1.5"
          >
            <input
              type="text"
              autoFocus
              value={draftRecipientName}
              onChange={(e) => setDraftRecipientName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setDraftRecipientName(recipient.name);
                  setEditingName(false);
                }
              }}
              placeholder="Recipient name"
              aria-label="Edit recipient name"
              className="h-9 w-[210px] rounded-xl border border-[#1a73e8] bg-[#f8faff] px-3 text-[15px] font-medium text-[#1f1f1f] text-center focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Save recipient name"
              className="w-8 h-8 rounded-full bg-[#1a73e8] text-white flex items-center justify-center shrink-0 active:scale-95 transition-transform"
            >
              <Check className="w-4 h-4" strokeWidth={2.5} />
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => {
              setDraftRecipientName(recipient.name);
              setEditingName(true);
            }}
            aria-label="Edit recipient name"
            className="mt-3.5 inline-flex items-center justify-center gap-1.5 px-2.5 py-0.5 rounded-lg hover:bg-[#f0f4f9] transition-colors group"
          >
            <h1 className="text-[17.5px] font-medium text-[#1f1f1f] font-display tracking-[-0.01em] text-center">
              Paying {recipient.name}
            </h1>
            <Pencil className="w-3.5 h-3.5 text-[#5f6368] group-hover:text-[#1a73e8] shrink-0" />
          </button>
        )}

        <div className="mt-1 flex items-center justify-center gap-1.5 text-[13.5px] text-[#1f1f1f]">
          <GreenShieldCheck className="w-[15px] h-[15px] shrink-0" />
          <span>Banking name: {recipient.bankingName}</span>
        </div>

        <p className="mt-1.5 text-[13px] text-[#444746] text-center">
          {recipient.provider} • UPI ID: {recipient.upiId}
        </p>

        {/* Large Centered ₹ Prefix + Editable Normal Proportional Numeric Input */}
        <div
          onClick={() => amountInputRef.current?.focus()}
          className="mt-7 flex items-center justify-center cursor-text px-4 py-1"
        >
          <span className="text-[30px] font-normal text-[#1f1f1f] mr-1 select-none leading-none">
            ₹
          </span>
          <div className="relative inline-flex items-center">
            <input
              ref={amountInputRef}
              type="text"
              inputMode="decimal"
              value={amount}
              onFocus={() => setInputFocused(true)}
              onBlur={() => setInputFocused(false)}
              onChange={(e) => handleAmountChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && isValidAmount) {
                  handleOpenSheet();
                }
              }}
              aria-label="Payment amount in rupees"
              style={{ width: displayInputWidth, minWidth: '1.05ch', maxWidth: '11ch' }}
              className={`${amountFontSize} font-normal text-[#1f1f1f] leading-none text-center bg-transparent focus:outline-none caret-[#1f1f1f]`}
            />
            {!inputFocused && !sheetOpen && (
              <span
                aria-hidden="true"
                className="inline-block w-[1.5px] h-[50px] bg-[#1f1f1f] ml-0.5 animate-gpay-cursor"
              />
            )}
          </div>
        </div>

        <div className="mt-5">
          {!editingNote ? (
            <button
              type="button"
              onClick={() => setEditingNote(true)}
              className="px-6 py-2.5 rounded-[12px] bg-[#f1f3f4] hover:bg-[#e8eaed] text-[#444746] text-[14.5px] font-normal transition-colors"
            >
              Add note
            </button>
          ) : (
            <div className="flex items-center bg-[#f1f3f4] rounded-[12px] px-4 py-2.5 min-w-[170px] max-w-[260px]">
              <input
                type="text"
                value={note}
                onChange={(e) => onChangeNote(e.target.value.slice(0, 48))}
                placeholder="Add note"
                autoFocus
                className="w-full bg-transparent text-[14.5px] text-[#1f1f1f] placeholder:text-[#5f6368] text-center focus:outline-none"
              />
            </div>
          )}
        </div>
      </main>

      {/* Bottom-Right Floating Google Blue Rounded-Square Button ('→') */}
      <div className="px-5 pb-6 pt-3 flex items-center justify-end">
        <button
          type="button"
          onClick={handleOpenSheet}
          disabled={!isValidAmount}
          aria-label="Continue to select payment method"
          className={`w-[58px] h-[58px] rounded-[16px] flex items-center justify-center shadow-[0_6px_16px_rgba(26,115,232,0.34)] transition-all ${
            isValidAmount
              ? 'bg-gradient-to-b from-[#257bf0] to-[#1565d8] hover:from-[#1b70e5] hover:to-[#125bc4] text-white active:scale-95'
              : 'bg-[#d3e3fd] text-[#8ab4f8] cursor-not-allowed shadow-none'
          }`}
        >
          <ArrowRight className="w-6 h-6" strokeWidth={2.4} />
        </button>
      </div>

      {/* STEP B: "SELECT PAYMENT METHOD" BOTTOM SHEET */}
      {sheetOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/[0.08] flex items-end justify-center"
          onClick={() => setSheetOpen(false)}
        >
          <div
            className="w-full max-w-[430px] bg-white rounded-t-[24px] px-5 pt-5 pb-5 shadow-[0_-8px_32px_rgba(0,0,0,0.14)] border-t border-[#eef0f3] max-h-[82vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-[17px] font-normal text-[#1f1f1f] font-display mb-4">
              Select payment method
            </h2>

            <div className="mb-5">
              <div
                role="button"
                tabIndex={0}
                onClick={() => setBankPickerExpanded((prev) => !prev)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    setBankPickerExpanded((prev) => !prev);
                  }
                }}
                className="w-full flex items-center justify-between gap-3 py-2 rounded-xl hover:bg-[#f8f9fa] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <BankLogoCard
                    brand={selectedBank.brand}
                    bankName={selectedBank.name}
                    customLogoDataUrl={selectedBank.customLogoDataUrl}
                    className="w-[66px] h-[42px]"
                  />
                  <div className="min-w-0">
                    <p className="text-[16px] font-normal text-[#1f1f1f] truncate leading-snug">
                      {selectedBank.name}
                    </p>
                    <p className="text-[14px] text-[#444746] tabular-nums leading-snug">
                      ••••{selectedBank.last4}
                    </p>
                    <p className="text-[13.5px] text-[#444746] mt-0.5">
                      Balance:{' '}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSheetOpen(false);
                          onCheckBankBalance(selectedBank);
                        }}
                        className="font-medium text-[#1a73e8] hover:underline"
                      >
                        Check now
                      </button>
                    </p>
                  </div>
                </div>

                <div className="w-9 h-9 rounded-full flex items-center justify-center text-[#444746] shrink-0">
                  {bankPickerExpanded ? (
                    <ChevronUp className="w-5 h-5" />
                  ) : (
                    <ChevronDown className="w-5 h-5" />
                  )}
                </div>
              </div>

              {/* Expanded Bank Switcher (Slice, Jio, SBI, HDFC + any custom accounts!) */}
              {bankPickerExpanded && (
                <div className="mt-2 rounded-2xl border border-[#e8eaed] bg-[#f8f9fc] divide-y divide-[#e8eaed] overflow-hidden">
                  {banks.map((bank) => {
                    const isSelected = bank.id === selectedBank.id;
                    return (
                      <button
                        key={bank.id}
                        type="button"
                        onClick={() => {
                          onSelectBank(bank);
                          setBankPickerExpanded(false);
                        }}
                        className="w-full flex items-center justify-between px-3.5 py-3 hover:bg-[#eef2f8] text-left transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <BankLogoCard
                            brand={bank.brand}
                            bankName={bank.name}
                            customLogoDataUrl={bank.customLogoDataUrl}
                            className="w-[54px] h-[36px]"
                          />
                          <div className="min-w-0">
                            <p className="text-[14px] font-medium text-[#1f1f1f] truncate">
                              {bank.name} ••••{bank.last4}
                            </p>
                            <p className="text-[11.5px] text-[#5f6368] truncate">
                              {bank.accountHolderName} • {bank.upiHandle}
                            </p>
                          </div>
                        </div>
                        {isSelected && <CheckCircle2 className="w-5 h-5 text-[#1a73e8] shrink-0" />}
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => {
                      setSheetOpen(false);
                      onOpenAddBank();
                    }}
                    className="w-full flex items-center gap-2.5 px-4 py-3 text-[#0b57d0] hover:bg-[#e8f0fe]/60 text-[13.5px] font-medium"
                  >
                    <Plus className="w-4 h-4" strokeWidth={2.4} />
                    <span>Add another bank account</span>
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                unlockAudioContext();
                setSheetOpen(false);
                onProceedToPin();
              }}
              className="w-full h-[46px] rounded-full bg-gradient-to-b from-[#257bf0] to-[#1565d8] hover:from-[#1c71e6] hover:to-[#125bc4] active:scale-[0.985] text-white font-medium text-[15.5px] font-display tracking-[-0.01em] shadow-[0_4px_12px_rgba(26,115,232,0.28)] transition-all tabular-nums"
            >
              Pay ₹{formatINR(numericAmount)}
            </button>

            <div className="mt-3.5">
              <HdfcUpiLockup />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * STEP C: MODERN NPCI UPI PIN SCREEN
 * ============================================================================ */

interface UpiPinScreenProps {
  mode: 'payment' | 'balance';
  bank: BankAccount;
  amount?: number;
  recipientName?: string;
  onClose: () => void;
  onSubmitPin: (pin: string) => void;
}

export const UpiPinScreen: React.FC<UpiPinScreenProps> = ({
  mode,
  bank,
  amount = 0,
  recipientName = '',
  onClose,
  onSubmitPin,
}) => {
  const [pin, setPin] = useState('');
  const [shakeError, setShakeError] = useState(false);

  const handleDigit = (digit: string) => {
    if (pin.length >= 4) return;
    playKeyTap();
    setPin((prev) => prev + digit);
  };

  const handleBackspace = () => {
    if (!pin.length) return;
    playKeyTap();
    setPin((prev) => prev.slice(0, -1));
  };

  const handleSubmit = () => {
    if (pin.length < 4) {
      setShakeError(true);
      setTimeout(() => setShakeError(false), 380);
      return;
    }
    unlockAudioContext();
    onSubmitPin(pin);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (/^[0-9]$/.test(e.key)) {
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        handleBackspace();
      } else if (e.key === 'Enter') {
        handleSubmit();
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const formattedFixedAmount = formatINR(amount, true);

  return (
    <div className="flex flex-col justify-between min-h-screen bg-white text-[#1f1f1f] select-none">
      <div>
        <header className="flex items-start justify-between px-4 pt-3.5 pb-2.5 border-b border-[#f1f3f4]">
          <div>
            <UpiLogoMark className="h-[20px]" showCaption />
            <p className="text-[14px] font-normal text-[#3c4043] mt-2 leading-tight">
              {bank.name}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cancel UPI PIN"
            className="w-10 h-10 -mr-1 mt-3 rounded-full flex items-center justify-center text-[#1f1f1f] hover:bg-[#f1f3f4] transition-colors"
          >
            <X className="w-[22px] h-[22px]" strokeWidth={2.1} />
          </button>
        </header>

        <div className="mx-3 mt-2.5 px-4 py-3.5 rounded-[10px] bg-[#f4ecd3] flex items-center justify-between gap-3">
          <div className="min-w-0">
            {mode === 'payment' ? (
              <>
                <p className="text-[17px] font-semibold text-[#1f1f1f] font-display tabular-nums leading-snug">
                  Pay ₹{formattedFixedAmount}
                </p>
                <p className="text-[13.5px] text-[#3c4043] truncate mt-0.5">
                  To {recipientName}
                </p>
              </>
            ) : (
              <>
                <p className="text-[16px] font-semibold text-[#1f1f1f] font-display leading-snug">
                  Check account balance
                </p>
                <p className="text-[13px] text-[#3c4043] tabular-nums mt-0.5">
                  {bank.name} ••••{bank.last4}
                </p>
              </>
            )}
          </div>

          <div className="flex items-center gap-1 text-[#3c4043] shrink-0">
            <span className="text-[17px] font-normal leading-none font-display">₹</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#3c4043]" strokeWidth={2.2} />
            <div className="w-[26px] h-[26px] rounded-[7px] bg-[#4285f4] text-white flex items-center justify-center">
              <UserRound className="w-4 h-4" strokeWidth={2.2} />
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6 py-8 -mt-8">
        <p className="text-[16px] font-semibold text-[#1f1f1f] font-display tracking-[-0.01em] mb-7">
          Enter your PIN
        </p>

        <div
          className={`flex items-center justify-center gap-5 ${shakeError ? 'animate-gpay-shake' : ''}`}
          aria-label={`Entered ${pin.length} of 4 PIN digits`}
        >
          {[0, 1, 2, 3].map((idx) => {
            const filled = idx < pin.length;
            return (
              <div
                key={idx}
                className={`w-[22px] h-[22px] rounded-full border-[1.6px] flex items-center justify-center transition-all duration-150 ${
                  filled
                    ? 'border-[#1e2a6e] bg-[#1e2a6e] scale-105'
                    : shakeError
                    ? 'border-[#d93025] bg-white'
                    : 'border-[#80868b] bg-white'
                }`}
              >
                {filled && <span className="w-2.5 h-2.5 rounded-full bg-[#1e2a6e]" />}
              </div>
            );
          })}
        </div>

        {shakeError && (
          <p className="mt-4 text-[12.5px] font-medium text-[#d93025]">
            Please enter your 4-digit UPI PIN
          </p>
        )}
      </div>

      <div>
        <div className="flex items-center justify-center gap-1.5 px-4 pb-3.5 text-[12.5px] text-[#3c4043]">
          <Info className="w-4 h-4 text-[#5f6368] shrink-0" strokeWidth={1.8} />
          <span>Never enter your UPI PIN to receive money</span>
        </div>

        <div className="bg-[#e7e9ee] px-3 pt-3.5 pb-5">
          <div className="grid grid-cols-3 gap-2.5">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => handleDigit(digit)}
                className="h-[52px] rounded-full bg-[#f8f9fb] hover:bg-white active:bg-[#dce3f0] active:scale-[0.97] text-[22px] font-semibold text-[#1f1f1f] font-display tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.06)] transition-all"
              >
                {digit}
              </button>
            ))}

            <button
              type="button"
              onClick={handleBackspace}
              aria-label="Delete digit"
              className="h-[52px] rounded-full bg-[#c8d1e4] hover:bg-[#bcc7de] active:scale-[0.97] text-[#1f2937] flex items-center justify-center transition-all"
            >
              <Delete className="w-[22px] h-[22px]" strokeWidth={2} />
            </button>

            <button
              type="button"
              onClick={() => handleDigit('0')}
              className="h-[52px] rounded-full bg-[#f8f9fb] hover:bg-white active:bg-[#dce3f0] active:scale-[0.97] text-[22px] font-semibold text-[#1f1f1f] font-display tabular-nums shadow-[0_1px_2px_rgba(0,0,0,0.06)] transition-all"
            >
              0
            </button>

            <button
              type="button"
              onClick={handleSubmit}
              className={`h-[52px] rounded-full bg-[#33418c] hover:bg-[#273373] active:scale-[0.97] text-white text-[16.5px] font-semibold font-display transition-all ${
                pin.length === 4 ? 'opacity-100' : 'opacity-90'
              }`}
            >
              {mode === 'payment' ? 'Pay' : 'Submit'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * STEP 5A: "PAYING SECURELY" LOADER SCREEN
 * ============================================================================ */

export const PayingLoaderScreen: React.FC<{ amount: number; recipientName: string }> = ({
  amount,
  recipientName,
}) => (
  <div className="relative flex flex-col items-center justify-center min-h-screen bg-white px-6 text-center select-none">
    <div className="absolute top-3 right-2 flex items-center gap-0.5 text-[#9aa0a6]">
      <div className="w-10 h-10 flex items-center justify-center">
        <Info className="w-5 h-5" strokeWidth={1.7} />
      </div>
      <div className="w-10 h-10 flex items-center justify-center">
        <MoreVertical className="w-5 h-5" strokeWidth={1.8} />
      </div>
    </div>

    <div className="-mt-16 flex flex-col items-center">
      <ScallopedRupeeLoader />
      <p className="mt-14 text-[14.5px] text-[#5f6368] tabular-nums">
        Paying ₹{formatINR(amount)} securely to
      </p>
      <p className="mt-1.5 text-[23px] font-normal text-[#1f1f1f] font-display tracking-[-0.01em]">
        {recipientName}
      </p>
    </div>
  </div>
);

/* ============================================================================
 * STEP 5B: BLUE CHECKMARK + CONFETTI BURST + GPAY CHIME
 * ============================================================================ */

export const PaidSuccessScreen: React.FC<{ amount: number; recipientName: string }> = ({
  amount,
  recipientName,
}) => {
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setSettled(true), 680);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white px-6 text-center select-none">
      <div className="-mt-14 flex flex-col items-center">
        <PaidConfettiBadge settled={settled} />
        <p className="mt-10 text-[15px] text-[#5f6368] tabular-nums">
          Paid ₹{formatINR(amount)} to
        </p>
        <p className="mt-1.5 text-[24px] font-normal text-[#1f1f1f] font-display tracking-[-0.01em]">
          {recipientName}
        </p>
      </div>
    </div>
  );
};

/* ============================================================================
 * STEP 5C: FINAL COMPLETED RECEIPT SCREEN
 * ============================================================================ */

interface FinalReceiptScreenProps {
  transaction: Transaction;
  onSeeDetails: () => void;
  onDone: () => void;
}

export const FinalReceiptScreen: React.FC<FinalReceiptScreenProps> = ({
  transaction,
  onSeeDetails,
  onDone,
}) => {
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2200);
  };

  const handleShareScreenshot = () => {
    const summary = `Paid ₹${formatINR(transaction.amount)} to ${transaction.recipientName} (${transaction.upiId}) via Google Pay • UPI Ref: ${transaction.upiTxnId}`;
    if (navigator.share) {
      navigator
        .share({
          title: 'Google Pay Payment Receipt',
          text: summary,
        })
        .catch(() => {
          navigator.clipboard?.writeText(summary).catch(() => {});
          showToast('Receipt screenshot summary copied');
        });
    } else {
      navigator.clipboard?.writeText(summary).catch(() => {});
      showToast('Receipt screenshot summary copied');
    }
  };

  return (
    <div className="relative flex flex-col justify-between min-h-screen bg-white text-[#1f1f1f] px-5 pt-16 pb-6">
      <div className="flex flex-col items-center text-center pt-6">
        <div className="w-[74px] h-[74px] rounded-full bg-gradient-to-b from-[#2c7ef2] to-[#1565d8] flex items-center justify-center shadow-[0_6px_20px_rgba(26,115,232,0.28)]">
          <Check className="w-10 h-10 text-white" strokeWidth={3.2} />
        </div>

        <h1 className="mt-6 flex items-center justify-center gap-0.5 font-normal text-[#3c4043] leading-none">
          <span className="text-[30px] font-normal -mt-0.5">₹</span>
          <span className="text-[50px] font-normal tracking-[-0.015em]">
            {formatINR(transaction.amount)}
          </span>
        </h1>

        {transaction.note && (
          <p className="mt-3 px-4 py-1.5 rounded-[10px] bg-[#f1f3f4] text-[13px] text-[#444746]">
            {transaction.note}
          </p>
        )}
      </div>

      <div className="flex flex-col items-center text-center my-8">
        <p className="text-[14px] font-normal text-[#5f6368]">
          {transaction.type === 'received' ? 'Received from' : 'Paid to'}
        </p>
        <p className="mt-1 text-[25px] font-normal text-[#3c4043] tracking-[-0.01em]">
          {transaction.recipientName}
        </p>
        <p className="mt-1.5 text-[14px] font-normal text-[#5f6368]">
          {transaction.provider} • {transaction.upiId}
        </p>
        <p className="mt-2 text-[14px] font-normal text-[#5f6368]">
          {formatReceiptDate(transaction.timestamp)}
        </p>
      </div>

      <div className="space-y-5">
        <PoweredByUpi />

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleShareScreenshot}
            className="h-[42px] px-4 rounded-[10px] border border-[#dadce0] bg-white hover:bg-[#f8f9fa] active:scale-[0.98] text-[#1f1f1f] text-[13.5px] font-medium flex items-center justify-center gap-2 transition-all whitespace-nowrap"
          >
            <Share2 className="w-4 h-4 text-[#1a73e8] shrink-0" strokeWidth={2.1} />
            <span>Share screenshot</span>
          </button>

          <button
            type="button"
            onClick={onSeeDetails}
            className="h-[42px] px-4 rounded-[10px] border border-[#dadce0] bg-white hover:bg-[#f8f9fa] active:scale-[0.98] text-[#1f1f1f] text-[13.5px] font-medium flex items-center justify-center gap-2 transition-all whitespace-nowrap"
          >
            <ListChecks className="w-4 h-4 text-[#1a73e8] shrink-0" strokeWidth={2.1} />
            <span>See details</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onDone}
          className="w-full h-[46px] rounded-full border border-[#747775] bg-white hover:bg-[#e8f0fe]/40 active:scale-[0.985] text-[#1a73e8] font-medium text-[15px] font-display transition-all"
        >
          Done
        </button>
      </div>

      {toastMsg && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 bg-[#202124] text-white text-[13px] px-4 py-2.5 rounded-full shadow-xl whitespace-nowrap">
          {toastMsg}
        </div>
      )}
    </div>
  );
};

/* ============================================================================
 * FULL-SCREEN TRANSACTION DETAILS VIEW
 * ============================================================================ */

interface TransactionDetailsScreenProps {
  transaction: Transaction;
  onBack: () => void;
  onPayAgain: () => void;
}

export const TransactionDetailsScreen: React.FC<TransactionDetailsScreenProps> = ({
  transaction,
  onBack,
  onPayAgain,
}) => {
  const [expanded, setExpanded] = useState(true);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2000);
  };

  const handleCopy = (label: string, value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedField(label);
    showToast(`${label} copied`);
    setTimeout(() => setCopiedField(null), 1500);
  };

  const handleShare = () => {
    const text = `Paid ₹${formatINR(transaction.amount)} to ${transaction.recipientName} • UPI Transaction ID: ${transaction.upiTxnId} • Google Transaction ID: ${transaction.googleTxnId}`;
    if (navigator.share) {
      navigator.share({ title: 'Google Pay Transaction', text }).catch(() => {
        navigator.clipboard?.writeText(text).catch(() => {});
        showToast('Transaction details copied');
      });
    } else {
      navigator.clipboard?.writeText(text).catch(() => {});
      showToast('Transaction details copied');
    }
  };

  return (
    <div className="relative flex flex-col min-h-screen bg-white text-[#1f1f1f]">
      <header className="flex items-center justify-between px-2 pt-3 pb-1">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="w-11 h-11 rounded-full flex items-center justify-center text-[#1f1f1f] hover:bg-[#f1f3f4] transition-colors"
        >
          <ArrowLeft className="w-[22px] h-[22px]" strokeWidth={2.1} />
        </button>

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => showToast('Verified by NPCI UPI')}
            aria-label="Transaction info"
            className="w-11 h-11 rounded-full flex items-center justify-center text-[#444746] hover:bg-[#f1f3f4]"
          >
            <Info className="w-[21px] h-[21px]" strokeWidth={1.9} />
          </button>
          <button
            type="button"
            onClick={handleShare}
            aria-label="More options"
            className="w-11 h-11 rounded-full flex items-center justify-center text-[#444746] hover:bg-[#f1f3f4]"
          >
            <MoreVertical className="w-[21px] h-[21px]" strokeWidth={2} />
          </button>
        </div>
      </header>

      <main className="flex-1 px-5 pb-24 flex flex-col items-center">
        <div
          className="w-[58px] h-[58px] rounded-full flex items-center justify-center text-white font-display font-medium text-[25px] mt-1"
          style={{ backgroundColor: transaction.avatarBg }}
        >
          {transaction.avatarLetter}
        </div>

        <p className="mt-3 text-[16px] text-[#1f1f1f]">
          {transaction.type === 'received' ? 'From' : 'To'} {transaction.recipientName}
        </p>

        <h1 className="mt-2.5 flex items-center justify-center gap-0.5 font-normal text-[#3c4043] leading-none">
          <span className="text-[28px] font-normal -mt-0.5">₹</span>
          <span className="text-[48px] font-normal tracking-[-0.015em]">
            {formatINR(transaction.amount)}
          </span>
        </h1>

        <button
          type="button"
          onClick={onPayAgain}
          className="mt-5 px-7 h-[40px] rounded-full bg-[#1a73e8] hover:bg-[#1765cc] active:scale-95 text-white text-[14.5px] font-medium font-display transition-all"
        >
          Pay again
        </button>

        <div className="mt-6 flex items-center justify-center gap-1.5 text-[14px] text-[#1f1f1f]">
          <span className="w-[18px] h-[18px] rounded-full bg-[#188038] text-white flex items-center justify-center">
            <Check className="w-3 h-3" strokeWidth={3} />
          </span>
          <span>{transaction.status}</span>
        </div>

        <div className="w-[210px] h-px bg-[#dadce0] my-3" />

        <p className="text-[13.5px] text-[#444746] tabular-nums">
          {formatShortDetailDate(transaction.timestamp)}
        </p>

        <div className="w-full mt-7 rounded-[16px] border border-[#dadce0] bg-white overflow-hidden text-left">
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="w-full px-4 py-4 flex items-center justify-between hover:bg-[#f8f9fa] transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              {transaction.bankBrand && (
                <BankLogoCard
                  brand={transaction.bankBrand}
                  bankName={transaction.bankName}
                  customLogoDataUrl={transaction.bankCustomLogo}
                  className="w-[46px] h-[30px]"
                />
              )}
              <span className="text-[15.5px] font-normal text-[#1f1f1f] tabular-nums truncate">
                {transaction.bankName} {transaction.bankLast4}
              </span>
            </div>
            {expanded ? (
              <ChevronDown className="w-5 h-5 text-[#444746] shrink-0" />
            ) : (
              <ChevronUp className="w-5 h-5 text-[#444746] shrink-0" />
            )}
          </button>

          {expanded && (
            <div className="border-t border-[#e8eaed] px-4 py-4 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[13.5px] font-medium text-[#1f1f1f]">UPI transaction ID</p>
                  <p className="text-[13.5px] text-[#5f6368] tabular-nums mt-0.5">
                    {transaction.upiTxnId}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('UPI transaction ID', transaction.upiTxnId)}
                  className="p-1.5 rounded-full hover:bg-[#f1f3f4] text-[#5f6368]"
                  aria-label="Copy UPI transaction ID"
                >
                  {copiedField === 'UPI transaction ID' ? (
                    <Check className="w-4 h-4 text-[#188038]" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>

              <div>
                <p className="text-[13.5px] font-medium text-[#1f1f1f]">
                  To: {transaction.recipientName}
                </p>
                <p className="text-[13.5px] text-[#5f6368] mt-0.5">
                  {maskUpiHandle(transaction.upiId)} on {transaction.provider}
                </p>
              </div>

              <div>
                <p className="text-[13.5px] font-medium text-[#1f1f1f]">
                  From: {transaction.senderName || 'Account Holder'} ({transaction.bankName})
                </p>
                <p className="text-[13.5px] text-[#5f6368] mt-0.5">
                  {maskUpiHandle(transaction.senderUpiHandle || 'user@okaxis')} on Google Pay
                </p>
              </div>

              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[13.5px] font-medium text-[#1f1f1f]">Google transaction ID</p>
                  <p className="text-[13.5px] text-[#5f6368] mt-0.5">
                    {transaction.googleTxnId}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('Google transaction ID', transaction.googleTxnId)}
                  className="p-1.5 rounded-full hover:bg-[#f1f3f4] text-[#5f6368]"
                  aria-label="Copy Google transaction ID"
                >
                  {copiedField === 'Google transaction ID' ? (
                    <Check className="w-4 h-4 text-[#188038]" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>

              {transaction.note && (
                <div>
                  <p className="text-[13.5px] font-medium text-[#1f1f1f]">Note</p>
                  <p className="text-[13.5px] text-[#5f6368] mt-0.5">{transaction.note}</p>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-5">
          <PoweredByUpi compact />
        </div>
      </main>

      <footer className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white px-4 py-3 border-t border-[#f1f3f4] flex items-center gap-2 overflow-x-auto no-scrollbar">
        <button
          type="button"
          onClick={() => showToast('Help & dispute support opened')}
          className="h-[38px] px-3.5 rounded-[10px] border border-[#dadce0] bg-white hover:bg-[#f8f9fa] text-[#1f1f1f] text-[13px] font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <HelpCircle className="w-4 h-4 text-[#1a73e8]" strokeWidth={2} />
          <span>Having issues?</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="h-[38px] px-3.5 rounded-[10px] border border-[#dadce0] bg-white hover:bg-[#f8f9fa] text-[#1f1f1f] text-[13px] font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <Share2 className="w-4 h-4 text-[#1a73e8]" strokeWidth={2} />
          <span>Share</span>
        </button>

        <button
          type="button"
          onClick={() => showToast('Split expense group created')}
          className="h-[38px] px-3.5 rounded-[10px] border border-[#dadce0] bg-white hover:bg-[#f8f9fa] text-[#1f1f1f] text-[13px] font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <Users className="w-4 h-4 text-[#1a73e8]" strokeWidth={2} />
          <span>Split expense</span>
        </button>
      </footer>

      {toastMsg && (
        <div className="fixed bottom-16 left-1/2 -translate-x-1/2 z-50 bg-[#202124] text-white text-[13px] px-4 py-2 rounded-full shadow-xl whitespace-nowrap">
          {toastMsg}
        </div>
      )}
    </div>
  );
};
