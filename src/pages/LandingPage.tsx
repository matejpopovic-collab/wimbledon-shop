import { useState } from 'react';
import { CarParkSelector } from '../components/CarParkSelector';
import { DateSelector } from '../components/DateSelector';
import { Layout } from '../components/Layout';
import { ParkingGrid } from '../components/ParkingGrid';

export function LandingPage() {
  const [cartOpen, setCartOpen] = useState(false);

  return (
    <Layout showCart cartOpen={cartOpen} onCartOpenChange={setCartOpen}>
      <DateSelector />
      <CarParkSelector />
      <ParkingGrid />
    </Layout>
  );
}
