import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CalendarX,
  CheckCircle2,
  Clock,
  Star,
  X,
} from 'lucide-react';
import {
  TWO_HOURS_MS,
  calculateCancellationRefund,
  formatShortDateTime,
  formatTimeOnly,
  getLearnerBookings,
  getSelectedMember,
} from '../engine/skillswap';
import type { ActionResult, AppState, BookingStatus } from '../types/skillswap';
import { Clock3D } from './Scene3DObjects';

interface MySessionsViewProps {
  state: AppState;
  onCancelBooking: (bookingId: string) => ActionResult;
  onRateBooking: (bookingId: string, rating: number) => ActionResult;
}

const STATUS_BADGE: Record<BookingStatus, string> = {
  Booked: 'badge-primary',
  Completed: 'badge-success',
  Cancelled: 'badge-danger',
};

export const MySessionsView: React.FC<MySessionsViewProps> = ({
  state,
  onCancelBooking,
  onRateBooking,
}) => {
  const member = getSelectedMember(state);
  const bookings = getLearnerBookings(state, member.id);

  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [draftRatings, setDraftRatings] = useState<Record<string, number>>({});
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    setFeedback(null);
  }, [member.id]);

  const now = new Date();
  const filtered = bookings.filter((b) =>
    statusFilter === 'All' ? true : b.status === statusFilter
  );

  const handleCancel = (bookingId: string) => {
    const res = onCancelBooking(bookingId);
    if (!res.ok) {
      setFeedback({ type: 'error', text: res.error });
      return;
    }
    setFeedback({ type: 'success', text: res.message });
  };

  const handleSubmitRating = (bookingId: string) => {
    const score = draftRatings[bookingId] ?? 5;
    const res = onRateBooking(bookingId, score);
    if (!res.ok) {
      setFeedback({ type: 'error', text: res.error });
      return;
    }
    setFeedback({ type: 'success', text: res.message });
  };

  return (
    <section aria-labelledby="mysessions-heading">
      <div className="page-header">
        <div className="page-header-left">
          <Clock3D className="page-header-obj" />
          <div>
            <h1 id="mysessions-heading" className="page-title">
              My Sessions
            </h1>
            <p className="page-subtitle">
              Learner bookings for <strong>{member.name}</strong> · Manage
              cancellations and submit post-session ratings
            </p>
          </div>
        </div>

        <div className="badge-row" role="tablist" aria-label="Filter sessions">
          {(['All', 'Booked', 'Completed', 'Cancelled'] as const).map((tab) => {
            const count =
              tab === 'All'
                ? bookings.length
                : bookings.filter((b) => b.status === tab).length;
            return (
              <button
                key={tab}
                type="button"
                className={`btn btn-sm ${
                  statusFilter === tab ? 'btn-primary' : 'btn-secondary'
                }`}
                onClick={() => setStatusFilter(tab)}
              >
                {tab} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {feedback && (
        <div
          className={`alert ${
            feedback.type === 'success' ? 'alert-success' : 'alert-error'
          }`}
          role={feedback.type === 'error' ? 'alert' : 'status'}
        >
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            {feedback.type === 'success' ? (
              <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            ) : (
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            className="alert-close"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="empty-state">
          <CalendarX size={28} color="#64748b" />
          <h3>No sessions found</h3>
          <p>
            {statusFilter === 'All'
              ? `${member.name} has not booked any sessions yet. Head to the Skill Marketplace to reserve a slot.`
              : `No ${statusFilter.toLowerCase()} sessions for ${member.name}.`}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {filtered.map((booking) => {
            const msUntilStart =
              new Date(booking.startTime).getTime() - now.getTime();
            const isFullRefund = msUntilStart >= TWO_HOURS_MS;
            const previewRefund = calculateCancellationRefund(
              booking.creditCost,
              booking.startTime,
              now
            );
            const selectedRating = draftRatings[booking.id] ?? 5;

            return (
              <article key={booking.id} className="card">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 16,
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <div className="badge-row" style={{ marginBottom: 8 }}>
                      <span className="mono badge badge-neutral">
                        {booking.id}
                      </span>
                      <span className={`badge ${STATUS_BADGE[booking.status]}`}>
                        {booking.status}
                      </span>
                      <span className="badge badge-primary">
                        {booking.category}
                      </span>
                      <span className="badge badge-neutral">
                        {booking.durationMinutes} min · {booking.creditCost}{' '}
                        credit{booking.creditCost === 1 ? '' : 's'}
                      </span>
                    </div>

                    <h2 style={{ margin: '0 0 4px', fontSize: '1.1rem' }}>
                      {booking.skillTitle}
                    </h2>
                    <div
                      style={{
                        fontSize: '0.88rem',
                        color: 'var(--text-secondary)',
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 14,
                      }}
                    >
                      <span>
                        Mentor: <strong>{booking.mentorName}</strong>
                      </span>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                        }}
                      >
                        <Clock size={14} />
                        {formatShortDateTime(booking.startTime)} –{' '}
                        {formatTimeOnly(booking.endTime)}
                      </span>
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-end',
                      gap: 8,
                    }}
                  >
                    {booking.status === 'Booked' && (
                      <>
                        <button
                          type="button"
                          className="btn btn-danger-outline btn-sm"
                          onClick={() => handleCancel(booking.id)}
                        >
                          Cancel Session
                        </button>
                        <span
                          style={{
                            fontSize: '0.76rem',
                            color: 'var(--text-muted)',
                            textAlign: 'right',
                          }}
                        >
                          {isFullRefund
                            ? `2+ hrs notice: full refund (${previewRefund} cr)`
                            : `<2 hrs notice: 50% refund (${previewRefund} cr)`}
                        </span>
                      </>
                    )}

                    {booking.status === 'Cancelled' && (
                      <span
                        className="badge badge-warning"
                        style={{ fontSize: '0.78rem' }}
                      >
                        Refunded: {booking.refundAmount ?? 0} credit
                        {(booking.refundAmount ?? 0) === 1 ? '' : 's'} · Slot
                        reopened
                      </span>
                    )}

                    {booking.status === 'Completed' &&
                      booking.rating !== null && (
                        <div
                          className="badge badge-warning"
                          style={{ padding: '5px 10px' }}
                        >
                          <Star size={14} fill="#f59e0b" color="#b45309" />
                          Rated {booking.rating}/5
                        </div>
                      )}
                  </div>
                </div>

                {booking.status === 'Completed' && booking.rating === null && (
                  <div
                    style={{
                      marginTop: 14,
                      paddingTop: 14,
                      borderTop: '1px solid var(--border)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                        flexWrap: 'wrap',
                      }}
                    >
                      <span style={{ fontSize: '0.86rem', fontWeight: 600 }}>
                        Rate this session (1–5):
                      </span>
                      <div className="star-picker" role="group" aria-label={`Rate ${booking.skillTitle}`}>
                        {[1, 2, 3, 4, 5].map((num) => (
                          <button
                            key={num}
                            type="button"
                            className={`star-btn ${
                              selectedRating === num ? 'selected' : ''
                            }`}
                            onClick={() =>
                              setDraftRatings((prev) => ({
                                ...prev,
                                [booking.id]: num,
                              }))
                            }
                          >
                            <Star
                              size={13}
                              fill={num <= selectedRating ? '#f59e0b' : 'none'}
                              color="#b45309"
                            />
                            {num}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => handleSubmitRating(booking.id)}
                    >
                      Submit Rating ({selectedRating}/5)
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
