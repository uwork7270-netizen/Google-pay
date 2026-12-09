import React, { useState } from 'react';
import { ArrowLeft, Search, Landmark, Smartphone, CheckCircle2 } from 'lucide-react';
import { Contact, QUICK_CONTACTS } from '../types';
import { PoweredByUpi } from './Illustrations';

interface PayAnyoneScreenProps {
  onBack: () => void;
  onSelectContact: (contact: Contact) => void;
}

export const PayAnyoneScreen: React.FC<PayAnyoneScreenProps> = ({ onBack, onSelectContact }) => {
  const [query, setQuery] = useState('');

  const filtered = QUICK_CONTACTS.filter(
    (c) =>
      c.name.toLowerCase().includes(query.toLowerCase()) ||
      c.upiId.toLowerCase().includes(query.toLowerCase()) ||
      (c.phone && c.phone.includes(query))
  );

  const handlePayCustom = () => {
    const trimmed = query.trim();
    if (!trimmed) return;
    const isUpi = trimmed.includes('@');
    onSelectContact({
      id: `custom-${Date.now()}`,
      name: isUpi ? trimmed.split('@')[0] : trimmed,
      bankingName: isUpi ? trimmed.split('@')[0].toUpperCase() : trimmed,
      upiId: isUpi ? trimmed : `${trimmed.replace(/[^a-zA-Z0-9]/g, '').toLowerCase()}@okaxis`,
      provider: 'UPI Verified',
      avatarLetter: trimmed.charAt(0).toUpperCase() || 'U',
      avatarBg: '#1a73e8',
    });
  };

  return (
    <div className="flex flex-col min-h-screen bg-white text-[#1f1f1f]">
      <header className="px-3 pt-3 pb-2 flex items-center gap-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-[#f1f3f4]"
        >
          <ArrowLeft className="w-[22px] h-[22px]" />
        </button>
        <h1 className="text-[20px] font-medium font-display">Pay anyone</h1>
      </header>

      <div className="px-4 mt-1">
        <div className="flex items-center gap-2.5 h-12 rounded-full bg-[#f0f4f9] px-4">
          <Search className="w-5 h-5 text-[#5f6368]" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter phone number, name, or UPI ID"
            className="w-full bg-transparent text-[15px] text-[#1f1f1f] placeholder:text-[#5f6368] focus:outline-none"
          />
        </div>
      </div>

      <main className="flex-1 px-4 mt-5">
        <p className="text-[12.5px] font-medium text-[#5f6368] mb-2 px-1">People on UPI</p>
        <div className="divide-y divide-[#f1f3f4]">
          {filtered.map((contact) => (
            <button
              key={contact.id}
              type="button"
              onClick={() => onSelectContact(contact)}
              className="w-full flex items-center gap-3.5 py-3 px-1 hover:bg-[#f8f9fa] rounded-xl text-left"
            >
              <div
                className="w-11 h-11 rounded-full flex items-center justify-center text-white font-semibold text-[16px] shrink-0"
                style={{ backgroundColor: contact.avatarBg }}
              >
                {contact.avatarLetter}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-medium text-[#1f1f1f] truncate">{contact.name}</p>
                <p className="text-[12.5px] text-[#5f6368] truncate">
                  {contact.phone ? `${contact.phone} • ` : ''}
                  {contact.upiId}
                </p>
              </div>
            </button>
          ))}

          {query.trim() && filtered.length === 0 && (
            <button
              type="button"
              onClick={handlePayCustom}
              className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-[#e8f0fe]/60 mt-2 text-left"
            >
              <div>
                <p className="text-[15px] font-medium text-[#041e49]">Pay {query.trim()}</p>
                <p className="text-[12.5px] text-[#444746]">Continue to enter amount</p>
              </div>
              <span className="text-[13.5px] font-semibold text-[#1a73e8]">Continue</span>
            </button>
          )}
        </div>
      </main>

      <footer className="py-6">
        <PoweredByUpi compact />
      </footer>
    </div>
  );
};

interface BankTransferScreenProps {
  onBack: () => void;
  onContinue: (contact: Contact) => void;
}

export const BankTransferScreen: React.FC<BankTransferScreenProps> = ({ onBack, onContinue }) => {
  const [accountNumber, setAccountNumber] = useState('');
  const [ifsc, setIfsc] = useState('');
  const [recipientName, setRecipientName] = useState('');

  const isValid = accountNumber.trim().length >= 6 && ifsc.trim().length >= 4 && recipientName.trim().length >= 2;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isValid) return;
    const last4 = accountNumber.trim().slice(-4);
    onContinue({
      id: `bank-${Date.now()}`,
      name: recipientName.trim(),
      bankingName: recipientName.trim(),
      upiId: `${accountNumber.trim()}@${ifsc.trim().toLowerCase()}.ifsc.npci`,
      provider: `Bank A/C ••••${last4}`,
      avatarLetter: recipientName.trim().charAt(0).toUpperCase(),
      avatarBg: '#1a73e8',
    });
  };

  return (
    <div className="flex flex-col min-h-screen bg-white text-[#1f1f1f]">
      <header className="px-3 pt-3 pb-2 flex items-center gap-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-[#f1f3f4]"
        >
          <ArrowLeft className="w-[22px] h-[22px]" />
        </button>
        <h1 className="text-[20px] font-medium font-display">Bank transfer</h1>
      </header>

      <form onSubmit={handleSubmit} className="flex-1 px-5 pt-4 flex flex-col justify-between pb-7">
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#f8f9fa]">
            <Landmark className="w-5 h-5 text-[#1a73e8] shrink-0" />
            <p className="text-[13px] text-[#444746]">
              Transfer money instantly to any Indian bank account via UPI IMPS rails.
            </p>
          </div>

          <div>
            <label className="block text-[12.5px] font-medium text-[#444746] mb-1.5">Bank account number</label>
            <input
              type="text"
              inputMode="numeric"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, '').slice(0, 18))}
              placeholder="e.g. 50100293847100"
              className="w-full h-12 rounded-xl border border-[#747775] px-3.5 text-[15px] tabular-nums focus:outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8]"
            />
          </div>

          <div>
            <label className="block text-[12.5px] font-medium text-[#444746] mb-1.5">IFSC code</label>
            <input
              type="text"
              value={ifsc}
              onChange={(e) => setIfsc(e.target.value.toUpperCase().slice(0, 11))}
              placeholder="e.g. HDFC0000240"
              className="w-full h-12 rounded-xl border border-[#747775] px-3.5 text-[15px] uppercase tracking-wide focus:outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8]"
            />
          </div>

          <div>
            <label className="block text-[12.5px] font-medium text-[#444746] mb-1.5">Recipient name</label>
            <input
              type="text"
              value={recipientName}
              onChange={(e) => setRecipientName(e.target.value)}
              placeholder="Account holder full name"
              className="w-full h-12 rounded-xl border border-[#747775] px-3.5 text-[15px] focus:outline-none focus:border-[#1a73e8] focus:ring-1 focus:ring-[#1a73e8]"
            />
          </div>
        </div>

        <div className="space-y-4 pt-6">
          <button
            type="submit"
            disabled={!isValid}
            className={`w-full h-12 rounded-full font-medium text-[15px] transition-all ${
              isValid
                ? 'bg-[#1a73e8] text-white hover:bg-[#1765cc] active:scale-[0.98]'
                : 'bg-[#e8eaed] text-[#80868b] cursor-not-allowed'
            }`}
          >
            Continue
          </button>
          <PoweredByUpi compact />
        </div>
      </form>
    </div>
  );
};

