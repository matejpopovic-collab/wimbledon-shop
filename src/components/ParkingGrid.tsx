import { Checkmark, ShoppingCartPlus } from '@carbon/icons-react';
import { PRODUCTS, formatLongDate, type Product } from '../data/catalog';
import { useBooking } from '../context/BookingContext';
import { ProductIcon } from './ProductIcon';

/**
 * Figma "ticket card" — 24/16 padding, 24px gap between rows
 * (title · add-to-cart button). Prices are shown in the cart only.
 * One ticket per transaction: once a ticket is chosen, every other card's
 * "Add to cart" button is disabled until it is removed.
 */
function ParkingCard({ product, date }: { product: Product; date: string }) {
  const { quantityFor, setQuantity, totals } = useBooking();
  const ticketTaken = totals.tickets > 0;
  const quantity = quantityFor(date, product.id);

  const soldOut = product.available < 1;
  const focusRing =
    'focus:outline-none focus-visible:ring-2 focus-visible:ring-wimbledon-green focus-visible:ring-offset-2';

  return (
    <li
      className={[
        'flex flex-col gap-5 rounded-md border px-6 py-4',
        soldOut ? 'border-border-subtle bg-[#f4f6f8]' : 'border-border-strong bg-white',
      ].join(' ')}
    >
      <div className="flex items-start gap-4">
        <span className={soldOut ? 'opacity-50 grayscale' : undefined}>
          <ProductIcon icon={product.icon} tile={product.tile} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p
            className={[
              'flex h-7 items-center truncate text-[20px] font-medium leading-[0.95] tracking-tightest',
              soldOut ? 'text-text-secondary' : 'text-text-primary',
            ].join(' ')}
          >
            {product.name}
          </p>
          {soldOut ? (
            <p className="text-[12px] leading-4 tracking-tightest text-text-secondary">
              No tickets left for this day
            </p>
          ) : (
            <p className="text-[12px] leading-4 tracking-tightest text-text-secondary">
              Available tickets:{' '}
              <span className="text-wimbledon-green">{product.available}</span>
            </p>
          )}
        </div>
      </div>

      <div className="flex min-h-9 items-center justify-end gap-3">
        {soldOut ? (
          <span className="inline-flex h-9 items-center rounded-full bg-[#e4e9f1] px-4 text-[14px] font-medium tracking-tightest text-text-secondary">
            Sold out
          </span>
        ) : quantity > 0 ? (
          <>
            <button
              type="button"
              onClick={() => setQuantity(date, product.id, 0)}
              aria-label={`Remove ${product.name} from cart`}
              className={`rounded text-[14px] font-medium tracking-tightest text-text-secondary underline-offset-4 hover:text-text-primary hover:underline ${focusRing}`}
            >
              Remove
            </button>
            <span className="inline-flex h-9 items-center gap-1.5 rounded-full bg-wimbledon-green px-4 text-[14px] font-medium tracking-tightest text-white">
              <Checkmark size={16} />
              Added
            </span>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setQuantity(date, product.id, 1)}
            disabled={ticketTaken}
            title={ticketTaken ? 'One ticket per booking — remove the ticket in your cart first' : undefined}
            className={`inline-flex h-9 items-center gap-1.5 rounded-full border border-wimbledon-green bg-white px-4 text-[14px] font-medium tracking-tightest text-wimbledon-green transition hover:bg-wimbledon-green hover:text-white disabled:cursor-not-allowed disabled:border-[#cdd3da] disabled:text-[#a2a9b0] disabled:hover:bg-white ${focusRing}`}
          >
            <ShoppingCartPlus size={16} />
            Add to cart
          </button>
        )}
      </div>
    </li>
  );
}

/**
 * "CHOOSE YOUR PARKING" — Figma Tickets (desktop 470:54619, mobile 470:55474).
 * Desktop: 40/64 padding, 3 × 427px columns with 16px gaps.
 * Mobile: 24/12 padding, single column, date line hidden.
 */
export function ParkingGrid() {
  const { activeDate, selectedDates } = useBooking();

  return (
    <section id="bookings" className="bg-layer-02">
      <div className="mx-auto w-full max-w-shell px-3 pb-6 pt-6 lg:px-16 lg:pb-14 lg:pt-10">
        <h2 className="heading-display flex h-8 items-center text-[18px] text-text-primary lg:text-[20px]">
          Choose your parking
        </h2>
        <p className="hidden text-[16px] leading-[1.5] tracking-tightest text-[#4a5565] lg:block">
          Showing options for{' '}
          <span className="text-wimbledon-green">
            {formatLongDate(selectedDates[0] ?? activeDate)}
          </span>
        </p>

        <ul className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PRODUCTS.map((product) => (
            <ParkingCard key={product.id} product={product} date={selectedDates[0] ?? activeDate} />
          ))}
        </ul>
      </div>
    </section>
  );
}
