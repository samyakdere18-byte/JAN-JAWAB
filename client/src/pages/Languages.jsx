import { useEffect, useMemo, useState } from 'react';
import { Search, Info, LayoutGrid, Table2, Volume2, ArrowLeftRight } from 'lucide-react';
import { api } from '../api';
import { FALLBACK_LANGUAGES } from '../data/fallbackLanguages';

const label = {
  planned: 'Planned',
  text: 'Text available',
  partial: 'Partial',
  full: 'Verified',
};

export default function Languages() {
  const [list, setList] = useState(FALLBACK_LANGUAGES);
  const [offline, setOffline] = useState(false);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [view, setView] = useState('grid');

  useEffect(() => {
    api('/languages')
      .then(data => {
        if (Array.isArray(data) && data.length) {
          setList(data);
          setOffline(false);
        }
      })
      .catch(() => setOffline(true));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return list.filter(x => {
      if (filter === 'tts' && !x.sarvamTTS) return false;
      if (filter === 'rtl' && !x.rtl) return false;
      if (!q) return true;
      return (
        x.name.toLowerCase().includes(q) ||
        x.native.toLowerCase().includes(q) ||
        x.script.toLowerCase().includes(q) ||
        x.code.toLowerCase().includes(q)
      );
    });
  }, [list, query, filter]);

  return (
    <section className="jj-page">
      <div className="jj-page-head">
        <div>
          <p className="jj-kicker">Language capability registry</p>
          <h1>22 Scheduled Languages + English</h1>
          <p className="jj-page-sub">
            Transparent tracking of India’s multilingual coverage across scripts, RTL directionality, and backup speech output.
          </p>
        </div>
        <div className="jj-page-actions">
          <button
            type="button"
            className={`jj-btn jj-btn-sm ${view === 'grid' ? 'jj-btn-primary' : 'jj-btn-ghost'}`}
            onClick={() => setView('grid')}
          >
            <LayoutGrid size={14} /> Cards
          </button>
          <button
            type="button"
            className={`jj-btn jj-btn-sm ${view === 'table' ? 'jj-btn-primary' : 'jj-btn-ghost'}`}
            onClick={() => setView('table')}
          >
            <Table2 size={14} /> Table
          </button>
        </div>
      </div>

      <div className="jj-callout" style={{ marginBottom: 18 }}>
        <Info size={17} />
        <span>
          A higher support status is shown only with a dated test record. Today all languages start as <strong>Planned</strong>.
          {offline ? ' Showing local registry mirror while offline.' : ''}
        </span>
      </div>

      <div className="jj-lang-toolbar">
        <div className="jj-search-inline">
          <Search size={15} />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search language, native name, or script…"
            aria-label="Search languages"
          />
        </div>
        <div className="jj-filter-pills" style={{ marginBottom: 0 }}>
          <button type="button" className={`jj-filter-pill${filter === 'all' ? ' is-active' : ''}`} onClick={() => setFilter('all')}>
            All <b>{list.length}</b>
          </button>
          <button type="button" className={`jj-filter-pill${filter === 'tts' ? ' is-active' : ''}`} onClick={() => setFilter('tts')}>
            TTS backup <b>{list.filter(x => x.sarvamTTS).length}</b>
          </button>
          <button type="button" className={`jj-filter-pill${filter === 'rtl' ? ' is-active' : ''}`} onClick={() => setFilter('rtl')}>
            RTL scripts <b>{list.filter(x => x.rtl).length}</b>
          </button>
        </div>
      </div>

      {view === 'grid' ? (
        <div className="jj-lang-grid">
          {filtered.map(x => (
            <article className="jj-lang-card" key={x.code}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <span className="jj-lang-native" lang={x.code} dir={x.rtl ? 'rtl' : 'ltr'}>
                  {x.native}
                </span>
                <span className="jj-mono" style={{ fontSize: '0.7rem', color: 'var(--faint)', textTransform: 'uppercase' }}>
                  {x.code}
                </span>
              </div>
              <div>
                <strong style={{ display: 'block', fontSize: '0.92rem' }}>{x.name}</strong>
                <span className="jj-lang-meta">
                  {x.script} · Tested: {x.lastTested ? new Date(x.lastTested).toLocaleDateString() : 'Never'}
                </span>
              </div>
              <div className="jj-lang-tags">
                <span className={`jj-pill ${x.status === 'full' ? 'jj-pill-ok' : 'jj-pill-warn'}`}>
                  {label[x.status] || x.status}
                </span>
                {x.sarvamTTS && (
                  <span className="jj-pill jj-pill-teal">
                    <Volume2 size={11} /> Backup TTS
                  </span>
                )}
                {x.rtl && (
                  <span className="jj-pill jj-pill-indigo">
                    <ArrowLeftRight size={11} /> RTL
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="jj-table-wrap">
          <table className="jj-table">
            <thead>
              <tr>
                <th>Language</th>
                <th>Script</th>
                <th>Status</th>
                <th>Tested</th>
                <th>TTS backup</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(x => (
                <tr key={x.code}>
                  <td lang={x.code}>
                    <strong>{x.native}</strong> · {x.name}
                  </td>
                  <td>
                    {x.script}
                    {x.rtl ? ' (RTL)' : ''}
                  </td>
                  <td>
                    <span className={`jj-pill ${x.status === 'full' ? 'jj-pill-ok' : 'jj-pill-warn'}`}>
                      {label[x.status] || x.status}
                    </span>
                  </td>
                  <td className="jj-mono">{x.lastTested ? new Date(x.lastTested).toLocaleDateString() : 'Never'}</td>
                  <td>{x.sarvamTTS ? 'Yes' : 'No'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
