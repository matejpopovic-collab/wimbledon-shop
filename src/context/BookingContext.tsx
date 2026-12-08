import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  CAR_PARKS,
  DAYS,
  SERVICE_FEE,
  getProduct,
  type ProductId,
} from '../data/catalog';

export interface CartLine {
  date: string;
  productId: ProductId;
  quantity: number;
}

export interface Vehicle {
  registration: string;
  name: string;
  email: string;
  mobile: string;
  blueBadgeNumber?: string;
}

export interface Booking {
  reference: string;
  productId: ProductId;
  dates: string[];
  quantity: number;
  carParkId: string;
  vehicles: Vehicle[];
  total: number;
  bookedAt: string;
  cancelled?: boolean;
}

interface BookingState {
  selectedDates: string[];
  activeDate: string;
  carParkId: string;
  lines: CartLine[];
  bookings: Booking[];
  toggleDate: (date: string) => void;
  setActiveDate: (date: string) => void;
  setCarPark: (id: string) => void;
  setQuantity: (date: string, productId: ProductId, quantity: number) => void;
  quantityFor: (date: string, productId: ProductId) => number;
  clearCart: () => void;
  totals: { subtotal: number; serviceFee: number; total: number; tickets: number };
  confirmBooking: (vehiclesByProduct: Record<string, Vehicle[]>) => Booking[];
  findBooking: (reference: string, email: string) => Booking | undefined;
  cancelBooking: (reference: string) => void;
  updateVehicle: (reference: string, index: number, vehicle: Vehicle) => void;
}

const BookingCtx = createContext<BookingState | null>(null);

function makeReference() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
  let out = '';
  for (let i = 0; i < 8; i += 1) {
    out += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `WIM2026-${out}`;
}

export function BookingProvider({ children }: { children: ReactNode }) {
  const [selectedDates, setSelectedDates] = useState<string[]>([]); // Figma: no day pre-selected — all chips start grey
  const [activeDate, setActiveDate] = useState<string>(DAYS[0].date);
  const [carParkId, setCarPark] = useState<string>(CAR_PARKS[0].id);
  const [lines, setLines] = useState<CartLine[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);

  /**
   * One day per transaction. Switching day moves the current per-product
   * quantities onto the newly chosen day.
   */
  const currentQuantities = (prev: CartLine[]) => {
    const qty = new Map<ProductId, number>();
    prev.forEach((l) => qty.set(l.productId, Math.max(qty.get(l.productId) ?? 0, l.quantity)));
    return qty;
  };

  const syncLinesToDates = (prev: CartLine[], dates: string[]) => {
    const qty = currentQuantities(prev);
    const next: CartLine[] = [];
    dates.forEach((date) =>
      qty.forEach((quantity, productId) => next.push({ date, productId, quantity })),
    );
    return next.sort((a, b) => a.date.localeCompare(b.date));
  };

  /** One day per transaction: choosing a day replaces any previous selection. */
  const toggleDate = useCallback(
    (date: string) => {
      if (selectedDates.length === 1 && selectedDates[0] === date) return;
      const next = [date];
      setSelectedDates(next);
      setLines((prev) => syncLinesToDates(prev, next));
      setActiveDate(date);
    },
    [selectedDates],
  );

  /**
   * Sets the quantity of a product for every selected day. With no day
   * selected yet, the day being viewed becomes the selection.
   */
  const setQuantity = useCallback(
    (date: string, productId: ProductId, quantity: number) => {
      const dates = selectedDates.length ? selectedDates : [date];
      if (!selectedDates.length && quantity > 0) setSelectedDates([date]);
      // One ticket per transaction: adding a ticket replaces anything else in the cart.
      const qty = Math.min(1, quantity);
      setLines((prev) => {
        const next = qty > 0 ? [] : prev.filter((l) => l.productId !== productId);
        if (qty > 0) dates.forEach((d) => next.push({ date: d, productId, quantity: qty }));
        return next.sort((a, b) => a.date.localeCompare(b.date));
      });
    },
    [selectedDates],
  );

  const quantityFor = useCallback(
    (date: string, productId: ProductId) =>
      lines.find((l) => l.date === date && l.productId === productId)?.quantity ?? 0,
    [lines],
  );

  const clearCart = useCallback(() => setLines([]), []);

  const totals = useMemo(() => {
    const subtotal = lines.reduce(
      (sum, l) => sum + getProduct(l.productId).price * l.quantity,
      0,
    );
    const tickets = lines.reduce((sum, l) => sum + l.quantity, 0);
    // No service fee on an order made up only of free (Blue Badge) tickets.
    const serviceFee = subtotal > 0 ? SERVICE_FEE : 0;
    return { subtotal, serviceFee, total: subtotal + serviceFee, tickets };
  }, [lines]);

  const confirmBooking = useCallback(
    (vehiclesByProduct: Record<string, Vehicle[]>) => {
      // One booking reference per product type, matching the confirmation screen.
      const byProduct = new Map<ProductId, CartLine[]>();
      lines.forEach((line) => {
        byProduct.set(line.productId, [...(byProduct.get(line.productId) ?? []), line]);
      });

      const created: Booking[] = [];
      byProduct.forEach((productLines, productId) => {
        const dates = productLines.map((l) => l.date);
        const quantity = Math.max(...productLines.map((l) => l.quantity));
        const subtotal = productLines.reduce(
          (sum, l) => sum + getProduct(l.productId).price * l.quantity,
          0,
        );
        created.push({
          reference: makeReference(),
          productId,
          dates,
          quantity,
          carParkId,
          vehicles: vehiclesByProduct[productId] ?? [],
          total: subtotal > 0 ? subtotal + SERVICE_FEE : 0,
          bookedAt: new Date().toISOString(),
        });
      });

      setBookings((prev) => [...created, ...prev]);
      setLines([]);
      return created;
    },
    [lines, carParkId],
  );

  const findBooking = useCallback(
    (reference: string, email: string) =>
      bookings.find(
        (b) =>
          b.reference.toLowerCase() === reference.trim().toLowerCase() &&
          (email.trim() === '' ||
            b.vehicles.some(
              (v) => v.email.toLowerCase() === email.trim().toLowerCase(),
            )),
      ),
    [bookings],
  );

  const cancelBooking = useCallback((reference: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.reference === reference ? { ...b, cancelled: true } : b)),
    );
  }, []);

  const updateVehicle = useCallback(
    (reference: string, index: number, vehicle: Vehicle) => {
      setBookings((prev) =>
        prev.map((b) =>
          b.reference === reference
            ? { ...b, vehicles: b.vehicles.map((v, i) => (i === index ? vehicle : v)) }
            : b,
        ),
      );
    },
    [],
  );

  const value = useMemo<BookingState>(
    () => ({
      selectedDates,
      activeDate,
      carParkId,
      lines,
      bookings,
      toggleDate,
      setActiveDate,
      setCarPark,
      setQuantity,
      quantityFor,
      clearCart,
      totals,
      confirmBooking,
      findBooking,
      cancelBooking,
      updateVehicle,
    }),
    [
      selectedDates,
      activeDate,
      carParkId,
      lines,
      bookings,
      toggleDate,
      setQuantity,
      quantityFor,
      clearCart,
      totals,
      confirmBooking,
      findBooking,
      cancelBooking,
      updateVehicle,
    ],
  );

  return <BookingCtx.Provider value={value}>{children}</BookingCtx.Provider>;
}

export function useBooking() {
  const ctx = useContext(BookingCtx);
  if (!ctx) throw new Error('useBooking must be used inside <BookingProvider>');
  return ctx;
}
