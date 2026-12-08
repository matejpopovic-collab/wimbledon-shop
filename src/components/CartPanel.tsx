import { Calendar, Close, ShoppingCart } from '@carbon/icons-react';
import { useNavigate } from 'react-router-dom';
import {
  formatLinePrice,
  formatMoney,
  formatShortDate,
  getProduct,
  type ProductId,
} from '../data/catalog';
import { useBooking } from '../context/BookingContext';
import { ProductIcon } from './ProductIcon';
import { lightDismiss, useModalDialog } from './useModalDialog';

interface CartPanelProps {
  open: boolean;
  onClose: () => void;
}

/**
 * "YOUR CART" side panel — one ticket per booking, so a single line
 * (date · parking type · price · Remove), with a summary block
 * (subtotal / service fee / total) pinned to the bottom.
 */
export function CartPanel({ open, onClose }: CartPanelProps) {
  const { lines, totals, setQuantity } = useBooking();
  const navigate = useNavigate();
  const dialogRef = useModalDialog(open, onClose);

  const byDate = new Map<string, typeof lines>();
  lines.forEach((line) => {
    byDate.set(line.date, [...(byDate.get(line.date) ?? []), line]);
  });


  return (
    <dialog
      ref={dialogRef}
      {...lightDismiss}
      aria-labelledby="cart-title"
      className="cart-drawer m-0 ml-auto h-dvh max-h-none w-full max-w-[420px] border-0 bg-white p-0 shadow-panel backdrop:bg-black/30"
    >
      <div className="flex h-full flex-col">
        <header className="flex items-center justify-between border-b border-border-subtle px-5 py-4">
          <h1
            id="cart-title"
            className="flex items-center gap-2.5 text-[17px] font-bold uppercase tracking-tightest text-text-primary"
          >
            <ShoppingCart size={20} />
            Your Cart
          </h1>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="flex h-9 w-9 items-center justify-center rounded-md hover:bg-neutral-05"
          >
            <Close size={20} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5">
          {lines.length === 0 && (
            <p className="py-10 text-center text-[14px] tracking-tightest text-text-secondary">
              Your cart is empty. Pick a day and add some parking.
            </p>
          )}

          {[...byDate.entries()].map(([date, dayLines]) => (
            <div key={date} className="border-b border-border-subtle py-4 last:border-0">
              <p className="flex items-center gap-2 text-[13px] tracking-tightest text-text-secondary">
                <Calendar size={14} />
                {formatShortDate(date)}
              </p>

              {dayLines.map((line) => {
                const product = getProduct(line.productId as ProductId);
                return (
                  <div key={product.id} className="mt-3 flex gap-3">
                    <ProductIcon icon={product.icon} tile={product.tile} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[14px] font-bold tracking-tightest text-text-primary">
                        {product.name}
                      </p>
                      <div className="mt-2.5 flex items-center justify-between">
                        <button
                          type="button"
                          aria-label={`Remove ${product.name} for ${formatShortDate(date)}`}
                          onClick={() => setQuantity(date, product.id, 0)}
                          className="rounded text-[13px] font-medium tracking-tightest text-text-secondary underline-offset-4 hover:text-text-primary hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-wimbledon-green focus-visible:ring-offset-2"
                        >
                          Remove
                        </button>
                        <p className="text-[15px] font-bold tracking-tightest text-text-primary">
                          {formatLinePrice(product.price)}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <footer className="border-t border-border-subtle bg-[#f9fafb] px-5 py-4">
          <dl className="space-y-1.5">
            <div className="flex justify-between text-[14px] tracking-tightest text-text-secondary">
              <dt>Subtotal</dt>
              <dd>{formatMoney(totals.subtotal)}</dd>
            </div>
            <div className="flex justify-between text-[14px] tracking-tightest text-text-secondary">
              <dt>Service Fee</dt>
              <dd>{formatMoney(totals.serviceFee)}</dd>
            </div>
          </dl>
          <div className="mt-3 flex items-center justify-between border-t border-border-subtle pt-3">
            <p className="text-[16px] font-bold uppercase tracking-tightest">Total</p>
            <p className="text-[18px] font-bold tracking-tightest">
              {formatMoney(totals.total)}
            </p>
          </div>
          <button
            type="button"
            disabled={lines.length === 0}
            onClick={() => {
              onClose();
              navigate('/checkout');
            }}
            className="btn-primary mt-4 w-full"
          >
            <ShoppingCart size={16} />
            Proceed to Checkout
          </button>
        </footer>
      </div>
    </dialog>
  );
}
