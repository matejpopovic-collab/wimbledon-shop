import {
  ArrowUp,
  ArrowDown,
  Calendar,
  Car,
  CheckmarkOutline,
  Close,
  Download,
  Edit,
  Email,
  Location,
  TrashCan,
  User,
} from '@carbon/icons-react';
import { useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { ConfirmCancelDialog } from '../components/ConfirmCancelDialog';
import { Layout } from '../components/Layout';
import { useBooking, type Vehicle } from '../context/BookingContext';
import {
  CAR_PARKS,
  formatLongDate,
  formatLinePrice,
  formatMoney,
  getProduct,
} from '../data/catalog';

/** "Vehicle Details" edit dialog, opened from Modify Booking. */
function VehicleDialog({
  productName,
  vehicle,
  onCancel,
  onSave,
}: {
  productName: string;
  vehicle: Vehicle;
  onCancel: () => void;
  onSave: (next: Vehicle) => void;
}) {
  const [draft, setDraft] = useState<Vehicle>(vehicle);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/40 p-4 pt-[10vh]">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-[520px] rounded-lg bg-white p-5 shadow-panel"
      >
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-[16px] font-bold tracking-tightest text-text-primary">
            <Car size={18} />
            Vehicle Details
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-md hover:bg-neutral-05"
          >
            <Close size={20} />
          </button>
        </div>

        <div className="mt-4 rounded-md bg-[#f9fafb] p-4">
          <p className="mb-3 text-[13px] tracking-tightest text-text-secondary">
            {productName}
          </p>

          <fieldset className="rounded-md border border-border-subtle bg-white p-4">
            <legend className="px-1 text-[12px] font-bold tracking-tightest">
              Vehicle 1
            </legend>

            <label className="field-label mt-2">Registration number</label>
            <input
              className="field-input mb-3"
              placeholder="AD12 DE"
              value={draft.registration}
              onChange={(e) =>
                setDraft({ ...draft, registration: e.target.value.toUpperCase() })
              }
            />

            <label className="field-label">Name</label>
            <input
              className="field-input mb-3"
              placeholder="enter your name"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            />

            <label className="field-label">Mobile number</label>
            <input
              className="field-input"
              placeholder="enter your mobile number"
              value={draft.mobile}
              onChange={(e) => setDraft({ ...draft, mobile: e.target.value })}
            />

            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={onCancel} className="btn-ghost">
                Cancel
              </button>
              <button
                type="button"
                onClick={() => onSave(draft)}
                className="btn-primary"
              >
                Save changes
              </button>
            </div>
          </fieldset>
        </div>
      </div>
    </div>
  );
}

