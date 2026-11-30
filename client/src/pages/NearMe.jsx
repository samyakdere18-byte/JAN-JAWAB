import { useEffect, useState } from 'react'; import { MapContainer, TileLayer, CircleMarker, Circle, Popup } from 'react-leaflet'; import { api } from '../api';
export default function NearMe() { const [d, setD] = useState(null), [error, setError] = useState(''), [loading, setLoading] = useState(true);
  useEffect(() => { api('/map').then(setD).catch(e => setError(e.message)).finally(() => setLoading(false)); }, []);
  if (loading) return <section className="jj-map-page"><div className="jj-loader"><span/><p>Loading civic pulse…</p></div></section>;
  if (error) return <section className="jj-empty-page"><p className="jj-kicker">Public pulse unavailable</p><h1>Local data could not be loaded</h1><p>{error}</p><button className="jj-primary" onClick={() => window.location.reload()}>Try again</button></section>;
  if (!d) return <section className="jj-empty-page"><p className="jj-kicker">Public pulse</p><h1>No location data available</h1><p>Public projects and community reports will appear here when records are available.</p></section>;
  const c = d.projects[0]?.location?.coordinates || [73.79, 19.99];
  return (<section><h2>Near me</h2><MapContainer center={[c[1], c[0]]} zoom={14} style={{ height:'60vh' }}>
    <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="© OpenStreetMap contributors" />
    {d.complaints.map((x, i) => <CircleMarker key={i} center={[x.at[1], x.at[0]]} radius={6} pathOptions={{ color:'#b08d3c' }}><Popup>{x.category} · {x.status} · citizen report, unverified (location blurred)</Popup></CircleMarker>)}
    {d.projects.map(p => p.location?.coordinates && <CircleMarker key={p._id} center={[p.location.coordinates[1], p.location.coordinates[0]]} radius={9} pathOptions={{ color:'#1f4d36', fill:true }}><Popup>{p.title}<br />{p.status} · {p.provenance}</Popup></CircleMarker>)}
    {d.spots.map((s, i) => <Circle key={i} center={[s.center[1], s.center[0]]} radius={100} pathOptions={{ color:'#9b2c1c' }}><Popup>{s.count} {s.category} reports. Rule: {s.rule}</Popup></Circle>)}</MapContainer>
    <p className="hints">Green: projects · gold: citizen reports · red ring: repeated-problem rule. Shows reports, not the true condition of all roads.</p></section>); }
