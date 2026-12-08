import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Car,
  CheckmarkFilled,
  Locked,
  PaymentMethods,
  Location,
} from '@carbon/icons-react';
import { useEffect, useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { ProductIcon } from '../components/ProductIcon';
import { COUNTRIES, DEFAULT_COUNTRY } from '../data/countries';
import { useBooking, type Vehicle } from '../context/BookingContext';
import { formatLinePrice, formatMoney, formatShortDate, getProduct } from '../data/catalog';

const EMPTY_VEHICLE: Vehicle = {
  registration: '',
  name: '',
  email: '',
  mobile: '',
  blueBadgeNumber: '',
};

function StepIndicator({ step }: { step: 1 | 2 }) {
  return (
    <div className="flex items-center gap-3 px-6 pb-5">
      <span className="flex items-center gap-2">
        {step === 2 ? (
          <CheckmarkFilled size={20} className="text-wimbledon-green" />
        ) : (
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-wimbledon-green text-[11px] font-bold text-white">
            1
          </span>
        )}
        <span className="text-[13px] font-medium tracking-tightest text-wimbledon-green">
          Vehicle Details
        </span>
      </span>

      <span className="h-px flex-1 bg-border-subtle" />

      <span className="flex items-center gap-2">
        <span
          className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold text-white ${
            step === 2 ? 'bg-wimbledon-green' : 'bg-neutral-25'
          }`}
        >
          2
        </span>
        <span
          className={`text-[13px] font-medium tracking-tightest ${
            step === 2 ? 'text-wimbledon-green' : 'text-text-secondary'
          }`}
        >
          Payment
        </span>
      </span>
    </div>
  );
}

type BillingAddress = {
  addressLine1: string;
  city: string;
  postalCode: string;
  country: string;
};

const EMPTY_BILLING: BillingAddress = {
  addressLine1: '',
  city: '',
  postalCode: '',
  country: DEFAULT_COUNTRY,
};

const TERMS_URL = 'https://parking.wimbledon.com/PL.aspx?s=106';

/** Red asterisk marking a required field; hidden from screen readers (inputs carry `required`). */
function RequiredMark() {
  return (
    <span aria-hidden="true" className="ml-0.5 text-[#da1e28]">
      *
    </span>
  );
}

export function CheckoutPage() {
  const navigate = useNavigate();
  const { lines, totals, confirmBooking } = useBooking();
  const [step, setStep] = useState<1 | 2>(1);
  // Moving between checkout steps swaps the form in place, so start each step at the top.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);
  const [breakdownOpen, setBreakdownOpen] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [billing, setBilling] = useState<BillingAddress>(EMPTY_BILLING);
  const billingComplete = Object.values(billing).every((v) => v.trim() !== '');
  const canPurchase = agreed && billingComplete;
  const updateBilling = (field: keyof BillingAddress, value: string) =>
    setBilling((prev) => ({ ...prev, [field]: value }));

  /** Vehicles are captured per product type, one form per ticket. */
  const productGroups = useMemo(() => {
    const map = new Map<string, { productId: string; count: number; dates: string[] }>();
    lines.forEach((line) => {
      const existing = map.get(line.productId);
      map.set(line.productId, {
        productId: line.productId,
        count: Math.max(existing?.count ?? 0, line.quantity),
        dates: [...(existing?.dates ?? []), line.date],
      });
    });
    return [...map.values()];
  }, [lines]);

  const [vehicles, setVehicles] = useState<Record<string, Vehicle[]>>(() =>
    Object.fromEntries(
      productGroups.map((g) => [
        g.productId,
        Array.from({ length: g.count }, () => ({ ...EMPTY_VEHICLE })),
      ]),
    ),
  );

  if (lines.length === 0) return <Navigate to="/" replace />;

  const updateVehicle = (
    productId: string,
    index: number,
    field: keyof Vehicle,
    value: string,
  ) =>
    setVehicles((prev) => ({
      ...prev,
      [productId]: (prev[productId] ?? []).map((v, i) =>
        i === index ? { ...v, [field]: value } : v,
      ),
    }));

  const complete = () => {
    const created = confirmBooking(vehicles);
    navigate('/confirmation', { state: { references: created.map((b) => b.reference) } });
  };

  return (
    <Layout>
      <div className="bg-[#f9fafb] py-8 lg:py-12">
        <div className="mx-auto w-full max-w-[640px] px-4">
          <div className="rounded-lg bg-white shadow-card">
            <h1 className="flex items-center gap-2 px-6 pb-4 pt-6 text-[16px] font-bold uppercase tracking-tightest text-text-primary">
              <Locked size={18} className="text-wimbledon-green" />
              Secure Checkout
            </h1>
            <StepIndicator step={step} />

            {step === 1 ? (
              <div className="border-t border-border-subtle p-6">
                <h2 className="flex items-center gap-2 text-[16px] font-bold tracking-tightest text-text-primary">
                  <Car size={18} />
                  Vehicle Details
                </h2>

                <div className="mt-5 space-y-5">
                  {productGroups.map((group) => {
                    const product = getProduct(group.productId as never);
                    return (
                      <div
                        key={group.productId}
                        className="rounded-md bg-[#f9fafb] p-4"
                      >
                        <div className="mb-4 flex items-center gap-4">
                          <ProductIcon icon={product.icon} tile={product.tile} />
                          <p className="flex h-7 items-center truncate text-[20px] font-medium leading-[0.95] tracking-tightest text-text-primary">
                            {product.name}
                          </p>
                        </div>

                        <div className="space-y-4">
                          {(vehicles[group.productId] ?? []).map((vehicle, index) => (
                            <fieldset
                              key={index}
                              className="rounded-md border border-border-subtle bg-white p-4"
                            >
                              <legend className="px-1 text-[12px] font-bold tracking-tightest text-text-primary">
                                Vehicle {index + 1}
                              </legend>

                              <label className="field-label mt-2">
                                Registration number
                              </label>
                              <input
                                className="field-input mb-3"
                                placeholder="AD12 DE"
                                value={vehicle.registration}
                                onChange={(e) =>
                                  updateVehicle(
                                    group.productId,
                                    index,
                                    'registration',
                                    e.target.value.toUpperCase(),
                                  )
                                }
                              />

                              <label className="field-label">
                                Car Name / Driver Name
                              </label>
                              <input
                                className="field-input mb-3"
                                placeholder="Enter your name"
                                value={vehicle.name}
                                onChange={(e) =>
                                  updateVehicle(
                                    group.productId,
                                    index,
                                    'name',
                                    e.target.value,
                                  )
                                }
                              />

                              <label className="field-label">Email</label>
                              <input
                                type="email"
                                className="field-input mb-3"
                                placeholder="Enter you e-mail"
                                value={vehicle.email}
                                onChange={(e) =>
                                  updateVehicle(
                                    group.productId,
                                    index,
                                    'email',
                                    e.target.value,
                                  )
                                }
                              />

                              <label className="field-label">Mobile number</label>
                              <input
                                type="tel"
                                className="field-input"
                                placeholder="Enter your mobile number"
                                value={vehicle.mobile}
                                onChange={(e) =>
                                  updateVehicle(
                                    group.productId,
                                    index,
                                    'mobile',
                                    e.target.value,
                                  )
                                }
                              />

                              {/* Blue Badge bookings capture the badge number too. */}
                              {group.productId === 'blue-badge' && (
                                <div className="mt-3 rounded-md bg-[#eff6ff] p-3">
                                  <label className="field-label">
                                    Blue Badge Number
                                  </label>
                                  <input
                                    className="field-input"
                                    placeholder="Enter your badge number"
                                    value={vehicle.blueBadgeNumber}
                                    onChange={(e) =>
                                      updateVehicle(
                                        group.productId,
                                        index,
                                        'blueBadgeNumber',
                                        e.target.value,
                                      )
                                    }
                                  />
                                </div>
                              )}
                            </fieldset>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <h3 className="mt-6 flex items-center gap-2 text-[15px] font-bold tracking-tightest text-text-primary">
                  <Location size={18} />
                  Billing Address
                </h3>

                <div className="mt-4">
                  <label className="field-label" htmlFor="address-line-1">
                    Address line 1
                    <RequiredMark />
                  </label>
                  <input
                    id="address-line-1"
                    className="field-input mb-4"
                    placeholder="House number and street"
                    autoComplete="address-line1"
                    required
                    value={billing.addressLine1}
                    onChange={(e) => updateBilling('addressLine1', e.target.value)}
                  />

                  <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="field-label" htmlFor="city">
                        City
                        <RequiredMark />
                      </label>
                      <input
                        id="city"
                        className="field-input"
                        placeholder="City"
                        autoComplete="address-level2"
                        required
                        value={billing.city}
                        onChange={(e) => updateBilling('city', e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="field-label" htmlFor="postal-code">
                        Postal code
                        <RequiredMark />
                      </label>
                      <input
                        id="postal-code"
                        className="field-input"
                        placeholder="SW19 5AE"
                        autoComplete="postal-code"
                        required
                        value={billing.postalCode}
                        onChange={(e) => updateBilling('postalCode', e.target.value.toUpperCase())}
                      />
                    </div>
                  </div>

                  <label className="field-label" htmlFor="country">
                    Country
                    <RequiredMark />
                  </label>
                  <select
                    id="country"
                    className="field-input"
                    autoComplete="country-name"
                    required
                    value={billing.country}
                    onChange={(e) => updateBilling('country', e.target.value)}
                  >
                    {COUNTRIES.map((country) => (
                      <option key={country} value={country}>
                        {country}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="mt-5 flex items-center justify-end gap-2 text-[13px] tracking-tightest text-text-primary">
                  <input
                    type="checkbox"
                    required
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="h-4 w-4 accent-wimbledon-green"
                  />
                  <span>
                    I have read and agree to the{' '}
                    <a
                      href={TERMS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline"
                    >
                      Terms &amp; Conditions
                    </a>
                    <RequiredMark />
                  </span>
                </label>

                <div className="mt-6 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('/')}
                    className="btn-ghost"
                  >
                    <ArrowLeft size={16} />
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={!canPurchase}
                    onClick={() => setStep(2)}
                    className="btn-primary"
                  >
                    <Locked size={16} />
                    Complete Booking
                  </button>
                </div>
              </div>
            ) : (
              <div className="border-t border-border-subtle p-6">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-[16px] font-bold uppercase tracking-tightest text-text-primary">
                      Order Summary
                    </h2>
                    <p className="mt-0.5 text-[12px] tracking-tightest text-text-secondary">
                      {new Set(lines.map((l) => l.date)).size} days
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBreakdownOpen((v) => !v)}
                    className="flex items-center gap-1.5 text-[13px] tracking-tightest text-text-secondary hover:text-text-primary"
                  >
                    {breakdownOpen ? 'Close breakdown' : 'Open breakdown'}
                    {breakdownOpen ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
                  </button>
                </div>

                {breakdownOpen && (
                  <ul className="mt-4 space-y-2 border-t border-border-subtle pt-4">
                    {lines.map((line) => {
                      const product = getProduct(line.productId);
                      return (
                        <li
                          key={`${line.date}-${line.productId}`}
                          className="flex items-center justify-between text-[13px] tracking-tightest"
                        >
                          <span className="text-text-secondary">
                            {formatShortDate(line.date)} · {line.quantity}×{' '}
                            {product.name}
                          </span>
                          <span className="font-medium text-text-primary">
                            {formatLinePrice(product.price * line.quantity)}
                          </span>
                        </li>
                      );
                    })}
                    <li className="flex items-center justify-between text-[13px] tracking-tightest">
                      <span className="text-text-secondary">Service fee</span>
                      <span className="font-medium text-text-primary">
                        {formatMoney(totals.serviceFee)}
                      </span>
                    </li>
                  </ul>
                )}

                <div className="mt-4 flex items-center justify-between border-t border-border-subtle pt-4">
                  <p className="text-[16px] font-bold tracking-tightest">Total</p>
                  <p className="text-[18px] font-bold tracking-tightest text-wimbledon-green">
                    {formatMoney(totals.total)}
                  </p>
                </div>

                <h3 className="mt-6 flex items-center gap-2 text-[15px] font-bold tracking-tightest text-text-primary">
                  <PaymentMethods size={18} />
                  Payment Information
                </h3>
                <p className="mt-1 text-[12px] tracking-tightest text-text-secondary">
                  Your payment is secured with 256-bit encryption
                </p>

                <div className="mt-4">
                  <label className="field-label">Cardholder Name</label>
                  <input className="field-input mb-4" placeholder="Name on card" />

                  <label className="field-label">Card Number</label>
                  <input
                    className="field-input mb-4"
                    placeholder="1234 5678 9012 3456"
                    inputMode="numeric"
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="field-label">Expiry Date</label>
                      <input className="field-input" placeholder="MM/YY" />
                    </div>
                    <div>
                      <label className="field-label">CVV</label>
                      <input className="field-input" placeholder="123" inputMode="numeric" />
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="btn-ghost"
                  >
                    <ArrowLeft size={16} />
                    Back
                  </button>
                  <button
                    type="button"
                    onClick={complete}
                    className="btn-primary"
                  >
                    <Locked size={16} />
                    Complete Booking
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
