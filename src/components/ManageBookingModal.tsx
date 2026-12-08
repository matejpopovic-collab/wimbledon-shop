import { Close, Wikis } from '@carbon/icons-react';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import { lightDismiss, useModalDialog } from './useModalDialog';

interface ManageBookingModalProps {
  open: boolean;
  onClose: () => void;
}

/** "MANAGE BOOKING" lookup dialog, opened from the header button. */
export function ManageBookingModal({ open, onClose }: ManageBookingModalProps) {
  const { findBooking, bookings } = useBooking();
  const navigate = useNavigate();
  const [reference, setReference] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const dialogRef = useModalDialog(open, () => {
    setError('');
    onClose();
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const match = findBooking(reference, email);
    if (!match) {
      setError(
        bookings.length === 0
          ? 'No bookings yet — complete a booking first, then look it up here.'
          : 'We could not find a booking with that reference and email address.',
      );
      return;
    }
    setError('');
    onClose();
    navigate(`/manage/${match.reference}`);
  };

  return (
    <dialog
      ref={dialogRef}
      {...lightDismiss}
      aria-labelledby="manage-booking-title"
      className="mb-auto mt-[10vh] w-[calc(100%-2rem)] max-w-[440px] rounded-lg border-0 bg-white p-6 shadow-panel backdrop:bg-black/40"
    >
        <div className="flex items-start justify-between">
          <h1
            id="manage-booking-title"
            className="text-[20px] font-bold uppercase tracking-tightest text-text-primary"
          >
            Manage Booking
          </h1>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-2 -mt-1 flex h-9 w-9 items-center justify-center rounded-md hover:bg-neutral-05"
          >
            <Close size={20} />
          </button>
        </div>

        <p className="mt-3 text-[13px] leading-[1.5] tracking-tightest text-text-secondary">
          Enter your booking reference and email address to view, modify, or cancel your
          parking reservation.
        </p>

        <form onSubmit={submit} className="mt-5" aria-labelledby="manage-booking-title">
          <div className="mb-4">
            <label htmlFor="booking-reference" className="field-label">
              Booking Reference
            </label>
            <input
              id="booking-reference"
              name="reference"
              className="field-input"
              placeholder="WIM2026-DEMO123ABC"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              autoComplete="off"
              autoCapitalize="characters"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="next"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'manage-booking-error' : undefined}
              data-autofocus
              required
            />
          </div>

          <div className="mb-5">
            <label htmlFor="booking-email" className="field-label">
              Email Address
            </label>
            <input
              id="booking-email"
              name="email"
              type="email"
              className="field-input"
              placeholder="demo@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="search"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'manage-booking-error' : undefined}
              required
            />
          </div>

          {error && (
            <p id="manage-booking-error" role="alert" className="mb-4 text-[13px] tracking-tightest text-danger">
              {error}
            </p>
          )}

          <button type="submit" className="btn-primary w-full">
            Find My Booking
            <Wikis size={16} />
          </button>
        </form>

        <div className="mt-5 border-t border-border-subtle pt-4">
          <p className="text-[12px] font-bold tracking-tightest text-text-primary">
            Note:
          </p>
          <p className="mt-1 text-[12px] leading-[1.5] tracking-tightest text-text-secondary">
            Your booking reference can be found in your confirmation email. If you cannot
            find your booking, please contact support at parking@wimbledon.com
          </p>
        </div>
    </dialog>
  );
}
