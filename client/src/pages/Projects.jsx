import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Landmark,
  MapPin,
  FileText,
  IndianRupee,
  ShieldAlert,
  Search,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { api } from '../api';

const rs = p => '₹' + (p / 100).toLocaleString('en-IN');
const NA = 'Not available';
const SAMPLE_QS = ['How much was sanctioned?', 'Released so far', 'Estimated cost'];

export default function Projects() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');
  const [pp, setPp] = useState(null);
  const [opening, setOpening] = useState(false);
  const [q, setQ] = useState('');
  const [ans, setAns] = useState(null);
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    api('/projects')
      .then(data => setList(Array.isArray(data) ? data : []))
      .catch(e => setErr(e.message))
      .finally(() => setLoading(false));
  }, []);

  const open = async id => {
    setAns(null);
    setQ('');
    setOpening(true);
    try {
      setPp(await api('/projects/' + id));
    } catch (e) {
      setErr(e.message);
    } finally {
      setOpening(false);
    }
  };

  const ask = async question => {
    if (!pp || !question.trim()) return;
    setAsking(true);
    try {
      setAns(await api(`/projects/${pp.project._id}/ask`, { method: 'POST', body: { question } }));
    } catch (e) {
      setErr(e.message);
    } finally {
      setAsking(false);
    }
  };

  if (loading) {
    return (
      <div className="jj-loader" role="status">
        <span className="jj-spinner" />
        <p>Loading public project passports…</p>
      </div>
    );
  }

  if (!pp) {
    return (
      <section className="jj-page">
        <div className="jj-page-head">
          <div>
            <p className="jj-kicker">Public Project Passport</p>
            <h1>Infrastructure projects</h1>
            <p className="jj-page-sub">
              Inspect sanctioned vs released amounts (kept strictly separate), plan-versus-progress Reality Checks, and page-cited documents.
            </p>
          </div>
        </div>

        {err && (
          <div className="jj-callout is-danger" role="alert" style={{ marginBottom: 16 }}>
            <AlertTriangle size={17} />
            <span>{err}</span>
          </div>
        )}

        {opening && (
          <div className="jj-callout" style={{ marginBottom: 16 }}>
            <span className="jj-spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
            <span>Opening project dossier…</span>
          </div>
        )}

        {list.length ? (
          <div className="jj-project-grid">
            {list.map(p => (
              <article key={p._id} className="jj-passport-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <span className="jj-feed-icon"><Landmark size={18} /></span>
                  <span className="jj-pill jj-pill-indigo">{p.provenance || 'record'}</span>
                </div>
                <div>
                  <h3>{p.title}</h3>
                  <div className="jj-passport-meta" style={{ marginTop: 8 }}>
                    <span><MapPin size={14} /> {p.village || NA}</span>
                    <span className="jj-pill jj-pill-teal">{p.status || 'Active'}</span>
                  </div>
                </div>
                <button
                  type="button"
                  className="jj-btn jj-btn-primary"
                  style={{ marginTop: 'auto' }}
                  onClick={() => open(p._id)}
                >
                  Open passport
                </button>
              </article>
            ))}
          </div>
        ) : (
          <div className="jj-panel jj-empty-box" style={{ minHeight: 260 }}>
            <Landmark size={30} style={{ color: 'var(--teal)' }} />
            <h3>No project passports published</h3>
            <p>Connect the backend server or publish project records to view financial ledgers and Reality Checks.</p>
          </div>
        )}
      </section>
    );
  }

  const { project: p, financials, documents, realityCheck: rc, complaintCount } = pp;
  const maxMoney = Math.max(1, ...(financials || []).map(f => f.amountPaise || 0));

  return (
    <section className="jj-page">
      <button type="button" className="jj-btn jj-btn-ghost jj-btn-sm" style={{ marginBottom: 14 }} onClick={() => setPp(null)}>
        <ArrowLeft size={15} /> All projects
      </button>

      <div className="jj-dossier-hero">
        <span className="jj-pill" style={{ background: 'rgba(255,255,255,0.16)', color: '#fff', borderColor: 'transparent' }}>
          {p.provenance || 'official'} record
        </span>
        <h1>{p.title}</h1>
        <div className="jj-dossier-facts">
          <div className="jj-dossier-fact"><span>Location</span><strong>{p.village || NA}</strong></div>
          <div className="jj-dossier-fact"><span>Department</span><strong>{p.department || NA}</strong></div>
          <div className="jj-dossier-fact"><span>Contractor</span><strong>{p.contractor || NA}</strong></div>
          <div className="jj-dossier-fact"><span>Status</span><strong style={{ textTransform: 'capitalize' }}>{p.status || NA}</strong></div>
          {complaintCount != null && (
            <div className="jj-dossier-fact"><span>Linked reports</span><strong className="jj-mono">{complaintCount}</strong></div>
          )}
        </div>
      </div>

      <div className="jj-dossier-grid">
        <div style={{ display: 'grid', gap: 16 }}>
          <article className="jj-panel jj-panel-pad">
            <div className="jj-panel-head">
              <div>
                <p>Public ledger</p>
                <h2>Money (types kept strictly separate)</h2>
              </div>
              <IndianRupee size={18} style={{ color: 'var(--teal)' }} />
            </div>
            {financials.length ? (
              <>
                <div style={{ display: 'grid', gap: 10, marginBottom: 16 }}>
                  {financials.map(f => (
                    <div key={`bar-${f._id}`}>
                      <div className="jj-meter-label">
                        <span style={{ textTransform: 'capitalize' }}>{f.type}</span>
                        <span className="jj-mono" dir="ltr">{rs(f.amountPaise)}</span>
                      </div>
                      <div className="jj-meter-track">
                        <div className="jj-meter-fill" style={{ width: `${Math.round(((f.amountPaise || 0) / maxMoney) * 100)}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
                <div className="jj-table-wrap">
                  <table className="jj-table">
                    <thead>
                      <tr>
                        <th>Type</th>
                        <th>Amount</th>
                        <th>Citation</th>
                        <th>Verification</th>
                      </tr>
                    </thead>
                    <tbody>
                      {financials.map(f => (
                        <tr key={f._id}>
                          <td style={{ textTransform: 'capitalize' }}><strong>{f.type}</strong></td>
                          <td className="jj-mono" dir="ltr">{rs(f.amountPaise)}</td>
                          <td>{f.documentTitle || NA}{f.page ? `, p.${f.page}` : ''}</td>
                          <td>
                            <span className={`jj-pill ${f.verification === 'verified' ? 'jj-pill-ok' : 'jj-pill-warn'}`}>
                              {f.verification === 'verified' && <CheckCircle2 size={12} />} {f.verification}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <p className="jj-page-sub">{NA}</p>
            )}
          </article>

          <article className="jj-panel jj-panel-pad">
            <div className="jj-panel-head">
              <div>
                <p>Document Q&amp;A</p>
                <h2>Ask the documents</h2>
              </div>
              <FileText size={18} style={{ color: 'var(--indigo)' }} />
            </div>
            <p style={{ fontSize: '0.84rem', color: 'var(--muted)', marginBottom: 8 }}>
              Sources indexed: <strong>{documents.map(d => d.title).join(', ') || NA}</strong>
            </p>
            <div className="jj-chips-row">
              {SAMPLE_QS.map(sq => (
                <button
                  key={sq}
                  type="button"
                  className="jj-chip-btn"
                  onClick={() => {
                    setQ(sq);
                    ask(sq);
                  }}
                >
                  {sq}
                </button>
              ))}
            </div>
            <form
              className="jj-ask-form"
              onSubmit={e => {
                e.preventDefault();
                ask(q);
              }}
            >
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="Ask about sanctioned, estimated, or released amounts…" />
              <button type="submit" className="jj-btn jj-btn-primary" disabled={asking}>
                <Search size={15} /> {asking ? 'Checking…' : 'Ask'}
              </button>
            </form>
            {ans && (
              <div className="jj-answer-card">
                <div className="jj-sources-title" style={{ marginBottom: 0 }}>
                  <Sparkles size={14} /> Verified lookup result
                </div>
                {ans.figures?.length ? (
                  ans.figures.map((f, i) => (
                    <p key={i} style={{ fontSize: '0.88rem' }}>
                      <strong style={{ textTransform: 'capitalize' }}>{f.type}:</strong>{' '}
                      <b className="jj-mono" dir="ltr">{rs(f.amountPaise)}</b> · page {f.page} · “{f.line}”
                    </p>
                  ))
                ) : null}
                <p style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{ans.note}</p>
              </div>
            )}
          </article>
        </div>

        <div style={{ display: 'grid', gap: 16, alignContent: 'start' }}>
          <article className="jj-panel jj-panel-pad">
            <div className="jj-panel-head">
              <div>
                <p>Automated rule check</p>
                <h2>Reality Check</h2>
              </div>
              <ShieldAlert size={18} style={{ color: 'var(--saffron)' }} />
            </div>
            <div className="jj-meter-group">
              <div>
                <div className="jj-meter-label">
                  <span>Planned progress</span>
                  <span className="jj-mono">{rc.plannedPercent}%</span>
                </div>
                <div className="jj-meter-track">
                  <div className="jj-meter-fill" style={{ width: `${Math.min(100, rc.plannedPercent || 0)}%` }} />
                </div>
              </div>
              <div>
                <div className="jj-meter-label">
                  <span>Latest official report</span>
                  <span className="jj-mono">{rc.officialPercent != null ? `${rc.officialPercent}%` : NA}</span>
                </div>
                <div className="jj-meter-track">
                  <div className="jj-meter-fill is-official" style={{ width: `${Math.min(100, rc.officialPercent || 0)}%` }} />
                </div>
              </div>
            </div>
            {rc.flags?.map((f, i) => (
              <div key={i} className="jj-callout is-warn" style={{ marginBottom: 8 }}>
                <AlertTriangle size={16} />
                <span>{f}</span>
              </div>
            ))}
            <p style={{ fontSize: '0.76rem', color: 'var(--muted)', marginTop: 8 }}>{rc.disclaimer}</p>
          </article>

          <article className="jj-panel jj-panel-pad">
            <div className="jj-panel-head">
              <div>
                <p>Project log</p>
                <h2>Timeline</h2>
              </div>
            </div>
            {p.timeline?.length ? (
              <ol className="jj-timeline">
                {p.timeline.map((t, i) => (
                  <li key={i}>
                    <small>{new Date(t.at).toLocaleDateString()}</small>
                    <strong>{t.kind}{t.percent != null ? ` · ${t.percent}%` : ''}</strong>
                    <div style={{ marginTop: 2 }}>{t.note}</div>
                    <span className="jj-pill jj-pill-indigo" style={{ marginTop: 5 }}>{t.provenance}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>{NA}</p>
            )}
          </article>
        </div>
      </div>
    </section>
  );
}
