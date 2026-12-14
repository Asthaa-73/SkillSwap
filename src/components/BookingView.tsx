import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Coins,
  Star,
  Ticket,
  User,
  X,
} from 'lucide-react';
import {
  MAX_ACTIVE_BOOKINGS,
  findOverlappingBooking,
  formatShortDateTime,
  formatTimeOnly,
  getActiveLearnerBookings,
  getMemberBalance,
  getOpenSlotsCount,
  getSelectedMember,
  isSlotTaken,
} from '../engine/skillswap';
import type { ActionResult, AppState, Booking } from '../types/skillswap';
import type { AppModule } from './LandingPage';
import { Clock3D } from './Scene3DObjects';

interface BookingViewProps {
  state: AppState;
  selectedOfferId: string;
  onChangeOfferId: (offerId: string) => void;
  onBookSlot: (offerId: string, slotId: string) => ActionResult;
  onNavigate: (module: AppModule) => void;
}

export const BookingView: React.FC<BookingViewProps> = ({
  state,
  selectedOfferId,
  onChangeOfferId,
  onBookSlot,
  onNavigate,
}) => {
  const member = getSelectedMember(state);
  const balance = getMemberBalance(state, member.id);
  const activeBookings = getActiveLearnerBookings(state, member.id);

  const offer = useMemo(
    () =>
      state.offers.find((o) => o.id === selectedOfferId) ?? state.offers[0],
    [state.offers, selectedOfferId]
  );

  const [selectedSlotId, setSelectedSlotId] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(
    null
  );
  const [confirmMessage, setConfirmMessage] = useState<string | null>(null);

  const now = new Date();
  const openSlotsCount = offer ? getOpenSlotsCount(state, offer, now) : 0;
  const isOwnOffer = offer ? offer.mentorId === member.id : false;

  // Pick first available slot when offer changes, or first slot overall
  useEffect(() => {
    if (!offer) return;
    const currentNow = new Date();
    const firstOpen = offer.slots.find(
      (s) =>
        !isSlotTaken(state, s.id) &&
        new Date(s.startTime).getTime() > currentNow.getTime()
    );
    setSelectedSlotId(firstOpen?.id ?? offer.slots[0]?.id ?? '');
    setErrorMsg(null);
  }, [offer?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Clear stale alerts when switching demo member
  useEffect(() => {
    setErrorMsg(null);
    setConfirmedBooking(null);
    setConfirmMessage(null);
  }, [member.id]);

  if (!offer) {
    return (
      <div className="empty-state">
        <h3>No skill offers available</h3>
        <p>Create an offer in Mentor Desk to start booking sessions.</p>
      </div>
    );
  }

  const handleBookClick = (slotIdToBook: string) => {
    setSelectedSlotId(slotIdToBook);
    setErrorMsg(null);
    setConfirmedBooking(null);
    setConfirmMessage(null);

    const res = onBookSlot(offer.id, slotIdToBook);
    if (!res.ok) {
      setErrorMsg(res.error);
      return;
    }
    setConfirmedBooking(res.booking ?? null);
    setConfirmMessage(res.message);
  };

  return (
    <section aria-labelledby="booking-heading">
      <div className="page-header">
        <div className="page-header-left">
          <Clock3D className="page-header-obj" />
          <div>
            <h1 id="booking-heading" className="page-title">
              Session Booking
            </h1>
            <p className="page-subtitle">
              Reserve a 1-on-1 time slot as <strong>{member.name}</strong> ·
              Balance: <strong>{balance} credits</strong> · Active bookings:{' '}
              <strong>
                {activeBookings.length}/{MAX_ACTIVE_BOOKINGS}
              </strong>
            </p>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="alert alert-error" role="alert">
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <strong>Booking Rejected:</strong> {errorMsg}
            </div>
          </div>
          <button
            type="button"
            className="alert-close"
            onClick={() => setErrorMsg(null)}
            aria-label="Dismiss error"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {confirmedBooking && confirmMessage && (
        <div className="alert alert-success" role="status">
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <CheckCircle2 size={19} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              <div style={{ fontWeight: 700, marginBottom: 4 }}>
                Session Booked — Booking ID:{' '}
                <span className="mono">{confirmedBooking.id}</span>
              </div>
              <div style={{ marginBottom: 10 }}>{confirmMessage}</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="btn btn-success btn-sm"
                  onClick={() => onNavigate('sessions')}
                >
                  View in My Sessions
                </button>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onNavigate('wallet')}
                >
                  Inspect Credit Wallet
                </button>
              </div>
            </div>
          </div>
          <button
            type="button"
            className="alert-close"
            onClick={() => {
              setConfirmedBooking(null);
              setConfirmMessage(null);
            }}
            aria-label="Dismiss confirmation"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div className="two-col-grid">
        <div className="card" style={{ borderTop: '4px solid #0284c7' }}>
          <div className="field-group" style={{ marginBottom: 16 }}>
            <label htmlFor="booking-offer-select" className="field-label">
              Choose Skill Offer
            </label>
            <select
              id="booking-offer-select"
              className="select"
              value={offer.id}
              onChange={(e) => {
                setConfirmedBooking(null);
                setConfirmMessage(null);
                setErrorMsg(null);
                onChangeOfferId(e.target.value);
              }}
            >
              {state.offers.map((o) => {
                const count = getOpenSlotsCount(state, o, now);
                return (
                  <option key={o.id} value={o.id}>
                    {o.title} — {o.mentorName} ({o.creditCost} cr,{' '}
                    {count === 0 ? 'Fully Booked' : `${count} open`})
                  </option>
                );
              })}
            </select>
          </div>

          <div
            style={{
              borderTop: '1px solid var(--border)',
              paddingTop: 14,
            }}
          >
            <div className="badge-row" style={{ marginBottom: 10 }}>
              <span className="badge badge-primary">{offer.category}</span>
              <span className="badge badge-neutral">{offer.level}</span>
              {openSlotsCount === 0 ? (
                <span className="badge badge-danger">Fully Booked</span>
              ) : (
                <span className="badge badge-success">
                  {openSlotsCount} open slot{openSlotsCount === 1 ? '' : 's'}
                </span>
              )}
              {isOwnOffer && (
                <span className="badge badge-warning">Your Own Offer</span>
              )}
            </div>

            <h2 style={{ margin: '0 0 8px', fontSize: '1.2rem' }}>
              {offer.title}
            </h2>
            <p
              style={{
                margin: '0 0 14px',
                fontSize: '0.9rem',
                color: 'var(--text-secondary)',
              }}
            >
              {offer.description}
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 10,
                background: 'var(--surface-muted)',
                borderRadius: 10,
                padding: 12,
                fontSize: '0.86rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <User size={15} color="#4338ca" />
                <span>
                  Mentor: <strong>{offer.mentorName}</strong>
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Clock size={15} color="#475569" />
                <span>
                  Duration: <strong>{offer.durationMinutes} min</strong>
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Coins size={15} color="#4338ca" />
                <span>
                  Cost:{' '}
                  <strong>
                    {offer.creditCost} credit
                    {offer.creditCost === 1 ? '' : 's'}
                  </strong>
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Star size={15} color="#d97706" fill="#f59e0b" />
                <span>
                  Rating:{' '}
                  <strong>
                    {offer.ratingCount > 0
                      ? `${offer.averageRating.toFixed(1)} (${offer.ratingCount})`
                      : 'New'}
                  </strong>
                </span>
              </div>
            </div>

            <div
              style={{
                marginTop: 14,
                fontSize: '0.82rem',
                color: 'var(--text-secondary)',
                lineHeight: 1.55,
              }}
            >
              <strong>Booking Rules:</strong>
              <ul style={{ margin: '6px 0 0', paddingLeft: 18 }}>
                <li>Credits are deducted immediately upon booking.</li>
                <li>Max {MAX_ACTIVE_BOOKINGS} active learner bookings at once.</li>
                <li>No overlapping sessions or self-booking allowed.</li>
                <li>
                  Refunds: 100% if cancelled &ge;2 hrs before start; 50% rounded
                  down if &lt;2 hrs.
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="card" style={{ borderTop: '4px solid #4f46e5' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              marginBottom: 16,
            }}
          >
            <h2 style={{ margin: 0, fontSize: '1.12rem' }}>
              Available &amp; Scheduled Time Slots
            </h2>
            <span className="badge badge-sky">
              1 learner per slot
            </span>
          </div>

          {isOwnOffer && (
            <div className="alert alert-info" style={{ marginBottom: 14 }}>
              <div>
                <strong>Your Offer:</strong> {member.name} is the mentor for
                this skill. Attempting to book it will be blocked.
              </div>
            </div>
          )}

          {offer.slots.length === 0 ? (
            <div className="empty-state">
              <Calendar size={26} color="#64748b" />
              <h3>No slots listed</h3>
              <p>This offer currently has no scheduled time slots.</p>
            </div>
          ) : (
            <div className="slot-list">
              {offer.slots.map((slot) => {
                const taken = isSlotTaken(state, slot.id);
                const isPast = new Date(slot.startTime).getTime() <= now.getTime();
                const overlap =
                  !taken && !isPast
                    ? findOverlappingBooking(
                        state,
                        member.id,
                        slot.startTime,
                        slot.endTime
                      )
                    : undefined;
                const isLessThanTwoHours =
                  !isPast &&
                  new Date(slot.startTime).getTime() - now.getTime() <
                    2 * 60 * 60 * 1000;

                const isSelected = selectedSlotId === slot.id;
                const isAvailable = !taken && !isPast;

                return (
                  <div
                    key={slot.id}
                    className={`slot-row ${
                      isSelected ? 'slot-selected' : ''
                    } ${!isAvailable ? 'slot-unavailable' : ''}`}
                  >
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                        {formatShortDateTime(slot.startTime)} –{' '}
                        {formatTimeOnly(slot.endTime)}
                      </div>
                      <div className="badge-row" style={{ marginTop: 5 }}>
                        {taken ? (
                          <span className="badge badge-danger">Taken</span>
                        ) : isPast ? (
                          <span className="badge badge-neutral">Past Slot</span>
                        ) : (
                          <span className="badge badge-success">Available</span>
                        )}
                        {overlap && (
                          <span className="badge badge-warning">
                            Overlaps: {overlap.skillTitle}
                          </span>
                        )}
                        {isLessThanTwoHours && !taken && (
                          <span className="badge badge-neutral">
                            Starts in &lt;2h
                          </span>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      className={`btn btn-sm ${
                        isAvailable && !isOwnOffer
                          ? 'btn-primary'
                          : 'btn-secondary'
                      }`}
                      onClick={() => handleBookClick(slot.id)}
                    >
                      <Ticket size={14} />
                      Book ({offer.creditCost} cr)
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
