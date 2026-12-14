import { createInitialState } from '../data/seedData';
import type { AppState } from '../types/skillswap';

export const STORAGE_KEY = 'skillswap_app_state_v1';

export function isValidAppState(candidate: unknown): candidate is AppState {
  if (!candidate || typeof candidate !== 'object') return false;
  const s = candidate as Partial<AppState>;
  return (
    s.version === 1 &&
    typeof s.selectedMemberId === 'string' &&
    Array.isArray(s.members) &&
    s.members.length > 0 &&
    Array.isArray(s.offers) &&
    Array.isArray(s.bookings) &&
    Array.isArray(s.transactions) &&
    typeof s.nextBookingSeq === 'number' &&
    typeof s.nextOfferSeq === 'number' &&
    typeof s.nextTxSeq === 'number'
  );
}

export function loadAppState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createInitialState();
      saveAppState(initial);
      return initial;
    }
    const parsed: unknown = JSON.parse(raw);
    if (isValidAppState(parsed)) {
      return parsed;
    }
  } catch {
    // Fall back to fresh initial state if localStorage is unavailable or corrupt
  }
  const fallback = createInitialState();
  saveAppState(fallback);
  return fallback;
}

export function saveAppState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted browser modes
  }
}

export function resetAppState(): AppState {
  const fresh = createInitialState();
  saveAppState(fresh);
  return fresh;
}
