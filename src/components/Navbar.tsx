import React from 'react';
import {
  Briefcase,
  CalendarCheck,
  Compass,
  Repeat,
  RotateCcw,
  Ticket,
  Wallet,
} from 'lucide-react';
import {
  getActiveLearnerBookings,
  getMemberBalance,
  getSelectedMember,
} from '../engine/skillswap';
import type { AppState } from '../types/skillswap';
import type { AppModule } from './LandingPage';

interface NavbarProps {
  state: AppState;
  activeModule: AppModule;
  onNavigate: (module: AppModule) => void;
  onSelectMember: (memberId: string) => void;
  onResetDemo: () => void;
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export const Navbar: React.FC<NavbarProps> = ({
  state,
  activeModule,
  onNavigate,
  onSelectMember,
  onResetDemo,
}) => {
  const member = getSelectedMember(state);
  const balance = getMemberBalance(state, member.id);
  const activeCount = getActiveLearnerBookings(state, member.id).length;

  return (
    <header className="top-nav">
      <div className="top-nav-inner">
        <div className="top-bar-row">
          <button
            type="button"
            className="brand-mark"
            onClick={() => onNavigate('landing')}
            title="Return to SkillSwap Landing Page"
          >
            <div className="brand-icon" aria-hidden="true">
              <Repeat size={19} />
            </div>
            <div>
              <div className="brand-title">SkillSwap</div>
              <div className="brand-subtitle">Peer-to-Peer Time Credits</div>
            </div>
          </button>

          <div className="top-controls">
            <div className="member-picker-wrap">
              <span
                className="member-avatar"
                style={{ backgroundColor: member.avatarColor }}
                aria-hidden="true"
              >
                {getInitials(member.name)}
              </span>
              <label htmlFor="demo-member-selector" className="sr-only" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0,0,0,0)' }}>
                Select Demo Member
              </label>
              <select
                id="demo-member-selector"
                aria-label="Demo Member Selector"
                className="member-select"
                value={member.id}
                onChange={(e) => onSelectMember(e.target.value)}
              >
                {state.members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({getMemberBalance(state, m.id)} cr)
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={onResetDemo}
              title="Restore initial sample members, offers, bookings, and ledger"
            >
              <RotateCcw size={14} />
              Reset Demo
            </button>

            <div className="roll-badge" aria-label="Roll Number 06">
              Roll No: 06
            </div>
          </div>
        </div>

        <nav className="module-tabs" aria-label="SkillSwap Modules">
          <button
            type="button"
            className={`nav-tab tab-marketplace ${activeModule === 'marketplace' ? 'active' : ''}`}
            onClick={() => onNavigate('marketplace')}
          >
            <Compass size={16} />
            <span>Skill Marketplace</span>
          </button>

          <button
            type="button"
            className={`nav-tab tab-wallet ${activeModule === 'wallet' ? 'active' : ''}`}
            onClick={() => onNavigate('wallet')}
          >
            <Wallet size={16} />
            <span>Credit Wallet</span>
            <span className="tab-pill">{balance} cr</span>
          </button>

          <button
            type="button"
            className={`nav-tab tab-booking ${activeModule === 'booking' ? 'active' : ''}`}
            onClick={() => onNavigate('booking')}
          >
            <Ticket size={16} />
            <span>Session Booking</span>
          </button>

          <button
            type="button"
            className={`nav-tab tab-sessions ${activeModule === 'sessions' ? 'active' : ''}`}
            onClick={() => onNavigate('sessions')}
          >
            <CalendarCheck size={16} />
            <span>My Sessions</span>
            <span className="tab-pill">{activeCount}/3</span>
          </button>

          <button
            type="button"
            className={`nav-tab tab-mentor ${activeModule === 'mentor' ? 'active' : ''}`}
            onClick={() => onNavigate('mentor')}
          >
            <Briefcase size={16} />
            <span>Mentor Desk</span>
          </button>
        </nav>
      </div>
    </header>
  );
};
