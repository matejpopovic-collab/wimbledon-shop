import { useEffect, useRef } from 'react';

/**
 * Drives a native <dialog> as a modal from React state.
 *
 * The browser supplies the inert page, focus containment, Esc / back-gesture
 * dismissal and focus return to the opener — so no role="dialog",
 * aria-modal or manual focus trap is needed.
 *
 * Light dismiss (click on the backdrop) uses `closedby="any"` on the dialog
 * element; where the browser lacks `closedby` (Safari), a pointer-position
 * fallback closes the dialog instead.
 */
export function useModalDialog(open: boolean, onClose: () => void) {
  const ref = useRef<HTMLDialogElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Sync React state -> dialog.
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      // React's autoFocus doesn't apply to content that was mounted while
      // the dialog was closed, so honour a data-autofocus marker instead.
      dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Sync dialog -> React state (Esc, back gesture, backdrop click, close()).
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    const handleClose = () => onCloseRef.current();
    dialog.addEventListener('close', handleClose);

    const cleanups = [() => dialog.removeEventListener('close', handleClose)];

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      // Test the pointer position, not event.target: the dialog is also the
      // target for its own padding and the gaps between its children.
      const outside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      const down = (e: PointerEvent) => {
        pressedOutside = outside(e);
      };
      // Require press and release outside, so a text-selection drag that
      // ends on the backdrop doesn't dismiss.
      const up = (e: PointerEvent) => {
        if (pressedOutside && outside(e)) dialog.close();
      };
      dialog.addEventListener('pointerdown', down);
      dialog.addEventListener('pointerup', up);
      cleanups.push(() => {
        dialog.removeEventListener('pointerdown', down);
        dialog.removeEventListener('pointerup', up);
      });
    }

    return () => cleanups.forEach((fn) => fn());
  }, []);

  return ref;
}

/** `closedby` isn't in React 18's DOM typings yet; spread this onto <dialog>. */
export const lightDismiss = { closedby: 'any' } as Record<string, string>;
