import React, { useMemo, useState } from 'react';
import { ArrowLeft, MoreVertical, X, Check, UserCheck, FileSpreadsheet } from 'lucide-react';
import { BankAccount, formatINR, Transaction } from '../types';
import { SnailCoinsIllustration } from './Illustrations';

interface TransactionHistoryScreenProps {
  transactions: Transaction[];
  banks: BankAccount[];
  onBack: () => void;
  onSelectTransaction: (tx: Transaction) => void;
  onOpenGoogleSheets: () => void;
}

type StatusFilter = 'All' | 'Completed' | 'Failed';
type DateFilter = 'All' | 'This month' | 'Last 30 days' | 'Last 6 months';

function formatHistoryRowDate(iso: string): string {
  const date = new Date(iso);
  const day = date.getDate();
  const month = date.toLocaleString('en-IN', { month: 'long' });
  return `${day} ${month}`;
}

export const TransactionHistoryScreen: React.FC<TransactionHistoryScreenProps> = ({
  transactions,
  banks,
  onBack,
  onSelectTransaction,
  onOpenGoogleSheets,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [methodFilter, setMethodFilter] = useState<string>('All');
  const [dateFilter, setDateFilter] = useState<DateFilter>('All');
  const [activeDropdown, setActiveDropdown] = useState<'status' | 'method' | 'date' | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  const sixMonthTotal = useMemo(() => {
    const now = new Date();
    const sixMonthsAgo = new Date(now);
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    return transactions
      .filter((tx) => {
        if (tx.type !== 'sent' || tx.status !== 'Completed') return false;
        const d = new Date(tx.timestamp);
        return d >= sixMonthsAgo;
      })
      .reduce((sum, tx) => sum + tx.amount, 0);
  }, [transactions]);

  const filteredTransactions = useMemo(() => {
    const now = new Date();
    return transactions.filter((tx) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          tx.recipientName.toLowerCase().includes(q) ||
          tx.upiId.toLowerCase().includes(q) ||
          tx.bankName.toLowerCase().includes(q) ||
          String(tx.amount).includes(q) ||
          (tx.note && tx.note.toLowerCase().includes(q));
        if (!matches) return false;
      }

      if (statusFilter !== 'All' && tx.status !== statusFilter) {
        return false;
      }

      if (methodFilter !== 'All' && tx.bankId !== methodFilter) {
        return false;
      }

      if (dateFilter !== 'All') {
        const txDate = new Date(tx.timestamp);
        if (dateFilter === 'This month') {
          if (txDate.getMonth() !== now.getMonth() || txDate.getFullYear() !== now.getFullYear()) {
            return false;
          }
        } else if (dateFilter === 'Last 30 days') {
          const cutoff = new Date(now);
          cutoff.setDate(cutoff.getDate() - 30);
          if (txDate < cutoff) return false;
        } else if (dateFilter === 'Last 6 months') {
          const cutoff = new Date(now);
          cutoff.setMonth(cutoff.getMonth() - 6);
          if (txDate < cutoff) return false;
        }
      }

      return true;
    });
  }, [transactions, searchQuery, statusFilter, methodFilter, dateFilter]);

  const groupedByMonth = useMemo(() => {
    const groups: {
      key: string;
      year: string;
      month: string;
      monthTotal: number;
      items: Transaction[];
    }[] = [];

    const map = new Map<string, (typeof groups)[number]>();

    const sorted = [...filteredTransactions].sort(
      (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    for (const tx of sorted) {
      const d = new Date(tx.timestamp);
      const year = String(d.getFullYear());
      const month = d.toLocaleString('en-IN', { month: 'long' });
      const key = `${year}-${d.getMonth()}`;

      let group = map.get(key);
      if (!group) {
        group = { key, year, month, monthTotal: 0, items: [] };
        map.set(key, group);
        groups.push(group);
      }
      group.items.push(tx);
      if (tx.type === 'sent' && tx.status === 'Completed') {
        group.monthTotal += tx.amount;
      }
    }

    return groups;
  }, [filteredTransactions]);

  const activeMethodLabel =
    methodFilter === 'All'
      ? 'Payment method'
      : banks.find((b) => b.id === methodFilter)?.last4
      ? `••••${banks.find((b) => b.id === methodFilter)?.last4}`
      : 'Payment method';

  const hasActiveFilters = statusFilter !== 'All' || methodFilter !== 'All' || dateFilter !== 'All';

  return (
    <div className="flex flex-col min-h-screen bg-white text-[#1f1f1f]">
      {/* Sticky White Header matching Screenshot_20261209-214014 */}
      <header className="sticky top-0 z-20 bg-white pt-3.5 pb-3">
        {/* Outlined White Pill Search Bar */}
        <div className="px-4 relative">
          <div className="flex items-center h-[50px] rounded-full bg-white border border-[#747775] px-1.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#1f1f1f] hover:bg-black/5 shrink-0"
            >
              <ArrowLeft className="w-[21px] h-[21px]" strokeWidth={2.1} />
            </button>

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search transactions"
              aria-label="Search transactions"
              className="flex-1 bg-transparent px-2 text-[16px] text-[#1f1f1f] placeholder:text-[#444746] focus:outline-none min-w-0"
            />

            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#5f6368] hover:bg-black/5"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label="More options"
              className="w-10 h-10 rounded-full flex items-center justify-center text-[#1f1f1f] hover:bg-black/5 shrink-0"
            >
              <MoreVertical className="w-[21px] h-[21px]" strokeWidth={2} />
            </button>
          </div>

          {menuOpen && (
            <div className="absolute right-5 top-14 w-56 rounded-2xl bg-white border border-[#e8eaed] shadow-xl py-1.5 z-30">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenGoogleSheets();
                }}
                className="w-full px-4 py-2.5 text-left text-[14px] text-[#1f1f1f] hover:bg-[#f8f9fa] flex items-center gap-2.5"
              >
                <FileSpreadsheet className="w-4 h-4 text-[#188038]" />
                <span>Sync with Google Sheets</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setStatusFilter('All');
                  setMethodFilter('All');
                  setDateFilter('All');
                  setSearchQuery('');
                  setMenuOpen(false);
                }}
                className="w-full px-4 py-2.5 text-left text-[14px] text-[#1f1f1f] hover:bg-[#f8f9fa]"
              >
                Reset all filters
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
        </div>

        {/* Filter Dropdowns: "Status ▾", "Payment method ▾", "Date ▾" */}
        <div className="mt-3.5 px-4 flex items-center gap-2.5 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setActiveDropdown('status')}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-[10px] border text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors ${
              statusFilter !== 'All'
                ? 'bg-[#e8f0fe] border-[#1a73e8]/40 text-[#041e49]'
                : 'bg-white border-[#c4c7c5] text-[#1f1f1f] hover:bg-[#f8f9fa]'
            }`}
          >
            <span>{statusFilter === 'All' ? 'Status' : statusFilter}</span>
            <span className="text-[10px] text-[#444746]">▾</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveDropdown('method')}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-[10px] border text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors ${
              methodFilter !== 'All'
                ? 'bg-[#e8f0fe] border-[#1a73e8]/40 text-[#041e49]'
                : 'bg-white border-[#c4c7c5] text-[#1f1f1f] hover:bg-[#f8f9fa]'
            }`}
          >
            <span>{activeMethodLabel}</span>
            <span className="text-[10px] text-[#444746]">▾</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveDropdown('date')}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-[10px] border text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors ${
              dateFilter !== 'All'
                ? 'bg-[#e8f0fe] border-[#1a73e8]/40 text-[#041e49]'
                : 'bg-white border-[#c4c7c5] text-[#1f1f1f] hover:bg-[#f8f9fa]'
            }`}
          >
            <span>{dateFilter === 'All' ? 'Date' : dateFilter}</span>
            <span className="text-[10px] text-[#444746]">▾</span>
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setStatusFilter('All');
                setMethodFilter('All');
                setDateFilter('All');
              }}
              className="px-2 py-1.5 text-[13px] font-medium text-[#1a73e8] whitespace-nowrap shrink-0"
            >
              Clear
            </button>
          )}
        </div>
      </header>

      {/* Main Scrollable Feed */}
      <main className="flex-1 pb-10">
        {/* Centered Insight Card (#f8f9fc matching Screenshot_20261209-214014) */}
        <section className="px-4 pt-2 pb-4">
          <div className="rounded-[20px] bg-[#f8f9fc] px-6 py-5 text-center">
            <p className="text-[14px] font-medium text-[#1f1f1f]">
              Your INR spends in the last 6 months
            </p>
            <p className="mt-1.5 text-[28px] font-normal text-[#1f1f1f] font-display tabular-nums leading-tight">
              ₹{formatINR(sixMonthTotal)}
            </p>
            <div className="my-3">
              <SnailCoinsIllustration />
            </div>
            <p className="text-[13.5px] text-[#444746] leading-snug max-w-[290px] mx-auto">
              Make regular payments on Google Pay to see more insights.
            </p>
            <button
              type="button"
              onClick={onOpenGoogleSheets}
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#dadce0] hover:bg-[#f1f3f4] text-[13.5px] font-medium text-[#1f1f1f] transition-colors"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#188038]" />
              <span>Export to Google Sheets</span>
            </button>
          </div>
        </section>

        {/* Month Groups & Transaction Rows */}
        {groupedByMonth.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-[16px] font-medium text-[#1f1f1f]">No transactions found</p>
            <p className="text-[13.5px] text-[#5f6368] mt-1">
              Try adjusting your search or filter selections.
            </p>
          </div>
        ) : (
          groupedByMonth.map((group) => (
            <section key={group.key} className="mt-1">
              {/* Month Group Header ("2026 / December" + Monthly Total on Right) */}
              <div className="px-5 py-3.5 bg-[#f8f9fc] flex items-center justify-between">
                <div>
                  <p className="text-[12.5px] text-[#444746] tabular-nums leading-none">
                    {group.year}
                  </p>
                  <h2 className="text-[23px] font-normal text-[#1f1f1f] font-display leading-tight mt-0.5">
                    {group.month}
                  </h2>
                </div>
                <span className="text-[23px] font-normal text-[#1f1f1f] font-display tabular-nums">
                  ₹{formatINR(group.monthTotal)}
                </span>
              </div>

              {/* Transaction Rows */}
              <div className="px-5 pt-1">
                {group.items.map((tx) => {
                  const isReceived = tx.type === 'received';
                  const isSelf = tx.recipientName.toLowerCase() === 'self transfer';
                  return (
                    <button
                      key={tx.id}
                      type="button"
                      onClick={() => onSelectTransaction(tx)}
                      className="w-full flex items-center justify-between gap-3 py-4 hover:bg-[#f8f9fa] active:bg-[#e8f0fe]/40 -mx-2 px-2 rounded-xl transition-colors text-left"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        {isSelf ? (
                          <div className="w-[42px] h-[42px] rounded-full bg-[#d3e3fd] border border-[#b5ccf6] text-[#041e49] flex items-center justify-center shrink-0">
                            <UserCheck className="w-5 h-5" strokeWidth={2} />
                          </div>
                        ) : (
                          <div
                            className="w-[42px] h-[42px] rounded-full flex items-center justify-center text-white font-display font-medium text-[17px] shrink-0"
                            style={{ backgroundColor: tx.avatarBg }}
                          >
                            {tx.avatarLetter}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-[16px] font-medium text-[#1f1f1f] truncate">
                            {tx.recipientName}
                          </p>
                          <p className="text-[13.5px] text-[#5f6368] mt-0.5 truncate">
                            {formatHistoryRowDate(tx.timestamp)}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <p
                          className={`text-[17px] font-medium tabular-nums ${
                            isReceived ? 'text-[#188038]' : 'text-[#1f1f1f]'
                          }`}
                        >
                          {isReceived ? '+' : ''}₹{formatINR(tx.amount)}
                        </p>
                        {tx.status === 'Failed' && (
                          <p className="text-[11px] font-medium text-[#d93025]">Failed</p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          ))
        )}
      </main>

      {/* FILTER SELECTION BOTTOM SHEET */}
      {activeDropdown && (
        <div
          className="fixed inset-0 z-50 bg-black/45 flex items-end justify-center"
          onClick={() => setActiveDropdown(null)}
        >
          <div
            className="w-full max-w-[430px] bg-white rounded-t-[28px] px-5 pt-3 pb-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-[#dadce0] rounded-full mx-auto mb-4" />

            <h3 className="text-[17px] font-semibold text-[#1f1f1f] font-display mb-3">
              {activeDropdown === 'status'
                ? 'Filter by status'
                : activeDropdown === 'method'
                ? 'Filter by payment method'
                : 'Filter by date'}
            </h3>

            <div className="space-y-1">
              {activeDropdown === 'status' &&
                (['All', 'Completed', 'Failed'] as StatusFilter[]).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setStatusFilter(opt);
                      setActiveDropdown(null);
                    }}
                    className="w-full flex items-center justify-between py-3 px-3 rounded-xl hover:bg-[#f8f9fa] text-[15px]"
                  >
                    <span>{opt}</span>
                    {statusFilter === opt && <Check className="w-5 h-5 text-[#1a73e8]" />}
                  </button>
                ))}

              {activeDropdown === 'method' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMethodFilter('All');
                      setActiveDropdown(null);
                    }}
                    className="w-full flex items-center justify-between py-3 px-3 rounded-xl hover:bg-[#f8f9fa] text-[15px]"
                  >
                    <span>All payment methods</span>
                    {methodFilter === 'All' && <Check className="w-5 h-5 text-[#1a73e8]" />}
                  </button>
                  {banks.map((bank) => (
                    <button
                      key={bank.id}
                      type="button"
                      onClick={() => {
                        setMethodFilter(bank.id);
                        setActiveDropdown(null);
                      }}
                      className="w-full flex items-center justify-between py-3 px-3 rounded-xl hover:bg-[#f8f9fa] text-[15px]"
                    >
                      <span>
                        {bank.name} ••••{bank.last4}
                      </span>
                      {methodFilter === bank.id && <Check className="w-5 h-5 text-[#1a73e8]" />}
                    </button>
                  ))}
                </>
              )}

              {activeDropdown === 'date' &&
                (['All', 'This month', 'Last 30 days', 'Last 6 months'] as DateFilter[]).map(
                  (opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setDateFilter(opt);
                        setActiveDropdown(null);
                      }}
                      className="w-full flex items-center justify-between py-3 px-3 rounded-xl hover:bg-[#f8f9fa] text-[15px]"
                    >
                      <span>{opt}</span>
                      {dateFilter === opt && <Check className="w-5 h-5 text-[#1a73e8]" />}
                    </button>
                  )
                )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
