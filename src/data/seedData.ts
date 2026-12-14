import { STARTING_CREDITS } from '../engine/skillswap';
import type {
  AppState,
  Booking,
  LedgerTransaction,
  Member,
  SessionDuration,
  SkillOffer,
  TimeSlot,
} from '../types/skillswap';

function addMinutes(base: Date, minutes: number): Date {
  return new Date(base.getTime() + minutes * 60_000);
}

function futureDayAt(
  base: Date,
  dayOffset: number,
  hour: number,
  minute: number = 0
): Date {
  const d = new Date(base);
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, minute, 0, 0);
  // Ensure any positive dayOffset intended for future stays strictly after base
  if (dayOffset > 0 && d.getTime() <= base.getTime()) {
    d.setDate(d.getDate() + 1);
  }
  return d;
}

function makeSlot(
  id: string,
  startDate: Date,
  durationMinutes: SessionDuration
): TimeSlot {
  return {
    id,
    startTime: startDate.toISOString(),
    endTime: addMinutes(startDate, durationMinutes).toISOString(),
  };
}

export function createInitialState(now: Date = new Date()): AppState {
  const members: Member[] = [
    {
      id: 'mem-1',
      name: 'Aarav Mehta',
      major: 'Computer Science',
      year: 'Junior',
      bio: 'Loves algorithms, Python, and clean system architecture.',
      avatarColor: '#4f46e5',
      startingCredits: STARTING_CREDITS,
    },
    {
      id: 'mem-2',
      name: 'Maya Lin',
      major: 'Product Design',
      year: 'Senior',
      bio: 'Figma enthusiast focused on design systems and usability.',
      avatarColor: '#0d9488',
      startingCredits: STARTING_CREDITS,
    },
    {
      id: 'mem-3',
      name: 'Rohan Kapoor',
      major: 'Data Science',
      year: 'Junior',
      bio: 'Enjoys applied ML, linear algebra, and statistical modeling.',
      avatarColor: '#d97706',
      startingCredits: STARTING_CREDITS,
    },
    {
      id: 'mem-4',
      name: 'Sofia Alvarez',
      major: 'Linguistics & Media',
      year: 'Sophomore',
      bio: 'Bilingual peer tutor for Spanish conversation and academic writing.',
      avatarColor: '#e11d48',
      startingCredits: STARTING_CREDITS,
    },
    {
      id: 'mem-5',
      name: "Liam O'Connor",
      major: 'Music & Film',
      year: 'Senior',
      bio: 'Acoustic guitarist and campus short-film editor.',
      avatarColor: '#7c3aed',
      startingCredits: STARTING_CREDITS,
    },
    {
      id: 'mem-6',
      name: 'Priya Nair',
      major: 'Software Engineering',
      year: 'Senior',
      bio: 'Database performance nerd and React frontend mentor.',
      avatarColor: '#0284c7',
      startingCredits: STARTING_CREDITS,
    },
  ];

  // Shared slots for easy overlap testing (Day+1 14:00 across off-1 and off-3)
  const off1Slot1 = makeSlot('slot-off-1-1', addMinutes(now, -40), 60); // already started for BK-1001
  const off1Slot2 = makeSlot('slot-off-1-2', addMinutes(now, 75), 60);  // <2h future
  const off1Slot3 = makeSlot('slot-off-1-3', futureDayAt(now, 1, 14, 0), 60);
  const off1Slot4 = makeSlot('slot-off-1-4', futureDayAt(now, 3, 11, 0), 60);

  const off2SlotPast = makeSlot('slot-off-2-0', addMinutes(now, -90), 60); // past unbooked for rejection demo
  const off2Slot1 = makeSlot('slot-off-2-1', addMinutes(now, 45), 60);
  const off2Slot2 = makeSlot('slot-off-2-2', futureDayAt(now, 2, 10, 0), 60);
  const off2Slot3 = makeSlot('slot-off-2-3', futureDayAt(now, 4, 15, 0), 60);

  const off3Slot1 = makeSlot('slot-off-3-1', addMinutes(now, 50), 60); // <2h future for BK-1002
  const off3Slot2 = makeSlot('slot-off-3-2', futureDayAt(now, 1, 14, 0), 60); // overlaps off1Slot3
  const off3Slot3 = makeSlot('slot-off-3-3', futureDayAt(now, 2, 16, 0), 60);
  const off3Slot4 = makeSlot('slot-off-3-4', futureDayAt(now, 5, 11, 0), 60);

  const off4Slot1 = makeSlot('slot-off-4-1', addMinutes(now, 95), 30);
  const off4Slot2 = makeSlot('slot-off-4-2', futureDayAt(now, 1, 11, 30), 30);
  const off4Slot3 = makeSlot('slot-off-4-3', futureDayAt(now, 4, 17, 0), 30);

  const off5Slot1 = makeSlot('slot-off-5-1', futureDayAt(now, 1, 16, 0), 60);
  const off5Slot2 = makeSlot('slot-off-5-2', futureDayAt(now, 3, 14, 0), 60);
  const off5Slot3 = makeSlot('slot-off-5-3', futureDayAt(now, 6, 10, 0), 60);

  const off6Slot1 = makeSlot('slot-off-6-1', addMinutes(now, 65), 30);
  const off6Slot2 = makeSlot('slot-off-6-2', futureDayAt(now, 2, 13, 0), 30);
  const off6Slot3 = makeSlot('slot-off-6-3', futureDayAt(now, 5, 16, 30), 30);

  const off7Slot1 = makeSlot('slot-off-7-1', addMinutes(now, 80), 30);
  const off7Slot2 = makeSlot('slot-off-7-2', futureDayAt(now, 1, 18, 0), 30);
  const off7Slot3 = makeSlot('slot-off-7-3', futureDayAt(now, 3, 17, 30), 30);
  const off7Slot4 = makeSlot('slot-off-7-4', futureDayAt(now, 6, 12, 0), 30);

  const off8Slot1 = makeSlot('slot-off-8-1', futureDayAt(now, 1, 16, 0), 60); // booked BK-1003
  const off8Slot2 = makeSlot('slot-off-8-2', futureDayAt(now, 2, 17, 0), 60);
  const off8Slot3 = makeSlot('slot-off-8-3', futureDayAt(now, 4, 11, 0), 60);

  const off9Slot1 = makeSlot('slot-off-9-1', addMinutes(now, 100), 30);
  const off9Slot2 = makeSlot('slot-off-9-2', futureDayAt(now, 1, 15, 0), 30);
  const off9Slot3 = makeSlot('slot-off-9-3', futureDayAt(now, 4, 18, 0), 30);

  const off10Slot1 = makeSlot('slot-off-10-1', futureDayAt(now, 2, 14, 0), 60);
  const off10Slot2 = makeSlot('slot-off-10-2', futureDayAt(now, 3, 16, 0), 60);
  const off10Slot3 = makeSlot('slot-off-10-3', futureDayAt(now, 5, 14, 0), 60);

  const off11SlotPast = makeSlot('slot-off-11-0', addMinutes(now, -24 * 60), 60); // completed BK-1007
  const off11Slot1 = makeSlot('slot-off-11-1', addMinutes(now, 150), 60);
  const off11Slot2 = makeSlot('slot-off-11-2', futureDayAt(now, 2, 11, 0), 60);
  const off11Slot3 = makeSlot('slot-off-11-3', futureDayAt(now, 5, 15, 0), 60);

  const off12Slot1 = makeSlot('slot-off-12-1', futureDayAt(now, 1, 10, 0), 60);
  const off12Slot2 = makeSlot('slot-off-12-2', futureDayAt(now, 3, 15, 0), 60);
  const off12Slot3 = makeSlot('slot-off-12-3', futureDayAt(now, 6, 14, 0), 60);

  // Fully booked offers (all future slots are taken)
  const off13Slot1 = makeSlot('slot-off-13-1', futureDayAt(now, 2, 11, 0), 60); // BK-1004
  const off13Slot2 = makeSlot('slot-off-13-2', futureDayAt(now, 3, 11, 0), 60); // BK-1005

  const off14Slot1 = makeSlot('slot-off-14-1', futureDayAt(now, 2, 15, 0), 30); // BK-1006

  const offers: SkillOffer[] = [
    {
      id: 'off-1',
      title: 'Python & Data Structures Crash Course',
      description:
        'Master lists, dictionaries, recursion, and sliding-window patterns with live coding.',
      mentorId: 'mem-1',
      mentorName: 'Aarav Mehta',
      category: 'Programming',
      level: 'Beginner',
      durationMinutes: 60,
      creditCost: 3,
      ratingSum: 24,
      ratingCount: 5,
      averageRating: 4.8,
      slots: [off1Slot1, off1Slot2, off1Slot3, off1Slot4],
    },
    {
      id: 'off-2',
      title: 'Full-Stack TypeScript Debugging',
      description:
        'Hands-on debugging for React, Node APIs, async race conditions, and strict TS types.',
      mentorId: 'mem-1',
      mentorName: 'Aarav Mehta',
      category: 'Programming',
      level: 'Intermediate',
      durationMinutes: 60,
      creditCost: 4,
      ratingSum: 19,
      ratingCount: 4,
      averageRating: 4.75,
      slots: [off2SlotPast, off2Slot1, off2Slot2, off2Slot3],
    },
    {
      id: 'off-3',
      title: 'Figma Component Systems & Auto-Layout',
      description:
        'Build reusable design tokens, responsive frames, and interactive variants in Figma.',
      mentorId: 'mem-2',
      mentorName: 'Maya Lin',
      category: 'Design',
      level: 'Intermediate',
      durationMinutes: 60,
      creditCost: 3,
      ratingSum: 28,
      ratingCount: 6,
      averageRating: 4.67,
      slots: [off3Slot1, off3Slot2, off3Slot3, off3Slot4],
    },
    {
      id: 'off-4',
      title: 'UI/UX Portfolio & Wireframe Critique',
      description:
        'Rapid 30-minute critique on layout hierarchy, spacing, contrast, and case-study storytelling.',
      mentorId: 'mem-2',
      mentorName: 'Maya Lin',
      category: 'Design',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 2,
      ratingSum: 23,
      ratingCount: 5,
      averageRating: 4.6,
      slots: [off4Slot1, off4Slot2, off4Slot3],
    },
    {
      id: 'off-5',
      title: 'Machine Learning Intuition & Scikit-Learn',
      description:
        'Train, evaluate, and tune classification and regression pipelines without overfitting.',
      mentorId: 'mem-3',
      mentorName: 'Rohan Kapoor',
      category: 'Data & AI',
      level: 'Intermediate',
      durationMinutes: 60,
      creditCost: 5,
      ratingSum: 15,
      ratingCount: 3,
      averageRating: 5.0,
      slots: [off5Slot1, off5Slot2, off5Slot3],
    },
    {
      id: 'off-6',
      title: 'Linear Algebra & Calculus Problem Solving',
      description:
        'Visual walkthrough of eigenvalues, gradients, and multivariable chain rule problems.',
      mentorId: 'mem-3',
      mentorName: 'Rohan Kapoor',
      category: 'Math & Science',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 2,
      ratingSum: 18,
      ratingCount: 4,
      averageRating: 4.5,
      slots: [off6Slot1, off6Slot2, off6Slot3],
    },
    {
      id: 'off-7',
      title: 'Conversational Spanish Practice',
      description:
        'Relaxed 30-minute everyday speaking practice with gentle grammar and pronunciation tips.',
      mentorId: 'mem-4',
      mentorName: 'Sofia Alvarez',
      category: 'Languages',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 1,
      ratingSum: 34,
      ratingCount: 7,
      averageRating: 4.86,
      slots: [off7Slot1, off7Slot2, off7Slot3, off7Slot4],
    },
    {
      id: 'off-8',
      title: 'Technical & Scholarship Essay Workshop',
      description:
        'Structure compelling personal statements, project abstracts, and fellowship essays.',
      mentorId: 'mem-4',
      mentorName: 'Sofia Alvarez',
      category: 'Writing & Career',
      level: 'Intermediate',
      durationMinutes: 60,
      creditCost: 2,
      ratingSum: 13,
      ratingCount: 3,
      averageRating: 4.33,
      slots: [off8Slot1, off8Slot2, off8Slot3],
    },
    {
      id: 'off-9',
      title: 'Acoustic Guitar Chords & Rhythm',
      description:
        'Clean chord transitions, strumming grooves, and playing your first full campus song.',
      mentorId: 'mem-5',
      mentorName: "Liam O'Connor",
      category: 'Music & Media',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 2,
      ratingSum: 24,
      ratingCount: 5,
      averageRating: 4.8,
      slots: [off9Slot1, off9Slot2, off9Slot3],
    },
    {
      id: 'off-10',
      title: 'Short-Form Video Editing in DaVinci Resolve',
      description:
        'Pacing cuts, color grading basics, audio leveling, and crisp exports for project demos.',
      mentorId: 'mem-5',
      mentorName: "Liam O'Connor",
      category: 'Music & Media',
      level: 'Intermediate',
      durationMinutes: 60,
      creditCost: 4,
      ratingSum: 13,
      ratingCount: 3,
      averageRating: 4.33,
      slots: [off10Slot1, off10Slot2, off10Slot3],
    },
    {
      id: 'off-11',
      title: 'SQL Joins, Indexing & Query Tuning',
      description:
        'Read query execution plans, eliminate N+1 bottlenecks, and master window functions.',
      mentorId: 'mem-6',
      mentorName: 'Priya Nair',
      category: 'Data & AI',
      level: 'Intermediate',
      durationMinutes: 60,
      creditCost: 3,
      ratingSum: 19,
      ratingCount: 4,
      averageRating: 4.75,
      slots: [off11SlotPast, off11Slot1, off11Slot2, off11Slot3],
    },
    {
      id: 'off-12',
      title: 'Advanced React State & Performance',
      description:
        'Architect predictable state, prevent unnecessary re-renders, and profile large apps.',
      mentorId: 'mem-6',
      mentorName: 'Priya Nair',
      category: 'Programming',
      level: 'Advanced',
      durationMinutes: 60,
      creditCost: 5,
      ratingSum: 10,
      ratingCount: 2,
      averageRating: 5.0,
      slots: [off12Slot1, off12Slot2, off12Slot3],
    },
    {
      id: 'off-13',
      title: 'System Design Interview Mock',
      description:
        'End-to-end architecture mock covering caching, queues, sharding, and tradeoffs.',
      mentorId: 'mem-1',
      mentorName: 'Aarav Mehta',
      category: 'Writing & Career',
      level: 'Advanced',
      durationMinutes: 60,
      creditCost: 5,
      ratingSum: 14,
      ratingCount: 3,
      averageRating: 4.67,
      slots: [off13Slot1, off13Slot2],
    },
    {
      id: 'off-14',
      title: 'Color Theory & Brand Identity Basics',
      description:
        'Accessible color palettes, typography pairings, and visual moodboards for student startups.',
      mentorId: 'mem-2',
      mentorName: 'Maya Lin',
      category: 'Design',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 1,
      ratingSum: 8,
      ratingCount: 2,
      averageRating: 4.0,
      slots: [off14Slot1],
    },
  ];

  const createdEarlier = addMinutes(now, -180).toISOString();
  const createdYesterday = addMinutes(now, -28 * 60).toISOString();
  const completedYesterday = addMinutes(now, -23 * 60).toISOString();

  const bookings: Booking[] = [
    {
      id: 'BK-1001',
      offerId: 'off-1',
      slotId: off1Slot1.id,
      learnerId: 'mem-2',
      learnerName: 'Maya Lin',
      mentorId: 'mem-1',
      mentorName: 'Aarav Mehta',
      skillTitle: 'Python & Data Structures Crash Course',
      category: 'Programming',
      level: 'Beginner',
      durationMinutes: 60,
      creditCost: 3,
      startTime: off1Slot1.startTime,
      endTime: off1Slot1.endTime,
      status: 'Booked',
      createdAt: createdEarlier,
      completedAt: null,
      cancelledAt: null,
      refundAmount: null,
      rating: null,
      ratedAt: null,
    },
    {
      id: 'BK-1002',
      offerId: 'off-3',
      slotId: off3Slot1.id,
      learnerId: 'mem-3',
      learnerName: 'Rohan Kapoor',
      mentorId: 'mem-2',
      mentorName: 'Maya Lin',
      skillTitle: 'Figma Component Systems & Auto-Layout',
      category: 'Design',
      level: 'Intermediate',
      durationMinutes: 60,
      creditCost: 3,
      startTime: off3Slot1.startTime,
      endTime: off3Slot1.endTime,
      status: 'Booked',
      createdAt: createdEarlier,
      completedAt: null,
      cancelledAt: null,
      refundAmount: null,
      rating: null,
      ratedAt: null,
    },
    {
      id: 'BK-1003',
      offerId: 'off-8',
      slotId: off8Slot1.id,
      learnerId: 'mem-2',
      learnerName: 'Maya Lin',
      mentorId: 'mem-4',
      mentorName: 'Sofia Alvarez',
      skillTitle: 'Technical & Scholarship Essay Workshop',
      category: 'Writing & Career',
      level: 'Intermediate',
      durationMinutes: 60,
      creditCost: 2,
      startTime: off8Slot1.startTime,
      endTime: off8Slot1.endTime,
      status: 'Booked',
      createdAt: createdEarlier,
      completedAt: null,
      cancelledAt: null,
      refundAmount: null,
      rating: null,
      ratedAt: null,
    },
    {
      id: 'BK-1004',
      offerId: 'off-13',
      slotId: off13Slot1.id,
      learnerId: 'mem-5',
      learnerName: "Liam O'Connor",
      mentorId: 'mem-1',
      mentorName: 'Aarav Mehta',
      skillTitle: 'System Design Interview Mock',
      category: 'Writing & Career',
      level: 'Advanced',
      durationMinutes: 60,
      creditCost: 5,
      startTime: off13Slot1.startTime,
      endTime: off13Slot1.endTime,
      status: 'Booked',
      createdAt: createdEarlier,
      completedAt: null,
      cancelledAt: null,
      refundAmount: null,
      rating: null,
      ratedAt: null,
    },
    {
      id: 'BK-1005',
      offerId: 'off-13',
      slotId: off13Slot2.id,
      learnerId: 'mem-6',
      learnerName: 'Priya Nair',
      mentorId: 'mem-1',
      mentorName: 'Aarav Mehta',
      skillTitle: 'System Design Interview Mock',
      category: 'Writing & Career',
      level: 'Advanced',
      durationMinutes: 60,
      creditCost: 5,
      startTime: off13Slot2.startTime,
      endTime: off13Slot2.endTime,
      status: 'Booked',
      createdAt: createdEarlier,
      completedAt: null,
      cancelledAt: null,
      refundAmount: null,
      rating: null,
      ratedAt: null,
    },
    {
      id: 'BK-1006',
      offerId: 'off-14',
      slotId: off14Slot1.id,
      learnerId: 'mem-4',
      learnerName: 'Sofia Alvarez',
      mentorId: 'mem-2',
      mentorName: 'Maya Lin',
      skillTitle: 'Color Theory & Brand Identity Basics',
      category: 'Design',
      level: 'Beginner',
      durationMinutes: 30,
      creditCost: 1,
      startTime: off14Slot1.startTime,
      endTime: off14Slot1.endTime,
      status: 'Booked',
      createdAt: createdEarlier,
      completedAt: null,
      cancelledAt: null,
      refundAmount: null,
      rating: null,
      ratedAt: null,
    },
    {
      id: 'BK-1007',
      offerId: 'off-11',
      slotId: off11SlotPast.id,
      learnerId: 'mem-3',
      learnerName: 'Rohan Kapoor',
      mentorId: 'mem-6',
      mentorName: 'Priya Nair',
      skillTitle: 'SQL Joins, Indexing & Query Tuning',
      category: 'Data & AI',
      level: 'Intermediate',
      durationMinutes: 60,
      creditCost: 3,
      startTime: off11SlotPast.startTime,
      endTime: off11SlotPast.endTime,
      status: 'Completed',
      createdAt: createdYesterday,
      completedAt: completedYesterday,
      cancelledAt: null,
      refundAmount: null,
      rating: null,
      ratedAt: null,
    },
  ];

  const transactions: LedgerTransaction[] = [
    {
      id: 'TX-101',
      memberId: 'mem-2',
      type: 'BOOKING_DEDUCTION',
      amount: -3,
      bookingId: 'BK-1001',
      offerId: 'off-1',
      sessionTitle: 'Python & Data Structures Crash Course',
      counterpartName: 'Aarav Mehta',
      note: 'Booked session with Aarav Mehta',
      createdAt: createdEarlier,
    },
    {
      id: 'TX-102',
      memberId: 'mem-3',
      type: 'BOOKING_DEDUCTION',
      amount: -3,
      bookingId: 'BK-1002',
      offerId: 'off-3',
      sessionTitle: 'Figma Component Systems & Auto-Layout',
      counterpartName: 'Maya Lin',
      note: 'Booked session with Maya Lin',
      createdAt: createdEarlier,
    },
    {
      id: 'TX-103',
      memberId: 'mem-2',
      type: 'BOOKING_DEDUCTION',
      amount: -2,
      bookingId: 'BK-1003',
      offerId: 'off-8',
      sessionTitle: 'Technical & Scholarship Essay Workshop',
      counterpartName: 'Sofia Alvarez',
      note: 'Booked session with Sofia Alvarez',
      createdAt: createdEarlier,
    },
    {
      id: 'TX-104',
      memberId: 'mem-5',
      type: 'BOOKING_DEDUCTION',
      amount: -5,
      bookingId: 'BK-1004',
      offerId: 'off-13',
      sessionTitle: 'System Design Interview Mock',
      counterpartName: 'Aarav Mehta',
      note: 'Booked session with Aarav Mehta',
      createdAt: createdEarlier,
    },
    {
      id: 'TX-105',
      memberId: 'mem-6',
      type: 'BOOKING_DEDUCTION',
      amount: -5,
      bookingId: 'BK-1005',
      offerId: 'off-13',
      sessionTitle: 'System Design Interview Mock',
      counterpartName: 'Aarav Mehta',
      note: 'Booked session with Aarav Mehta',
      createdAt: createdEarlier,
    },
    {
      id: 'TX-106',
      memberId: 'mem-4',
      type: 'BOOKING_DEDUCTION',
      amount: -1,
      bookingId: 'BK-1006',
      offerId: 'off-14',
      sessionTitle: 'Color Theory & Brand Identity Basics',
      counterpartName: 'Maya Lin',
      note: 'Booked session with Maya Lin',
      createdAt: createdEarlier,
    },
    {
      id: 'TX-107',
      memberId: 'mem-3',
      type: 'BOOKING_DEDUCTION',
      amount: -3,
      bookingId: 'BK-1007',
      offerId: 'off-11',
      sessionTitle: 'SQL Joins, Indexing & Query Tuning',
      counterpartName: 'Priya Nair',
      note: 'Booked session with Priya Nair',
      createdAt: createdYesterday,
    },
    {
      id: 'TX-108',
      memberId: 'mem-6',
      type: 'MENTOR_EARNING',
      amount: 3,
      bookingId: 'BK-1007',
      offerId: 'off-11',
      sessionTitle: 'SQL Joins, Indexing & Query Tuning',
      counterpartName: 'Rohan Kapoor',
      note: 'Completed mentoring session with Rohan Kapoor',
      createdAt: completedYesterday,
    },
  ];

  return {
    version: 1,
    selectedMemberId: 'mem-1',
    members,
    offers,
    bookings,
    transactions,
    nextBookingSeq: 1008,
    nextOfferSeq: 15,
    nextTxSeq: 109,
  };
}
