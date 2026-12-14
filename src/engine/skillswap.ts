import type {
  ActionResult,
  AppState,
  Booking,
  LedgerTransaction,
  Member,
  SessionDuration,
  SkillLevel,
  SkillOffer,
  TimeSlot,
} from '../types/skillswap';

export const STARTING_CREDITS = 10;
export const MAX_ACTIVE_BOOKINGS = 3;
export const TWO_HOURS_MS = 2 * 60 * 60 * 1000;

export const SKILL_CATEGORIES = [
  'Programming',
  'Design',
  'Data & AI',
  'Math & Science',
  'Languages',
  'Music & Media',
  'Writing & Career',
] as const;

export const SKILL_LEVELS: SkillLevel[] = ['Beginner', 'Intermediate', 'Advanced'];

export type MarketplaceSortOption =
  | 'rating-desc'
  | 'rating-asc'
  | 'cost-asc'
  | 'cost-desc';

export interface MarketplaceFilter {
  query: string;
  category: string;
  level: string;
  sortBy: MarketplaceSortOption;
}

export interface CreateOfferInput {
  mentorId: string;
  title: string;
  description: string;
  category: string;
  level: SkillLevel;
  durationMinutes: SessionDuration;
  creditCost: number;
  slotStartTimes: string[];
}

export function getSelectedMember(state: AppState): Member {
  return (
    state.members.find((m) => m.id === state.selectedMemberId) ?? state.members[0]
  );
}

export function getMemberTransactions(
  state: AppState,
  memberId: string
): LedgerTransaction[] {
  return state.transactions
    .filter((t) => t.memberId === memberId)
    .slice()
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
}

export function getMemberBalance(state: AppState, memberId: string): number {
  const member = state.members.find((m) => m.id === memberId);
  const base = member ? member.startingCredits : STARTING_CREDITS;
  const ledgerSum = state.transactions
    .filter((t) => t.memberId === memberId)
    .reduce((sum, tx) => sum + tx.amount, 0);
  return base + ledgerSum;
}

export function getActiveLearnerBookings(
  state: AppState,
  memberId: string
): Booking[] {
  return state.bookings.filter(
    (b) => b.learnerId === memberId && b.status === 'Booked'
  );
}

export function getLearnerBookings(
  state: AppState,
  memberId: string
): Booking[] {
  return state.bookings
    .filter((b) => b.learnerId === memberId)
    .slice()
    .sort(
      (a, b) =>
        new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
    );
}

export function getMentorBookings(
  state: AppState,
  mentorId: string
): Booking[] {
  return state.bookings
    .filter((b) => b.mentorId === mentorId)
    .slice()
    .sort(
      (a, b) =>
        new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
    );
}

export function isSlotTaken(state: AppState, slotId: string): boolean {
  return state.bookings.some(
    (b) =>
      b.slotId === slotId &&
      (b.status === 'Booked' || b.status === 'Completed')
  );
}

export function getOpenSlots(
  state: AppState,
  offer: SkillOffer,
  now: Date = new Date()
): TimeSlot[] {
  const nowMs = now.getTime();
  return offer.slots.filter(
    (slot) =>
      !isSlotTaken(state, slot.id) &&
      new Date(slot.startTime).getTime() > nowMs
  );
}

export function getOpenSlotsCount(
  state: AppState,
  offer: SkillOffer,
  now: Date = new Date()
): number {
  return getOpenSlots(state, offer, now).length;
}

export function isOfferFullyBooked(
  state: AppState,
  offer: SkillOffer,
  now: Date = new Date()
): boolean {
  return getOpenSlotsCount(state, offer, now) === 0;
}

export function doIntervalsOverlap(
  startAMs: number,
  endAMs: number,
  startBMs: number,
  endBMs: number
): boolean {
  return startAMs < endBMs && startBMs < endAMs;
}

