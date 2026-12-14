import { describe, expect, it } from 'vitest';
import { createInitialState } from '../data/seedData';
import {
  STARTING_CREDITS,
  bookSession,
  cancelBooking,
  completeBooking,
  createOffer,
  filterAndSortOffers,
  getActiveLearnerBookings,
  getMemberBalance,
  getOpenSlotsCount,
  isOfferFullyBooked,
  submitRating,
} from './skillswap';

const BASE_NOW = new Date('2026-12-14T10:00:00.000Z');

describe('SkillSwap Engine', () => {
  it('seeds at least 12 offers and reconciles every member balance with starting 10 + ledger', () => {
    const state = createInitialState(BASE_NOW);
    expect(state.offers.length).toBeGreaterThanOrEqual(12);

    // At least one fully booked offer exists
    const fullyBooked = state.offers.filter((o) =>
      isOfferFullyBooked(state, o, BASE_NOW)
    );
    expect(fullyBooked.length).toBeGreaterThanOrEqual(1);

    for (const member of state.members) {
      const txSum = state.transactions
        .filter((t) => t.memberId === member.id)
        .reduce((s, t) => s + t.amount, 0);
      expect(getMemberBalance(state, member.id)).toBe(STARTING_CREDITS + txSum);
    }
  });

  it('supports combined search, category filter, level filter, and sorting', () => {
    const state = createInitialState(BASE_NOW);

    const results = filterAndSortOffers(
      state,
      {
        query: 'Aarav',
        category: 'Programming',
        level: 'Intermediate',
        sortBy: 'cost-asc',
      },
      BASE_NOW
    );

    expect(results.length).toBe(1);
    expect(results[0].id).toBe('off-2');

    const sortedByCostAsc = filterAndSortOffers(
      state,
      {
        query: '',
        category: 'All',
        level: 'All',
        sortBy: 'cost-asc',
      },
      BASE_NOW
    );
    for (let i = 1; i < sortedByCostAsc.length; i += 1) {
      expect(sortedByCostAsc[i].creditCost).toBeGreaterThanOrEqual(
        sortedByCostAsc[i - 1].creditCost
      );
    }

    const sortedByRatingDesc = filterAndSortOffers(
      state,
      {
        query: '',
        category: 'All',
        level: 'All',
        sortBy: 'rating-desc',
      },
      BASE_NOW
    );
    for (let i = 1; i < sortedByRatingDesc.length; i += 1) {
      expect(sortedByRatingDesc[i - 1].averageRating).toBeGreaterThanOrEqual(
        sortedByRatingDesc[i].averageRating
      );
    }
  });

  it('books a session, deducts credits, creates unique booking ID & ledger entry, and does not credit mentor yet', () => {
    const state = createInitialState(BASE_NOW);
    const initialAaravBal = getMemberBalance(state, 'mem-1');
    const initialMayaBal = getMemberBalance(state, 'mem-2');
    const offer = state.offers.find((o) => o.id === 'off-3')!; // Maya's 3-cr offer
    const openBefore = getOpenSlotsCount(state, offer, BASE_NOW);

    const res = bookSession(
      state,
      { learnerId: 'mem-1', offerId: 'off-3', slotId: 'slot-off-3-3' },
      BASE_NOW
    );
    expect(res.ok).toBe(true);
    if (!res.ok) return;

    expect(res.booking?.id).toMatch(/^BK-\d+$/);
    expect(getMemberBalance(res.state, 'mem-1')).toBe(
      initialAaravBal - offer.creditCost
    );
    // Mentor is NOT credited at booking time
    expect(getMemberBalance(res.state, 'mem-2')).toBe(initialMayaBal);

    const updatedOffer = res.state.offers.find((o) => o.id === 'off-3')!;
    expect(getOpenSlotsCount(res.state, updatedOffer, BASE_NOW)).toBe(
      openBefore - 1
    );

    const tx = res.state.transactions.find(
      (t) => t.bookingId === res.booking?.id && t.memberId === 'mem-1'
    );
    expect(tx).toBeDefined();
    expect(tx?.type).toBe('BOOKING_DEDUCTION');
    expect(tx?.amount).toBe(-offer.creditCost);
  });

  it('blocks self-booking, taken slots, past slots, overlaps, 3-booking limit, and insufficient credits', () => {
    const state = createInitialState(BASE_NOW);

    // 1. Self-booking
    const selfRes = bookSession(
      state,
      { learnerId: 'mem-1', offerId: 'off-1', slotId: 'slot-off-1-2' },
      BASE_NOW
    );
    expect(selfRes.ok).toBe(false);

    // 2. Taken slot (off-13 slot 1 is booked by mem-5)
    const takenRes = bookSession(
      state,
      { learnerId: 'mem-1', offerId: 'off-13', slotId: 'slot-off-13-1' },
      BASE_NOW
    );
    expect(takenRes.ok).toBe(false);

    // 3. Past slot (off-2 has slot-off-2-0 at -90 mins)
    const pastRes = bookSession(
      state,
      { learnerId: 'mem-3', offerId: 'off-2', slotId: 'slot-off-2-0' },
      BASE_NOW
    );
    expect(pastRes.ok).toBe(false);

    // 4. Overlapping session: mem-1 books off-3 slot-off-3-2 (Day+1 14:00)
    // and also tries off-11? Wait: mem-1 owns off-1, so use mem-4 (Sofia, 9 credits)
    // to book off-1 slot-off-1-3 (Day+1 14:00) and then off-3 slot-off-3-2 (Day+1 14:00).
    const firstOverlap = bookSession(
      state,
      { learnerId: 'mem-4', offerId: 'off-1', slotId: 'slot-off-1-3' },
      BASE_NOW
    );
    expect(firstOverlap.ok).toBe(true);
    if (!firstOverlap.ok) return;

    const secondOverlap = bookSession(
      firstOverlap.state,
      { learnerId: 'mem-4', offerId: 'off-3', slotId: 'slot-off-3-2' },
      BASE_NOW
    );
    expect(secondOverlap.ok).toBe(false);
    if (!secondOverlap.ok) {
      expect(secondOverlap.error.toLowerCase()).toContain('overlap');
    }

    // 5. Three-booking limit: mem-1 has 0 active bookings and 10 credits.
    // Book 3 cheap offers (off-4: 2cr, off-7: 1cr, off-9: 2cr => total 5cr spent, 5cr left)
    const b1 = bookSession(
      state,
      { learnerId: 'mem-1', offerId: 'off-4', slotId: 'slot-off-4-1' },
      BASE_NOW
    );
    expect(b1.ok).toBe(true);
    if (!b1.ok) return;

    const b2 = bookSession(
      b1.state,
      { learnerId: 'mem-1', offerId: 'off-7', slotId: 'slot-off-7-2' },
      BASE_NOW
    );
    expect(b2.ok).toBe(true);
    if (!b2.ok) return;

    const b3 = bookSession(
      b2.state,
      { learnerId: 'mem-1', offerId: 'off-9', slotId: 'slot-off-9-2' },
      BASE_NOW
    );
    expect(b3.ok).toBe(true);
    if (!b3.ok) return;

    expect(getActiveLearnerBookings(b3.state, 'mem-1').length).toBe(3);

    const b4 = bookSession(
      b3.state,
      { learnerId: 'mem-1', offerId: 'off-6', slotId: 'slot-off-6-2' },
      BASE_NOW
    );
    expect(b4.ok).toBe(false);
    if (!b4.ok) {
      expect(b4.error).toContain('3 active bookings');
    }

    // 6. Insufficient credits: mem-3 (Rohan) has 4 credits and 1 active booking.
    // Try booking off-5? Wait: off-5 is Rohan's own; try off-12 (5 credits, Priya).
    const poorRes = bookSession(
      state,
      { learnerId: 'mem-3', offerId: 'off-12', slotId: 'slot-off-12-1' },
      BASE_NOW
    );
    expect(poorRes.ok).toBe(false);
    if (!poorRes.ok) {
      expect(poorRes.error.toLowerCase()).toContain('insufficient credits');
    }
  });

  it('applies >=2h full refund and <2h 50% rounded-down refund, reopens slot, and blocks cancelling Completed/Cancelled', () => {
    const state = createInitialState(BASE_NOW);

    // Full refund: BK-1003 (mem-2, cost 2, >2h away)
    const mayaBalBefore = getMemberBalance(state, 'mem-2');
    const fullCancel = cancelBooking(
      state,
      { bookingId: 'BK-1003', learnerId: 'mem-2' },
      BASE_NOW
    );
    expect(fullCancel.ok).toBe(true);
    if (!fullCancel.ok) return;
    expect(fullCancel.refundAmount).toBe(2);
    expect(getMemberBalance(fullCancel.state, 'mem-2')).toBe(mayaBalBefore + 2);

    // Slot is reopened! Another learner (mem-1) can now book slot-off-8-1
    const rebook = bookSession(
      fullCancel.state,
      { learnerId: 'mem-1', offerId: 'off-8', slotId: 'slot-off-8-1' },
      BASE_NOW
    );
    expect(rebook.ok).toBe(true);

    // Re-cancelling an already cancelled booking is rejected
    const doubleCancel = cancelBooking(
      fullCancel.state,
      { bookingId: 'BK-1003', learnerId: 'mem-2' },
      BASE_NOW
    );
    expect(doubleCancel.ok).toBe(false);

    // Cancelling a Completed booking (BK-1007) is rejected
    const cancelCompleted = cancelBooking(
      state,
      { bookingId: 'BK-1007', learnerId: 'mem-3' },
      BASE_NOW
    );
    expect(cancelCompleted.ok).toBe(false);

    // <2h refund: BK-1002 (mem-3, cost 3, starts in 50 mins) -> floor(3 * 0.5) = 1
    const rohanBalBefore = getMemberBalance(state, 'mem-3');
    const halfCancel = cancelBooking(
      state,
      { bookingId: 'BK-1002', learnerId: 'mem-3' },
      BASE_NOW
    );
    expect(halfCancel.ok).toBe(true);
    if (!halfCancel.ok) return;
    expect(halfCancel.refundAmount).toBe(1);
    expect(getMemberBalance(halfCancel.state, 'mem-3')).toBe(
      rohanBalBefore + 1
    );
  });

  it('allows mentor completion only after start time, credits mentor ledger, and allows single learner rating', () => {
    const state = createInitialState(BASE_NOW);

    // Cannot complete future session BK-1002 (starts +50m) as Maya (mem-2)
    const earlyComplete = completeBooking(
      state,
      { bookingId: 'BK-1002', mentorId: 'mem-2' },
      BASE_NOW
    );
    expect(earlyComplete.ok).toBe(false);

    // Can complete already-started BK-1001 (started -40m) as Aarav (mem-1)
    const aaravBalBefore = getMemberBalance(state, 'mem-1');
    const completeRes = completeBooking(
      state,
      { bookingId: 'BK-1001', mentorId: 'mem-1' },
      BASE_NOW
    );
    expect(completeRes.ok).toBe(true);
    if (!completeRes.ok) return;

    expect(getMemberBalance(completeRes.state, 'mem-1')).toBe(
      aaravBalBefore + 3
    );

    // Cannot rate before completion (BK-1003 is Booked)
    const earlyRate = submitRating(
      completeRes.state,
      { bookingId: 'BK-1003', learnerId: 'mem-2', rating: 5 },
      BASE_NOW
    );
    expect(earlyRate.ok).toBe(false);

    // Maya rates completed BK-1001 with 5 stars (off-1 had sum=24, count=5 -> 29/6 = 4.83)
    const rateRes = submitRating(
      completeRes.state,
      { bookingId: 'BK-1001', learnerId: 'mem-2', rating: 5 },
      BASE_NOW
    );
    expect(rateRes.ok).toBe(true);
    if (!rateRes.ok) return;

    const updatedOffer = rateRes.state.offers.find((o) => o.id === 'off-1')!;
    expect(updatedOffer.ratingCount).toBe(6);
    expect(updatedOffer.ratingSum).toBe(29);
    expect(updatedOffer.averageRating).toBe(4.83);

    // Cannot rate same session twice
    const secondRate = submitRating(
      rateRes.state,
      { bookingId: 'BK-1001', learnerId: 'mem-2', rating: 4 },
      BASE_NOW
    );
    expect(secondRate.ok).toBe(false);
  });

  it('validates new mentor offer creation and publishes valid offers', () => {
    const state = createInitialState(BASE_NOW);
    const futureSlot = new Date(BASE_NOW.getTime() + 3 * 60 * 60 * 1000).toISOString();
    const pastSlot = new Date(BASE_NOW.getTime() - 30 * 60 * 1000).toISOString();

    // Missing title
    expect(
      createOffer(
        state,
        {
          mentorId: 'mem-1',
          title: '  ',
          description: '',
          category: 'Programming',
          level: 'Beginner',
          durationMinutes: 30,
          creditCost: 2,
          slotStartTimes: [futureSlot],
        },
        BASE_NOW
      ).ok
    ).toBe(false);

    // Credit cost out of range
    expect(
      createOffer(
        state,
        {
          mentorId: 'mem-1',
          title: 'Docker Basics',
          description: '',
          category: 'Programming',
          level: 'Beginner',
          durationMinutes: 30,
          creditCost: 6,
          slotStartTimes: [futureSlot],
        },
        BASE_NOW
      ).ok
    ).toBe(false);

    // Past slot rejected
    expect(
      createOffer(
        state,
        {
          mentorId: 'mem-1',
          title: 'Docker Basics',
          description: '',
          category: 'Programming',
          level: 'Beginner',
          durationMinutes: 30,
          creditCost: 2,
          slotStartTimes: [pastSlot],
        },
        BASE_NOW
      ).ok
    ).toBe(false);

    // Valid offer succeeds
    const okRes = createOffer(
      state,
      {
        mentorId: 'mem-1',
        title: 'Docker Basics for Hackathons',
        description: 'Containerize apps cleanly.',
        category: 'Programming',
        level: 'Beginner',
        durationMinutes: 30,
        creditCost: 2,
        slotStartTimes: [futureSlot],
      },
      BASE_NOW
    );
    expect(okRes.ok).toBe(true);
    if (!okRes.ok) return;
    expect(okRes.state.offers.length).toBe(state.offers.length + 1);
    expect(okRes.offer?.title).toBe('Docker Basics for Hackathons');
  });
});
