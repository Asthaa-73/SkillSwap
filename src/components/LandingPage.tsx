import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Clock,
  Coins,
  Repeat,
  Users,
} from 'lucide-react';
import { getMemberBalance, getOpenSlotsCount } from '../engine/skillswap';
import type { AppState } from '../types/skillswap';
import { Books3D, Clock3D, Coin3D, Laptop3D } from './Scene3DObjects';

export type AppModule =
  | 'landing'
  | 'marketplace'
  | 'wallet'
  | 'booking'
  | 'sessions'
  | 'mentor';

interface LandingPageProps {
  state: AppState;
  onSelectMember: (memberId: string) => void;
  onNavigate: (module: AppModule) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  state,
  onSelectMember,
  onNavigate,
}) => {
  const now = new Date();
  const totalOpenSlots = state.offers.reduce(
    (sum, o) => sum + getOpenSlotsCount(state, o, now),
    0
  );
  const selectedMember =
    state.members.find((m) => m.id === state.selectedMemberId) ??
    state.members[0];
  const selectedBalance = getMemberBalance(state, selectedMember.id);

  return (
    <div className="landing-page">
      <header className="landing-header">
        <div className="brand-mark">
          <div className="brand-icon" aria-hidden="true">
            <Repeat size={21} />
          </div>
          <div>
            <div className="brand-title">SkillSwap</div>
            <div className="brand-subtitle">
              Student Peer-to-Peer Time Credit Exchange
            </div>
          </div>
        </div>

        <div className="roll-badge" data-testid="roll-no-badge">
          Roll No: 06
        </div>
      </header>

      <main className="landing-hero">
        <div className="hero-grid">
          <div>
            <div className="hero-pill">
              <Coins size={15} />
              <span>10 Free Time Credits · Zero Fees · Peer-Powered</span>
            </div>
            <h1 className="hero-h1">
              Trade Skills, <span>Unlock Superpowers.</span>
            </h1>
            <p className="hero-lead">
              Welcome to <strong>SkillSwap</strong> — the campus peer-to-peer
              time exchange! Spend credits to learn Python, Figma, Spanish, or
              Guitar in 1-on-1 sessions, then mentor your peers to earn credits
              right back.
            </p>

            <div className="hero-actions">
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => onNavigate('marketplace')}
              >
                Start Exploring Skills
                <ArrowRight size={18} />
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-lg"
                onClick={() => onNavigate('mentor')}
              >
                Teach &amp; Earn Credits
              </button>
            </div>

            <div className="hero-stats">
              <div className="hero-stat-box">
                <div className="hero-stat-value">{state.offers.length}</div>
                <div className="hero-stat-label">Peer Skill Offers</div>
              </div>
              <div className="hero-stat-box">
                <div className="hero-stat-value">{totalOpenSlots}</div>
                <div className="hero-stat-label">Open Time Slots</div>
              </div>
              <div className="hero-stat-box">
                <div className="hero-stat-value">{state.members.length}</div>
                <div className="hero-stat-label">Demo Students</div>
              </div>
            </div>
          </div>

          <div className="hero-right-stack">
            <div className="stage-3d-shelf" aria-hidden="true">
              <Books3D />
              <Laptop3D />
              <Clock3D />
              <Coin3D />
            </div>

            <aside className="hero-preview-card" aria-label="Demo Student Quick Switch">
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 14,
              }}
            >
              <span
                style={{
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                <Users size={16} color="#4338ca" />
                Try Both Sides Instantly
              </span>
              <span className="badge badge-primary">No Sign-In Required</span>
            </div>

            <p
              style={{
                margin: '0 0 14px',
                fontSize: '0.875rem',
                color: 'var(--text-secondary)',
              }}
            >
              Pick any fictional demo student below to test learning, booking,
              cancellations, ratings, and mentor payouts:
            </p>

            <div className="field-group" style={{ marginBottom: 14 }}>
              <label htmlFor="landing-member-select" className="field-label">
                Active Demo Student
              </label>
              <select
                id="landing-member-select"
                className="select"
                value={selectedMember.id}
                onChange={(e) => onSelectMember(e.target.value)}
              >
                {state.members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.major}) — {getMemberBalance(state, m.id)}{' '}
                    credits
                  </option>
                ))}
              </select>
            </div>

            <div
              style={{
                background: 'var(--surface-muted)',
                borderRadius: 10,
                padding: '12px 14px',
                marginBottom: 16,
                fontSize: '0.85rem',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: 4,
                }}
              >
                <strong>{selectedMember.name}</strong>
                <span className="badge badge-accent">
                  {selectedBalance} credits available
                </span>
              </div>
              <div style={{ color: 'var(--text-secondary)' }}>
                {selectedMember.bio}
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 8,
              }}
            >
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onNavigate('wallet')}
              >
                <Coins size={15} />
                View Credit Wallet
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onNavigate('sessions')}
              >
                <Clock size={15} />
                My Sessions
              </button>
            </div>
            </aside>
          </div>
        </div>

        <section className="hero-steps" aria-label="How SkillSwap Works">
          <div className="step-card">
            <div className="step-num">1</div>
            <h2 style={{ margin: '0 0 6px', fontSize: '1rem' }}>
              Browse &amp; Filter Offers
            </h2>
            <p
              style={{
                margin: 0,
                fontSize: '0.875rem',
                color: 'var(--text-secondary)',
              }}
            >
              Search by skill or mentor, filter by category and level, and sort
              by credit cost or peer rating.
            </p>
          </div>
          <div className="step-card">
            <div className="step-num">2</div>
            <h2 style={{ margin: '0 0 6px', fontSize: '1rem' }}>
              Book with Fair Rules
            </h2>
            <p
              style={{
                margin: 0,
                fontSize: '0.875rem',
                color: 'var(--text-secondary)',
              }}
            >
              Reserve 1-on-1 slots with automatic overlap protection, a 3-active
              booking cap, and clear refund rules.
            </p>
          </div>
          <div className="step-card">
            <div className="step-num">3</div>
            <h2 style={{ margin: '0 0 6px', fontSize: '1rem' }}>
              Teach &amp; Earn Credits
            </h2>
            <p
              style={{
                margin: 0,
                fontSize: '0.875rem',
                color: 'var(--text-secondary)',
              }}
            >
              Publish your own offers on Mentor Desk. Earn credits when a
              started session is marked Completed, then collect ratings.
            </p>
          </div>
        </section>

        <footer
          style={{
            marginTop: 28,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            color: 'var(--text-muted)',
            fontSize: '0.82rem',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <BookOpen size={14} />
            5 Connected Modules: Marketplace · Credit Wallet · Session Booking ·
            My Sessions · Mentor Desk
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Award size={14} />
            Persisted locally in your browser · Reset demo data anytime
          </span>
        </footer>
      </main>
    </div>
  );
};
