/**
 * Static catalogue for the parking shop.
 * Mirrors the content shown in the Figma flow (14 championship days,
 * four car parks, seven parking products at £50 / ticket).
 */

export type ProductId =
  | 'standard'
  | 'hybrid'
  | 'electric'
  | 'blue-badge'
  | 'minibus'
  | 'coach'
  | 'park-and-ride';

export interface Product {
  id: ProductId;
  name: string;
  price: number;
  available: number;
  /** Tailwind background for the tinted icon tile (Figma colour/10–20 tokens). */
  tile: string;
  /** File name (no extension) of the Figma vehicle icon in /assets/icons. */
  icon: string;
}

export interface CarPark {
  id: string;
  name: string;
  walkMinutes: number;
  spaces: number;
  /** Map position. Approximate placeholders around the All England Club — confirm with ops. */
  lat: number;
  lng: number;
}

export interface ChampionshipDay {
  index: number;
  /** ISO date string. */
  date: string;
  label: string;
  short: string;
  /** Set to disable a day (e.g. sold out). All 14 are on sale in the shop design. */
  soldOut?: boolean;
}

export const SERVICE_FEE = 2.5;

export const PRODUCTS: Product[] = [
  {
    id: 'standard',
    name: 'Standard Car Parking',
    price: 50,
    available: 142,
    tile: 'bg-[#d0e2ff]',
    icon: 'vehicle-standard',
  },
  {
    id: 'hybrid',
    name: 'Hybrid Parking',
    price: 50,
    available: 142,
    tile: 'bg-[#fff1f1]',
    icon: 'vehicle-hybrid',
  },
  {
    id: 'electric',
    name: 'Electric Parking',
    price: 50,
    available: 142,
    tile: 'bg-[#fcf4d6]',
    icon: 'vehicle-electric',
  },
  {
    id: 'blue-badge',
    name: 'Blue Badge',
    /** Blue Badge parking is free of charge. */
    price: 0,
    available: 142,
    tile: 'bg-[#edf5ff]',
    icon: 'vehicle-blue-badge',
  },
  {
    id: 'minibus',
    name: 'Minibus',
    price: 50,
    available: 142,
    tile: 'bg-[#ddcce6]',
    icon: 'vehicle-minibus',
  },
  {
    id: 'coach',
    name: 'Coach',
    price: 50,
    /** Sold out in the prototype, to show the sold-out card state. */
    available: 0,
    tile: 'bg-[#fde4fe]',
    icon: 'vehicle-coach',
  },
  {
    id: 'park-and-ride',
    name: 'Park & Ride',
    price: 50,
    available: 142,
    tile: 'bg-[#cce0d6]',
    icon: 'vehicle-park-and-ride',
  },
];

export const CAR_PARKS: CarPark[] = [
  { id: 'north', name: 'North car park', walkMinutes: 1, spaces: 1250, lat: 51.4372, lng: -0.2146 },
  { id: 'east', name: 'East car park', walkMinutes: 2, spaces: 233, lat: 51.4322, lng: -0.2088 },
  { id: 'south', name: 'South car park', walkMinutes: 4, spaces: 765, lat: 51.4309, lng: -0.2133 },
  { id: 'pink', name: 'Pink car park', walkMinutes: 7, spaces: 2250, lat: 51.4398, lng: -0.2072 },
];

/** The All England Lawn Tennis Club, Church Road. */
export const VENUE = { name: 'All England Lawn Tennis Club', lat: 51.4341, lng: -0.2140 };

/** The Championships 2027 runs Mon 28 June – Sun 11 July. */
export const DAYS: ChampionshipDay[] = Array.from({ length: 14 }, (_, i) => {
  const date = new Date(Date.UTC(2027, 5, 28 + i));
  const index = i + 1;
  return {
    index,
    date: date.toISOString().slice(0, 10),
    label: `Day ${index}`,
    short: date
      .toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
      .toUpperCase(),
  };
});

export const PARKING_LOCATIONS = [
  'Springwell Car Park',
  'BWCC CAR PARK',
  'Wimbledon parking',
  'Queens Road Car Park',
  'Wimbledon Leisure Centre',
  'Car Parking & Garages',
];

export function getProduct(id: ProductId): Product {
  const found = PRODUCTS.find((p) => p.id === id);
  if (!found) throw new Error(`Unknown product: ${id}`);
  return found;
}

export function getDay(date: string): ChampionshipDay {
  const found = DAYS.find((d) => d.date === date);
  if (!found) throw new Error(`Unknown date: ${date}`);
  return found;
}

export function formatMoney(amount: number): string {
  return `£${amount.toFixed(2)}`;
}

/** Line-item price: free products read "Free" rather than "£0.00". */
export function formatLinePrice(amount: number): string {
  return amount === 0 ? 'Free' : formatMoney(amount);
}

export function formatLongDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatShortDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
