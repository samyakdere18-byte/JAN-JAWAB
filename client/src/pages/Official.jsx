import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardEdit,
  Building2,
  AlertTriangle,
  Landmark,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../api';
import ConfirmModal from '../components/ConfirmModal.jsx';

const ST = ['acknowledged', 'in_progress', 'resolved', 'rejected'];

export default function Official() {
  const [rows, setRows] = useState([]);
  const [proj, setProj] = useState([]);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');
  const [note, setNote] = useState({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  // In-page read-back confirmation state (replaces native confirm/prompt)
  const [pendingStatus, setPendingStatus] = useState(null);
  const [inspectProj, setInspectProj] = useState(null);
  const [inspectNote, setInspectNote] = useState('');
  const [inspectPct, setInspectPct] = useState('50');
  const [busy, setBusy] = useState(false);

  const load = () => {
    Promise.all([api('/complaints'), api('/projects')])
      .then(([c, p]) => {
        setRows(Array.isArray(c) ? c : []);
        setProj(Array.isArray(p) ? p : []);
      })
      .catch(e => setErr(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const confirmStatusWrite = async () => {
    if (!pendingStatus) return;
    setBusy(true);
    setErr('');
    setMsg('');
    try {
      await api(`/complaints/${pendingStatus.id}/status`, {
        method: 'PATCH',
        body: { status: pendingStatus.status, note: pendingStatus.note },
      });
      setMsg(`Saved ${pendingStatus.id} as "${pendingStatus.status.replace('_', ' ')}". Citizen notified.`);
      setPendingStatus(null);
      load();
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };

  const confirmInspectionWrite = async () => {
    if (!inspectProj || !inspectNote.trim()) return;
    setBusy(true);
    setErr('');
    setMsg('');
    try {
      await api(`/projects/${inspectProj._id}/updates`, {
        method: 'POST',
        body: { kind: 'inspection', note: inspectNote.trim(), percent: Number(inspectPct) || 0 },
      });
      setMsg(`Inspection update saved for ${inspectProj.title}.`);
      setInspectProj(null);
      setInspectNote('');
      load();
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };

  const visible = rows.filter(r => filter === 'all' || r.status === filter);

  if (loading) {
    return (
      <div className="jj-loader" role="status">
        <span className="jj-spinner" />
        <p>Loading official desk…</p>
      </div>
    );
  }

  return (
    <section className="jj-page jj-page-narrow">
      <div className="jj-page-head">
        <div>
          <p className="jj-kicker">Department operations</p>
          <h1>Official desk</h1>
          <p className="jj-page-sub">
            Every status change and project inspection requires read-back confirmation and is logged with your name.
          </p>
        </div>
      </div>

      {msg && (
        <div className="jj-callout is-ok" role="status" style={{ marginBottom: 14 }}>
          <CheckCircle2 size={17} />
          <span>{msg}</span>
        </div>
      )}

      {err && (
        <div className="jj-callout is-danger" role="alert" style={{ marginBottom: 14 }}>
          <AlertTriangle size={17} />
          <span>{err}</span>
        </div>
      )}

      <div className="jj-filter-pills">
        {['all', 'submitted', ...ST].map(s => (
          <button
            key={s}
            type="button"
            className={`jj-filter-pill${filter === s ? ' is-active' : ''}`}
            onClick={() => setFilter(s)}
            style={{ textTransform: 'capitalize' }}
          >
            {s.replace('_', ' ')} <b>{s === 'all' ? rows.length : rows.filter(r => r.status === s).length}</b>
          </button>
        ))}
      </div>

      <div className="jj-report-list" style={{ marginBottom: 28 }}>
        {visible.length ? (
          visible.map(c => (
            <article key={c.publicId} className="jj-report-card">
              <div className="jj-report-top">
                <div className="jj-report-id-group">
                  <strong className="jj-report-id" dir="ltr">{c.publicId}</strong>
                  {c.category && <span className="jj-pill">{c.category}</span>}
                </div>
                <span className={`jj-pill status-${c.status}`}>{(c.status || '').replace('_', ' ')}</span>
              </div>
              <p className="jj-report-text">{c.originalText}</p>
              <input
                placeholder="Write a public note to the citizen before changing status…"
                value={note[c.publicId] || ''}
                onChange={e => setNote({ ...note, [c.publicId]: e.target.value })}
              />
              <div className="jj-official-actions">
                {ST.map(s => (
                  <button
                    key={s}
                    type="button"
                    className={`jj-btn jj-btn-sm ${s === 'resolved' ? 'jj-btn-primary' : s === 'rejected' ? 'jj-btn-danger' : 'jj-btn-ghost'}`}
                    style={{ textTransform: 'capitalize' }}
                    onClick={() => setPendingStatus({ id: c.publicId, status: s, note: note[c.publicId] || '' })}
                  >
                    {s.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </article>
          ))
        ) : (
          <div className="jj-panel jj-empty-box">
            <Building2 size={28} />
            <h3>No complaints in this view</h3>
            <p>Try another status filter to see remaining records.</p>
          </div>
        )}
      </div>

      <div className="jj-panel jj-panel-pad">
        <div className="jj-panel-head">
          <div>
            <p>Infrastructure records</p>
            <h2>Project inspection updates</h2>
          </div>
          <Landmark size={18} style={{ color: 'var(--teal)' }} />
        </div>
        {proj.length ? (
          proj.map(p => (
            <div className="jj-feed-row" key={p._id}>
              <span className="jj-feed-icon"><Landmark size={17} /></span>
              <div className="jj-feed-meta">
                <strong>{p.title}</strong>
                <small>{p.village || 'Community'} · {p.status || 'Active'}</small>
              </div>
              <button
                type="button"
                className="jj-btn jj-btn-ghost jj-btn-sm"
                onClick={() => {
                  setInspectProj(p);
                  setInspectNote('');
                  setInspectPct('50');
                }}
              >
                <ClipboardEdit size={14} /> Add inspection
              </button>
            </div>
          ))
        ) : (
          <p style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>No projects available.</p>
        )}
      </div>

      <ConfirmModal
        open={Boolean(pendingStatus)}
        title={`Update ${pendingStatus?.id || ''}?`}
        description="Please verify this official read-back before writing to the permanent complaint timeline."
        confirmLabel="Confirm & notify citizen"
        tone={pendingStatus?.status === 'rejected' ? 'danger' : 'primary'}
        busy={busy}
        onCancel={() => setPendingStatus(null)}
        onConfirm={confirmStatusWrite}
      >
        <div className="jj-callout">
          <ShieldCheck size={17} />
          <div>
            <div><strong>New status:</strong> <span style={{ textTransform: 'capitalize' }}>{pendingStatus?.status?.replace('_', ' ')}</span></div>
            <div style={{ marginTop: 4 }}><strong>Citizen note:</strong> {pendingStatus?.note || 'No note provided'}</div>
          </div>
        </div>
      </ConfirmModal>

      <ConfirmModal
        open={Boolean(inspectProj)}
        kicker="Project inspection"
        title={inspectProj?.title || 'Add inspection note'}
        description="Saved permanently to the public project timeline with your account identity."
        confirmLabel="Save inspection update"
        busy={busy}
        onCancel={() => setInspectProj(null)}
        onConfirm={confirmInspectionWrite}
      >
        <label className="jj-field-label">
          Inspection note
          <textarea
            value={inspectNote}
            onChange={e => setInspectNote(e.target.value)}
            placeholder="Describe verified site progress or observations…"
          />
        </label>
        <label className="jj-field-label">
          Reported completion ({inspectPct}%)
          <input
            type="range"
            min="0"
            max="100"
            value={inspectPct}
            onChange={e => setInspectPct(e.target.value)}
          />
        </label>
      </ConfirmModal>
    </section>
  );
}
