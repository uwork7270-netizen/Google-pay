import React, { useState } from 'react';
import {
  Search,
  ChevronRight,
  Clock,
  Landmark,
  Wallet,
  IndianRupee,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  X,
  Copy,
  Check,
  Sparkles,
  Plus,
  Trash2,
  Camera,
  Pencil,
  FileSpreadsheet,
} from 'lucide-react';
import {
  BankAccount,
  BottomTab,
  Contact,
  DEFAULT_RECIPIENT,
  formatINR,
  formatShortTxDate,
  QUICK_CONTACTS,
  Transaction,
  UserProfile,
} from '../types';
import { BankLogoCard, PoweredByUpi, StreetHeaderIllustration } from './Illustrations';
import {
  GPayBankOutlineIcon,
  GPayBankSolidIcon,
  GPayBankTransferIcon,
  GPayBroadbandIcon,
  GPayCibilGaugeIcon,
  GPayDthTvIcon,
  GPayElectricityIcon,
  GPayFastagIcon,
  GPayFlexCardIcon,
  GPayGooglePlayIcon,
  GPayHistoryClockIcon,
  GPayHomeFilledIcon,
  GPayHomeOutlineIcon,
  GPayMobileBoltIcon,
  GPayMobileRechargeActionIcon,
  GPayOffersBadgeIcon,
  GPayPayAnyoneIcon,
  GPayPersonalLoanIcon,
  GPayPostpaidIcon,
  GPayReferralsMailIcon,
  GPayRewardsTrophyIcon,
  GPayScanQrIcon,
  GPaySelfTransferIcon,
  GPayTickAndEarnArt,
  GPayUpiLiteRocketIcon,
} from './GPayIcons';

interface HomeScreenProps {
  activeTab: BottomTab;
  onChangeTab: (tab: BottomTab) => void;
  banks: BankAccount[];
  transactions: Transaction[];
  upiLiteActive: boolean;
  onToggleUpiLite: () => void;
  onOpenScanner: () => void;
  onOpenCheckBalance: () => void;
  onOpenTransactions: () => void;
  onPayContact: (contact: Contact, presetAmount?: string, presetNote?: string) => void;
  onOpenPayAnyone: () => void;
  onOpenBankTransfer: () => void;
  onOpenMobileRecharge: () => void;
  onSelectTransaction: (tx: Transaction) => void;
  onOpenAddBank: () => void;
  onDeleteBank: (bankId: string) => void;
  onCheckSpecificBank: (bank: BankAccount) => void;
  userProfile: UserProfile;
  onUpdateProfile: (profile: UserProfile) => void;
  onResetProfile: () => void;
  onOpenGoogleSheets: () => void;
}

