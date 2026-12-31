import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Vote, Send, Info, AlertTriangle, RefreshCw, MessageSquarePlus } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../auth.jsx';

export default function JanSabha() {
  const { user } = useAuth();
  const [d, setD] = useState(null);
  const [s, setS] = useState([]);
  const [txt, setTxt] = useState('');
  const [msg, setMsg] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = () => {
    setError('');
    Promise.all([api('/polls'), api('/suggestions')])
      .then(([polls, suggestions]) => {
        setD(polls);
        setS(Array.isArray(suggestions) ? suggestions : []);
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  const vote = (id, optionId) => {
    setMsg('');
    api(`/polls/${id}/vote`, { method: 'POST', body: { optionId } })
      .then(load)
      .catch(e => setMsg(e.message));
  };

  if (loading) {
    return (
      <div className="jj-loader" role="status">
        <span className="jj-spinner" />
        <p>Loading community priorities…</p>
      </div>
    );
  }

  if (error) {
    return (
      <section className="jj-empty-page">
        <p className="jj-kicker">Community participation unavailable</p>
        <h1>Could not load Jan Sabha</h1>
        <p>{error}</p>
        <div className="jj-empty-actions">
          <button type="button" className="jj-btn jj-btn-primary" onClick={load}>
            <RefreshCw size={16} /> Try again
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="jj-page">
      <div className="jj-page-head">
        <div>
          <p className="jj-kicker">Community participation</p>
          <h1>Jan Sabha</h1>
          <p className="jj-page-sub">Share local priorities, compare community votes, and propose neighborhood improvements.</p>
        </div>
        {!user && (
          <Link className="jj-btn jj-btn-primary" to="/login">
            Sign in to vote
          </Link>
        )}
      </div>

      <div className="jj-callout" style={{ marginBottom: 16 }}>
        <Info size={17} />
        <span>{d?.note || 'Jan Sabha is a community poll, not a statutory Gram Sabha or official government resolution.'}</span>
      </div>

      {msg && (
        <div className="jj-callout is-warn" role="alert" style={{ marginBottom: 16 }}>
          <AlertTriangle size={17} />
          <span>{msg}</span>
        </div>
      )}

      <div className="jj-sabha-grid">
        <div style={{ display: 'grid', gap: 16 }}>
          {d?.polls?.length ? (
            d.polls.map(p => {
              const total = p.options.reduce((sum, o) => sum + (p.tally?.[o.id] || 0), 0);
              return (
                <article className="jj-panel jj-poll-card" key={p._id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <span className="jj-kicker" style={{ marginBottom: 0 }}>
                      <Vote size={13} /> Open priority poll
                    </span>
                    <span className="jj-pill jj-mono">{total} {total === 1 ? 'vote' : 'votes'}</span>
                  </div>
                  <h2>{p.question}</h2>
                  <div className="jj-poll-options">
                    {p.options.map(o => {
                      const count = p.tally?.[o.id] || 0;
                      const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                      return (
                        <button
                          key={o.id}
                          type="button"
                          className="jj-poll-opt"
                          disabled={!user}
                          onClick={() => vote(p._id, o.id)}
                        >
                          <div className="jj-poll-bar" style={{ width: `${pct}%` }} aria-hidden="true" />
                          <span>{o.label}</span>
                          <b>
                            {count} <span>({pct}%)</span>
                          </b>
                        </button>
                      );
                    })}
                  </div>
                  {!user && (
                    <p style={{ marginTop: 12, fontSize: '0.82rem', color: 'var(--muted)' }}>
                      <Link to="/login" style={{ color: 'var(--teal)', fontWeight: 700 }}>Sign in</Link> to cast your vote in this community poll.
                    </p>
                  )}
                </article>
              );
            })
          ) : (
            <div className="jj-panel jj-empty-box">
              <Vote size={28} />
              <h3>No active polls</h3>
              <p>Community polls will appear here once opened for discussion.</p>
            </div>
          )}
        </div>

        <aside className="jj-panel jj-panel-pad">
          <div className="jj-panel-head">
            <div>
              <p>Community ideas</p>
              <h2>Suggestions wall</h2>
            </div>
            <MessageSquarePlus size={18} style={{ color: 'var(--saffron)' }} />
          </div>
          {user && (
            <form
              className="jj-idea-form"
              onSubmit={async e => {
                e.preventDefault();
                if (!txt.trim()) return;
                await api('/suggestions', { method: 'POST', body: { text: txt, area: user.village } })
                  .then(() => {
                    setTxt('');
                    load();
                  })
                  .catch(e => setMsg(e.message));
              }}
            >
              <input value={txt} onChange={e => setTxt(e.target.value)} placeholder="Suggest a local improvement…" />
              <button type="submit" className="jj-btn jj-btn-primary" aria-label="Submit suggestion">
                <Send size={15} />
              </button>
            </form>
          )}
          <div className="jj-quote-list">
            {s.length ? (
              s.map(x => (
                <div className="jj-quote-card" key={x._id}>
                  <span className="jj-quote-mark">“</span>
                  <div>
                    <p>{x.text}</p>
                    {x.area && <small>{x.area}</small>}
                  </div>
                </div>
              ))
            ) : (
              <p style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>No suggestions yet. Be the first to share an idea.</p>
            )}
          </div>
        </aside>
      </div>
    </section>
  );
}
