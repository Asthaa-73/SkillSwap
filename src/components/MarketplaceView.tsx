import React, { useMemo, useState } from 'react';
import {
  Clock,
  Coins,
  Search,
  Sparkles,
  Star,
  UserCheck,
  XCircle,
} from 'lucide-react';
import {
  SKILL_CATEGORIES,
  SKILL_LEVELS,
  filterAndSortOffers,
  getOpenSlotsCount,
  getSelectedMember,
  type MarketplaceSortOption,
} from '../engine/skillswap';
import type { AppState } from '../types/skillswap';
import { Books3D } from './Scene3DObjects';

interface MarketplaceViewProps {
  state: AppState;
  onStartBooking: (offerId: string) => void;
}

const CATEGORY_THEMES: Record<
  string,
  { accent: string; badgeClass: string; stripBg: string }
> = {
  Programming: {
    accent: '#4f46e5',
    badgeClass: 'badge-primary',
    stripBg: '#f4f5ff',
  },
  Design: {
    accent: '#ec4899',
    badgeClass: 'badge-pink',
    stripBg: '#fdf2f8',
  },
  'Data & AI': {
    accent: '#0d9488',
    badgeClass: 'badge-accent',
    stripBg: '#f0fdfa',
  },
  'Math & Science': {
    accent: '#0284c7',
    badgeClass: 'badge-sky',
    stripBg: '#f0f9ff',
  },
  Languages: {
    accent: '#d97706',
    badgeClass: 'badge-warning',
    stripBg: '#fffbeb',
  },
  'Music & Media': {
    accent: '#7c3aed',
    badgeClass: 'badge-violet',
    stripBg: '#faf5ff',
  },
  'Writing & Career': {
    accent: '#e11d48',
    badgeClass: 'badge-danger',
    stripBg: '#fff1f2',
  },
};