export function findOverlappingBooking(
  state: AppState,
  memberId: string,
  slotStartISO: string,
  slotEndISO: string
): Booking | undefined {
  const targetStart = new Date(slotStartISO).getTime();
  const targetEnd = new Date(slotEndISO).getTime();

  return state.bookings.find((b) => {
    if (b.status !== 'Booked') return false;
    if (b.learnerId !== memberId && b.mentorId !== memberId) return false;
    const bStart = new Date(b.startTime).getTime();
    const bEnd = new Date(b.endTime).getTime();
    return doIntervalsOverlap(targetStart, targetEnd, bStart, bEnd);
  });
}

export function filterAndSortOffers(
  state: AppState,
  filter: MarketplaceFilter,
  now: Date = new Date()
): SkillOffer[] {
  const q = filter.query.trim().toLowerCase();

  const filtered = state.offers.filter((offer) => {
    const matchesQuery =
      q === '' ||
      offer.title.toLowerCase().includes(q) ||
      offer.mentorName.toLowerCase().includes(q);
    const matchesCategory =
      filter.category === 'All' || offer.category === filter.category;
    const matchesLevel =
      filter.level === 'All' || offer.level === filter.level;

    return matchesQuery && matchesCategory && matchesLevel;
  });

  return filtered.slice().sort((a, b) => {
    switch (filter.sortBy) {
      case 'cost-asc':
        if (a.creditCost !== b.creditCost) return a.creditCost - b.creditCost;
        return b.averageRating - a.averageRating;
      case 'cost-desc':
        if (a.creditCost !== b.creditCost) return b.creditCost - a.creditCost;
        return b.averageRating - a.averageRating;
      case 'rating-asc':
        if (a.averageRating !== b.averageRating) {
          return a.averageRating - b.averageRating;
        }
        return a.creditCost - b.creditCost;
      case 'rating-desc':
      default:
        if (b.averageRating !== a.averageRating) {
          return b.averageRating - a.averageRating;
        }
        return (
          getOpenSlotsCount(state, b, now) - getOpenSlotsCount(state, a, now)
        );
    }
  });
}

