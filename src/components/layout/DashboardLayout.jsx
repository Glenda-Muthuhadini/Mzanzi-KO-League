import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Swords,
  Ticket,
  UserRound,
  Trophy,
  LifeBuoy,
  BookOpen,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Compass,
  Settings,
  Wallet,
  Banknote,
  Menu,
  X,
  Medal,
  GitBranch,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useLeague } from '../../contexts/League';
import '../../styles/dashboard.css';

const playerLinks = [
  ['/dashboard/matches', 'My matches', Swords],
  ['/dashboard/entries', 'My entries', Ticket],
  ['/dashboard/profile', 'My profile', UserRound],
];
const adminLinks = [
  ['/admin', 'Overview', LayoutDashboard],
  ['/admin/tournaments', 'Tournaments', Trophy],
  ['/admin/rules', 'League rules', BookOpen],
  ['/admin/payments', 'Payments', Wallet],
  ['/admin/matches', 'Matches', GitBranch],
  ['/admin/payouts', 'Payouts', Banknote],
  ['/admin/support', 'Support settings', Settings],
  ['/admin/profile', 'Admin profile', UserRound],
];
const leagueLinks = [
  ['/tournaments', 'Browse tournaments', Compass],
  ['/winners', 'Winners', Medal],
  ['/rules', 'League rules', BookOpen],
  ['/support', 'Support', LifeBuoy],
];

function Sidebar({ close, collapsed = false, onToggle }) {
  const { profile, adminProfile } = useLeague();
  const { user, isAdmin: admin, dashboard, signOut } = useAuth();
  const { pathname } = useLocation();
  const toggleLabel = collapsed ? 'Expand sidebar' : 'Collapse sidebar';
  const [error, setError] = useState('');
  const identity = admin ? adminProfile : profile;
  const label = identity?.name || user?.email || (admin ? 'Administrator' : 'Player');
  const parent =
    admin && pathname === '/rules'
      ? '/admin/rules'
      : pathname.startsWith('/payment/')
      ? '/dashboard/entries'
      : pathname.startsWith('/matches/')
      ? '/dashboard/matches'
      : null;
  function links(items) {
    return items.map(([path, title, Icon]) => (
      <NavLink
        key={path}
        to={path}
        end={path !== '/tournaments'}
        aria-label={title}
        title={collapsed ? title : undefined}
        onClick={close}
        className={({ isActive }) => (isActive || path === parent ? 'selected' : '')}
      >
        <Icon size={18} aria-hidden="true" />
        <span>{title}</span>
      </NavLink>
    ));
  }
  return (
    <div className="hub-sidebar">
      <div className="hub-brand-row">
        <Link className="brand" to={dashboard} onClick={close} aria-label="Dashboard home">
          <img src="/logo.png" alt="" width="48" height="48" />
          <span className="brand-wordmark">
            <span>
              MZANZI <b>KO</b>
            </span>
            <small>LEAGUE</small>
          </span>
        </Link>
        {onToggle && (
          <button
            className="hub-toggle"
            aria-label={toggleLabel}
            title={toggleLabel}
            aria-expanded={!collapsed}
            aria-controls="hub-navigation"
            onClick={onToggle}
          >
            {collapsed ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
          </button>
        )}
      </div>
      <nav aria-label="Dashboard" id={onToggle ? 'hub-navigation' : undefined}>
        <p className="eyebrow">{admin ? 'ADMINISTRATION' : 'PLAYER HUB'}</p>
        {links(admin ? adminLinks : [['/dashboard', 'Overview', LayoutDashboard], ...playerLinks])}
        <p className="eyebrow">LEAGUE</p>
        {links(admin ? leagueLinks.filter(([path]) => path !== '/rules') : leagueLinks)}
      </nav>
      <div className="hub-account">
        <Link
          to={admin ? '/admin/profile' : '/dashboard/profile'}
          onClick={close}
          aria-label={admin ? 'Open admin profile' : 'Open my profile'}
          title={collapsed ? label : undefined}
        >
          {identity?.photo ? (
            <img src={identity.photo} alt="" width="38" height="38" />
          ) : (
            <span aria-hidden="true">{Array.from(label)[0]?.toUpperCase()}</span>
          )}
          <div>
            <strong>{label}</strong>
            <small>{admin ? 'Administrator' : profile.handle || 'Set up player profile'}</small>
          </div>
        </Link>
        <button
          aria-label="Sign out"
          title="Sign out"
          onClick={async () => {
            try {
              await signOut();
            } catch {
              setError('Sign out failed. Try again.');
            }
          }}
        >
          <LogOut size={18} />
        </button>
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default function DashboardLayout() {
  const { dashboard } = useAuth();
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem('league.sidebarCollapsed') === 'true';
    } catch {
      return false;
    }
  });
  function toggleSidebar() {
    setCollapsed(!collapsed);
    try {
      localStorage.setItem('league.sidebarCollapsed', String(!collapsed));
    } catch {
      // The sidebar still works when browser storage is unavailable.
    }
  }
  const dialog = useRef(null),
    main = useRef(null);
  const { pathname } = useLocation();
  function close() {
    dialog.current?.close();
  }
  useEffect(() => {
    close();
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [pathname]);
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 901px)');
    desktop.addEventListener('change', close);
    return () => desktop.removeEventListener('change', close);
  }, []);
  return (
    <div className={collapsed ? 'hub-shell is-collapsed' : 'hub-shell'}>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <aside className="hub-desktop">
        <Sidebar collapsed={collapsed} onToggle={toggleSidebar} />
      </aside>
      <div className="hub-bar">
        <button
          onClick={() => dialog.current.showModal()}
          aria-haspopup="dialog"
          aria-controls="hub-menu"
        >
          <Menu size={21} /> Dashboard menu
        </button>
        <Link to={dashboard} aria-label="Dashboard home">
          <img src="/logo.png" width="44" height="44" alt="" />
        </Link>
      </div>
      <dialog
        id="hub-menu"
        ref={dialog}
        aria-label="Dashboard menu"
        onClick={(e) => {
          if (e.target === dialog.current) close();
        }}
      >
        <button className="hub-close icon-button" aria-label="Close menu" onClick={close}>
          <X size={20} />
        </button>
        <Sidebar close={close} />
      </dialog>
      <main id="main" ref={main} tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  );
}
