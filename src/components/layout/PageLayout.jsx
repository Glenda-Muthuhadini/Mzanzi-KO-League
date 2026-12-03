import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import { useAuth } from '../../hooks/useAuth';
export default function PageLayout() {
  const { pathname } = useLocation();
  const main = useRef(null);
  const previousPath = useRef(pathname);
  const { error } = useAuth();
  useEffect(() => {
    window.scrollTo(0, 0);
    if (previousPath.current !== pathname) main.current?.focus();
    previousPath.current = pathname;
  }, [pathname]);
  return <><a className="skip-link" href="#main">Skip to content</a><Navbar /><main id="main" ref={main} tabIndex={-1}>{error && <p className="container error" role="alert">{error}</p>}<Outlet /></main><Footer /></>;
}
