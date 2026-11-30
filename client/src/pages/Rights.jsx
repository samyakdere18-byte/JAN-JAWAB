import { useEffect, useState } from 'react'; import { api } from '../api';
export default function Rights() { const [c, setC] = useState([]); useEffect(() => { api('/rights').then(setC); }, []);
  return (<section><h2>Know your rights</h2><p className="note">Reviewed summaries with their official source. Not legal advice.</p>{c.map(x => <article key={x._id} className="card"><h3>{x.topic}</h3><p>{x.text.en}</p><p className="hints">Source: {x.source} · reviewed {new Date(x.reviewedOn).toLocaleDateString()}</p></article>)}</section>); }
