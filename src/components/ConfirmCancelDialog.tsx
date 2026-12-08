import { Close, TrashCan } from '@carbon/icons-react';
import { useEffect, useRef } from 'react';

/** Asks the user to confirm before a booking is cancelled. */
export function ConfirmCancelDialog({
  reference,
  onKeep,
  onConfirm,
}: {
  reference: string;
  onKeep: () => void;
  onConfirm: () => void;
}) {
  const keepRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    keepRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onKeep();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onKeep]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 pt-[15vh]"
      onClick={onKeep}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="cancel-dialog-title"
        aria-describedby="cancel-dialog-desc"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[440px] rounded-lg bg-white p-5 shadow-panel"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-danger/10 text-danger">
              <TrashCan size={18} />
            </span>
            <h2
              id="cancel-dialog-title"
              className="text-[16px] font-bold tracking-tightest text-text-primary"
            >
              Cancel this booking?
            </h2>
          </div>
          <button
            type="button"
            onClick={onKeep}
            aria-label="Close"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md hover:bg-neutral-05"
          >
            <Close size={20} />
          </button>
        </div>

        <p
          id="cancel-dialog-desc"
          className="mt-3 text-[13px] leading-relaxed tracking-tightest text-text-secondary"
        >
          Booking <span className="font-medium text-text-primary">{reference}</span> will be
          cancelled and your parking tickets will no longer be valid. This can't be undone.
        </p>

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button ref={keepRef} type="button" onClick={onKeep} className="btn-ghost">
            Keep booking
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="btn bg-danger text-white hover:bg-danger/90"
          >
            Yes, cancel booking
          </button>
        </div>
      </div>
    </div>
  );
}