export function formatShortDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function formatTimeOnly(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function bookSession(
  state: AppState,
  params: { learnerId: string; offerId: string; slotId: string },
  now: Date = new Date()
): ActionResult {
  const learner = state.members.find((m) => m.id === params.learnerId);
  if (!learner) {
    return { ok: false, error: 'Selected learner account was not found.' };
  }

  const offer = state.offers.find((o) => o.id === params.offerId);
  if (!offer) {
    return { ok: false, error: 'Selected skill offer was not found.' };
  }

  if (offer.mentorId === learner.id) {
    return {
      ok: false,
      error:
        'You cannot book your own skill offer. Switch to another demo member to book this session.',
    };
  }

  const slot = offer.slots.find((s) => s.id === params.slotId);
  if (!slot) {
    return { ok: false, error: 'Selected time slot was not found.' };
  }

  if (isSlotTaken(state, slot.id)) {
    return {
      ok: false,
      error:
        'This time slot is already taken by another learner. Please choose an open slot.',
    };
  }

  if (new Date(slot.startTime).getTime() <= now.getTime()) {
    return {
      ok: false,
      error:
        'This time slot is in the past and cannot be booked. Please pick an upcoming slot.',
    };
  }

  const activeBookings = getActiveLearnerBookings(state, learner.id);
  if (activeBookings.length >= MAX_ACTIVE_BOOKINGS) {
    return {
      ok: false,
      error: `Booking limit reached: ${learner.name} already has ${MAX_ACTIVE_BOOKINGS} active bookings. Complete or cancel an existing session before booking another.`,
    };
  }

  const overlapping = findOverlappingBooking(
    state,
    learner.id,
    slot.startTime,
    slot.endTime
  );
  if (overlapping) {
    const roleLabel =
      overlapping.learnerId === learner.id ? 'learning' : 'mentoring';
    return {
      ok: false,
      error: `Time overlap detected: you are already ${roleLabel} "${overlapping.skillTitle}" (${formatShortDateTime(
        overlapping.startTime
      )} – ${formatTimeOnly(overlapping.endTime)}).`,
    };
  }

  const balance = getMemberBalance(state, learner.id);
  if (balance < offer.creditCost) {
    return {
      ok: false,
      error: `Insufficient credits: "${offer.title}" costs ${offer.creditCost} credit${
        offer.creditCost === 1 ? '' : 's'
      }, but ${learner.name} has ${balance} credit${balance === 1 ? '' : 's'}.`,
    };
  }

  let seq = state.nextBookingSeq;
  let bookingId = `BK-${seq}`;
  while (state.bookings.some((b) => b.id === bookingId)) {
    seq += 1;
    bookingId = `BK-${seq}`;
  }

  const txId = `TX-${state.nextTxSeq}`;
  const nowISO = now.toISOString();

  const newBooking: Booking = {
    id: bookingId,
    offerId: offer.id,
    slotId: slot.id,
    learnerId: learner.id,
    learnerName: learner.name,
    mentorId: offer.mentorId,
    mentorName: offer.mentorName,
    skillTitle: offer.title,
    category: offer.category,
    level: offer.level,
    durationMinutes: offer.durationMinutes,
    creditCost: offer.creditCost,
    startTime: slot.startTime,
    endTime: slot.endTime,
    status: 'Booked',
    createdAt: nowISO,
    completedAt: null,
    cancelledAt: null,
    refundAmount: null,
    rating: null,
    ratedAt: null,
  };

  const newTx: LedgerTransaction = {
    id: txId,
    memberId: learner.id,
    type: 'BOOKING_DEDUCTION',
    amount: -offer.creditCost,
    bookingId,
    offerId: offer.id,
    sessionTitle: offer.title,
    counterpartName: offer.mentorName,
    note: `Booked session with ${offer.mentorName}`,
    createdAt: nowISO,
  };

  const nextState: AppState = {
    ...state,
    bookings: [...state.bookings, newBooking],
    transactions: [...state.transactions, newTx],
    nextBookingSeq: seq + 1,
    nextTxSeq: state.nextTxSeq + 1,
  };

  return {
    ok: true,
    state: nextState,
    booking: newBooking,
    message: `Booking confirmed! ID: ${bookingId} — "${offer.title}" on ${formatShortDateTime(
      slot.startTime
    )}. ${offer.creditCost} credit${offer.creditCost === 1 ? '' : 's'} deducted.`,
  };
}

export function calculateCancellationRefund(
  creditCost: number,
  startTimeISO: string,
  now: Date = new Date()
): number {
  const msUntilStart = new Date(startTimeISO).getTime() - now.getTime();
  if (msUntilStart >= TWO_HOURS_MS) {
    return creditCost;
  }
  return Math.floor(creditCost * 0.5);
}

export function cancelBooking(
  state: AppState,
  params: { bookingId: string; learnerId: string },
  now: Date = new Date()
): ActionResult {
  const booking = state.bookings.find((b) => b.id === params.bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }

  if (booking.learnerId !== params.learnerId) {
    return {
      ok: false,
      error: 'Only the learner who booked this session can cancel it.',
    };
  }

  if (booking.status === 'Completed') {
    return {
      ok: false,
      error: 'Completed sessions cannot be cancelled.',
    };
  }

  if (booking.status === 'Cancelled') {
    return {
      ok: false,
      error: 'This session has already been cancelled.',
    };
  }

  const refund = calculateCancellationRefund(
    booking.creditCost,
    booking.startTime,
    now
  );
  const msUntilStart = new Date(booking.startTime).getTime() - now.getTime();
  const isFullRefund = msUntilStart >= TWO_HOURS_MS;
  const nowISO = now.toISOString();

  const refundTx: LedgerTransaction = {
    id: `TX-${state.nextTxSeq}`,
    memberId: booking.learnerId,
    type: 'CANCELLATION_REFUND',
    amount: refund,
    bookingId: booking.id,
    offerId: booking.offerId,
    sessionTitle: booking.skillTitle,
    counterpartName: booking.mentorName,
    note: isFullRefund
      ? 'Full refund (cancelled 2+ hours before session)'
      : '50% rounded-down refund (cancelled <2 hours before session)',
    createdAt: nowISO,
  };

  const nextBookings = state.bookings.map((b) =>
    b.id === booking.id
      ? {
          ...b,
          status: 'Cancelled' as const,
          cancelledAt: nowISO,
          refundAmount: refund,
        }
      : b
  );

  const nextState: AppState = {
    ...state,
    bookings: nextBookings,
    transactions: [...state.transactions, refundTx],
    nextTxSeq: state.nextTxSeq + 1,
  };

  return {
    ok: true,
    state: nextState,
    refundAmount: refund,
    message: `Booking ${booking.id} cancelled. ${refund} credit${
      refund === 1 ? '' : 's'
    } refunded (${
      isFullRefund ? 'full refund, 2+ hrs notice' : '50% rounded down, <2 hrs notice'
    }) and the slot is reopened.`,
  };
}

export function completeBooking(
  state: AppState,
  params: { bookingId: string; mentorId: string },
  now: Date = new Date()
): ActionResult {
  const booking = state.bookings.find((b) => b.id === params.bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }

  if (booking.mentorId !== params.mentorId) {
    return {
      ok: false,
      error: 'Only the session mentor can mark this session as completed.',
    };
  }

  if (booking.status === 'Cancelled') {
    return {
      ok: false,
      error: 'Cannot complete a cancelled session.',
    };
  }

  if (booking.status === 'Completed') {
    return {
      ok: false,
      error: 'This session is already marked as completed.',
    };
  }

  if (now.getTime() < new Date(booking.startTime).getTime()) {
    return {
      ok: false,
      error: `Cannot complete session ${booking.id} before its scheduled start time (${formatShortDateTime(
        booking.startTime
      )}).`,
    };
  }

  const nowISO = now.toISOString();

  const earningTx: LedgerTransaction = {
    id: `TX-${state.nextTxSeq}`,
    memberId: booking.mentorId,
    type: 'MENTOR_EARNING',
    amount: booking.creditCost,
    bookingId: booking.id,
    offerId: booking.offerId,
    sessionTitle: booking.skillTitle,
    counterpartName: booking.learnerName,
    note: `Completed mentoring session with ${booking.learnerName}`,
    createdAt: nowISO,
  };

  const nextBookings = state.bookings.map((b) =>
    b.id === booking.id
      ? {
          ...b,
          status: 'Completed' as const,
          completedAt: nowISO,
        }
      : b
  );

  const nextState: AppState = {
    ...state,
    bookings: nextBookings,
    transactions: [...state.transactions, earningTx],
    nextTxSeq: state.nextTxSeq + 1,
  };

  return {
    ok: true,
    state: nextState,
    message: `Session ${booking.id} marked Completed! +${booking.creditCost} credit${
      booking.creditCost === 1 ? '' : 's'
    } added to ${booking.mentorName}'s wallet.`,
  };
}

export function submitRating(
  state: AppState,
  params: { bookingId: string; learnerId: string; rating: number },
  now: Date = new Date()
): ActionResult {
  const booking = state.bookings.find((b) => b.id === params.bookingId);
  if (!booking) {
    return { ok: false, error: 'Booking not found.' };
  }

  if (booking.learnerId !== params.learnerId) {
    return {
      ok: false,
      error: 'Only the learner who attended this session can rate it.',
    };
  }

  if (booking.status !== 'Completed') {
    return {
      ok: false,
      error: 'You can only rate a session after the mentor marks it Completed.',
    };
  }

  if (booking.rating !== null) {
    return {
      ok: false,
      error: 'You have already submitted a rating for this session.',
    };
  }

  if (
    !Number.isInteger(params.rating) ||
    params.rating < 1 ||
    params.rating > 5
  ) {
    return {
      ok: false,
      error: 'Rating must be an integer between 1 and 5.',
    };
  }

  const nowISO = now.toISOString();

  const nextBookings = state.bookings.map((b) =>
    b.id === booking.id
      ? { ...b, rating: params.rating, ratedAt: nowISO }
      : b
  );

  const nextOffers = state.offers.map((offer) => {
    if (offer.id !== booking.offerId) return offer;
    const ratingSum = offer.ratingSum + params.rating;
    const ratingCount = offer.ratingCount + 1;
    const averageRating = Number((ratingSum / ratingCount).toFixed(2));
    return {
      ...offer,
      ratingSum,
      ratingCount,
      averageRating,
    };
  });

  const nextState: AppState = {
    ...state,
    bookings: nextBookings,
    offers: nextOffers,
  };

  return {
    ok: true,
    state: nextState,
    message: `Thank you! Rated "${booking.skillTitle}" ${params.rating}/5 stars. Offer rating updated.`,
  };
}

export function createOffer(
  state: AppState,
  input: CreateOfferInput,
  now: Date = new Date()
): ActionResult {
  const mentor = state.members.find((m) => m.id === input.mentorId);
  if (!mentor) {
    return { ok: false, error: 'Selected mentor account was not found.' };
  }

  const title = input.title.trim();
  if (title.length < 3) {
    return {
      ok: false,
      error: 'Skill title is required and must be at least 3 characters.',
    };
  }

  const category = input.category.trim();
  if (!category) {
    return { ok: false, error: 'Please choose a skill category.' };
  }

  if (!SKILL_LEVELS.includes(input.level)) {
    return {
      ok: false,
      error: 'Level must be Beginner, Intermediate, or Advanced.',
    };
  }

  if (input.durationMinutes !== 30 && input.durationMinutes !== 60) {
    return {
      ok: false,
      error: 'Session duration must be 30 or 60 minutes.',
    };
  }

  if (
    !Number.isInteger(input.creditCost) ||
    input.creditCost < 1 ||
    input.creditCost > 5
  ) {
    return {
      ok: false,
      error: 'Credit cost must be a whole number from 1 to 5.',
    };
  }

  if (!input.slotStartTimes || input.slotStartTimes.length === 0) {
    return {
      ok: false,
      error: 'Please add at least one upcoming time slot for this offer.',
    };
  }

  const nowMs = now.getTime();
  const seenTimes = new Set<number>();
  const parsedSlots: TimeSlot[] = [];
  const offerId = `off-${state.nextOfferSeq}`;

  for (let i = 0; i < input.slotStartTimes.length; i += 1) {
    const raw = input.slotStartTimes[i];
    const startDate = new Date(raw);
    const startMs = startDate.getTime();
    if (Number.isNaN(startMs)) {
      return {
        ok: false,
        error: `Slot #${i + 1} is not a valid date and time.`,
      };
    }
    if (startMs <= nowMs) {
      return {
        ok: false,
        error: `Slot #${i + 1} (${formatShortDateTime(
          startDate.toISOString()
        )}) is in the past. All new slots must be in the future.`,
      };
    }
    if (seenTimes.has(startMs)) {
      return {
        ok: false,
        error: `Duplicate time slot found (${formatShortDateTime(
          startDate.toISOString()
        )}). Each slot must have a unique start time.`,
      };
    }
    seenTimes.add(startMs);
    const endDate = new Date(startMs + input.durationMinutes * 60_000);
    parsedSlots.push({
      id: `slot-${offerId}-${i + 1}`,
      startTime: startDate.toISOString(),
      endTime: endDate.toISOString(),
    });
  }

  parsedSlots.sort(
    (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
  );

  const description =
    input.description.trim() ||
    `Interactive ${input.durationMinutes}-minute ${input.level.toLowerCase()} session led by ${mentor.name}.`;

  const newOffer: SkillOffer = {
    id: offerId,
    title,
    description,
    mentorId: mentor.id,
    mentorName: mentor.name,
    category,
    level: input.level,
    durationMinutes: input.durationMinutes,
    creditCost: input.creditCost,
    ratingSum: 0,
    ratingCount: 0,
    averageRating: 0,
    slots: parsedSlots,
  };

  const nextState: AppState = {
    ...state,
    offers: [newOffer, ...state.offers],
    nextOfferSeq: state.nextOfferSeq + 1,
  };

  return {
    ok: true,
    state: nextState,
    offer: newOffer,
    message: `Offer "${newOffer.title}" published with ${parsedSlots.length} open slot${
      parsedSlots.length === 1 ? '' : 's'
    }!`,
  };
}
