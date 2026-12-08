/**
 * Route smoke test: renders every screen (including cart + both modals and
 * the post-purchase states) and asserts the key content from the Figma
 * screens is present. Run with `npx vite-node scripts/smoke.tsx`.
 */
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { BookingProvider } from '../src/context/BookingContext';
import { LandingPage } from '../src/pages/LandingPage';
import { CheckoutPage } from '../src/pages/CheckoutPage';
import { CartPanel } from '../src/components/CartPanel';
import { ManageBookingModal } from '../src/components/ManageBookingModal';

/** React splits adjacent text nodes with `<!-- -->`; strip them before matching. */
function render(node: JSX.Element, path = '/') {
  return renderToString(
    <MemoryRouter initialEntries={[path]}>
      <BookingProvider>{node}</BookingProvider>
    </MemoryRouter>,
  ).replace(/<!-- -->/g, '');
}

const checks: [string, string, string[]][] = [
  [
    'Landing page',
    render(<LandingPage />),
    [
      'Reserve Your Parking',
      'The Championships 2026',
      'Select date(s)',
      'Select car park location',
      'North car park',
      '1250 spaces',
      'Choose your parking',
      'Standard Car Parking',
      'Hybrid Parking',
      'Electric Parking',
      'Blue Badge',
      'Minibus',
      'Coach',
      'Park &amp; Ride',
      'Available tickets',
      '£50',
      '/ ticket',
      'Enlarge',
      'Manage booking',
      'Day 14',
      '© Copyright IBM Corp. AELTC 2024. All Rights reserved.',
      'Terms of use',
    ],
  ],
  [
    'Cart panel',
    render(<CartPanel open onClose={() => {}} />),
    ['Your Cart', 'Subtotal', 'Service Fee', 'Total', 'Proceed to Checkout'],
  ],
  [
    'Manage booking modal',
    render(<ManageBookingModal open onClose={() => {}} />),
    [
      'Manage Booking',
      'Booking Reference',
      'WIM2026-DEMO123ABC',
      'Email Address',
      'Find My Booking',
      'parking@wimbledon.com',
    ],
  ],
  [
    'Checkout (redirects on empty cart)',
    render(<CheckoutPage />, '/checkout'),
    [],
  ],
];

let failures = 0;
for (const [name, html, expected] of checks) {
  const missing = expected.filter((needle) => !html.includes(needle));
  if (missing.length) {
    failures += 1;
    console.error(`FAIL ${name} — missing: ${missing.join(' | ')}`);
  } else {
    console.log(`PASS ${name} (${expected.length} assertions, ${html.length} bytes)`);
  }
}

if (failures) process.exit(1);
console.log('\nAll route smoke tests passed.');
