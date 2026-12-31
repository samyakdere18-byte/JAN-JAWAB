import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapContainer, TileLayer, CircleMarker, Circle, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { MapPin, RefreshCw, Landmark, AlertTriangle, ShieldAlert } from 'lucide-react';
import { api } from '../api';

export default function NearMe() {
  const [d, setD] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [layers, setLayers] = useState({ projects: true, complaints: true, spots: true });

  const load = () => {
    setLoading(true);
    setError('');
    api('/map')
      .then(setD)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(load, []);

  if (loading) {
    return (
      <div className="jj-loader" role="status">
        <span className="jj-spinner" />
        <p>Loading Civic Pulse map…</p>
      </div>
    );
  }

  if (error) {
    return (
      <section className="jj-empty-page">
        <p className="jj-kicker">Civic Pulse unavailable</p>
        <h1>Local data could not be loaded</h1>
        <p>{error}</p>
        <div className="jj-empty-actions">
          <button type="button" className="jj-btn jj-btn-primary" onClick={load}>
            <RefreshCw size={16} /> Try again
          </button>
        </div>
      </section>
    );
  }

  if (!d) {
    return (
      <section className="jj-empty-page">
        <p className="jj-kicker">Civic Pulse</p>
        <h1>No location data available</h1>
        <p>Public projects and blurred citizen reports will appear here when records are published.</p>
      </section>
    );
  }

  const toggle = key => setLayers(l => ({ ...l, [key]: !l[key] }));
  const c = d.projects[0]?.location?.coordinates || [73.79, 19.99];

  return (
    <section className="jj-page">
      <div className="jj-page-head">
        <div>
          <p className="jj-kicker">Geographic transparency</p>
          <h1>Civic Pulse</h1>
          <p className="jj-page-sub">
            Discover reported local issues (locations blurred for citizen privacy), public projects, and repeated-problem clusters.
          </p>
        </div>
        <div className="jj-page-actions">
          <button type="button" className="jj-btn jj-btn-ghost jj-btn-sm" onClick={load}>
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      <div className="jj-filter-pills" role="group" aria-label="Map layers">
        <button type="button" className={`jj-filter-pill${layers.projects ? ' is-active' : ''}`} onClick={() => toggle('projects')}>
          Projects <b>{d.projects.length}</b>
        </button>
        <button type="button" className={`jj-filter-pill${layers.complaints ? ' is-active' : ''}`} onClick={() => toggle('complaints')}>
          Citizen reports <b>{d.complaints.length}</b>
        </button>
        <button type="button" className={`jj-filter-pill${layers.spots ? ' is-active' : ''}`} onClick={() => toggle('spots')}>
          Repeated clusters <b>{d.spots.length}</b>
        </button>
      </div>

      <div className="jj-map-layout">
        <div className="jj-map-frame">
          <MapContainer center={[c[1], c[0]]} zoom={14} className="jj-map-canvas">
            <TileLayer
              url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution="&copy; OpenStreetMap contributors"
            />
            {layers.complaints &&
              d.complaints.map((x, i) => (
                <CircleMarker
                  key={`c-${i}`}
                  center={[x.at[1], x.at[0]]}
                  radius={7}
                  pathOptions={{ color: '#d95f24', fillColor: '#d95f24', fillOpacity: 0.7 }}
                >
                  <Popup>
                    <strong>{x.category}</strong> · {x.status}
                    <br />
                    Citizen report, unverified (location blurred)
                  </Popup>
                </CircleMarker>
              ))}
            {layers.projects &&
              d.projects.map(
                p =>
                  p.location?.coordinates && (
                    <CircleMarker
                      key={p._id}
                      center={[p.location.coordinates[1], p.location.coordinates[0]]}
                      radius={10}
                      pathOptions={{ color: '#0f5c52', fillColor: '#0f5c52', fillOpacity: 0.85 }}
                    >
                      <Popup>
                        <strong>{p.title}</strong>
                        <br />
                        {p.status} · {p.provenance}
                      </Popup>
                    </CircleMarker>
                  )
              )}
            {layers.spots &&
              d.spots.map((s, i) => (
                <Circle
                  key={`s-${i}`}
                  center={[s.center[1], s.center[0]]}
                  radius={110}
                  pathOptions={{ color: '#b53428', fillColor: '#b53428', fillOpacity: 0.12 }}
                >
                  <Popup>
                    <strong>
                      {s.count} {s.category} reports
                    </strong>
                    <br />
                    Rule: {s.rule}
                  </Popup>
                </Circle>
              ))}
          </MapContainer>
          <div className="jj-map-legend">
            <span><i className="jj-map-dot" style={{ background: '#0f5c52' }} /> Public projects</span>
            <span><i className="jj-map-dot" style={{ background: '#d95f24' }} /> Blurred citizen reports</span>
            <span><i className="jj-map-dot" style={{ background: '#b53428' }} /> Repeated-problem ring</span>
          </div>
        </div>

        <aside className="jj-map-side">
          <div className="jj-callout">
            <MapPin size={17} />
            <span>Shows submitted reports, not the audited condition of all roads or infrastructure.</span>
          </div>

          <article className="jj-panel jj-panel-pad">
            <div className="jj-panel-head">
              <div>
                <p>Active hotspots</p>
                <h2>Repeated clusters</h2>
              </div>
              <ShieldAlert size={17} style={{ color: 'var(--danger)' }} />
            </div>
            {d.spots.length ? (
              d.spots.map((s, i) => (
                <div className="jj-feed-row" key={i}>
                  <span className="jj-feed-icon tone-1"><AlertTriangle size={16} /></span>
                  <div className="jj-feed-meta">
                    <strong style={{ textTransform: 'capitalize' }}>{s.category} cluster</strong>
                    <small>{s.count} nearby reports · {s.rule}</small>
                  </div>
                </div>
              ))
            ) : (
              <p style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>No repeated-problem clusters flagged.</p>
            )}
          </article>

          <article className="jj-panel jj-panel-pad">
            <div className="jj-panel-head">
              <div>
                <p>On the map</p>
                <h2>Nearby projects</h2>
              </div>
              <Link className="jj-panel-link" to="/projects">All →</Link>
            </div>
            {d.projects.length ? (
              d.projects.map(p => (
                <Link className="jj-feed-row" to="/projects" key={p._id}>
                  <span className="jj-feed-icon"><Landmark size={16} /></span>
                  <div className="jj-feed-meta">
                    <strong>{p.title}</strong>
                    <small>{p.status} · {p.provenance}</small>
                  </div>
                </Link>
              ))
            ) : (
              <p style={{ fontSize: '0.84rem', color: 'var(--muted)' }}>No mapped projects yet.</p>
            )}
          </article>
        </aside>
      </div>
    </section>
  );
}