export function ManageBookingPage() {
  const { reference } = useParams();
  const { bookings, cancelBooking, updateVehicle } = useBooking();
  const [breakdownOpen, setBreakdownOpen] = useState(true);
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [editing, setEditing] = useState(false);

  const booking = bookings.find((b) => b.reference === reference);
  if (!booking) return <Navigate to="/" replace />;

  const product = getProduct(booking.productId);
  const carPark = CAR_PARKS.find((c) => c.id === booking.carParkId);
  const lead = booking.vehicles[0];
  const perDay = product.price * booking.quantity;

  return (
    <Layout showHero={false}>
      <div className="bg-white py-8 lg:py-12">
        <div className="mx-auto w-full max-w-[640px] px-4">
          <h1 className="heading-display text-center text-[24px] lg:text-[26px]">
            Manage Your Booking
          </h1>

          {/* Booking summary card */}
          <div className="mt-6 overflow-hidden rounded-md border border-border-subtle">
            <div
              className={`flex items-center justify-center gap-2 py-3 text-[13px] font-medium tracking-tightest ${
                booking.cancelled
                  ? 'bg-danger/10 text-danger'
                  : 'bg-[#e9f4ee] text-wimbledon-green'
              }`}
            >
              <CheckmarkOutline size={16} />
              {booking.cancelled ? 'Cancelled Booking' : 'Active Booking'}
            </div>

            <div className="bg-white p-5 text-center">
              <p className="text-[12px] tracking-tightest text-text-secondary">
                Booking Reference
              </p>
              <p className="mt-1 text-[20px] font-bold tracking-tightest text-text-primary">
                {booking.reference}
              </p>
              <p className="mt-1 text-[11px] tracking-tightest text-text-secondary">
                Booked on{' '}
                {new Date(booking.bookedAt).toLocaleString('en-GB', {
                  day: 'numeric',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>

              <dl className="mt-5 grid grid-cols-1 gap-3 text-left sm:grid-cols-2">
                {[
                  { Icon: User, label: 'Name', value: lead?.name || '—' },
                  { Icon: Car, label: 'Vehicle', value: lead?.registration || '—' },
                  { Icon: Location, label: 'Car Park', value: carPark?.name ?? '—' },
                  { Icon: Email, label: 'Email', value: lead?.email || '—' },
                ].map(({ Icon, label, value }) => (
                  <div
                    key={label}
                    className="flex items-start gap-2.5 rounded-md bg-[#f9fafb] p-3"
                  >
                    <Icon size={16} className="mt-0.5 shrink-0 text-[#4b5563]" />
                    <div className="min-w-0">
                      <dt className="text-[11px] tracking-tightest text-text-secondary">
                        {label}
                      </dt>
                      <dd className="truncate text-[14px] font-medium tracking-tightest text-text-primary">
                        {value}
                      </dd>
                    </div>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Tickets card */}
          <div className="mt-5 rounded-md border border-border-subtle bg-white">
            <div className="p-5">
              <p className="text-[11px] font-bold uppercase tracking-tightest text-wimbledon-green">
                Tickets
              </p>

              <div className="mt-2 flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-[17px] font-bold uppercase tracking-tightest text-text-primary">
                    {product.name}
                  </h2>
                  <p className="mt-0.5 text-[12px] tracking-tightest text-text-secondary">
                    {booking.dates.length}{' '}
                    {booking.dates.length === 1 ? 'day' : 'days'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setBreakdownOpen((v) => !v)}
                  className="flex shrink-0 items-center gap-1.5 text-[13px] tracking-tightest text-text-secondary hover:text-text-primary"
                >
                  {breakdownOpen ? 'Close breakdown' : 'Open breakdown'}
                  {breakdownOpen ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
                </button>
              </div>

              {breakdownOpen && (
                <ul className="mt-4">
                  {booking.dates.map((date) => (
                    <li
                      key={date}
                      className="border-b border-border-subtle py-3 last:border-0"
                    >
                      <p className="flex items-center gap-2 text-[12px] tracking-tightest text-text-secondary">
                        <Calendar size={14} />
                        {formatLongDate(date)}
                      </p>
                      <div className="mt-1.5 flex items-start justify-between gap-4">
                        <div>
                          <p className="text-[13px] font-medium tracking-tightest text-text-primary">
                            {booking.quantity}x {product.name}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1.5 text-[11px] tracking-tightest text-text-secondary">
                            <Car size={13} />
                            {lead?.registration || '—'}
                          </p>
                        </div>
                        <p className="shrink-0 text-[14px] font-bold tracking-tightest text-wimbledon-green">
                          {formatLinePrice(perDay)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex items-center justify-between border-t border-border-subtle px-5 py-3">
              <span className="text-[12px] tracking-tightest text-text-secondary">
                Total Paid:
              </span>
              <span className="text-[13px] font-medium tracking-tightest text-wimbledon-green">
                {formatMoney(booking.total)}
              </span>
            </div>
          </div>

          {booking.cancelled && (
            <div
              role="status"
              aria-live="polite"
              className="mt-6 flex items-start gap-2.5 rounded-md border border-danger/20 bg-danger/10 p-4 text-left"
            >
              <TrashCan size={16} className="mt-0.5 shrink-0 text-danger" />
              <div>
                <p className="text-[14px] font-medium tracking-tightest text-danger">
                  Your booking has been cancelled
                </p>
                <p className="mt-0.5 text-[12px] tracking-tightest text-text-secondary">
                  Booking {booking.reference} is no longer active.
                </p>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => window.print()}
              className="btn-primary"
            >
              Download Tickets
              <Download size={16} />
            </button>
            <button
              type="button"
              disabled={booking.cancelled}
              onClick={() => setEditing(true)}
              className="btn-ghost"
            >
              Modify Booking
              <Edit size={16} />
            </button>
            <button
              type="button"
              disabled={booking.cancelled}
              onClick={() => setConfirmingCancel(true)}
              className="btn-danger-ghost"
            >
              Cancel Booking
              <TrashCan size={16} />
            </button>
          </div>

          <div className="mt-8 border-t border-border-subtle pt-5">
            <p className="text-[13px] font-medium tracking-tightest text-text-primary">
              Need Help?
            </p>
            <p className="mt-1 text-[12px] tracking-tightest text-text-secondary">
              If you have questions about your booking or need assistance, please contact:
            </p>
            <a
              href="mailto:parking@wimbledon.com"
              className="mt-1.5 inline-block text-[12px] font-medium tracking-tightest text-wimbledon-green underline"
            >
              parking@wimbledon.com
            </a>
          </div>
        </div>
      </div>

      {editing && lead && (
        <VehicleDialog
          productName={`${product.name} (${booking.quantity} ticket${
            booking.quantity === 1 ? '' : 's'
          })`}
          vehicle={lead}
          onCancel={() => setEditing(false)}
          onSave={(next) => {
            updateVehicle(booking.reference, 0, next);
            setEditing(false);
          }}
        />
      )}
      {confirmingCancel && (
        <ConfirmCancelDialog
          reference={booking.reference}
          onKeep={() => setConfirmingCancel(false)}
          onConfirm={() => {
            cancelBooking(booking.reference);
            setConfirmingCancel(false);
          }}
        />
      )}
    </Layout>
  );
}
