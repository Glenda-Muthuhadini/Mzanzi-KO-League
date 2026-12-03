import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, UserPlus } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import Button from '../ui/Button';
export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const { user, isAdmin, signOut } = useAuth();
  async function handleSignOut() { try { await signOut(); setError(''); } catch { setError('Sign out failed. Please try again.'); } }
  return <header className="site-header"><div className="container nav-wrap">
    <Link to="/" className="brand" aria-label="Mzanzi KO League home" onClick={() => setOpen(false)}><img className="brand-logo" src="/logo.png" alt="" width="56" height="56" /><span className="brand-wordmark"><span>MZANZI <b>KO</b></span><small>LEAGUE</small></span></Link>
    <button className="icon-button menu-toggle" aria-label={open ? 'Close navigation' : 'Open navigation'} aria-expanded={open} aria-controls="main-navigation" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
    <nav id="main-navigation" className={`main-nav ${open ? 'is-open' : ''}`} aria-label="Main navigation">
      <NavLink to="/" end onClick={() => setOpen(false)}>Home</NavLink><NavLink to="/tournaments" onClick={() => setOpen(false)}>Tournaments</NavLink><NavLink to="/winners" onClick={() => setOpen(false)}>Winners</NavLink><NavLink to="/rules" onClick={() => setOpen(false)}>Rules</NavLink><NavLink to="/support" onClick={() => setOpen(false)}>Support</NavLink>
      {user ? <><NavLink to="/dashboard" onClick={() => setOpen(false)}>Dashboard</NavLink>{isAdmin && <NavLink to="/admin" onClick={() => setOpen(false)}>Admin</NavLink>}<Button variant="secondary" onClick={handleSignOut}>Sign out</Button></> : <><Button className="nav-login" variant="secondary" to="/login" onClick={() => setOpen(false)}>Log In</Button><Button to="/register" onClick={() => setOpen(false)}><UserPlus size={16} /> Register</Button></>}
    </nav>
  </div>{error && <p className="container error" role="alert">{error}</p>}</header>;
}
