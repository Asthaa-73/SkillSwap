import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  SKILL_CATEGORIES,
  SKILL_LEVELS,
  formatShortDateTime,
  formatTimeOnly,
  getMentorBookings,
  getOpenSlotsCount,
  getSelectedMember,
  type CreateOfferInput,
} from '../engine/skillswap';
import type {
  ActionResult,
  AppState,
  SessionDuration,
  SkillLevel,
} from '../types/skillswap';
import { Laptop3D } from './Scene3DObjects';

interface MentorDeskViewProps {
  state: AppState;
  onCreateOffer: (input: Omit<CreateOfferInput, 'mentorId'>) => ActionResult;
  onCompleteBooking: (bookingId: string) => ActionResult;
}

function toLocalDateTimeInputValue(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(
    d.getDate()
  )}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export const MentorDeskView: React.FC<MentorDeskViewProps> = ({
  state,
  onCreateOffer,
  onCompleteBooking,
}) => {
  const member = getSelectedMember(state);
  const mentorBookings = getMentorBookings(state, member.id);
  const myOffers = state.offers.filter((o) => o.mentorId === member.id);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<string>(SKILL_CATEGORIES[0]);
  const [level, setLevel] = useState<SkillLevel>('Beginner');
  const [durationMinutes, setDurationMinutes] = useState<SessionDuration>(60);
  const [creditCostInput, setCreditCostInput] = useState<string>('3');
  const [slotInput, setSlotInput] = useState<string>(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(15, 0, 0, 0);
    return toLocalDateTimeInputValue(tomorrow);
  });
  const [slots, setSlots] = useState<string[]>([]);

  const [formFeedback, setFormFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [bookingFeedback, setBookingFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    setFormFeedback(null);
    setBookingFeedback(null);
  }, [member.id]);

  const now = new Date();

  const handleAddSlot = (rawValue?: string) => {
    const val = (rawValue ?? slotInput).trim();
    if (!val) {
      setFormFeedback({
        type: 'error',
        text: 'Please choose a date and time before adding a slot.',
      });
      return;
    }
    const parsed = new Date(val);
    if (Number.isNaN(parsed.getTime())) {
      setFormFeedback({
        type: 'error',
        text: 'Invalid slot date/time format.',
      });
      return;
    }
    if (parsed.getTime() <= Date.now()) {
      setFormFeedback({
        type: 'error',
        text: 'Time slot must be in the future.',
      });
      return;
    }
    const iso = parsed.toISOString();
    if (slots.includes(iso)) {
      setFormFeedback({
        type: 'error',
        text: 'That exact time slot is already in your list.',
      });
      return;
    }
    setFormFeedback(null);
    setSlots((prev) =>
      [...prev, iso].sort(
        (a, b) => new Date(a).getTime() - new Date(b).getTime()
      )
    );
  };

  const handleQuickAddOffset = (minutesFromNow: number) => {
    const d = new Date(Date.now() + minutesFromNow * 60_000);
    d.setSeconds(0, 0);
    handleAddSlot(toLocalDateTimeInputValue(d));
  };

  const handlePublishOffer = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedCost = Number(creditCostInput);
    const res = onCreateOffer({
      title,
      description,
      category,
      level,
      durationMinutes,
      creditCost: parsedCost,
      slotStartTimes: slots,
    });

    if (!res.ok) {
      setFormFeedback({ type: 'error', text: res.error });
      return;
    }

    setFormFeedback({ type: 'success', text: res.message });
    setTitle('');
    setDescription('');
    setSlots([]);
  };

  const handleComplete = (bookingId: string) => {
    const res = onCompleteBooking(bookingId);
    if (!res.ok) {
      setBookingFeedback({ type: 'error', text: res.error });
      return;
    }
    setBookingFeedback({ type: 'success', text: res.message });
  };

  return (
    <section aria-labelledby="mentor-heading">
      <div className="page-header">
        <div className="page-header-left">
          <Laptop3D className="page-header-obj" />
          <div>
            <h1 id="mentor-heading" className="page-title">
              Mentor Desk
            </h1>
            <p className="page-subtitle">
              Teaching workspace for <strong>{member.name}</strong> ·{' '}
              {myOffers.length} active offer{myOffers.length === 1 ? '' : 's'} ·{' '}
              {mentorBookings.length} booking
              {mentorBookings.length === 1 ? '' : 's'}
            </p>
          </div>
        </div>
      </div>

      <div className="two-col-grid">
        {/* Left: Create Offer Form */}
        <div className="card" style={{ borderTop: '4px solid #db2777' }}>
          <h2
            style={{
              margin: '0 0 4px',
              fontSize: '1.15rem',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <CalendarPlus size={18} color="#4338ca" />
            Create New Skill Offer
          </h2>
          <p
            style={{
              margin: '0 0 16px',
              fontSize: '0.84rem',
              color: 'var(--text-secondary)',
            }}
          >
            Publish a 30- or 60-minute peer session with 1 to 5 time credits.
          </p>

          {formFeedback && (
            <div
              className={`alert ${
                formFeedback.type === 'success'
                  ? 'alert-success'
                  : 'alert-error'
              }`}
              role={formFeedback.type === 'error' ? 'alert' : 'status'}
            >
              <div
                style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}
              >
                {formFeedback.type === 'success' ? (
                  <CheckCircle2
                    size={17}
                    style={{ flexShrink: 0, marginTop: 2 }}
                  />
                ) : (
                  <AlertCircle
                    size={17}
                    style={{ flexShrink: 0, marginTop: 2 }}
                  />
                )}
                <span>{formFeedback.text}</span>
              </div>
              <button
                type="button"
                className="alert-close"
                onClick={() => setFormFeedback(null)}
                aria-label="Dismiss offer feedback"
              >
                <X size={15} />
              </button>
            </div>
          )}

          <form onSubmit={handlePublishOffer} noValidate>
            <div
              style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
            >
              <div className="field-group">
                <label htmlFor="offer-title" className="field-label">
                  Skill Title *
                </label>
                <input
                  id="offer-title"
                  type="text"
                  className="input"
                  placeholder="e.g. Git Branching & Merge Conflict Rescue"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 10,
                }}
              >
                <div className="field-group">
                  <label htmlFor="offer-category" className="field-label">
                    Category *
                  </label>
                  <select
                    id="offer-category"
                    className="select"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {SKILL_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field-group">
                  <label htmlFor="offer-level" className="field-label">
                    Level *
                  </label>
                  <select
                    id="offer-level"
                    className="select"
                    value={level}
                    onChange={(e) => setLevel(e.target.value as SkillLevel)}
                  >
                    {SKILL_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {lvl}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 10,
                }}
              >
                <div className="field-group">
                  <label htmlFor="offer-duration" className="field-label">
                    Duration *
                  </label>
                  <select
                    id="offer-duration"
                    className="select"
                    value={durationMinutes}
                    onChange={(e) =>
                      setDurationMinutes(
                        Number(e.target.value) as SessionDuration
                      )
                    }
                  >
                    <option value={30}>30 minutes</option>
                    <option value={60}>60 minutes</option>
                  </select>
                </div>

                <div className="field-group">
                  <label htmlFor="offer-cost" className="field-label">
                    Credit Cost (1–5) *
                  </label>
                  <input
                    id="offer-cost"
                    type="number"
                    min={1}
                    max={5}
                    step={1}
                    className="input"
                    value={creditCostInput}
                    onChange={(e) => setCreditCostInput(e.target.value)}
                  />
                </div>
              </div>

              <div className="field-group">
                <label htmlFor="offer-desc" className="field-label">
                  Brief Description (optional)
                </label>
                <textarea
                  id="offer-desc"
                  className="textarea"
                  placeholder="What will the learner walk away with?"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="field-group">
                <label htmlFor="offer-slot-input" className="field-label">
                  Available Time Slots * (at least 1 future slot)
                </label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    id="offer-slot-input"
                    type="datetime-local"
                    className="input"
                    value={slotInput}
                    onChange={(e) => setSlotInput(e.target.value)}
                  />
                  <button
                    type="button"
                    className="btn btn-secondary"
                    style={{ whiteSpace: 'nowrap' }}
                    onClick={() => handleAddSlot()}
                  >
                    <Plus size={15} />
                    Add Slot
                  </button>
                </div>

                <div
                  style={{
                    display: 'flex',
                    gap: 6,
                    flexWrap: 'wrap',
                    marginTop: 6,
                  }}
                >
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleQuickAddOffset(90)}
                  >
                    +1.5 hrs from now
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleQuickAddOffset(24 * 60)}
                  >
                    +24 hrs from now
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleQuickAddOffset(48 * 60)}
                  >
                    +48 hrs from now
                  </button>
                </div>

                {slots.length > 0 && (
                  <div
                    style={{
                      marginTop: 10,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 6,
                    }}
                  >
                    {slots.map((iso) => (
                      <div
                        key={iso}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          padding: '7px 10px',
                          background: 'var(--surface-muted)',
                          borderRadius: 8,
                          fontSize: '0.84rem',
                        }}
                      >
                        <span>{formatShortDateTime(iso)}</span>
                        <button
                          type="button"
                          className="alert-close"
                          aria-label={`Remove slot ${formatShortDateTime(iso)}`}
                          onClick={() =>
                            setSlots((prev) => prev.filter((s) => s !== iso))
                          }
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ marginTop: 4 }}
              >
                Publish Skill Offer
              </button>
            </div>
          </form>
        </div>

        {/* Right: Incoming Bookings & Mentor's Offers */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card" style={{ borderTop: '4px solid #0d9488' }}>
            <h2
              style={{
                margin: '0 0 4px',
                fontSize: '1.15rem',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
              }}
            >
              <Briefcase size={18} color="#0d9488" />
              Bookings on Your Offers ({mentorBookings.length})
            </h2>
            <p
              style={{
                margin: '0 0 14px',
                fontSize: '0.84rem',
                color: 'var(--text-secondary)',
              }}
            >
              Sorted by start time. Credits are earned only when you mark a
              started session as Completed.
            </p>

            {bookingFeedback && (
              <div
                className={`alert ${
                  bookingFeedback.type === 'success'
                    ? 'alert-success'
                    : 'alert-error'
                }`}
                role={bookingFeedback.type === 'error' ? 'alert' : 'status'}
              >
                <div
                  style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}
                >
                  {bookingFeedback.type === 'success' ? (
                    <CheckCircle2
                      size={17}
                      style={{ flexShrink: 0, marginTop: 2 }}
                    />
                  ) : (
                    <AlertCircle
                      size={17}
                      style={{ flexShrink: 0, marginTop: 2 }}
                    />
                  )}
                  <span>{bookingFeedback.text}</span>
                </div>
                <button
                  type="button"
                  className="alert-close"
                  onClick={() => setBookingFeedback(null)}
                  aria-label="Dismiss completion feedback"
                >
                  <X size={15} />
                </button>
              </div>
            )}

            {mentorBookings.length === 0 ? (
              <div className="empty-state">
                <Clock size={26} color="#64748b" />
                <h3>No incoming bookings yet</h3>
                <p>
                  When other students book {member.name}&apos;s skill offers,
                  their sessions will appear here sorted by start time.
                </p>
              </div>
            ) : (
              <div
                style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
              >
                {mentorBookings.map((b) => {
                  const hasStarted =
                    now.getTime() >= new Date(b.startTime).getTime();

                  return (
                    <div
                      key={b.id}
                      style={{
                        border: '1px solid var(--border)',
                        borderRadius: 10,
                        padding: 13,
                        background: 'var(--surface)',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          gap: 10,
                          flexWrap: 'wrap',
                        }}
                      >
                        <div>
                          <div className="badge-row" style={{ marginBottom: 6 }}>
                            <span className="mono badge badge-neutral">
                              {b.id}
                            </span>
                            <span
                              className={`badge ${
                                b.status === 'Booked'
                                  ? 'badge-primary'
                                  : b.status === 'Completed'
                                  ? 'badge-success'
                                  : 'badge-danger'
                              }`}
                            >
                              {b.status}
                            </span>
                            <span className="badge badge-accent">
                              +{b.creditCost} cr on completion
                            </span>
                          </div>

                          <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>
                            {b.skillTitle}
                          </div>
                          <div
                            style={{
                              fontSize: '0.83rem',
                              color: 'var(--text-secondary)',
                              marginTop: 2,
                            }}
                          >
                            Learner: <strong>{b.learnerName}</strong> ·{' '}
                            {formatShortDateTime(b.startTime)} –{' '}
                            {formatTimeOnly(b.endTime)}
                          </div>
                        </div>

                        <div
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'flex-end',
                            gap: 5,
                          }}
                        >
                          {b.status === 'Booked' && (
                            <>
                              <button
                                type="button"
                                className={`btn btn-sm ${
                                  hasStarted ? 'btn-success' : 'btn-secondary'
                                }`}
                                onClick={() => handleComplete(b.id)}
                              >
                                <CheckCircle2 size={14} />
                                Mark Completed
                              </button>
                              <span
                                style={{
                                  fontSize: '0.75rem',
                                  color: hasStarted
                                    ? 'var(--success)'
                                    : 'var(--text-muted)',
                                }}
                              >
                                {hasStarted
                                  ? 'Session started — ready to complete'
                                  : 'Upcoming — cannot complete yet'}
                              </span>
                            </>
                          )}

                          {b.status === 'Completed' && (
                            <span className="badge badge-success">
                              +{b.creditCost} cr credited
                            </span>
                          )}

                          {b.status === 'Cancelled' && (
                            <span className="badge badge-neutral">
                              Cancelled by learner
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="card">
            <h2 style={{ margin: '0 0 10px', fontSize: '1rem' }}>
              {member.name}&apos;s Published Offers ({myOffers.length})
            </h2>
            {myOffers.length === 0 ? (
              <p
                style={{
                  margin: 0,
                  fontSize: '0.875rem',
                  color: 'var(--text-secondary)',
                }}
              >
                No published offers yet. Use the form on the left to publish
                your first skill!
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {myOffers.map((o) => {
                  const open = getOpenSlotsCount(state, o, now);
                  return (
                    <div
                      key={o.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: '9px 12px',
                        borderRadius: 8,
                        background: 'var(--surface-muted)',
                        fontSize: '0.85rem',
                        gap: 8,
                      }}
                    >
                      <div>
                        <strong>{o.title}</strong>
                        <div style={{ fontSize: '0.77rem', color: 'var(--text-muted)' }}>
                          {o.category} · {o.level} · {o.durationMinutes} min ·{' '}
                          {o.creditCost} cr
                        </div>
                      </div>
                      <span
                        className={`badge ${
                          open === 0 ? 'badge-danger' : 'badge-success'
                        }`}
                      >
                        {open === 0 ? 'Fully Booked' : `${open} open`}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
