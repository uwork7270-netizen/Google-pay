import { useEffect, useRef, useState } from 'react';
import {
  BankAccount,
  BottomTab,
  buildBanksForUser,
  buildInitialTransactionsForUser,
  buildPrimaryUpiId,
  Contact,
  DEFAULT_RECIPIENT,
  generateGoogleTxnId,
  generateUpiTxnId,
  INITIAL_BANKS,
  INITIAL_TRANSACTIONS,
  ScreenName,
  Transaction,
  UNLIMITED_BALANCE,
  UserProfile,
} from './types';
import { HomeScreen } from './components/HomeScreen';
import { QrScannerScreen } from './components/QrScannerScreen';
import {
  BalanceLoaderScreen,
  BalanceResultScreen,
  CheckBalanceScreen,
} from './components/CheckBalanceScreen';
import {
  AmountEntryScreen,
  FinalReceiptScreen,
  PaidSuccessScreen,
  PayingLoaderScreen,
  TransactionDetailsScreen,
  UpiPinScreen,
} from './components/PaymentFlow';
import { TransactionHistoryScreen } from './components/TransactionHistoryScreen';
import {
  BankTransferScreen,
  MobileRechargeScreen,
  PayAnyoneScreen,
} from './components/QuickFlowScreens';
import { AddBankModal } from './components/AddBankModal';
import { LocalProfileSetupScreen } from './components/LocalProfileSetupScreen';
import { GoogleSheetsScreen } from './components/GoogleSheetsScreen';
import { playGPayChime, preloadGPaySound } from './utils/audio';

const STORAGE_TX_KEY = 'gpay_india_transactions_v3';
const STORAGE_BANKS_KEY = 'gpay_india_banks_v3';
const STORAGE_PROFILE_KEY = 'gpay_india_profile_v2';

function loadStoredProfile(): UserProfile | null {
  try {
    const raw = localStorage.getItem(STORAGE_PROFILE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.name === 'string' && parsed.name.trim().length > 0) {
        return {
          name: parsed.name,
          phone: parsed.phone || '+91 90000 00000',
          upiId: parsed.upiId || buildPrimaryUpiId(parsed.name, parsed.phone || ''),
          photoDataUrl: parsed.photoDataUrl,
        };
      }
    }
  } catch {
    // No saved profile yet
  }
  return null;
}

function loadStoredTransactions(): Transaction[] {
  try {
    const raw = localStorage.getItem(STORAGE_TX_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Fallback to seed transactions
  }
  return INITIAL_TRANSACTIONS;
}

function loadStoredBanks(): BankAccount[] {
  try {
    const raw = localStorage.getItem(STORAGE_BANKS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((b: BankAccount) => ({
          ...b,
          balance: UNLIMITED_BALANCE,
        }));
      }
    }
  } catch {
    // Fallback to initial 4 banks (Slice, Jio, SBI, HDFC)
  }
  return INITIAL_BANKS;
}

