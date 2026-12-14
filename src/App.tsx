import { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { BookingView } from './components/BookingView';
import { LandingPage, type AppModule } from './components/LandingPage';
import { MarketplaceView } from './components/MarketplaceView';
import { MentorDeskView } from './components/MentorDeskView';
import { MySessionsView } from './components/MySessionsView';
import { Navbar } from './components/Navbar';
import { WalletView } from './components/WalletView';
import {
  bookSession,
  cancelBooking,
  completeBooking,
  createOffer,
  submitRating,
  type CreateOfferInput,
} from './engine/skillswap';
import type { ActionResult, AppState } from './types/skillswap';
import {
  loadAppState,
  resetAppState,
  saveAppState,
} from './utils/storage';

export function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [activeModule, setActiveModule] = useState<AppModule>('landing');
  const [bookingOfferId, setBookingOfferId] = useState<string>(
    () => state.offers[0]?.id ?? 'off-1'
  );
  const [globalNotice, setGlobalNotice] = useState<string | null>(null);

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  const handleSelectMember = (memberId: string) => {
    setState((prev) => ({
      ...prev,
      selectedMemberId: memberId,
    }));
    const member = state.members.find((m) => m.id === memberId);
    if (member) {
      setGlobalNotice(`Switched active demo member to ${member.name}.`);
    }
  };

  const handleResetDemo = () => {
    const fresh = resetAppState();
    setState(fresh);
    setBookingOfferId(fresh.offers[0]?.id ?? 'off-1');
    setGlobalNotice(
      'Demo data restored to initial sample members, offers, bookings, and ledger.'
    );
  };

  const handleStartBooking = (offerId: string) => {
    setBookingOfferId(offerId);
    setActiveModule('booking');
  };

  const handleBookSlot = (offerId: string, slotId: string): ActionResult => {
    const result = bookSession(
      state,
      {
        learnerId: state.selectedMemberId,
        offerId,
        slotId,
      },
      new Date()
    );
    if (result.ok) {
      setState(result.state);
    }
    return result;
  };

  const handleCancelBooking = (bookingId: string): ActionResult => {
    const result = cancelBooking(
      state,
      {
        bookingId,
        learnerId: state.selectedMemberId,
      },
      new Date()
    );
    if (result.ok) {
      setState(result.state);
    }
    return result;
  };

  const handleRateBooking = (
    bookingId: string,
    rating: number
  ): ActionResult => {
    const result = submitRating(
      state,
      {
        bookingId,
        learnerId: state.selectedMemberId,
        rating,
      },
      new Date()
    );
    if (result.ok) {
      setState(result.state);
    }
    return result;
  };

  const handleCreateOffer = (
    input: Omit<CreateOfferInput, 'mentorId'>
  ): ActionResult => {
    const result = createOffer(
      state,
      {
        ...input,
        mentorId: state.selectedMemberId,
      },
      new Date()
    );
    if (result.ok) {
      setState(result.state);
    }
    return result;
  };

  const handleCompleteBooking = (bookingId: string): ActionResult => {
    const result = completeBooking(
      state,
      {
        bookingId,
        mentorId: state.selectedMemberId,
      },
      new Date()
    );
    if (result.ok) {
      setState(result.state);
    }
    return result;
  };

  if (activeModule === 'landing') {
    return (
      <LandingPage
        state={state}
        onSelectMember={handleSelectMember}
        onNavigate={(mod) => {
          setGlobalNotice(null);
          setActiveModule(mod);
        }}
      />
    );
  }

  return (
    <div className="app-shell">
      <Navbar
        state={state}
        activeModule={activeModule}
        onNavigate={(mod) => {
          setGlobalNotice(null);
          setActiveModule(mod);
        }}
        onSelectMember={handleSelectMember}
        onResetDemo={handleResetDemo}
      />

      <main className="main-content">
        <div className="container">
          {globalNotice && (
            <div className="alert alert-info" role="status">
              <div
                style={{ display: 'flex', gap: 8, alignItems: 'center' }}
              >
                <CheckCircle2 size={17} />
                <span>{globalNotice}</span>
              </div>
              <button
                type="button"
                className="alert-close"
                onClick={() => setGlobalNotice(null)}
                aria-label="Dismiss notice"
              >
                <X size={16} />
              </button>
            </div>
          )}

          {activeModule === 'marketplace' && (
            <MarketplaceView
              state={state}
              onStartBooking={handleStartBooking}
            />
          )}

          {activeModule === 'wallet' && (
            <WalletView
              state={state}
              onSelectMember={handleSelectMember}
            />
          )}

          {activeModule === 'booking' && (
            <BookingView
              state={state}
              selectedOfferId={bookingOfferId}
              onChangeOfferId={setBookingOfferId}
              onBookSlot={handleBookSlot}
              onNavigate={setActiveModule}
            />
          )}

          {activeModule === 'sessions' && (
            <MySessionsView
              state={state}
              onCancelBooking={handleCancelBooking}
              onRateBooking={handleRateBooking}
            />
          )}

          {activeModule === 'mentor' && (
            <MentorDeskView
              state={state}
              onCreateOffer={handleCreateOffer}
              onCompleteBooking={handleCompleteBooking}
            />
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