interface MobileRechargeScreenProps {
  onBack: () => void;
  onSelectPlan: (contact: Contact, amount: string, note: string) => void;
}

export const MobileRechargeScreen: React.FC<MobileRechargeScreenProps> = ({ onBack, onSelectPlan }) => {
  const [mobileNumber, setMobileNumber] = useState('9876543210');

  const plans = [
    { price: '299', data: '1.5 GB/day', validity: '28 days', tag: 'Popular True 5G' },
    { price: '349', data: '2 GB/day', validity: '28 days', tag: 'Unlimited 5G' },
    { price: '666', data: '1.5 GB/day', validity: '70 days', tag: 'Best Value' },
    { price: '859', data: '2 GB/day', validity: '84 days', tag: 'Long Term' },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-white text-[#1f1f1f]">
      <header className="px-3 pt-3 pb-2 flex items-center gap-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="w-11 h-11 rounded-full flex items-center justify-center hover:bg-[#f1f3f4]"
        >
          <ArrowLeft className="w-[22px] h-[22px]" />
        </button>
        <h1 className="text-[20px] font-medium font-display">Mobile recharge</h1>
      </header>

      <main className="flex-1 px-4 pt-2 pb-8">
        <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#f0f4f9] mb-5">
          <div className="w-10 h-10 rounded-full bg-[#0f3cc9] text-white font-display font-bold text-[13px] flex items-center justify-center shrink-0">
            Jio
          </div>
          <div className="flex-1 min-w-0">
            <label className="text-[11.5px] text-[#5f6368] block">Jio Prepaid • Delhi NCR</label>
            <div className="flex items-center gap-1">
              <span className="text-[15px] font-medium text-[#1f1f1f]">+91</span>
              <input
                type="tel"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                className="w-full bg-transparent text-[15px] font-semibold text-[#1f1f1f] tabular-nums focus:outline-none"
              />
            </div>
          </div>
          <Smartphone className="w-5 h-5 text-[#1a73e8]" />
        </div>

        <h2 className="text-[15px] font-medium text-[#1f1f1f] mb-3 px-1">Recommended packs</h2>
        <div className="space-y-3">
          {plans.map((plan) => (
            <button
              key={plan.price}
              type="button"
              onClick={() =>
                onSelectPlan(
                  {
                    id: `jio-recharge-${plan.price}`,
                    name: 'Jio Prepaid',
                    bankingName: 'Reliance Jio Infocomm Ltd',
                    upiId: 'jiorecharge@icici',
                    provider: `+91 ${mobileNumber || '9876543210'}`,
                    avatarLetter: 'J',
                    avatarBg: '#0f3cc9',
                  },
                  plan.price,
                  `Jio ${plan.data} (${plan.validity})`
                )
              }
              className="w-full flex items-center justify-between p-4 rounded-2xl border border-[#e8eaed] hover:border-[#1a73e8]/50 hover:bg-[#f8f9fa] active:scale-[0.99] transition-all text-left"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[20px] font-semibold text-[#1f1f1f] font-display tabular-nums">
                    ₹{plan.price}
                  </span>
                  <span className="text-[11.5px] font-medium text-[#188038] flex items-center gap-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {plan.tag}
                  </span>
                </div>
                <p className="text-[13px] text-[#5f6368] mt-1">
                  {plan.data} · Validity {plan.validity} · Unlimited calls
                </p>
              </div>
              <span className="px-4 py-1.5 rounded-full bg-[#e8f0fe] text-[#1a73e8] text-[13px] font-semibold shrink-0">
                Select
              </span>
            </button>
          ))}
        </div>
      </main>
    </div>
  );
};