export default function App() {
  const [screen, setScreen] = useState<ScreenName>('home');
  const [activeTab, setActiveTab] = useState<BottomTab>('home');

  const [banks, setBanks] = useState<BankAccount[]>(loadStoredBanks);
  const [transactions, setTransactions] = useState<Transaction[]>(loadStoredTransactions);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(loadStoredProfile);
  const [upiLiteActive, setUpiLiteActive] = useState(false);
  const [addBankModalOpen, setAddBankModalOpen] = useState(false);

  // Payment Flow State
  const [recipient, setRecipient] = useState<Contact>(DEFAULT_RECIPIENT);
  const [amountInput, setAmountInput] = useState<string>('1');
  const [noteInput, setNoteInput] = useState<string>('');
  const [selectedBankId, setSelectedBankId] = useState<string>(() => loadStoredBanks()[0]?.id || INITIAL_BANKS[0].id);
  const [pinMode, setPinMode] = useState<'payment' | 'balance'>('payment');
  const [activeReceipt, setActiveReceipt] = useState<Transaction | null>(null);
  const [detailsReturnScreen, setDetailsReturnScreen] = useState<ScreenName>('transactions');

  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    preloadGPaySound();
    return () => clearTimers();
  }, []);

  useEffect(() => {
    try {
      if (userProfile) {
        localStorage.setItem(STORAGE_PROFILE_KEY, JSON.stringify(userProfile));
      } else {
        localStorage.removeItem(STORAGE_PROFILE_KEY);
      }
    } catch {
      // Ignore storage quota errors
    }
  }, [userProfile]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TX_KEY, JSON.stringify(transactions));
    } catch {
      // Ignore storage quota errors
    }
  }, [transactions]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BANKS_KEY, JSON.stringify(banks));
    } catch {
      // Ignore storage quota errors
    }
  }, [banks]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [screen]);

  const handleCompleteSetup = (profile: UserProfile) => {
    const personalizedBanks = buildBanksForUser(profile.name, profile.phone, profile.upiId);
    const personalizedTx = buildInitialTransactionsForUser(profile.name, personalizedBanks);
    setUserProfile(profile);
    setBanks(personalizedBanks);
    setSelectedBankId(personalizedBanks[0].id);
    setTransactions(personalizedTx);
    setActiveTab('home');
    setScreen('home');
  };

  const handleUpdateProfile = (updated: UserProfile) => {
    const newPrimaryUpi =
      updated.upiId?.trim() || buildPrimaryUpiId(updated.name, updated.phone);
    const nextProfile: UserProfile = {
      ...updated,
      upiId: newPrimaryUpi,
    };
    setUserProfile(nextProfile);
    setBanks((prev) =>
      prev.map((bank, idx) => ({
        ...bank,
        accountHolderName: nextProfile.name,
        upiHandle: idx === 0 ? newPrimaryUpi : bank.upiHandle,
      }))
    );
  };

  const handleResetProfile = () => {
    clearTimers();
    setUserProfile(null);
    setActiveTab('home');
    setScreen('home');
  };

  const selectedBank = banks.find((b) => b.id === selectedBankId) || banks[0] || INITIAL_BANKS[0];
  const parsedAmount = Math.max(0, parseFloat(amountInput) || 0);

  const navigateTo = (next: ScreenName) => {
    clearTimers();
    setScreen(next);
  };

  const handleAddBank = (newBank: BankAccount) => {
    setBanks((prev) => [...prev, { ...newBank, balance: UNLIMITED_BALANCE }]);
    setSelectedBankId(newBank.id);
  };

  const handleDeleteBank = (bankId: string) => {
    setBanks((prev) => {
      if (prev.length <= 1) return prev;
      const updated = prev.filter((b) => b.id !== bankId);
      if (selectedBankId === bankId && updated[0]) {
        setSelectedBankId(updated[0].id);
      }
      return updated;
    });
  };

  const startPaymentTo = (contact: Contact, presetAmount = '1', presetNote = '') => {
    clearTimers();
    setRecipient(contact);
    setAmountInput(presetAmount);
    setNoteInput(presetNote);
    setPinMode('payment');
    setScreen('amount_entry');
  };

  const startBalanceCheckForBank = (bank: BankAccount) => {
    clearTimers();
    setSelectedBankId(bank.id);
    setPinMode('balance');
    setScreen('upi_pin');
  };

  const handlePinSubmit = () => {
    clearTimers();

    if (pinMode === 'balance') {
      setScreen('balance_loader');
      const t1 = window.setTimeout(() => {
        playGPayChime();
        setScreen('balance_result');
      }, 1050);
      timersRef.current.push(t1);
      return;
    }

    const paidAmount = parsedAmount > 0 ? parsedAmount : 1;

    const newTransaction: Transaction = {
      id: `tx-${Date.now()}`,
      recipientName: recipient.name,
      bankingName: recipient.bankingName,
      upiId: recipient.upiId,
      provider: recipient.provider,
      amount: paidAmount,
      type: 'sent',
      status: 'Completed',
      timestamp: new Date().toISOString(),
      bankId: selectedBank.id,
      bankName: selectedBank.name,
      bankLast4: selectedBank.last4,
      bankBrand: selectedBank.brand,
      bankCustomLogo: selectedBank.customLogoDataUrl,
      senderName: selectedBank.accountHolderName,
      senderUpiHandle: selectedBank.upiHandle,
      note: noteInput.trim() || undefined,
      upiTxnId: generateUpiTxnId(),
      googleTxnId: generateGoogleTxnId(),
      avatarLetter: recipient.avatarLetter,
      avatarBg: recipient.avatarBg,
    };

    setScreen('paying_loader');

    // After 1.2 seconds: play synthetic GPay chime + show Confetti & Blue Checkmark
    // Unlimited funds: bank balance stays unlimited and never runs out!
    const t1 = window.setTimeout(() => {
      playGPayChime();
      setTransactions((prev) => [newTransaction, ...prev]);
      setActiveReceipt(newTransaction);
      setScreen('paid_success');

      // After 1.3 seconds: transition to Final Completed Receipt Screen
      const t2 = window.setTimeout(() => {
        setScreen('receipt');
      }, 1300);
      timersRef.current.push(t2);
    }, 1200);

    timersRef.current.push(t1);
  };

  const handleOpenTransactionDetails = (tx: Transaction, returnTo: ScreenName) => {
    setActiveReceipt(tx);
    setDetailsReturnScreen(returnTo);
    navigateTo('tx_details');
  };

  return (
    <div className="min-h-screen w-full bg-[#0f1115] flex justify-center">
      {/* Mobile-First Viewport Frame (max-width 430px centered on desktop) */}
      <div className="w-full max-w-[430px] min-h-screen bg-white relative shadow-[0_0_64px_rgba(0,0,0,0.65)] overflow-x-clip">
        {!userProfile ? (
          <LocalProfileSetupScreen onComplete={handleCompleteSetup} />
        ) : (
          <>
        {screen === 'home' && (
          <HomeScreen
            activeTab={activeTab}
            onChangeTab={setActiveTab}
            banks={banks}
            transactions={transactions}
            upiLiteActive={upiLiteActive}
            onToggleUpiLite={() => setUpiLiteActive((prev) => !prev)}
            onOpenScanner={() => navigateTo('scanner')}
            onOpenCheckBalance={() => navigateTo('check_balance')}
            onOpenTransactions={() => navigateTo('transactions')}
            onPayContact={(contact, presetAmt, presetNote) =>
              startPaymentTo(contact, presetAmt ?? '1', presetNote ?? '')
            }
            onOpenPayAnyone={() => navigateTo('pay_anyone')}
            onOpenBankTransfer={() => navigateTo('bank_transfer')}
            onOpenMobileRecharge={() => navigateTo('mobile_recharge')}
            onSelectTransaction={(tx) => handleOpenTransactionDetails(tx, 'home')}
            onOpenAddBank={() => setAddBankModalOpen(true)}
            onDeleteBank={handleDeleteBank}
            onCheckSpecificBank={startBalanceCheckForBank}
            userProfile={userProfile}
            onUpdateProfile={handleUpdateProfile}
            onResetProfile={handleResetProfile}
            onOpenGoogleSheets={() => navigateTo('google_sheets')}
          />
        )}

        {screen === 'scanner' && (
          <QrScannerScreen
            onClose={() => navigateTo('home')}
            onScanSuccess={(scannedContact, presetAmt, presetNote) =>
              startPaymentTo(scannedContact, presetAmt || '1', presetNote || '')
            }
            onOpenMyQr={() => {
              setActiveTab('you');
              navigateTo('home');
            }}
          />
        )}

        {screen === 'check_balance' && (
          <CheckBalanceScreen
            banks={banks}
            onBack={() => navigateTo('home')}
            onSelectBank={startBalanceCheckForBank}
            onOpenAddBank={() => setAddBankModalOpen(true)}
            onDeleteBank={handleDeleteBank}
          />
        )}

        {screen === 'balance_loader' && <BalanceLoaderScreen bank={selectedBank} />}

        {screen === 'balance_result' && (
          <BalanceResultScreen
            bank={selectedBank}
            onDone={() => navigateTo('home')}
          />
        )}

        {screen === 'pay_anyone' && (
          <PayAnyoneScreen
            onBack={() => navigateTo('home')}
            onSelectContact={(contact) => startPaymentTo(contact, '1', '')}
          />
        )}

        {screen === 'bank_transfer' && (
          <BankTransferScreen
            onBack={() => navigateTo('home')}
            onContinue={(contact) => startPaymentTo(contact, '100', '')}
          />
        )}

        {screen === 'mobile_recharge' && (
          <MobileRechargeScreen
            onBack={() => navigateTo('home')}
            onSelectPlan={(contact, amt, note) => startPaymentTo(contact, amt, note)}
          />
        )}

        {screen === 'amount_entry' && (
          <AmountEntryScreen
            recipient={recipient}
            amount={amountInput}
            note={noteInput}
            banks={banks}
            selectedBank={selectedBank}
            onChangeAmount={setAmountInput}
            onChangeNote={setNoteInput}
            onUpdateRecipientName={(newName) =>
              setRecipient((prev) => ({
                ...prev,
                name: newName,
                bankingName: newName,
                avatarLetter: newName.charAt(0).toUpperCase() || prev.avatarLetter,
              }))
            }
            onSelectBank={(bank) => setSelectedBankId(bank.id)}
            onClose={() => navigateTo('home')}
            onProceedToPin={() => {
              setPinMode('payment');
              navigateTo('upi_pin');
            }}
            onCheckBankBalance={startBalanceCheckForBank}
            onOpenAddBank={() => setAddBankModalOpen(true)}
          />
        )}

        {screen === 'upi_pin' && (
          <UpiPinScreen
            mode={pinMode}
            bank={selectedBank}
            amount={parsedAmount}
            recipientName={recipient.name}
            onClose={() =>
              navigateTo(pinMode === 'balance' ? 'check_balance' : 'amount_entry')
            }
            onSubmitPin={handlePinSubmit}
          />
        )}

        {screen === 'paying_loader' && (
          <PayingLoaderScreen
            amount={parsedAmount}
            recipientName={recipient.name}
          />
        )}

        {screen === 'paid_success' && (
          <PaidSuccessScreen
            amount={parsedAmount}
            recipientName={recipient.name}
          />
        )}

        {screen === 'receipt' && activeReceipt && (
          <FinalReceiptScreen
            transaction={activeReceipt}
            onSeeDetails={() => handleOpenTransactionDetails(activeReceipt, 'receipt')}
            onDone={() => {
              setActiveTab('home');
              navigateTo('home');
            }}
          />
        )}

        {screen === 'tx_details' && activeReceipt && (
          <TransactionDetailsScreen
            transaction={activeReceipt}
            onBack={() => navigateTo(detailsReturnScreen)}
            onPayAgain={() =>
              startPaymentTo(
                {
                  id: `repay-${activeReceipt.id}`,
                  name: activeReceipt.recipientName,
                  bankingName: activeReceipt.bankingName,
                  upiId: activeReceipt.upiId,
                  provider: activeReceipt.provider,
                  avatarLetter: activeReceipt.avatarLetter,
                  avatarBg: activeReceipt.avatarBg,
                },
                String(activeReceipt.amount),
                activeReceipt.note || ''
              )
            }
          />
        )}

        {screen === 'transactions' && (
          <TransactionHistoryScreen
            transactions={transactions}
            banks={banks}
            onBack={() => navigateTo('home')}
            onSelectTransaction={(tx) => handleOpenTransactionDetails(tx, 'transactions')}
            onOpenGoogleSheets={() => navigateTo('google_sheets')}
          />
        )}

        {screen === 'google_sheets' && (
          <GoogleSheetsScreen
            transactions={transactions}
            onBack={() => navigateTo('home')}
          />
        )}

        {addBankModalOpen && (
          <AddBankModal
            onClose={() => setAddBankModalOpen(false)}
            onAddBank={handleAddBank}
            defaultAccountHolderName={userProfile.name}
          />
        )}
          </>
        )}
      </div>
    </div>
  );
}
