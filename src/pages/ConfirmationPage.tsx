import { CheckmarkOutline, Download, Location } from '@carbon/icons-react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { useBooking } from '../context/BookingContext';
import { CAR_PARKS, formatMoney, getProduct } from '../data/catalog';

export function ConfirmationPage() {
  const { state } = useLocation() as { state?: { references?: string[] } };
  const { bookings } = useBooking();

  const references = state?.references ?? [];
  const created = bookings.filter((b) => references.includes(b.reference));

  if (created.length === 0) return <Navigate to="/" replace />;

  const ticketCount = created.reduce((sum, b) => sum + b.dates.length * b.quantity, 0);

  return (
    <Layout>
      <div className="bg-[#f9fafb] py-8 lg:py-12">
        <div className="mx-auto w-full max-w-[640px] px-4">
          <div className="rounded-lg bg-white px-6 py-10 text-center shadow-card">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-wimbledon-green text-white">
              <CheckmarkOutline size={32} />
            </span>

            <h1 className="heading-display mt-6 text-[24px] lg:text-[26px]">
              Booking Confirmed!
            </h1>
            <p className="mt-2 text-[13px] tracking-tightest text-text-secondary">
              Your {ticketCount} parking {ticketCount === 1 ? 'ticket has' : 'tickets have'}{' '}
              been successfully reserved
            </p>

            <ul className="mt-7 space-y-4 text-left">
              {created.map((booking) => {
                const product = getProduct(booking.productId);
                const carPark = CAR_PARKS.find((c) => c.id === booking.carParkId);
                return (
                  <li
                    key={booking.reference}
                    className="ticket-notch relative rounded-md border border-border-subtle bg-white"
                    style={
                      {
                        '--notch-top': 'calc(100% - 46px)',
                        '--notch-bg': '#ffffff',
                      } as React.CSSProperties
                    }
                  >
                    <div className="p-4">
                      <p className="text-[11px] font-bold uppercase tracking-tightest text-wimbledon-green">
                        Parking tickets booking reference
                      </p>
                      <p className="mt-1.5 text-[18px] font-bold tracking-tightest text-text-primary">
                        {booking.reference}
                      </p>
                      <p className="mt-1.5 flex flex-wrap items-center gap-x-2 text-[12px] tracking-tightest text-text-secondary">
                        <span>
                          {booking.quantity}x {product.name}
                        </span>
                        <span aria-hidden="true">•</span>
                        <span>
                          {booking.dates.length}{' '}
                          {booking.dates.length === 1 ? 'Day' : 'Days'}
                        </span>
                        <span aria-hidden="true">•</span>
                        <span className="inline-flex items-center gap-1">
                          <Location size={14} className="text-[#ea4335]" />
                          {carPark?.name}
                        </span>
                      </p>
                    </div>
                    <div className="flex items-center justify-between border-t border-dashed border-border-subtle px-4 py-2.5">
                      <span className="text-[12px] tracking-tightest text-text-secondary">
                        Total Paid:
                      </span>
                      <span className="text-[13px] font-medium tracking-tightest text-wimbledon-green">
                        {formatMoney(booking.total)}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                to={`/manage/${created[0].reference}`}
                className="btn-ghost font-bold"
              >
                Manage my booking
              </Link>
              <button type="button" className="btn-primary" onClick={() => window.print()}>
                <Download size={16} />
                Download your ticket
              </button>
            </div>

            <p className="mx-auto mt-8 max-w-[420px] border-t border-border-subtle pt-6 text-[11px] leading-[1.5] tracking-tightest text-text-secondary">
              A confirmation email has been sent to your email address. You can view,
              modify, or cancel your booking anytime using the “Manage Booking” button in
              the header.
            </p>
          </div>
        </div>
      </div>
    </Layout>
  );
}
