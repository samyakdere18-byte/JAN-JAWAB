import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Routes, Route, NavLink, Navigate, Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard,
  Mic2,
  ClipboardList,
  MapPin,
  Landmark,
  Vote,
  Languages as LanguagesIcon,
  Scale,
  Compass,
  Search,
  Bell,
  LogOut,
  Menu,
  X,
  Building2,
  ShieldCheck,
  Sun,
  Moon,
  ChevronDown,
  Check,
  Briefcase,
  SlidersHorizontal,
} from 'lucide-react';
import { useAuth } from './auth.jsx';
import { useTheme } from './theme.jsx';
import { api } from './api';
import { setLanguage } from './i18n';
import { QUICK_LOCALES } from './data/fallbackLanguages';
import BrandMark from './components/BrandMark.jsx';
import CommandPalette from './components/CommandPalette.jsx';
import Speak from './pages/Speak.jsx';
import Reports from './pages/Reports.jsx';
import More from './pages/More.jsx';
import Login from './pages/Login.jsx';

const NearMe = lazy(() => import('./pages/NearMe.jsx'));
const Projects = lazy(() => import('./pages/Projects.jsx'));
const JanSabha = lazy(() => import('./pages/JanSabha.jsx'));
const Rights = lazy(() => import('./pages/Rights.jsx'));
const Languages = lazy(() => import('./pages/Languages.jsx'));
const Official = lazy(() => import('./pages/Official.jsx'));
const Auditor = lazy(() => import('./pages/Auditor.jsx'));
const Dashboard = lazy(() => import('./pages/CitizenDashboard.jsx'));
const OfficerDashboard = lazy(() => import('./pages/OfficerDashboard.jsx'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard.jsx'));

const Guard = ({ roles, children }) => {
  const { user } = useAuth();
  return user && roles.includes(user.role) ? children : <Navigate to="/login" replace />;
};

const mobileNav = [
  { to: '/', label: 'Speak', icon: Mic2, end: true },
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/reports', label: 'Reports', icon: ClipboardList },
  { to: '/near-me', label: 'Pulse', icon: MapPin },
  { to: '/jan-sabha', label: 'Sabha', icon: Vote },
];

export default function App() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const langRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    setMobileOpen(false);
    setLangOpen(false);
    setNotifOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!user) {
      setNotifications([]);
      return;
    }
    api('/notifications')
      .then(list => setNotifications(Array.isArray(list) ? list : []))
      .catch(() => setNotifications([]));
  }, [user, location.pathname]);

  useEffect(() => {
    const onKey = e => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen(v => !v);
      }
    };
    const onClick = e => {
      if (langRef.current && !langRef.current.contains(e.target)) setLangOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, []);

  const unread = notifications.filter(n => !n.read).length;
  const currentLocale = QUICK_LOCALES.find(l => l.code === i18n.language) || {
    code: i18n.language || 'en',
    short: (i18n.language || 'EN').slice(0, 2).toUpperCase(),
    native: (i18n.language || 'EN').toUpperCase(),
  };

  const citizenNav = [
    { to: '/', label: t('nav.speak', 'Speak'), icon: Mic2, end: true, badge: 'Voice' },
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/reports', label: t('nav.reports', 'My complaints'), icon: ClipboardList },
    { to: '/near-me', label: t('nav.near', 'Civic pulse'), icon: MapPin },
    { to: '/projects', label: 'Project passports', icon: Landmark },
    { to: '/jan-sabha', label: 'Jan Sabha', icon: Vote },
  ];

  const roleNav = [
    ...(user?.role === 'official' || user?.role === 'admin'
      ? [
          { to: '/officer-dashboard', label: 'Officer board', icon: Briefcase },
          { to: '/official', label: 'Official desk', icon: Building2 },
        ]
      : []),
    ...(user?.role === 'auditor' || user?.role === 'admin' || user?.role === 'official'
      ? [{ to: '/audit', label: 'Audit & exports', icon: ShieldCheck }]
      : []),
    ...(user?.role === 'admin'
      ? [{ to: '/admin-dashboard', label: 'Admin console', icon: SlidersHorizontal }]
      : []),
  ];

  const markAllRead = () => {
    api('/notifications/read', { method: 'POST' })
      .then(() => setNotifications(list => list.map(n => ({ ...n, read: true }))))
      .catch(() => {});
  };

  return (
    <div className="jj-app">
      <aside className={`jj-sidebar${mobileOpen ? ' open' : ''}`} aria-label="Primary sidebar">
        <Link className="jj-brand" to="/">
          <BrandMark size={38} />
          <span className="jj-brand-text">
            <strong>JAN-JAWAB</strong>
            <small>Civic voice platform</small>
          </span>
        </Link>

        <div className="jj-nav-section">
          <p className="jj-nav-label">Citizen hub</p>
          <nav className="jj-nav" aria-label="Main navigation">
            {citizenNav.map(({ to, label, icon: Icon, end, badge }) => (
              <NavLink key={to} to={to} end={end}>
                <Icon size={18} strokeWidth={1.9} />
                <span>{label}</span>
                {badge && <em className="jj-nav-badge">{badge}</em>}
              </NavLink>
            ))}
          </nav>
        </div>

        {roleNav.length > 0 && (
          <div className="jj-nav-section">
            <p className="jj-nav-label">Workspace</p>
            <nav className="jj-nav" aria-label="Role navigation">
              {roleNav.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to}>
                  <Icon size={18} strokeWidth={1.9} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>
          </div>
        )}

        <div className="jj-nav-section jj-nav-secondary">
          <p className="jj-nav-label">Reference</p>
          <nav className="jj-nav" aria-label="Support and info">
            <NavLink to="/languages">
              <LanguagesIcon size={18} strokeWidth={1.9} />
              <span>Languages</span>
              <em className="jj-nav-count">22+1</em>
            </NavLink>
            <NavLink to="/rights">
              <Scale size={18} strokeWidth={1.9} />
              <span>Know your rights</span>
            </NavLink>
            <NavLink to="/more">
              <Compass size={18} strokeWidth={1.9} />
              <span>More & charter</span>
            </NavLink>
          </nav>
        </div>

        <div className="jj-user">
          <span className="jj-avatar" aria-hidden="true">
            {user?.name?.charAt(0)?.toUpperCase() || 'G'}
          </span>
          <div className="jj-user-meta">
            <strong>{user?.name || 'Guest citizen'}</strong>
            <small>{user ? `${user.role}${user.demo ? ' · demo' : ''}` : 'Preview mode'}</small>
          </div>
          {user ? (
            <button type="button" className="jj-user-action" onClick={logout} aria-label="Sign out" title="Sign out">
              <LogOut size={16} />
            </button>
          ) : (
            <Link className="jj-user-signin" to="/login">
              Enter
            </Link>
          )}
        </div>
      </aside>

      <div className="jj-shell">
        <header className="jj-header">
          <div className="jj-header-left">
            <button
              type="button"
              className="jj-menu"
              onClick={() => setMobileOpen(v => !v)}
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <Link className="jj-mobile-brand" to="/">
              <BrandMark size={30} />
              <span>JAN-JAWAB</span>
            </Link>
            <button
              type="button"
              className="jj-search-trigger"
              onClick={() => setCmdOpen(true)}
              aria-label="Open quick search"
            >
              <Search size={16} />
              <span>Search complaints, projects, languages…</span>
              <kbd>⌘ K</kbd>
            </button>
          </div>

          <div className="jj-header-actions">
            <button
              type="button"
              className="jj-icon-btn jj-search-compact"
              onClick={() => setCmdOpen(true)}
              aria-label="Search"
            >
              <Search size={18} />
            </button>

            <div className="jj-popover-wrap" ref={langRef}>
              <button
                type="button"
                className="jj-lang-btn"
                onClick={() => setLangOpen(v => !v)}
                aria-expanded={langOpen}
                aria-label="Select interface language"
              >
                <LanguagesIcon size={15} />
                <span>{currentLocale.short}</span>
                <ChevronDown size={13} />
              </button>
              {langOpen && (
                <div className="jj-popover jj-lang-popover" role="menu">
                  <p className="jj-popover-title">Interface language</p>
                  {QUICK_LOCALES.map(loc => (
                    <button
                      key={loc.code}
                      type="button"
                      role="menuitem"
                      className={`jj-popover-row${i18n.language === loc.code ? ' is-selected' : ''}`}
                      onClick={() => {
                        setLanguage(loc.code, loc);
                        setLangOpen(false);
                      }}
                    >
                      <span>
                        <strong>{loc.native}</strong>
                        <small>{loc.name}</small>
                      </span>
                      {i18n.language === loc.code && <Check size={15} />}
                    </button>
                  ))}
                  <Link className="jj-popover-footer" to="/languages" onClick={() => setLangOpen(false)}>
                    Explore all 22+1 scheduled languages →
                  </Link>
                </div>
              )}
            </div>

            <button
              type="button"
              className="jj-icon-btn"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Light ivory theme' : 'Dark verdigris theme'}
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            <div className="jj-popover-wrap" ref={notifRef}>
              <button
                type="button"
                className="jj-icon-btn jj-notify-btn"
                onClick={() => setNotifOpen(v => !v)}
                aria-expanded={notifOpen}
                aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
              >
                <Bell size={17} />
                {unread > 0 && <span className="jj-notify-dot">{unread > 9 ? '9+' : unread}</span>}
              </button>
              {notifOpen && (
                <div className="jj-popover jj-notif-popover">
                  <div className="jj-popover-head">
                    <p className="jj-popover-title">Updates</p>
                    {unread > 0 && (
                      <button type="button" className="jj-link-btn" onClick={markAllRead}>
                        Mark all read
                      </button>
                    )}
                  </div>
                  {!user ? (
                    <p className="jj-popover-empty">
                      Sign in to receive status updates when officials act on your complaints.
                    </p>
                  ) : notifications.length ? (
                    <ul className="jj-notif-list">
                      {notifications.slice(0, 6).map(n => (
                        <li key={n._id || n.ref} className={n.read ? 'is-read' : ''}>
                          <strong>{n.message}</strong>
                          <small>{n.at ? new Date(n.at).toLocaleDateString() : 'Update'}</small>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="jj-popover-empty">You are all caught up — no new updates yet.</p>
                  )}
                  <Link className="jj-popover-footer" to="/reports" onClick={() => setNotifOpen(false)}>
                    Open complaint history →
                  </Link>
                </div>
              )}
            </div>

            {user ? (
              <Link className="jj-profile-pill" to="/login" title={`${user.name} (${user.role})`}>
                <span>{user.name?.charAt(0)?.toUpperCase()}</span>
              </Link>
            ) : (
              <Link className="jj-btn jj-btn-primary jj-header-login" to="/login">
                Sign in
              </Link>
            )}
          </div>
        </header>

        <main className="jj-main">
          <Suspense
            fallback={
              <div className="jj-loader" role="status">
                <span className="jj-spinner" />
                <p>Loading JAN-JAWAB…</p>
              </div>
            }
          >
            <Routes>
              <Route path="/" element={<Speak />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/near-me" element={<NearMe />} />
              <Route path="/more" element={<More />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/jan-sabha" element={<JanSabha />} />
              <Route path="/rights" element={<Rights />} />
              <Route path="/languages" element={<Languages />} />
              <Route path="/login" element={<Login />} />
              <Route path="/official" element={<Guard roles={['official', 'admin']}><Official /></Guard>} />
              <Route path="/audit" element={<Guard roles={['auditor', 'admin', 'official']}><Auditor /></Guard>} />
              <Route path="/auditor" element={<Guard roles={['auditor', 'admin', 'official']}><Auditor /></Guard>} />
              <Route path="/officer-dashboard" element={<Guard roles={['official', 'admin']}><OfficerDashboard /></Guard>} />
              <Route path="/admin-dashboard" element={<Guard roles={['admin']}><AdminDashboard /></Guard>} />
            </Routes>
          </Suspense>
        </main>
      </div>

      <nav className="jj-bottom-dock" aria-label="Mobile quick navigation">
        {mobileNav.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={to === '/' ? 'is-voice' : ''}>
            <span className="jj-dock-icon">
              <Icon size={19} strokeWidth={2} />
            </span>
            <small>{label}</small>
          </NavLink>
        ))}
      </nav>

      {mobileOpen && (
        <button
          type="button"
          className="jj-backdrop"
          aria-label="Close navigation menu"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
    </div>
  );
}
