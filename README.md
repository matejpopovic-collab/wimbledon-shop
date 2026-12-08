# Wimbledon Parking Shop

React + Tailwind implementation of the *My ParkLive* parking shop
([Figma](https://www.figma.com/design/K57iloaHvLbOu5ZbYDLlCs/My-ParkLive?node-id=549-15197)),
built as one responsive codebase that matches the desktop frames at `lg` and the
mobile frames below it.

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
npm run smoke    # renders every route and asserts on the content
```

## The flow

| Route | Screen |
| --- | --- |
| `/` | Reserve Your Parking — date strip, car park selector with interactive map, seven parking products |
| `/checkout` | Secure Checkout — step 1 vehicle details, step 2 order summary + payment |
| `/confirmation` | Booking Confirmed — one ticket stub per booking reference |
| `/manage/:reference` | Manage Your Booking — details, ticket breakdown, download / modify / cancel |

The cart is a right-hand panel opened from the header; **Manage booking** in the
header opens the lookup dialog, which resolves to `/manage/:reference`.

## Structure

```
src/
  data/catalog.ts          products, car parks, the 14 championship days, money helpers
  context/BookingContext   cart lines, selected dates, car park, completed bookings
  data/countries.ts        country list for the vehicle details form
  components/              Header, Hero, Footer, Layout, ScrollToTop, DateSelector,
                           CarParkSelector, CarParkMap, ParkingGrid, CartPanel,
                           ManageBookingModal, ConfirmCancelDialog, useModalDialog,
                           ProductIcon
  pages/                   LandingPage, CheckoutPage, ConfirmationPage, ManageBookingPage
```

## Map

`CarParkMap` (inside `CarParkSelector`) is a Leaflet map of the car parks around
the venue. Clicking a pin selects that car park, and the expand button toggles a
larger view. Leaflet is imported lazily because it needs `window` at import time,
which keeps the smoke test working.

## Design fidelity notes

- **Tokens.** Colours, spacing and radii come from the Figma variable set and live
  in `src/index.css` as CSS variables, mirrored into `tailwind.config.js`. Swap
  these for the real Carbon token build when wiring into the main app.
- **Type.** The brand face is Gotham (Book / Medium / Bold) with Adobe Caslon Pro
  for the hero eyebrow. Neither is web-licensed here, so Montserrat and EB Garamond
  stand in with matching metrics — drop the licensed faces into
  `tailwind.config.js → fontFamily` to finish the match.
- **Icons.** `@carbon/icons-react`, the library the Figma icons are instances of.
- **State.** Everything is in-memory React state. Bookings only exist for the
  current session; there is no API layer yet — `BookingContext` is the seam where
  one would go.

## Not yet wired

- Real payment processing (the card form is presentational).
- Ticket PDF generation — *Download tickets* currently calls `window.print()`.
- Map tiles come from the public OpenStreetMap server, which is fine for prototyping
  only. Swap `TILE_URL` in `CarParkMap.tsx` for a keyed provider (MapTiler, Stadia,
  Mapbox…) before production traffic.
