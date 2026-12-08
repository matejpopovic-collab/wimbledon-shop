import { CheckmarkFilled, Close, Menu, Search, ShoppingCart, UserAvatar } from '@carbon/icons-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useBooking } from '../context/BookingContext';
import { formatLongDate, getProduct } from '../data/catalog';

const ADDED_POPUP_MS = 4000;

interface HeaderProps {
  onOpenCart?: () => void;
  onOpenManageBooking: () => void;
}

/**
 * Navigation header — Figma desktop 771:127178, mobile 470:55564.
 * Desktop: 78px, 50px side padding, burger + tabs | centred mark | IBM,
 * utilities and "Manage booking". Mobile: 78px, burger | mark | IBM only —
 * the tabs, cart and Manage booking move into the burger menu.
 */
export function Header({ onOpenCart, onOpenManageBooking }: HeaderProps) {
  const { totals, lines } = useBooking();
  const [menuOpen, setMenuOpen] = useState(false);

  /* "Added to cart" popup — shown under the cart icon whenever a ticket is
     added. No price here; prices live in the cart only. */
  const [addedOpen, setAddedOpen] = useState(false);
  const prevTickets = useRef(totals.tickets);
  useEffect(() => {
    if (totals.tickets > prevTickets.current) setAddedOpen(true);
    if (totals.tickets === 0) setAddedOpen(false);
    prevTickets.current = totals.tickets;
  }, [totals.tickets]);
  useEffect(() => {
    if (!addedOpen) return undefined;
    const t = window.setTimeout(() => setAddedOpen(false), ADDED_POPUP_MS);
    return () => window.clearTimeout(t);
  }, [addedOpen]);
  const addedLine = lines[0];

  const close = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border-strong bg-layer-01">
      <div className="mx-auto flex h-[78px] w-full max-w-shell items-stretch px-0.5 lg:items-center lg:px-[50px]">
        {/* Left — burger + primary tabs */}
        <div className="flex flex-1 items-start pt-3 lg:items-center lg:pt-0">
          <button
            type="button"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
            className="flex h-11 w-11 items-center justify-center rounded-md hover:bg-neutral-05"
          >
            {menuOpen ? <Close size={20} /> : <Menu size={20} />}
          </button>
          <span className="mx-3 hidden h-11 w-px bg-border-strong lg:block" />
          <nav className="hidden items-center lg:flex">
            <a
              href="#championship-dates"
              className="px-3 py-4 text-[14px] font-medium leading-[1.2] tracking-tightest text-text-primary hover:text-wimbledon-green"
            >
              Championship dates
            </a>
            <a
              href="#bookings"
              className="px-3 py-4 text-[14px] font-medium leading-[1.2] tracking-tightest text-text-primary hover:text-wimbledon-green"
            >
              Bookings
            </a>
          </nav>
        </div>

        {/* Centre — brand mark */}
        <Link
          to="/"
          className="flex flex-col items-center gap-1 px-10 pb-1 pt-3 lg:py-2"
          aria-label="The Championships, Wimbledon — home"
        >
          <img src="/assets/logo-wimbledon.svg" alt="" className="h-11 w-11" />
          <span className="whitespace-nowrap text-[12px] font-medium leading-[1.2] tracking-tightest text-text-primary">
            28 June - 11 July 2027
          </span>
        </Link>

        {/* Right — partner logo + utilities */}
        <div className="relative flex flex-1 items-start justify-end gap-2 pr-[14px] pt-3 lg:items-center lg:pt-0">
          <span className="flex h-11 items-center pr-3">
            <img src="/assets/logo-ibm.svg" alt="IBM" className="h-4 w-[43px]" />
          </span>
          <button
            type="button"
            aria-label="Search"
            className="hidden h-11 w-11 items-center justify-center rounded-md hover:bg-neutral-05 lg:flex"
          >
            <Search size={20} />
          </button>
          <button
            type="button"
            aria-label="Your account"
            className="hidden h-11 w-11 items-center justify-center rounded-md hover:bg-neutral-05 lg:flex"
          >
            <UserAvatar size={20} />
          </button>

          {onOpenCart && (
            /* lg:relative anchors the popup to the cart icon on desktop; on
               mobile (icon lives in the burger menu) it anchors to the header. */
            <div className="lg:relative">
              <button
                type="button"
                onClick={onOpenCart}
                aria-label={`Your cart, ${totals.tickets} tickets`}
                className="relative hidden h-11 w-11 items-center justify-center rounded-md hover:bg-neutral-05 lg:flex"
              >
                <ShoppingCart size={20} />
                {totals.tickets > 0 && (
                  <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-wimbledon-green px-1 text-[10px] font-bold text-white">
                    {totals.tickets}
                  </span>
                )}
              </button>
              {addedOpen && addedLine && (
                <div
                  role="status"
                  aria-live="polite"
                  className="absolute right-3 top-full z-50 mt-2 w-[300px] lg:-right-2 lg:mt-3 rounded-md border border-border-strong bg-white p-4 shadow-panel"
                >
                  {/* Caret pointing at the cart icon (desktop) */}
                  <span className="absolute -top-[7px] right-[23px] hidden h-3 w-3 rotate-45 border-l border-t border-border-strong bg-white lg:block" />
                  <div className="flex items-start gap-3">
                    <CheckmarkFilled size={20} className="mt-0.5 shrink-0 text-wimbledon-green" />
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <p className="text-[16px] font-medium leading-[1.3] tracking-tightest text-text-primary">
                        Added to your cart
                      </p>
                      <p className="text-[14px] leading-[1.4] tracking-tightest text-text-secondary">
                        {getProduct(addedLine.productId).name} · {formatLongDate(addedLine.date)}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label="Dismiss"
                      onClick={() => setAddedOpen(false)}
                      className="-mr-1 -mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-text-secondary hover:bg-neutral-05"
                    >
                      <Close size={16} />
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAddedOpen(false);
                      onOpenCart?.();
                    }}
                    className="btn-primary mt-3 w-full"
                  >
                    View cart
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={onOpenManageBooking}
            className="btn-primary hidden lg:inline-flex"
          >
            Manage booking
            <img src="/assets/icons/tennis.svg" alt="" width={16} height={16} />
          </button>
        </div>
      </div>

      {/* Burger menu — carries the actions the mobile header drops. */}
      {menuOpen && (
        <div className="absolute inset-x-0 top-full border-b border-border-strong bg-layer-01 shadow-bottom">
          <nav className="mx-auto flex w-full max-w-shell flex-col px-4 py-2 lg:px-[50px]">
            {[
              { href: '#championship-dates', label: 'Championship dates' },
              { href: '#bookings', label: 'Bookings' },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={close}
                className="flex h-11 items-center text-[16px] font-medium leading-[1.2] tracking-tightest text-text-primary hover:text-wimbledon-green lg:hidden"
              >
                {item.label}
              </a>
            ))}
            {onOpenCart && (
              <button
                type="button"
                onClick={() => {
                  close();
                  onOpenCart();
                }}
                className="flex h-11 items-center gap-2 text-left text-[16px] font-medium leading-[1.2] tracking-tightest text-text-primary hover:text-wimbledon-green"
              >
                <ShoppingCart size={20} />
                Your cart{totals.tickets > 0 ? ` (${totals.tickets})` : ''}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                close();
                onOpenManageBooking();
              }}
              className="btn-primary my-2 w-full lg:hidden"
            >
              Manage booking
              <img src="/assets/icons/tennis.svg" alt="" width={16} height={16} />
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