function compressProfilePhoto(file: File): Promise<string> {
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
        // Center-crop square avatar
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

export const HomeScreen: React.FC<HomeScreenProps> = ({
  activeTab,
  onChangeTab,
  banks,
  transactions,
  upiLiteActive,
  onToggleUpiLite,
  onOpenScanner,
  onOpenCheckBalance,
  onOpenTransactions,
  onPayContact,
  onOpenPayAnyone,
  onOpenBankTransfer,
  onOpenMobileRecharge,
  onSelectTransaction,
  onOpenAddBank,
  onDeleteBank,
  onCheckSpecificBank,
  userProfile,
  onUpdateProfile,
  onResetProfile,
  onOpenGoogleSheets,
}) => {
  const profilePhotoInputRef = React.useRef<HTMLInputElement | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showAllContacts, setShowAllContacts] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [draftName, setDraftName] = useState(userProfile.name);
  const [draftPhone, setDraftPhone] = useState(userProfile.phone);
  const [infoModal, setInfoModal] = useState<{
    title: string;
    subtitle: string;
    body: string;
    cta?: string;
    onCta?: () => void;
  } | null>(null);
  const [copiedUpi, setCopiedUpi] = useState(false);

  const primaryBank = banks[0];
  const profileInitial = (userProfile.name || 'U').trim().charAt(0).toUpperCase() || 'U';

  const handleProfilePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const dataUrl = await compressProfilePhoto(file);
      onUpdateProfile({ ...userProfile, photoDataUrl: dataUrl });
    } catch {
      // Ignore invalid image files
    }
  };

  const handleSaveProfileText = (e: React.FormEvent) => {
    e.preventDefault();
    const nextName = draftName.trim() || userProfile.name;
    const nextPhone = draftPhone.trim() || userProfile.phone;
    onUpdateProfile({
      ...userProfile,
      name: nextName,
      phone: nextPhone,
      upiId: '',
    });
    setEditingProfile(false);
  };

  const filteredContacts = searchQuery.trim()
    ? QUICK_CONTACTS.filter(
        (c) =>
          c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.upiId.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (c.phone && c.phone.includes(searchQuery))
      )
    : QUICK_CONTACTS;

  const visibleContacts = showAllContacts ? QUICK_CONTACTS : QUICK_CONTACTS.slice(0, 3);

  const handleBillClick = (
    billName: string,
    upiId: string,
    presetAmount: string,
    avatarLetter: string,
    avatarBg: string
  ) => {
    onPayContact(
      {
        id: `bill-${billName.toLowerCase().replace(/\s+/g, '-')}`,
        name: billName,
        bankingName: `${billName} BBPS`,
        upiId,
        provider: 'Bharat BillPay',
        avatarLetter,
        avatarBg,
      },
      presetAmount,
      `${billName} payment`
    );
  };

  const handleCopyUpi = () => {
    const upi = primaryBank?.upiHandle || userProfile.upiId;
    navigator.clipboard?.writeText(upi).catch(() => {});
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 1800);
  };

  const totalSpent = transactions
    .filter((t) => t.type === 'sent' && t.status === 'Completed')
    .reduce((acc, t) => acc + t.amount, 0);

  return (
    <div className="relative flex flex-col min-h-full bg-white text-[#1f1f1f]">
      {/* TAB 1: HOME */}
      {activeTab === 'home' && (
        <div className="flex-1 pb-[158px]">
          {/* TOP ILLUSTRATED HEADER */}
          <div className="relative h-[218px] w-full overflow-hidden">
            <StreetHeaderIllustration />

            {/* Top Floating Search Pill & Flat Orange 'S' Avatar */}
            <div className="absolute top-0 left-0 right-0 px-4 pt-3.5 flex items-center gap-3 z-10">
              <div className="flex-1 flex items-center gap-3 h-[50px] bg-[#f4f6f9] rounded-full px-4 shadow-[0_2px_8px_rgba(0,0,0,0.09)]">
                <Search className="w-[21px] h-[21px] text-[#1f1f1f] shrink-0" strokeWidth={2.5} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Pay anyone on UPI"
                  aria-label="Pay anyone on UPI"
                  className="w-full bg-transparent text-[16px] text-[#1f1f1f] placeholder:text-[#5f6368] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="p-1 text-[#5f6368] hover:text-[#1f1f1f]"
                    aria-label="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => onChangeTab('you')}
                aria-label="Open profile"
                className="w-[38px] h-[38px] rounded-full bg-[#eb5424] text-white font-display font-medium text-[17px] flex items-center justify-center shrink-0 ring-2 ring-[#dadce0]/80 active:scale-95 transition-transform overflow-hidden"
              >
                {userProfile.photoDataUrl ? (
                  <img
                    src={userProfile.photoDataUrl}
                    alt={userProfile.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  profileInitial
                )}
              </button>
            </div>

            {/* Instant Search Results Dropdown */}
            {searchQuery.trim().length > 0 && (
              <div className="absolute top-[72px] left-4 right-4 bg-white rounded-2xl shadow-[0_12px_32px_rgba(0,0,0,0.16)] border border-[#e8eaed] z-30 max-h-[260px] overflow-y-auto">
                {filteredContacts.length > 0 ? (
                  filteredContacts.map((contact) => (
                    <button
                      key={contact.id}
                      type="button"
                      onClick={() => {
                        setSearchQuery('');
                        onPayContact(contact);
                      }}
                      className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[#f8f9fa] active:bg-[#e8f0fe] text-left transition-colors"
                    >
                      <div
                        className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold text-[15px] shrink-0"
                        style={{ backgroundColor: contact.avatarBg }}
                      >
                        {contact.avatarLetter}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[14.5px] font-medium text-[#1f1f1f] truncate">{contact.name}</p>
                        <p className="text-[12px] text-[#5f6368] truncate">{contact.upiId}</p>
                      </div>
                      <span className="text-[12.5px] font-medium text-[#1a73e8]">Pay</span>
                    </button>
                  ))
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      const q = searchQuery.trim();
                      setSearchQuery('');
                      onPayContact({
                        id: `custom-${Date.now()}`,
                        name: q.includes('@') ? q.split('@')[0] : q,
                        bankingName: q.includes('@') ? q.split('@')[0].toUpperCase() : q,
                        upiId: q.includes('@') ? q : `${q.toLowerCase().replace(/\s+/g, '')}@okaxis`,
                        provider: 'UPI Verified',
                        avatarLetter: q.charAt(0).toUpperCase(),
                        avatarBg: '#1a73e8',
                      });
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-[#f8f9fa]"
                  >
                    <div className="w-10 h-10 rounded-full bg-[#e8f0fe] text-[#1a73e8] flex items-center justify-center font-semibold">
                      ₹
                    </div>
                    <div>
                      <p className="text-[14px] font-medium text-[#1f1f1f]">Pay &ldquo;{searchQuery.trim()}&rdquo;</p>
                      <p className="text-[12px] text-[#5f6368]">Send money via UPI ID or number</p>
                    </div>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* PRIMARY 4-COLUMN QUICK ACTIONS (Exact flat #d3e3fd squircles + bold #0b57d0 icons) */}
          <section className="px-4 mt-1.5 relative z-10">
            <div className="grid grid-cols-4 gap-3">
              {[
                {
                  label: 'Scan any\nQR code',
                  icon: GPayScanQrIcon,
                  onClick: onOpenScanner,
                },
                {
                  label: 'Pay\nanyone',
                  icon: GPayPayAnyoneIcon,
                  onClick: onOpenPayAnyone,
                },
                {
                  label: 'Bank\ntransfer',
                  icon: GPayBankTransferIcon,
                  onClick: onOpenBankTransfer,
                },
                {
                  label: 'Mobile\nrecharge',
                  icon: GPayMobileRechargeActionIcon,
                  onClick: onOpenMobileRecharge,
                },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.label}
                    type="button"
                    onClick={action.onClick}
                    className="flex flex-col items-center gap-2 group active:scale-[0.95] transition-transform"
                  >
                    <div className="w-[68px] h-[68px] rounded-[20px] bg-[#d3e3fd] group-hover:bg-[#c5dafb] flex items-center justify-center text-[#0b57d0] transition-colors">
                      <Icon className="w-[29px] h-[29px]" />
                    </div>
                    <span className="text-[13.5px] leading-[1.25] font-medium text-[#1f1f1f] text-center whitespace-pre-line">
                      {action.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* HORIZONTAL PILL STRIP (Flat crisp white outlined pills) */}
          <section className="mt-5 px-4">
            <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar py-0.5">
              <button
                type="button"
                onClick={onOpenCheckBalance}
                className="flex items-center gap-3 pl-2.5 pr-5 py-2.5 rounded-full border border-[#e0e3e7] bg-white hover:bg-[#f8f9fa] active:scale-[0.97] shrink-0 transition-all"
              >
                <div className="w-[38px] h-[38px] rounded-full bg-[#edf3fe] text-[#1a73e8] flex items-center justify-center shrink-0">
                  <GPayBankSolidIcon className="w-[21px] h-[21px]" />
                </div>
                <div className="text-left leading-tight">
                  <p className="text-[12.5px] text-[#444746] whitespace-nowrap">Bank balance</p>
                  <p className="text-[14.5px] font-semibold text-[#1f1f1f] mt-0.5 whitespace-nowrap">Check</p>
                </div>
              </button>

              <button
                type="button"
                onClick={onOpenTransactions}
                className="flex items-center gap-3 pl-2.5 pr-5 py-2.5 rounded-full border border-[#e0e3e7] bg-white hover:bg-[#f8f9fa] active:scale-[0.97] shrink-0 transition-all"
              >
                <div className="w-[38px] h-[38px] rounded-full bg-[#e6f4ea] text-[#188038] flex items-center justify-center shrink-0">
                  <GPayHistoryClockIcon className="w-[21px] h-[21px]" />
                </div>
                <div className="text-left leading-tight">
                  <p className="text-[12.5px] text-[#444746] whitespace-nowrap">Transactions</p>
                  <p className="text-[14.5px] font-semibold text-[#1f1f1f] mt-0.5 whitespace-nowrap">See all</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  setInfoModal({
                    title: upiLiteActive ? 'UPI Lite is active' : 'Activate UPI Lite',
                    subtitle: 'PIN-less payments under ₹500',
                    body: upiLiteActive
                      ? 'Your UPI Lite wallet is active with unlimited ready balance for instant one-tap payments without entering your UPI PIN.'
                      : 'Activate your on-device UPI Lite wallet for superfast, PIN-free small daily payments.',
                    cta: upiLiteActive ? 'Deactivate UPI Lite' : 'Activate now',
                    onCta: () => {
                      onToggleUpiLite();
                      setInfoModal(null);
                    },
                  })
                }
                className="flex items-center gap-3 pl-2.5 pr-5 py-2.5 rounded-full border border-[#e0e3e7] bg-white hover:bg-[#f8f9fa] active:scale-[0.97] shrink-0 transition-all"
              >
                <div className="w-[38px] h-[38px] rounded-full bg-[#edf3fe] flex items-center justify-center shrink-0">
                  <GPayUpiLiteRocketIcon className="w-[22px] h-[22px]" />
                </div>
                <div className="text-left leading-tight">
                  <p className="text-[12.5px] text-[#444746] whitespace-nowrap">UPI Lite</p>
                  <p
                    className={`text-[14.5px] font-semibold mt-0.5 whitespace-nowrap ${
                      upiLiteActive ? 'text-[#188038]' : 'text-[#0b57d0]'
                    }`}
                  >
                    {upiLiteActive ? 'Active' : 'Activate'}
                  </p>
                </div>
              </button>
            </div>
          </section>

          {/* SEND MONEY SECTION */}
          <section className="mt-7 px-4">
            <h2 className="text-[22px] font-normal text-[#1f1f1f] font-display tracking-[-0.015em] mb-4">
              Send money
            </h2>
            <div className="grid grid-cols-4 gap-y-4 gap-x-2">
              {visibleContacts.slice(0, 1).map((contact) => (
                <button
                  key={contact.id}
                  type="button"
                  onClick={() => onPayContact(contact)}
                  className="flex flex-col items-center gap-2 active:scale-95 transition-transform"
                >
                  <div
                    className="w-[56px] h-[56px] rounded-full flex items-center justify-center text-white font-display font-normal text-[24px] ring-1 ring-[#dadce0]"
                    style={{ backgroundColor: contact.avatarBg }}
                  >
                    {contact.avatarLetter}
                  </div>
                  <span className="text-[13.5px] font-medium text-[#1f1f1f] text-center leading-tight line-clamp-1 max-w-[84px]">
                    {contact.name}
                  </span>
                </button>
              ))}

              <button
                type="button"
                onClick={() =>
                  onPayContact(
                    {
                      id: 'self-transfer',
                      name: 'Self transfer',
                      bankingName: `${userProfile.name} (Self Transfer)`,
                      upiId: banks[1]?.upiHandle || userProfile.upiId,
                      provider: banks[1] ? `${banks[1].name} ••${banks[1].last4}` : 'Jio Payments Bank ••7736',
                      avatarLetter: profileInitial,
                      avatarBg: '#1a73e8',
                      isSelf: true,
                    },
                    '1',
                    'Self transfer'
                  )
                }
                className="flex flex-col items-center gap-2 active:scale-95 transition-transform"
              >
                <div className="w-[56px] h-[56px] rounded-full bg-[#f3f5f8] text-[#1f1f1f] flex items-center justify-center border border-[#c4c7c5]">
                  <GPaySelfTransferIcon className="w-[24px] h-[24px]" />
                </div>
                <span className="text-[13.5px] font-medium text-[#1f1f1f] text-center leading-tight">
                  Self transfer
                </span>
              </button>

              {visibleContacts.slice(1).map((contact) => (
                <button
                  key={contact.id}
                  type="button"
                  onClick={() => onPayContact(contact)}
                  className="flex flex-col items-center gap-2 active:scale-95 transition-transform"
                >
                  <div
                    className="w-[56px] h-[56px] rounded-full flex items-center justify-center text-white font-display font-normal text-[23px] ring-1 ring-[#dadce0]"
                    style={{ backgroundColor: contact.avatarBg }}
                  >
                    {contact.avatarLetter}
                  </div>
                  <span className="text-[13.5px] font-medium text-[#1f1f1f] text-center leading-tight line-clamp-1 max-w-[84px]">
                    {contact.name}
                  </span>
                </button>
              ))}

              <button
                type="button"
                onClick={() => setShowAllContacts((prev) => !prev)}
                className="flex flex-col items-center gap-2 active:scale-95 transition-transform"
              >
                <div className="w-[56px] h-[56px] rounded-full border border-[#c4c7c5] bg-white text-[#444746] flex items-center justify-center">
                  {showAllContacts ? (
                    <ChevronUp className="w-6 h-6" strokeWidth={2.2} />
                  ) : (
                    <ChevronDown className="w-6 h-6" strokeWidth={2.2} />
                  )}
                </div>
                <span className="text-[13.5px] font-medium text-[#1f1f1f] text-center leading-tight">
                  {showAllContacts ? 'Less' : 'More'}
                </span>
              </button>
            </div>
          </section>

          {/* BILLS & RECHARGES SECTION (Flat #edf1f7 circles + bold dark icons) */}
          <section className="mt-8 px-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[22px] font-normal text-[#1f1f1f] font-display tracking-[-0.015em]">
                Bills &amp; recharges
              </h2>
              <button
                type="button"
                onClick={onOpenMobileRecharge}
                className="flex items-center gap-1 text-[14.5px] font-medium text-[#0b57d0] py-1 px-1.5 rounded-lg hover:bg-[#e8f0fe]/60 transition-colors"
              >
                <span>Manage</span>
                <ChevronRight className="w-4 h-4" strokeWidth={2.3} />
              </button>
            </div>

            <div className="grid grid-cols-4 gap-y-5 gap-x-2">
              {[
                {
                  name: 'Jio Prepaid',
                  customBadge: 'Jio',
                  bg: 'bg-[#0f49b5] text-white ring-2 ring-inset ring-white border border-[#d2d7de]',
                  onClick: onOpenMobileRecharge,
                },
                {
                  name: 'Mobile\nrecharge',
                  icon: GPayMobileBoltIcon,
                  bg: 'bg-[#edf1f7] text-[#1f1f1f]',
                  onClick: onOpenMobileRecharge,
                },
                {
                  name: 'DTH / Cable\nTV',
                  icon: GPayDthTvIcon,
                  bg: 'bg-[#edf1f7] text-[#1f1f1f]',
                  onClick: () => handleBillClick('Tata Play DTH', 'tataplay@hdfcbank', '350', 'T', '#1a73e8'),
                },
                {
                  name: 'Electricity',
                  icon: GPayElectricityIcon,
                  bg: 'bg-[#edf1f7] text-[#1f1f1f]',
                  onClick: () => handleBillClick('Electricity Bill', 'bsesbill@hdfcbank', '1280', 'E', '#f57c00'),
                },
                {
                  name: 'FASTag\nrecharge',
                  icon: GPayFastagIcon,
                  bg: 'bg-[#edf1f7] text-[#1f1f1f]',
                  onClick: () => handleBillClick('FASTag Recharge', 'fastag@icici', '500', 'F', '#00897b'),
                },
                {
                  name: 'Postpaid\nmobile',
                  icon: GPayPostpaidIcon,
                  bg: 'bg-[#edf1f7] text-[#1f1f1f]',
                  onClick: () => handleBillClick('Postpaid Mobile', 'airtelpostpaid@okaxis', '599', 'P', '#d93025'),
                },
                {
                  name: 'Broadband /\nLandline',
                  icon: GPayBroadbandIcon,
                  bg: 'bg-[#edf1f7] text-[#1f1f1f]',
                  onClick: () => handleBillClick('JioFiber Broadband', 'jiofiber@icici', '824', 'B', '#1a73e8'),
                },
                {
                  name: 'Google Play',
                  icon: GPayGooglePlayIcon,
                  bg: 'bg-[#edf1f7] text-[#1f1f1f]',
                  onClick: () => handleBillClick('Google Play Recharge', 'googleplay@okhdfcbank', '160', 'G', '#188038'),
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={item.onClick}
                    className="flex flex-col items-center gap-2 active:scale-95 transition-transform"
                  >
                    <div
                      className={`w-[56px] h-[56px] rounded-full flex items-center justify-center ${item.bg}`}
                    >
                      {item.customBadge ? (
                        <span className="font-display font-bold text-[19px] tracking-tight">
                          {item.customBadge}
                        </span>
                      ) : (
                        Icon && <Icon className="w-[26px] h-[26px]" />
                      )}
                    </div>
                    <span className="text-[13px] font-medium text-[#1f1f1f] text-center leading-[1.25] whitespace-pre-line">
                      {item.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* CREDIT CARDS & LOANS (Flat #edf1f7 circles + bold dark icons) */}
          <section className="mt-8 px-4">
            <h2 className="text-[22px] font-normal text-[#1f1f1f] font-display tracking-[-0.015em] mb-4">
              Credit cards &amp; loans
            </h2>
            <div className="grid grid-cols-4 gap-x-2">
              <button
                type="button"
                onClick={() =>
                  setInfoModal({
                    title: 'Flex credit card',
                    subtitle: 'RuPay credit card on UPI',
                    body: 'Link a RuPay credit card to scan & pay merchants across India and earn up to 2% cashback on everyday UPI spends.',
                    cta: 'Got it',
                    onCta: () => setInfoModal(null),
                  })
                }
                className="flex flex-col items-center gap-2 active:scale-95 transition-transform"
              >
                <div className="w-[56px] h-[56px] rounded-full bg-[#edf1f7] text-[#1f1f1f] flex items-center justify-center">
                  <GPayFlexCardIcon className="w-[27px] h-[27px]" />
                </div>
                <span className="text-[13px] font-medium text-[#1f1f1f] text-center leading-[1.25]">
                  Flex credit
                  <br />
                  card
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setInfoModal({
                    title: 'Personal loan',
                    subtitle: 'Paperless instant disbursal',
                    body: 'Check pre-approved personal loan offers starting at 10.99% p.a. with flexible tenure from 6 to 48 months.',
                    cta: 'Close',
                    onCta: () => setInfoModal(null),
                  })
                }
                className="flex flex-col items-center gap-2 active:scale-95 transition-transform"
              >
                <div className="w-[56px] h-[56px] rounded-full bg-[#edf1f7] text-[#1f1f1f] flex items-center justify-center">
                  <GPayPersonalLoanIcon className="w-[26px] h-[26px]" />
                </div>
                <span className="text-[13px] font-medium text-[#1f1f1f] text-center leading-[1.25]">
                  Personal
                  <br />
                  loan
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setInfoModal({
                    title: 'Your CIBIL score',
                    subtitle: 'Free credit health report',
                    body: 'Your estimated credit health is 782 (Excellent). Checking your score on Google Pay never impacts your CIBIL score.',
                    cta: 'Done',
                    onCta: () => setInfoModal(null),
                  })
                }
                className="flex flex-col items-center gap-2 active:scale-95 transition-transform"
              >
                <div className="relative w-[56px] h-[56px] rounded-full bg-[#edf1f7] text-[#1f1f1f] flex items-center justify-center">
                  <GPayCibilGaugeIcon className="w-[26px] h-[26px] -mt-1" />
                  <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 bg-[#c4eed0] text-[#072711] text-[11px] font-semibold px-2.5 py-[1px] rounded-full leading-tight ring-2 ring-white">
                    Free
                  </span>
                </div>
                <span className="text-[13px] font-medium text-[#1f1f1f] text-center leading-[1.25] mt-0.5">
                  CIBIL score
                </span>
              </button>
            </div>
          </section>

          {/* OFFERS & REWARDS (Exact flat pastel circles + Tick & Earn art) */}
          <section className="mt-8 px-4">
            <h2 className="text-[22px] font-normal text-[#1f1f1f] font-display tracking-[-0.015em] mb-4">
              Offers &amp; rewards
            </h2>
            <div className="grid grid-cols-4 gap-x-2">
              {[
                {
                  name: 'Rewards',
                  icon: GPayRewardsTrophyIcon,
                  bg: 'bg-[#fcefd4] text-[#704c00]',
                  title: 'Total rewards earned: ₹148',
                  subtitle: '2 scratch cards unlocked',
                  body: 'Keep paying friends and local merchants on UPI to unlock cashback scratch cards and vouchers.',
                },
                {
                  name: 'Offers',
                  icon: GPayOffersBadgeIcon,
                  bg: 'bg-[#f6e4fb] text-[#6b1d7a]',
                  title: 'Active UPI offers',
                  subtitle: 'Cashback & merchant deals',
                  body: 'Get flat ₹20 cashback on your next Jio Prepaid recharge of ₹299 or above via any linked bank.',
                },
                {
                  name: 'Referrals',
                  icon: GPayReferralsMailIcon,
                  bg: 'bg-[#dff3fa] text-[#004f66]',
                  title: 'Invite friends to Google Pay',
                  subtitle: 'Earn ₹201 per referral',
                  body: 'Share your referral link. When your friend makes their first UPI payment, you earn ₹201 directly to your bank.',
                },
                {
                  name: 'Tick & Earn',
                  customArt: true,
                  bg: '',
                  title: 'Tick & Earn cashback',
                  subtitle: 'Complete daily UPI ticks',
                  body: 'Make 5 quick UPI payments this week to fill your Tick & Earn board and unlock assured cashback up to ₹100.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() =>
                      setInfoModal({
                        title: item.title,
                        subtitle: item.subtitle,
                        body: item.body,
                        cta: 'Okay',
                        onCta: () => setInfoModal(null),
                      })
                    }
                    className="flex flex-col items-center gap-2 active:scale-95 transition-transform"
                  >
                    {item.customArt ? (
                      <GPayTickAndEarnArt className="w-[56px] h-[56px]" />
                    ) : (
                      <div className={`w-[56px] h-[56px] rounded-full flex items-center justify-center ${item.bg}`}>
                        {Icon && <Icon className="w-[26px] h-[26px]" />}
                      </div>
                    )}
                    <span className="text-[13px] font-medium text-[#1f1f1f] text-center leading-[1.25]">
                      {item.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* MANAGE YOUR MONEY (Bold #0b57d0 icons matching Screenshot 1) */}
          <section className="mt-8 px-4">
            <h2 className="text-[22px] font-normal text-[#1f1f1f] font-display tracking-[-0.015em] mb-3">
              Manage your money
            </h2>
            <div className="space-y-1">
              <button
                type="button"
                onClick={onOpenTransactions}
                className="w-full flex items-center justify-between py-3.5 px-1 hover:bg-[#f8f9fa] active:bg-[#e8f0fe]/50 rounded-xl transition-colors text-left"
              >
                <div className="flex items-center gap-4">
                  <GPayHistoryClockIcon className="w-[24px] h-[24px] text-[#0b57d0]" />
                  <span className="text-[16px] font-medium text-[#1f1f1f]">See transaction history</span>
                </div>
                <ChevronRight className="w-5 h-5 text-[#1f1f1f]" strokeWidth={2.2} />
              </button>

              <button
                type="button"
                onClick={onOpenCheckBalance}
                className="w-full flex items-center justify-between py-3.5 px-1 hover:bg-[#f8f9fa] active:bg-[#e8f0fe]/50 rounded-xl transition-colors text-left"
              >
                <div className="flex items-center gap-4">
                  <GPayBankOutlineIcon className="w-[24px] h-[24px] text-[#0b57d0]" />
                  <span className="text-[16px] font-medium text-[#1f1f1f]">Check bank balance</span>
                </div>
                <ChevronRight className="w-5 h-5 text-[#1f1f1f]" strokeWidth={2.2} />
              </button>

              <button
                type="button"
                onClick={onOpenGoogleSheets}
                className="w-full flex items-center justify-between py-3.5 px-1 hover:bg-[#f8f9fa] active:bg-[#e8f0fe]/50 rounded-xl transition-colors text-left"
              >
                <div className="flex items-center gap-4">
                  <FileSpreadsheet className="w-[23px] h-[23px] text-[#188038]" strokeWidth={2.2} />
                  <span className="text-[16px] font-medium text-[#1f1f1f]">Sync with Google Sheets</span>
                </div>
                <ChevronRight className="w-5 h-5 text-[#1f1f1f]" strokeWidth={2.2} />
              </button>
            </div>
          </section>

          <div className="mt-7 mb-2">
            <PoweredByUpi compact />
          </div>
        </div>
      )}

      {/* TAB 2: MONEY (Manage Unlimited Bank Accounts + Add / Delete) */}
      {activeTab === 'money' && (
        <div className="flex-1 pb-[158px] px-4 pt-5">
          <div className="flex items-center justify-between mb-5">
            <h1 className="text-[24px] font-normal text-[#1f1f1f] font-display">Money</h1>
            <button
              type="button"
              onClick={onOpenAddBank}
              className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[#0b57d0] px-3.5 py-1.5 rounded-full bg-[#e8f0fe] hover:bg-[#d3e3fd] active:scale-95 transition-all"
            >
              <Plus className="w-4 h-4" strokeWidth={2.4} />
              <span>Add bank</span>
            </button>
          </div>

          <div className="rounded-[20px] bg-gradient-to-b from-[#f8faff] to-[#f1f5fc] border border-[#e3eaf5] shadow-[0_4px_14px_rgba(15,23,42,0.05)] p-4 mb-5">
            <p className="text-[13px] text-[#5f6368]">Your INR spends in the last 6 months</p>
            <p className="text-[28px] font-semibold text-[#1f1f1f] font-display tabular-nums mt-1">
              ₹{formatINR(totalSpent)}
            </p>
            <div className="mt-3 flex items-center justify-between">
              <button
                type="button"
                onClick={onOpenTransactions}
                className="text-[13.5px] font-medium text-[#0b57d0] flex items-center gap-1"
              >
                <span>See transaction history</span>
                <ChevronRight className="w-4 h-4" />
              </button>
              <span className="text-[12px] font-medium text-[#188038]">Unlimited funds active</span>
            </div>
          </div>

          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[16px] font-medium text-[#1f1f1f]">
              Bank accounts ({banks.length})
            </h2>
            <button
              type="button"
              onClick={onOpenCheckBalance}
              className="text-[13px] font-medium text-[#0b57d0]"
            >
              Check all
            </button>
          </div>

          <div className="space-y-2.5 mb-6">
            {banks.map((bank) => (
              <div
                key={bank.id}
                className="flex items-center justify-between p-3 rounded-2xl border border-[#e6eaf0] bg-white shadow-[0_3px_10px_rgba(15,23,42,0.04)] gap-2"
              >
                <button
                  type="button"
                  onClick={() => onCheckSpecificBank(bank)}
                  className="flex-1 flex items-center gap-3.5 min-w-0 text-left"
                >
                  <BankLogoCard
                    brand={bank.brand}
                    bankName={bank.name}
                    customLogoDataUrl={bank.customLogoDataUrl}
                    className="w-[62px] h-[40px]"
                  />
                  <div className="min-w-0">
                    <p className="text-[14.5px] font-medium text-[#1f1f1f] truncate">
                      {bank.name} {bank.last4}
                    </p>
                    <p className="text-[12px] text-[#5f6368] truncate">
                      {bank.accountHolderName} • {bank.upiHandle}
                    </p>
                  </div>
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onCheckSpecificBank(bank)}
                    className="px-2.5 py-1.5 rounded-full text-[12.5px] font-medium text-[#0b57d0] hover:bg-[#e8f0fe]"
                  >
                    Check
                  </button>
                  {banks.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeleteBank(bank.id)}
                      aria-label={`Delete ${bank.name}`}
                      className="w-9 h-9 rounded-full flex items-center justify-center text-[#5f6368] hover:text-[#d93025] hover:bg-[#fce8e6] transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[16px] font-medium text-[#1f1f1f]">Recent transactions</h2>
            <button
              type="button"
              onClick={onOpenTransactions}
              className="text-[13px] font-medium text-[#0b57d0]"
            >
              See all
            </button>
          </div>
          <div className="divide-y divide-[#f1f3f4]">
            {transactions.slice(0, 4).map((tx) => (
              <button
                key={tx.id}
                type="button"
                onClick={() => onSelectTransaction(tx)}
                className="w-full flex items-center justify-between py-3 hover:bg-[#f8f9fa] rounded-xl px-1 transition-colors text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold text-[15px] shrink-0"
                    style={{ backgroundColor: tx.avatarBg }}
                  >
                    {tx.avatarLetter}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[14.5px] font-medium text-[#1f1f1f] truncate">{tx.recipientName}</p>
                    <p className="text-[12px] text-[#5f6368] tabular-nums">{formatShortTxDate(tx.timestamp)}</p>
                  </div>
                </div>
                <span
                  className={`text-[15px] font-medium tabular-nums shrink-0 ${
                    tx.type === 'received' ? 'text-[#188038]' : 'text-[#1f1f1f]'
                  }`}
                >
                  {tx.type === 'received' ? '+' : ''}₹{formatINR(tx.amount)}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: YOU (with Custom Profile Photo/Logo Upload & Edit) */}
      {activeTab === 'you' && (
        <div className="flex-1 pb-[158px] px-4 pt-5">
          <input
            ref={profilePhotoInputRef}
            type="file"
            accept="image/*"
            onChange={handleProfilePhotoChange}
            className="hidden"
            aria-label="Upload profile photo"
          />

          <div className="flex items-start justify-between gap-3 mb-5">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h1 className="text-[22px] font-medium text-[#1f1f1f] font-display truncate">
                  {userProfile.name}
                </h1>
                <button
                  type="button"
                  onClick={() => {
                    setDraftName(userProfile.name);
                    setDraftPhone(userProfile.phone);
                    setEditingProfile((prev) => !prev);
                  }}
                  aria-label="Edit profile name"
                  className="w-7 h-7 rounded-full hover:bg-[#f0f4f9] flex items-center justify-center text-[#5f6368]"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-[13.5px] text-[#5f6368] mt-0.5">{userProfile.phone}</p>
              <button
                type="button"
                onClick={handleCopyUpi}
                className="mt-1.5 inline-flex items-center gap-1.5 text-[12.5px] text-[#444746] bg-[#f0f4f9] px-2.5 py-1 rounded-full max-w-full"
              >
                <span className="truncate">
                  UPI ID: {primaryBank?.upiHandle || userProfile.upiId}
                </span>
                {copiedUpi ? (
                  <Check className="w-3.5 h-3.5 text-[#188038] shrink-0" />
                ) : (
                  <Copy className="w-3.5 h-3.5 text-[#5f6368] shrink-0" />
                )}
              </button>
            </div>

            {/* Clickable Profile Avatar with Camera Badge to Upload Own Photo/Logo */}
            <div className="flex flex-col items-center shrink-0">
              <button
                type="button"
                onClick={() => profilePhotoInputRef.current?.click()}
                aria-label="Upload profile photo or logo"
                className="relative group"
              >
                <div className="w-[66px] h-[66px] rounded-full bg-gradient-to-b from-[#f46418] to-[#d94800] text-white font-display font-semibold text-[26px] flex items-center justify-center shadow-md overflow-hidden ring-2 ring-[#e8f0fe]">
                  {userProfile.photoDataUrl ? (
                    <img
                      src={userProfile.photoDataUrl}
                      alt={userProfile.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    profileInitial
                  )}
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-6 h-6 rounded-full bg-[#1a73e8] text-white flex items-center justify-center ring-2 ring-white shadow-sm">
                  <Camera className="w-3.5 h-3.5" />
                </span>
              </button>
              <div className="flex items-center gap-2 mt-1.5">
                <button
                  type="button"
                  onClick={() => profilePhotoInputRef.current?.click()}
                  className="text-[11.5px] font-medium text-[#1a73e8]"
                >
                  {userProfile.photoDataUrl ? 'Change' : 'Add photo'}
                </button>
                {userProfile.photoDataUrl && (
                  <button
                    type="button"
                    onClick={() => onUpdateProfile({ ...userProfile, photoDataUrl: undefined })}
                    className="text-[11.5px] font-medium text-[#5f6368] hover:text-[#d93025]"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Inline Profile Name/Phone Editor */}
          {editingProfile && (
            <form
              onSubmit={handleSaveProfileText}
              className="mb-5 p-4 rounded-2xl bg-[#f8f9fc] border border-[#e3eaf5] space-y-3"
            >
              <div>
                <label className="block text-[12px] font-medium text-[#5f6368] mb-1">Your name</label>
                <input
                  type="text"
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  className="w-full h-10 rounded-xl border border-[#c4c7c5] bg-white px-3 text-[14px] focus:outline-none focus:border-[#1a73e8]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#5f6368] mb-1">Phone number</label>
                <input
                  type="text"
                  value={draftPhone}
                  onChange={(e) => setDraftPhone(e.target.value)}
                  className="w-full h-10 rounded-xl border border-[#c4c7c5] bg-white px-3 text-[14px] focus:outline-none focus:border-[#1a73e8]"
                />
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingProfile(false)}
                  className="px-4 py-1.5 rounded-full text-[13px] font-medium text-[#5f6368] hover:bg-[#e8eaed]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-full text-[13px] font-medium bg-[#1a73e8] text-white"
                >
                  Save
                </button>
              </div>
            </form>
          )}

          <div className="rounded-[24px] bg-[#f8f9fc] border border-[#e8eaed] p-5 flex flex-col items-center mb-5 shadow-[0_4px_14px_rgba(15,23,42,0.04)]">
            <div className="bg-white p-4 rounded-2xl border border-[#e8eaed] shadow-xs">
              <svg viewBox="0 0 120 120" className="w-[144px] h-[144px]" fill="#1f1f1f" aria-label="Your UPI QR code">
                <rect x="6" y="6" width="32" height="32" rx="4" fill="none" stroke="#1f1f1f" strokeWidth="6" />
                <rect x="15" y="15" width="14" height="14" rx="2" />
                <rect x="82" y="6" width="32" height="32" rx="4" fill="none" stroke="#1f1f1f" strokeWidth="6" />
                <rect x="91" y="15" width="14" height="14" rx="2" />
                <rect x="6" y="82" width="32" height="32" rx="4" fill="none" stroke="#1f1f1f" strokeWidth="6" />
                <rect x="15" y="91" width="14" height="14" rx="2" />
                <rect x="48" y="8" width="8" height="8" rx="1.5" />
                <rect x="62" y="8" width="8" height="16" rx="1.5" />
                <rect x="48" y="24" width="16" height="8" rx="1.5" />
                <rect x="8" y="48" width="16" height="8" rx="1.5" />
                <rect x="32" y="48" width="8" height="24" rx="1.5" />
                <rect x="8" y="64" width="16" height="8" rx="1.5" />
                <rect x="48" y="48" width="24" height="24" rx="6" fill="#1a73e8" />
                <text x="60" y="64" textAnchor="middle" fill="#ffffff" fontSize="13" fontWeight="700">₹</text>
                <rect x="82" y="48" width="14" height="8" rx="1.5" />
                <rect x="104" y="48" width="8" height="24" rx="1.5" />
                <rect x="82" y="64" width="14" height="8" rx="1.5" />
                <rect x="48" y="82" width="8" height="14" rx="1.5" />
                <rect x="64" y="82" width="10" height="10" rx="1.5" />
                <rect x="82" y="82" width="14" height="14" rx="1.5" />
                <rect x="104" y="82" width="8" height="14" rx="1.5" />
                <rect x="48" y="104" width="24" height="8" rx="1.5" />
                <rect x="82" y="104" width="30" height="8" rx="1.5" />
              </svg>
            </div>
            <p className="text-[13px] font-medium text-[#1f1f1f] mt-3">Scan to pay with any UPI app</p>
            <p className="text-[12px] text-[#5f6368] mt-0.5">
              {primaryBank ? `${primaryBank.name} ••••${primaryBank.last4}` : 'Slice Small Finance Bank ••••3100'}
            </p>
          </div>

          <div className="space-y-1">
            <button
              type="button"
              onClick={onOpenCheckBalance}
              className="w-full flex items-center justify-between py-3.5 px-2 rounded-xl hover:bg-[#f8f9fa]"
            >
              <div className="flex items-center gap-3.5">
                <Landmark className="w-6 h-6 text-[#0b57d0]" />
                <div className="text-left">
                  <p className="text-[15px] font-medium text-[#1f1f1f]">Manage bank accounts</p>
                  <p className="text-[12px] text-[#5f6368]">{banks.length} accounts linked (SBI, HDFC &amp; more)</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[#5f6368]" />
            </button>
            <button
              type="button"
              onClick={onOpenAddBank}
              className="w-full flex items-center justify-between py-3.5 px-2 rounded-xl hover:bg-[#f8f9fa]"
            >
              <div className="flex items-center gap-3.5">
                <Plus className="w-6 h-6 text-[#0b57d0]" />
                <div className="text-left">
                  <p className="text-[15px] font-medium text-[#1f1f1f]">Add new bank account</p>
                  <p className="text-[12px] text-[#5f6368]">Upload logo, bank name, account name &amp; UPI ID</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[#5f6368]" />
            </button>
            <button
              type="button"
              onClick={onOpenTransactions}
              className="w-full flex items-center justify-between py-3.5 px-2 rounded-xl hover:bg-[#f8f9fa]"
            >
              <div className="flex items-center gap-3.5">
                <Clock className="w-6 h-6 text-[#0b57d0]" />
                <div className="text-left">
                  <p className="text-[15px] font-medium text-[#1f1f1f]">Transaction history</p>
                  <p className="text-[12px] text-[#5f6368]">{transactions.length} payments recorded</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[#5f6368]" />
            </button>
            <button
              type="button"
              onClick={() => onPayContact(DEFAULT_RECIPIENT)}
              className="w-full flex items-center justify-between py-3.5 px-2 rounded-xl hover:bg-[#f8f9fa]"
            >
              <div className="flex items-center gap-3.5">
                <Wallet className="w-6 h-6 text-[#0b57d0]" />
                <div className="text-left">
                  <p className="text-[15px] font-medium text-[#1f1f1f]">Quick test payment</p>
                  <p className="text-[12px] text-[#5f6368]">
                    Pay {DEFAULT_RECIPIENT.name} ({DEFAULT_RECIPIENT.upiId})
                  </p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[#5f6368]" />
            </button>
            <button
              type="button"
              onClick={onOpenGoogleSheets}
              className="w-full flex items-center justify-between py-3.5 px-2 rounded-xl hover:bg-[#f8f9fa]"
            >
              <div className="flex items-center gap-3.5">
                <FileSpreadsheet className="w-6 h-6 text-[#188038]" />
                <div className="text-left">
                  <p className="text-[15px] font-medium text-[#1f1f1f]">Google Sheets sync</p>
                  <p className="text-[12px] text-[#5f6368]">Export &amp; browse your transaction spreadsheets</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[#5f6368]" />
            </button>
            <button
              type="button"
              onClick={onResetProfile}
              className="w-full flex items-center justify-between py-3.5 px-2 rounded-xl hover:bg-[#f8f9fa]"
            >
              <div className="flex items-center gap-3.5">
                <Pencil className="w-6 h-6 text-[#0b57d0]" />
                <div className="text-left">
                  <p className="text-[15px] font-medium text-[#1f1f1f]">Switch / Reset local profile</p>
                  <p className="text-[12px] text-[#5f6368]">Enter a new name &amp; number on this device</p>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-[#5f6368]" />
            </button>
          </div>
        </div>
      )}

      {/* FLOATING "Scan QR" FLAT EXTENDED FAB + FIXED 3-TAB BOTTOM NAV */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-30 pointer-events-none">
        <div className="flex justify-center pb-3 pointer-events-none">
          <button
            type="button"
            onClick={onOpenScanner}
            className="pointer-events-auto flex items-center gap-2.5 px-5 py-3.5 rounded-[18px] bg-[#d3e3fd] hover:bg-[#c5dafb] active:scale-95 text-[#0b57d0] shadow-[0_4px_12px_rgba(0,0,0,0.14)] transition-all"
          >
            <GPayScanQrIcon className="w-[23px] h-[23px] text-[#0b57d0]" />
            <span className="text-[15.5px] font-semibold tracking-[-0.01em] font-display text-[#0b57d0]">
              Scan QR
            </span>
          </button>
        </div>

        {/* Fixed 3-Tab Bottom Navigation Bar (Flat #f0f4fa + bold icons + orange 'S' avatar) */}
        <nav
          aria-label="Primary navigation"
          className="pointer-events-auto bg-[#f0f4fa] border-t border-[#e6ebf4] px-4 pt-2 pb-3 grid grid-cols-3 items-center"
        >
          <button
            type="button"
            onClick={() => onChangeTab('home')}
            className="flex flex-col items-center gap-1 py-0.5"
          >
            <div
              className={`w-16 h-[32px] rounded-full flex items-center justify-center transition-colors ${
                activeTab === 'home' ? 'bg-[#c2e7ff] text-[#001d35]' : 'text-[#444746]'
              }`}
            >
              {activeTab === 'home' ? (
                <GPayHomeFilledIcon className="w-[22px] h-[22px]" />
              ) : (
                <GPayHomeOutlineIcon className="w-[22px] h-[22px]" />
              )}
            </div>
            <span
              className={`text-[12.5px] leading-none ${
                activeTab === 'home' ? 'font-semibold text-[#1f1f1f]' : 'font-medium text-[#444746]'
              }`}
            >
              Home
            </span>
          </button>

          <button
            type="button"
            onClick={() => onChangeTab('money')}
            className="flex flex-col items-center gap-1 py-0.5"
          >
            <div
              className={`w-16 h-[32px] rounded-full flex items-center justify-center transition-colors ${
                activeTab === 'money' ? 'bg-[#c2e7ff] text-[#001d35]' : 'text-[#444746]'
              }`}
            >
              <div
                className={`w-[24px] h-[24px] rounded-full border-[2.1px] flex items-center justify-center ${
                  activeTab === 'money' ? 'border-[#001d35]' : 'border-[#444746]'
                }`}
              >
                <IndianRupee className="w-[13.5px] h-[13.5px]" strokeWidth={2.6} />
              </div>
            </div>
            <span
              className={`text-[12.5px] leading-none ${
                activeTab === 'money' ? 'font-semibold text-[#1f1f1f]' : 'font-medium text-[#444746]'
              }`}
            >
              Money
            </span>
          </button>

          <button
            type="button"
            onClick={() => onChangeTab('you')}
            className="flex flex-col items-center gap-1 py-0.5"
          >
            <div
              className={`w-16 h-[32px] rounded-full flex items-center justify-center transition-colors ${
                activeTab === 'you' ? 'bg-[#c2e7ff]' : ''
              }`}
            >
              <div
                className={`w-[26px] h-[26px] rounded-full bg-[#eb5424] text-white font-display font-medium text-[13px] flex items-center justify-center overflow-hidden ${
                  activeTab === 'you' ? 'ring-2 ring-[#0b57d0] ring-offset-1' : ''
                }`}
              >
                {userProfile.photoDataUrl ? (
                  <img
                    src={userProfile.photoDataUrl}
                    alt={userProfile.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  profileInitial
                )}
              </div>
            </div>
            <span
              className={`text-[12.5px] leading-none ${
                activeTab === 'you' ? 'font-semibold text-[#1f1f1f]' : 'font-medium text-[#444746]'
              }`}
            >
              You
            </span>
          </button>
        </nav>
      </div>

      {/* INTERACTIVE INFO / UPI LITE / REWARDS MODAL SHEET */}
      {infoModal && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end justify-center"
          onClick={() => setInfoModal(null)}
        >
          <div
            className="w-full max-w-[430px] bg-white rounded-t-[28px] px-6 pt-3 pb-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-[#dadce0] rounded-full mx-auto mb-5" />
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#1a73e8]" />
                  <h3 className="text-[19px] font-semibold text-[#1f1f1f] font-display">{infoModal.title}</h3>
                </div>
                <p className="text-[13px] text-[#5f6368] mt-0.5">{infoModal.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={() => setInfoModal(null)}
                className="w-9 h-9 rounded-full hover:bg-[#f1f3f4] flex items-center justify-center text-[#5f6368]"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-[14.5px] text-[#3c4043] leading-relaxed mt-4">{infoModal.body}</p>
            <div className="mt-6 flex items-center justify-end gap-3">
              {infoModal.onCta && (
                <button
                  type="button"
                  onClick={infoModal.onCta}
                  className="w-full h-12 rounded-full bg-[#1a73e8] hover:bg-[#1765cc] text-white font-medium text-[15px] flex items-center justify-center gap-2 active:scale-[0.98] transition-all"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{infoModal.cta || 'Continue'}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
