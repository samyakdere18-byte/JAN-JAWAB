import { lazy, Suspense, useEffect, useState } from 'react';
import { Routes, Route, NavLink, Navigate, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Mic2, ClipboardList, MapPin, Radio, Globe2, CircleHelp, Settings, Search, Bell, LogOut, Menu, X, Building2, ShieldCheck, FileText } from 'lucide-react';
import { useAuth } from './auth.jsx';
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

const citizenNav = [
  { to:'/dashboard', label:'Overview', icon:LayoutDashboard },
  { to:'/', label:'Raise complaint', icon:Mic2 },
  { to:'/reports', label:'My complaints', icon:ClipboardList },
  { to:'/near-me', label:'Public pulse', icon:MapPin },
  { to:'/jan-sabha', label:'Voice assistant', icon:Radio },
  { to:'/projects', label:'Public dashboard', icon:Globe2 },
];

export default function App() {
  const { user, logout } = useAuth(), location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [search, setSearch] = useState('');

  useEffect(() => setMobileOpen(false), [location.pathname]);

  const navItems = [...citizenNav,
    ...(user?.role === 'official' || user?.role === 'admin' ? [{to:'/official',label:'Department',icon:Building2}] : []),
    ...(user?.role === 'auditor' || user?.role === 'admin' ? [{to:'/audit',label:'Administration',icon:ShieldCheck}] : [])
  ];

  return (
    <div className="jj-app">
      <aside className={`jj-sidebar${mobileOpen ? ' open' : ''}`}>
        <Link className="jj-brand" to="/dashboard"><span className="jj-logo"><Mic2 size={19}/></span><span><strong>JAN-JAWAB</strong><small>Citizen voice service</small></span></Link>
        <nav className="jj-nav" aria-label="Main navigation">
          {navItems.map(({to,label,icon:Icon}) => <NavLink key={to} to={to} end={to === '/'}><Icon size={18}/><span>{label}</span></NavLink>)}
        </nav>
        <nav className="jj-nav jj-nav-secondary" aria-label="Support">
          <Link to="/rights"><CircleHelp size={18}/><span>Help & support</span></Link>
          <Link to="/more"><Settings size={18}/><span>Settings</span></Link>
        </nav>
        <div className="jj-user">
          <span className="jj-avatar">{user?.name?.charAt(0) || 'G'}</span>
          <div><strong>{user?.name || 'Guest citizen'}</strong><small>{user?.role || 'Sign in required'}</small></div>
          {user && <button onClick={logout} aria-label="Sign out"><LogOut size={16}/></button>}
        </div>
      </aside>

      <div className="jj-shell">
        <header className="jj-header">
          <button className="jj-menu" onClick={() => setMobileOpen(v => !v)} aria-label="Toggle menu">{mobileOpen ? <X/> : <Menu/>}</button>
          <div className="jj-search"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search complaints, projects or updates"/><kbd>⌘ K</kbd></div>
          <div className="jj-header-actions"><button className="jj-lang" aria-label="Select language"><Globe2 size={16}/> EN <span>⌄</span></button><button className="jj-notify" aria-label="Notifications"><Bell size={18}/><i/></button>{user ? <Link className="jj-profile" to="/login"><span>{user.name?.charAt(0)}</span></Link> : <Link className="jj-login" to="/login">Sign in</Link>}</div>
        </header>

        <main className="jj-main">
          <Suspense fallback={<div className="jj-loader"><span/><p>Loading JAN-JAWAB…</p></div>}>
            <Routes>
              <Route path="/" element={<Speak/>}/>
              <Route path="/dashboard" element={<Dashboard/>}/>
              <Route path="/reports" element={<Reports/>}/>
              <Route path="/near-me" element={<NearMe/>}/>
              <Route path="/more" element={<More/>}/>
              <Route path="/projects" element={<Projects/>}/>
              <Route path="/jan-sabha" element={<JanSabha/>}/>
              <Route path="/rights" element={<Rights/>}/>
              <Route path="/languages" element={<Languages/>}/>
              <Route path="/login" element={<Login/>}/>
              <Route path="/official" element={<Guard roles={['official','admin']}><Official/></Guard>}/>
              <Route path="/audit" element={<Guard roles={['auditor','admin','official']}><Auditor/></Guard>}/>
              <Route path="/auditor" element={<Guard roles={['auditor','admin','official']}><Auditor/></Guard>}/>
              <Route path="/officer-dashboard" element={<Guard roles={['official']}><OfficerDashboard/></Guard>}/>
              <Route path="/admin-dashboard" element={<Guard roles={['admin']}><AdminDashboard/></Guard>}/>
            </Routes>
          </Suspense>
        </main>
      </div>
      {mobileOpen && <button className="jj-backdrop" aria-label="Close menu" onClick={()=>setMobileOpen(false)}/>} 
    </div>
  );
}
