export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type SessionDuration = 30 | 60;

export type BookingStatus = 'Booked' | 'Completed' | 'Cancelled';

export type TransactionType =
  | 'BOOKING_DEDUCTION'
  | 'CANCELLATION_REFUND'
  | 'MENTOR_EARNING';

export interface Member {
  id: string;
  name: string;
  major: string;
  year: string;
  bio: string;
  avatarColor: string;
  startingCredits: number;
}

export interface TimeSlot {
  id: string;
  startTime: string; // ISO 8601
  endTime: string;   // ISO 8601
}

export interface SkillOffer {
  id: string;
  title: string;
  description: string;
  mentorId: string;
  mentorName: string;
  category: string;
  level: SkillLevel;
  durationMinutes: SessionDuration;
  creditCost: number; // 1..5
  ratingSum: number;
  ratingCount: number;
  averageRating: number;
  slots: TimeSlot[];
}

export interface Booking {
  id: string;
  offerId: string;
  slotId: string;
  learnerId: string;
  learnerName: string;
  mentorId: string;
  mentorName: string;
  skillTitle: string;
  category: string;
  level: SkillLevel;
  durationMinutes: SessionDuration;
  creditCost: number;
  startTime: string;
  endTime: string;
  status: BookingStatus;
  createdAt: string;
  completedAt: string | null;
  cancelledAt: string | null;
  refundAmount: number | null;
  rating: number | null;
  ratedAt: string | null;
}

export interface LedgerTransaction {
  id: string;
  memberId: string;
  type: TransactionType;
  amount: number;
  bookingId: string;
  offerId: string;
  sessionTitle: string;
  counterpartName: string;
  note: string;
  createdAt: string;
}

export interface AppState {
  version: number;
  selectedMemberId: string;
  members: Member[];
  offers: SkillOffer[];
  bookings: Booking[];
  transactions: LedgerTransaction[];
  nextBookingSeq: number;
  nextOfferSeq: number;
  nextTxSeq: number;
}

export type ActionResult<T = AppState> =
  | { ok: true; state: T; message: string; booking?: Booking; offer?: SkillOffer; refundAmount?: number }
  | { ok: false; error: string };
