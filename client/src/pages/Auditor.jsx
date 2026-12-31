import { useEffect, useMemo, useState } from 'react';
import { Download, FileSpreadsheet, FileText, ShieldCheck, AlertTriangle, Search } from 'lucide-react';
import { api, download } from '../api';

export default function Auditor() {
  const [log, setLog] = useState([]);
  const [cat, setCat] = useState('');
  const [yr, setYr] = useState('');
  const [search, setSearch] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api('/audit')
      .then(data => setLog(Array.isArray(data) ? data : []))
      .catch(e => setErr(e.message))
      .finally(() => setLoading(false));
  }, []);

  const qs = f => `/exports?format=${f}${cat ? '&category=' + cat : ''}${yr ? '&year=' + yr : ''}`;

  const filteredLog = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return log;
    return log.filter(
      a =>
        (a.action || '').toLowerCase().includes(q) ||
        (a.ref || '').toLowerCase().includes(q)
    );
  }, [log, search]);

  return (
    <section className="jj-page">
      <div className="jj-page-head">
        <div>
          <p className="jj-kicker">Oversight &amp; transparency</p>
          <h1>Audit &amp; exports</h1>
          <p className="jj-page-sub">Generate privacy-safe CSV or printable HTML reports and inspect the append-only action trail.</p>
        </div>
      </div>

      <div className="jj-callout" style={{ marginBottom: 18 }}>
        <ShieldCheck size={17} />
        <span>Exports automatically strip personal names and phone numbers. Active filters are printed directly on every report.</span>
      </div>

      <div className="jj-export-grid">
        <div className="jj-panel jj-panel-pad" style={{ display: 'grid', gap: 12 }}>
          <div className="jj-panel-head" style={{ marginBottom: 0 }}>
            <div>
              <p>Export filters</p>
              <h2>Scope your dataset</h2>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <select value={cat} onChange={e => setCat(e.target.value)} aria-label="Category filter" style={{ flex: 1, minWidth: 160 }}>
              <option value="">All categories</option>
              {['road', 'water', 'streetlight', 'waste', 'drainage'].map(c => (
                <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>
              ))}
            </select>
            <input placeholder="Year (e.g. 2026)" value={yr} onChange={e => setYr(e.target.value)} style={{ width: 150 }} />
          </div>
        </div>

        <button type="button" className="jj-more-tile" onClick={() => download(qs('csv'), 'complaints.csv')}>
          <span className="jj-feed-icon tone-3"><FileSpreadsheet size={19} /></span>
          <div>
            <h3>Download CSV</h3>
            <p>Spreadsheet-ready dataset with provenance columns and anonymised records.</p>
          </div>
          <Download size={16} style={{ marginInlineStart: 'auto', color: 'var(--teal)' }} />
        </button>

        <button type="button" className="jj-more-tile" onClick={() => download(qs('html'), 'complaints.html')}>
          <span className="jj-feed-icon tone-2"><FileText size={19} /></span>
          <div>
            <h3>Printable report</h3>
            <p>Structured HTML summary suitable for printing or saving as PDF with filter headers.</p>
          </div>
          <Download size={16} style={{ marginInlineStart: 'auto', color: 'var(--indigo)' }} />
        </button>
      </div>

      {err && (
        <div className="jj-callout is-danger" role="alert" style={{ marginBottom: 16 }}>
          <AlertTriangle size={17} />
          <span>{err}</span>
        </div>
      )}

      <article className="jj-panel jj-panel-pad">
        <div className="jj-panel-head" style={{ alignItems: 'center', flexWrap: 'wrap' }}>
          <div>
            <p>Immutable log</p>
            <h2>Audit history ({filteredLog.length})</h2>
          </div>
          <div className="jj-search-inline">
            <Search size={15} />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Filter by action or ID…"
              aria-label="Filter audit log"
            />
          </div>
        </div>

        {loading ? (
          <div className="jj-loader" style={{ minHeight: 160 }}><span className="jj-spinner" /></div>
        ) : (
          <div className="jj-table-wrap">
            <table className="jj-table">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>Action</th>
                  <th>Reference</th>
                </tr>
              </thead>
              <tbody>
                {filteredLog.length ? (
                  filteredLog.map(a => (
                    <tr key={a._id}>
                      <td className="jj-mono" style={{ whiteSpace: 'nowrap' }}>
                        {new Date(a.at).toLocaleString()}
                      </td>
                      <td><span className="jj-pill jj-pill-teal">{a.action}</span></td>
                      <td className="jj-mono" dir="ltr">{a.ref || '—'}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={3} style={{ textAlign: 'center', color: 'var(--muted)', padding: 24 }}>
                      No audit entries match this view.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </article>
    </section>
  );
}