export const MarketplaceView: React.FC<MarketplaceViewProps> = ({
  state,
  onStartBooking,
}) => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [level, setLevel] = useState('All');
  const [sortBy, setSortBy] = useState<MarketplaceSortOption>('rating-desc');
  const [selfNoticeOfferId, setSelfNoticeOfferId] = useState<string | null>(
    null
  );

  const selectedMember = getSelectedMember(state);
  const now = new Date();

  const categories = useMemo(() => {
    const dynamic = new Set<string>(SKILL_CATEGORIES);
    state.offers.forEach((o) => dynamic.add(o.category));
    return Array.from(dynamic);
  }, [state.offers]);

  const filteredOffers = useMemo(
    () =>
      filterAndSortOffers(
        state,
        { query, category, level, sortBy },
        new Date()
      ),
    [state, query, category, level, sortBy]
  );

  const hasActiveFilters =
    query.trim() !== '' || category !== 'All' || level !== 'All';

  return (
    <section aria-labelledby="marketplace-heading">
      <div className="page-header">
        <div className="page-header-left">
          <Books3D className="page-header-obj" />
          <div>
            <h1 id="marketplace-heading" className="page-title">
              Skill Marketplace
            </h1>
            <p className="page-subtitle">
              Browsing as <strong>{selectedMember.name}</strong> · Showing{' '}
              {filteredOffers.length} of {state.offers.length} peer offers
            </p>
          </div>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setQuery('');
              setCategory('All');
              setLevel('All');
            }}
          >
            <XCircle size={14} />
            Clear Filters
          </button>
        )}
      </div>

      <div className="filters-bar" role="search" aria-label="Marketplace Filters">
        <div className="field-group">
          <label htmlFor="market-search" className="field-label">
            Search Skill or Mentor
          </label>
          <div style={{ position: 'relative' }}>
            <Search
              size={15}
              style={{
                position: 'absolute',
                left: 10,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
                pointerEvents: 'none',
              }}
            />
            <input
              id="market-search"
              type="text"
              className="input"
              style={{ paddingLeft: 32 }}
              placeholder="e.g. Python, Figma, Maya..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="field-group">
          <label htmlFor="market-category" className="field-label">
            Category
          </label>
          <select
            id="market-category"
            className="select"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="All">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="field-group">
          <label htmlFor="market-level" className="field-label">
            Level
          </label>
          <select
            id="market-level"
            className="select"
            value={level}
            onChange={(e) => setLevel(e.target.value)}
          >
            <option value="All">All Levels</option>
            {SKILL_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>
        </div>

        <div className="field-group">
          <label htmlFor="market-sort" className="field-label">
            Sort By
          </label>
          <select
            id="market-sort"
            className="select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as MarketplaceSortOption)}
          >
            <option value="rating-desc">Rating: High to Low</option>
            <option value="rating-asc">Rating: Low to High</option>
            <option value="cost-asc">Credit Cost: Low to High</option>
            <option value="cost-desc">Credit Cost: High to Low</option>
          </select>
        </div>
      </div>

      {filteredOffers.length === 0 ? (
        <div className="empty-state">
          <Sparkles size={28} color="#64748b" />
          <h3>No matching skill offers</h3>
          <p>
            Try adjusting your search query, category, or level filters to see
            more peer sessions.
          </p>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              setQuery('');
              setCategory('All');
              setLevel('All');
            }}
          >
            Reset All Filters
          </button>
        </div>
      ) : (
        <div className="offers-grid">
          {filteredOffers.map((offer) => {
            const openSlots = getOpenSlotsCount(state, offer, now);
            const isFullyBooked = openSlots === 0;
            const isOwnOffer = offer.mentorId === selectedMember.id;

            const theme = CATEGORY_THEMES[offer.category] ?? {
              accent: '#4f46e5',
              badgeClass: 'badge-primary',
              stripBg: '#f4f5ff',
            };
            const accentColor = isFullyBooked ? '#94a3b8' : theme.accent;

            return (
              <article
                key={offer.id}
                className={`offer-card ${isFullyBooked ? 'is-full' : ''}`}
                style={{ borderTopColor: accentColor }}
              >
                <div>
                  <div
                    className="badge-row"
                    style={{
                      justifyContent: 'space-between',
                      marginBottom: 14,
                    }}
                  >
                    <div className="badge-row">
                      <span className={`badge ${theme.badgeClass}`}>
                        {offer.category}
                      </span>
                      <span className="badge badge-neutral">{offer.level}</span>
                    </div>

                    {isFullyBooked ? (
                      <span className="badge badge-danger">Fully Booked</span>
                    ) : (
                      <span className="badge badge-success">
                        {openSlots} open slot{openSlots === 1 ? '' : 's'}
                      </span>
                    )}
                  </div>

                  <h2
                    style={{
                      margin: '0 0 8px',
                      fontSize: '1.12rem',
                      fontWeight: 700,
                      lineHeight: 1.35,
                    }}
                  >
                    {offer.title}
                  </h2>

                  <p
                    style={{
                      margin: '0 0 16px',
                      fontSize: '0.875rem',
                      color: 'var(--text-secondary)',
                      lineHeight: 1.55,
                    }}
                  >
                    {offer.description}
                  </p>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      fontSize: '0.85rem',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        fontWeight: 600,
                        color: 'var(--text)',
                      }}
                    >
                      <UserCheck size={15} color={accentColor} />
                      {offer.mentorName}
                    </span>

                    {isOwnOffer && (
                      <span className="badge badge-warning">Your Offer</span>
                    )}
                  </div>
                </div>

                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '12px 14px',
                      borderRadius: 11,
                      background: isFullyBooked
                        ? 'var(--surface-muted)'
                        : theme.stripBg,
                      fontSize: '0.84rem',
                      marginBottom: 14,
                    }}
                  >
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        fontWeight: 600,
                      }}
                    >
                      <Clock size={14} color="#475569" />
                      {offer.durationMinutes} min
                    </span>

                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 5,
                        fontWeight: 700,
                        color: accentColor,
                      }}
                    >
                      <Coins size={14} />
                      {offer.creditCost} credit
                      {offer.creditCost === 1 ? '' : 's'}
                    </span>

                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                        fontWeight: 600,
                      }}
                    >
                      <Star
                        size={14}
                        fill={offer.ratingCount > 0 ? '#f59e0b' : 'none'}
                        color="#d97706"
                      />
                      {offer.ratingCount > 0
                        ? `${offer.averageRating.toFixed(1)} (${offer.ratingCount})`
                        : 'New'}
                    </span>
                  </div>

                  {isOwnOffer ? (
                    <>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ width: '100%' }}
                        disabled
                        aria-disabled="true"
                        title="Mentors cannot book their own offers"
                      >
                        Your Own Offer (Not Bookable)
                      </button>
                      {selfNoticeOfferId === offer.id && (
                        <p
                          style={{
                            margin: '6px 0 0',
                            fontSize: '0.78rem',
                            color: 'var(--warning)',
                          }}
                        >
                          Switch demo member to book your own offer.
                        </p>
                      )}
                    </>
                  ) : isFullyBooked ? (
                    <button
                      type="button"
                      className="btn"
                      style={{ width: '100%' }}
                      disabled
                      aria-disabled="true"
                    >
                      Fully Booked
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-primary"
                      style={{ width: '100%' }}
                      onClick={() => {
                        setSelfNoticeOfferId(null);
                        onStartBooking(offer.id);
                      }}
                    >
                      Book Session
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
