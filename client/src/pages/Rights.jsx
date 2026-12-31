import { useEffect, useState } from 'react';
import { Scale, BookOpen, Calendar, AlertTriangle, Info } from 'lucide-react';
import { api } from '../api';

export default function Rights() {
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  useEffect(() => {
    api('/rights')
      .then(data => setCards(Array.isArray(data) ? data : []))
      .catch(e => setErr(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="jj-loader" role="status">
        <span className="jj-spinner" />
        <p>Loading citizen rights guides…</p>
      </div>
    );
  }

  return (
    <section className="jj-page jj-page-narrow">
      <div className="jj-page-head">
        <div>
          <p className="jj-kicker">Civic literacy</p>
          <h1>Know your rights</h1>
          <p className="jj-page-sub">Plain-language summaries of RTI and official grievance escalation pathways with cited sources.</p>
        </div>
      </div>

      <div className="jj-callout" style={{ marginBottom: 18 }}>
        <Info size={17} />
        <span>Reviewed summaries with their official source. Provided for awareness only — not legal advice.</span>
      </div>

      {err && (
        <div className="jj-callout is-danger" role="alert" style={{ marginBottom: 16 }}>
          <AlertTriangle size={17} />
          <span>{err}</span>
        </div>
      )}

      {cards.length ? (
        <div className="jj-card-grid">
          {cards.map(x => (
            <article key={x._id} className="jj-rights-card">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                <span className="jj-feed-icon tone-2"><Scale size={18} /></span>
                <span className="jj-pill jj-pill-indigo">Source cited</span>
              </div>
              <h3>{x.topic}</h3>
              <p>{x.text?.en}</p>
              {x.keywords?.length > 0 && (
                <div className="jj-lang-tags">
                  {x.keywords.map(k => (
                    <span className="jj-pill" key={k}>{k}</span>
                  ))}
                </div>
              )}
              <div className="jj-report-meta" style={{ paddingTop: 10, borderTop: '1px solid var(--line)' }}>
                <span>
                  <BookOpen size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                  {x.source}
                </span>
                <span>
                  <Calendar size={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                  Reviewed {new Date(x.reviewedOn).toLocaleDateString()}
                </span>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="jj-panel jj-empty-box">
          <Scale size={28} />
          <h3>No rights cards loaded</h3>
          <p>Connect the backend server to read RTI and CPGRAMS guidance cards.</p>
        </div>
      )}
    </section>
  );
}
