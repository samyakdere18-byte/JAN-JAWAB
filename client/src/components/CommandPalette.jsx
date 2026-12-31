import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Mic2,
  LayoutDashboard,
  ClipboardList,
  MapPin,
  Landmark,
  Vote,
  Languages,
  Scale,
  Building2,
  ShieldCheck,
  Sun,
  Moon,
  LogIn,
  ArrowRight,
  Compass,
  FolderOpen,
} from 'lucide-react';
import { useTheme } from '../theme.jsx';
import { useAuth } from '../auth.jsx';
import { api } from '../api';
import { FALLBACK_LANGUAGES } from '../data/fallbackLanguages';

export default function CommandPalette({ open, onClose }) {
  const nav = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [projects, setProjects] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setActive(0);
      return;
    }
    requestAnimationFrame(() => inputRef.current?.focus());
    api('/projects').then(p => setProjects(Array.isArray(p) ? p : [])).catch(() => {});
    if (user) {
      api('/complaints').then(c => setComplaints(Array.isArray(c) ? c : [])).catch(() => {});
    }
  }, [open, user]);

  const items = useMemo(() => {
    const base = [
      { id: 'speak', group: 'Navigate', label: 'Speak & raise complaint', sub: 'Voice-first civic assistant', icon: Mic2, action: () => nav('/') },
      { id: 'dash', group: 'Navigate', label: 'Civic overview', sub: 'Personal KPIs and activity', icon: LayoutDashboard, action: () => nav('/dashboard') },
      { id: 'reports', group: 'Navigate', label: 'My complaints', sub: 'Track complaint IDs & timelines', icon: ClipboardList, action: () => nav('/reports') },
      { id: 'pulse', group: 'Navigate', label: 'Civic Pulse map', sub: 'Local issues, projects & hotspots', icon: MapPin, action: () => nav('/near-me') },
      { id: 'projects', group: 'Navigate', label: 'Project Passports', sub: 'Budgets, Reality Check & docs', icon: Landmark, action: () => nav('/projects') },
      { id: 'sabha', group: 'Navigate', label: 'Jan Sabha', sub: 'Community polls & suggestions', icon: Vote, action: () => nav('/jan-sabha') },
      { id: 'langs', group: 'Navigate', label: 'Language registry', sub: '22 scheduled Indian languages + English', icon: Languages, action: () => nav('/languages') },
      { id: 'rights', group: 'Navigate', label: 'Know your rights', sub: 'RTI & grievance escalation guides', icon: Scale, action: () => nav('/rights') },
      { id: 'more', group: 'Navigate', label: 'Platform charter & settings', sub: 'Limitations, links & info', icon: Compass, action: () => nav('/more') },
      { id: 'login', group: 'Account', label: user ? 'Switch account / session' : 'Sign in or explore demo role', sub: user ? `Signed in as ${user.name}` : 'Citizen, official or auditor', icon: LogIn, action: () => nav('/login') },
      { id: 'theme', group: 'Actions', label: theme === 'dark' ? 'Switch to light ivory theme' : 'Switch to dark verdigris theme', sub: 'Toggle appearance', icon: theme === 'dark' ? Sun : Moon, action: toggleTheme },
    ];

    if (user?.role === 'official' || user?.role === 'admin') {
      base.push(
        { id: 'official', group: 'Department', label: 'Official desk', sub: 'Update complaint status with read-back', icon: Building2, action: () => nav('/official') },
        { id: 'officer-board', group: 'Department', label: 'Officer workload board', sub: 'Department queues & analytics', icon: LayoutDashboard, action: () => nav('/officer-dashboard') }
      );
    }
    if (user?.role === 'auditor' || user?.role === 'admin' || user?.role === 'official') {
      base.push({ id: 'audit', group: 'Accountability', label: 'Audit & exports', sub: 'CSV & printable public reports', icon: ShieldCheck, action: () => nav('/audit') });
    }
    if (user?.role === 'admin') {
      base.push({ id: 'admin-board', group: 'Accountability', label: 'Admin console', sub: 'System accountability overview', icon: ShieldCheck, action: () => nav('/admin-dashboard') });
    }

    const q = query.trim().toLowerCase();
    const projectItems = projects.map(p => ({
      id: `proj-${p._id}`,
      group: 'Projects',
      label: p.title,
      sub: `${p.village || 'Community'} · ${p.status || 'Active'}`,
      icon: FolderOpen,
      action: () => nav('/projects'),
    }));

    const complaintItems = complaints.slice(0, 12).map(c => ({
      id: `cmp-${c.publicId}`,
      group: 'Complaints',
      label: `${c.publicId} · ${c.category || 'Civic issue'}`,
      sub: c.originalText || c.status,
      icon: ClipboardList,
      action: () => nav('/reports'),
    }));

    const langItems = q
      ? FALLBACK_LANGUAGES.filter(
          l =>
            l.name.toLowerCase().includes(q) ||
            l.native.toLowerCase().includes(q) ||
            l.script.toLowerCase().includes(q)
        )
          .slice(0, 5)
          .map(l => ({
            id: `lang-${l.code}`,
            group: 'Languages',
            label: `${l.native} · ${l.name}`,
            sub: `${l.script} script · ${l.status}`,
            icon: Languages,
            action: () => nav('/languages'),
          }))
      : [];

    const all = [...base, ...projectItems, ...complaintItems, ...langItems];
    if (!q) return all.slice(0, 14);
    return all.filter(
      it =>
        it.label.toLowerCase().includes(q) ||
        (it.sub || '').toLowerCase().includes(q) ||
        it.group.toLowerCase().includes(q)
    );
  }, [query, projects, complaints, user, theme, nav, toggleTheme]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = e => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActive(a => (items.length ? (a + 1) % items.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActive(a => (items.length ? (a - 1 + items.length) % items.length : 0));
      } else if (e.key === 'Enter' && items[active]) {
        e.preventDefault();
        items[active].action();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, items, active, onClose]);

  if (!open) return null;

  return (
    <div className="jj-cmd-backdrop" role="dialog" aria-modal="true" aria-label="Quick search" onClick={onClose}>
      <div className="jj-cmd" onClick={e => e.stopPropagation()}>
        <div className="jj-cmd-input">
          <Search size={18} />
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Jump to pages, projects, complaint IDs, or Indian languages…"
            aria-label="Search commands"
          />
          <kbd>ESC</kbd>
        </div>
        <div className="jj-cmd-list">
          {items.length ? (
            items.map((item, idx) => {
              const Icon = item.icon;
              const prevGroup = idx > 0 ? items[idx - 1].group : null;
              return (
                <div key={item.id}>
                  {item.group !== prevGroup && <p className="jj-cmd-group">{item.group}</p>}
                  <button
                    type="button"
                    className={`jj-cmd-item${idx === active ? ' is-active' : ''}`}
                    onMouseEnter={() => setActive(idx)}
                    onClick={() => {
                      item.action();
                      onClose();
                    }}
                  >
                    <span className="jj-cmd-icon">
                      <Icon size={16} />
                    </span>
                    <span className="jj-cmd-copy">
                      <strong>{item.label}</strong>
                      <small>{item.sub}</small>
                    </span>
                    <ArrowRight size={14} className="jj-cmd-arrow" />
                  </button>
                </div>
              );
            })
          ) : (
            <p className="jj-cmd-empty">No matches for “{query}”. Try “road”, “Marathi”, or “projects”.</p>
          )}
        </div>
      </div>
    </div>
  );
}
