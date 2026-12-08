import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/** React Router keeps the previous scroll position on navigation; reset it on every route change. */
export function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}
