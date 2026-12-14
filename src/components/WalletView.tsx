import React from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  CheckCircle2,
  Coins,
  Receipt,
  RefreshCw,
} from 'lucide-react';
import {
  formatShortDateTime,
  getMemberBalance,
  getMemberTransactions,
  getSelectedMember,
} from '../engine/skillswap';
import type { AppState, TransactionType } from '../types/skillswap';
import { Coin3D } from './Scene3DObjects';

interface WalletViewProps {
  state: AppState;
  onSelectMember: (memberId: string) => void;
}

const TX_LABELS: Record<
  TransactionType,
  { label: string; badgeClass: string }
> = {
  BOOKING_DEDUCTION: {
    label: 'Booking Deduction',
    badgeClass: 'badge-danger',
  },
  CANCELLATION_REFUND: {
    label: 'Cancellation Refund',
    badgeClass: 'badge-warning',
  },
  MENTOR_EARNING: {
    label: 'Mentor Earning',
    badgeClass: 'badge-success',
  },
};

export const WalletView: React.FC<WalletViewProps> = ({
  state,
  onSelectMember,
}) => {
  const member = getSelectedMember(state);
  const balance = getMemberBalance(state, member.id);
  const transactions = getMemberTransactions(state, member.id);

  const ledgerNet = transactions.reduce((sum, tx) => sum + tx.amount, 0);
  const totalSpent = transactions
    .filter((tx) => tx.type === 'BOOKING_DEDUCTION')
    .reduce((sum, tx) => sum + Math.abs(tx.amount), 0);
  const totalRefunded = transactions
    .filter((tx) => tx.type === 'CANCELLATION_REFUND')
    .reduce((sum, tx) => sum + tx.amount, 0);
  const totalEarned = transactions
    .filter((tx) => tx.type === 'MENTOR_EARNING')
    .reduce((sum, tx) => sum + tx.amount, 0);

  return (
    <section aria-labelledby="wallet-heading">
      <div className="page-header">
        <div className="page-header-left">
          <Coin3D className="page-header-obj" />
          <div>
            <h1 id="wallet-heading" className="page-title">
              Credit Wallet
            </h1>
            <p className="page-subtitle">
              Ledger &amp; balance for <strong>{member.name}</strong> ({member.major},{' '}
              {member.year})
            </p>
          </div>
        </div>

        <span className="badge badge-accent" style={{ padding: '6px 12px' }}>
          <CheckCircle2 size={14} />
          Reconciled: {member.startingCredits} + ({ledgerNet >= 0 ? `+${ledgerNet}` : ledgerNet}) ={' '}
          {balance} credits
        </span>
      </div>

      <div className="stats-grid">
        <div className="wallet-hero-card">
          <div
            style={{
              fontSize: '0.82rem',
              opacity: 0.9,
              fontWeight: 600,
              marginBottom: 6,
            }}
          >
            Current Credit Balance
          </div>
          <div
            style={{
              fontSize: '2.15rem',
              fontWeight: 800,
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Coins size={26} />
            {balance}
            <span style={{ fontSize: '0.95rem', fontWeight: 600 }}>credits</span>
          </div>
          <div style={{ fontSize: '0.78rem', opacity: 0.88, marginTop: 4 }}>
            Starting grant: {member.startingCredits} credits
          </div>
        </div>

        <div className="stat-card-mint">
          <div
            style={{
              fontSize: '0.8rem',
              color: 'var(--text-muted)',
              fontWeight: 600,
              marginBottom: 6,
            }}
          >
            Mentor Earnings
          </div>
          <div
            style={{
              fontSize: '1.75rem',
              fontWeight: 800,
              color: 'var(--success)',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <ArrowDownLeft size={20} />+{totalEarned}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 4 }}>
            Credited only after completed sessions
          </div>
        </div>

        <div className="stat-card-rose">
          <div
            style={{
              fontSize: '0.8rem',
              color: 'var(--text-muted)',
              fontWeight: 600,
              marginBottom: 6,
            }}
          >
            Session Spending
          </div>
          <div
            style={{
              fontSize: '1.75rem',
              fontWeight: 800,
              color: 'var(--danger)',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <ArrowUpRight size={20} />-{totalSpent}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 4 }}>
            Deducted immediately on booking
          </div>
        </div>

        <div className="stat-card-amber">
          <div
            style={{
              fontSize: '0.8rem',
              color: 'var(--text-muted)',
              fontWeight: 600,
              marginBottom: 6,
            }}
          >
            Cancellation Refunds
          </div>
          <div
            style={{
              fontSize: '1.75rem',
              fontWeight: 800,
              color: 'var(--warning)',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            <RefreshCw size={18} />+{totalRefunded}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginTop: 4 }}>
            100% (&ge;2h notice) · 50% (&lt;2h)
          </div>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 10,
            marginBottom: 14,
          }}
        >
          <h2 style={{ margin: 0, fontSize: '1.1rem' }}>
            Transaction Ledger ({transactions.length})
          </h2>
          <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
            Every balance change is backed by an immutable ledger record
          </span>
        </div>

        {transactions.length === 0 ? (
          <div className="empty-state" style={{ borderStyle: 'solid' }}>
            <Receipt size={26} color="#64748b" />
            <h3>No ledger transactions yet</h3>
            <p>
              {member.name} still has all {member.startingCredits} starting
              credits. Book a session or complete a mentoring session to see
              ledger activity here.
            </p>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date &amp; Time</th>
                  <th>Type</th>
                  <th>Related Session</th>
                  <th>Details</th>
                  <th style={{ textAlign: 'right' }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((tx) => {
                  const meta = TX_LABELS[tx.type];
                  return (
                    <tr key={tx.id}>
                      <td style={{ whiteSpace: 'nowrap', color: 'var(--text-secondary)' }}>
                        {formatShortDateTime(tx.createdAt)}
                      </td>
                      <td>
                        <span className={`badge ${meta.badgeClass}`}>
                          {meta.label}
                        </span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600 }}>{tx.sessionTitle}</div>
                        <div
                          className="mono"
                          style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}
                        >
                          {tx.bookingId} · with {tx.counterpartName}
                        </div>
                      </td>
                      <td style={{ color: 'var(--text-secondary)' }}>{tx.note}</td>
                      <td
                        className="mono"
                        style={{
                          textAlign: 'right',
                          fontWeight: 700,
                          color:
                            tx.amount > 0
                              ? 'var(--success)'
                              : tx.amount < 0
                              ? 'var(--danger)'
                              : 'var(--text-muted)',
                        }}
                      >
                        {tx.amount > 0 ? `+${tx.amount}` : tx.amount} cr
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <h2 style={{ margin: '0 0 12px', fontSize: '1rem' }}>
          All Demo Member Balances (Click to Switch)
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
            gap: 10,
          }}
        >
          {state.members.map((m) => {
            const b = getMemberBalance(state, m.id);
            const isSelected = m.id === member.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectMember(m.id)}
                className="btn btn-secondary"
                style={{
                  justifyContent: 'space-between',
                  borderColor: isSelected ? 'var(--primary)' : undefined,
                  background: isSelected ? 'var(--primary-soft)' : undefined,
                }}
              >
                <span style={{ fontWeight: 600, fontSize: '0.84rem' }}>
                  {m.name}
                </span>
                <span className="badge badge-primary">{b} cr</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
