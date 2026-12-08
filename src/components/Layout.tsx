import { useState, type ReactNode } from 'react';
import { CartPanel } from './CartPanel';
import { Footer } from './Footer';
import { Header } from './Header';
import { Hero } from './Hero';
import { ManageBookingModal } from './ManageBookingModal';

interface LayoutProps {
  children: ReactNode;
  /** Landing page shows the cart button; checkout and confirmation do not. */
  showCart?: boolean;
  showHero?: boolean;
  cartOpen?: boolean;
  onCartOpenChange?: (open: boolean) => void;
}

export function Layout({
  children,
  showCart = false,
  showHero = true,
  cartOpen,
  onCartOpenChange,
}: LayoutProps) {
  const [internalCartOpen, setInternalCartOpen] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);

  const isCartOpen = cartOpen ?? internalCartOpen;
  const setCartOpen = onCartOpenChange ?? setInternalCartOpen;

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <Header
        onOpenCart={showCart ? () => setCartOpen(true) : undefined}
        onOpenManageBooking={() => setManageOpen(true)}
      />
      {showHero && <Hero />}
      <main className="flex-1">{children}</main>
      <Footer />

      {showCart && <CartPanel open={isCartOpen} onClose={() => setCartOpen(false)} />}
      <ManageBookingModal open={manageOpen} onClose={() => setManageOpen(false)} />
    </div>
  );
}
