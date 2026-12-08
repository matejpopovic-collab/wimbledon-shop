import { Route, Routes } from 'react-router-dom';
import { ScrollToTop } from './components/ScrollToTop';
import { BookingProvider } from './context/BookingContext';
import { CheckoutPage } from './pages/CheckoutPage';
import { ConfirmationPage } from './pages/ConfirmationPage';
import { LandingPage } from './pages/LandingPage';
import { ManageBookingPage } from './pages/ManageBookingPage';

export default function App() {
  return (
    <BookingProvider>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/confirmation" element={<ConfirmationPage />} />
        <Route path="/manage/:reference" element={<ManageBookingPage />} />
        <Route path="*" element={<LandingPage />} />
      </Routes>
    </BookingProvider>
  );
}
