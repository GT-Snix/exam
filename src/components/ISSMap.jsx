/* ========================================
   ISS Map Component
   Leaflet map with real-time ISS marker
   and orbital path trail
   ======================================== */

import { useEffect, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useStore } from '../store/store';

// Custom ISS Icon
const issIcon = L.divIcon({
  className: 'iss-marker-icon',
  html: `<div style="
    width: 40px;
    height: 40px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 28px;
    filter: drop-shadow(0 0 8px rgba(59, 130, 246, 0.6));
  ">🛰️</div>`,
  iconSize: [40, 40],
  iconAnchor: [20, 20],
});

/**
 * Map updater — pans smoothly to ISS position
 */
function MapUpdater({ lat, lng }) {
  const map = useMap();

  useEffect(() => {
    if (lat !== null && lng !== null) {
      map.setView([lat, lng], map.getZoom(), { animate: true, duration: 1 });
    }
  }, [lat, lng, map]);

  return null;
}

export default function ISSMap() {
  const { state } = useStore();
  const { current, history } = state.iss;
  const mapRef = useRef(null);

  // Build path coordinates for trail
  const pathCoords = history.map((p) => [p.lat, p.lng]);

  // Default center: ISS avg position or world center
  const center = current.lat !== null ? [current.lat, current.lng] : [20, 0];

  return (
    <div className="map-container" id="iss-map">
      <MapContainer
        center={center}
        zoom={3}
        ref={mapRef}
        zoomControl={true}
        scrollWheelZoom={true}
        style={{ width: '100%', height: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://carto.com/">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />

        {current.lat !== null && (
          <>
            <MapUpdater lat={current.lat} lng={current.lng} />

            <Marker position={[current.lat, current.lng]} icon={issIcon} />

            {pathCoords.length > 1 && (
              <Polyline
                positions={pathCoords}
                pathOptions={{
                  color: '#3b82f6',
                  weight: 2,
                  opacity: 0.6,
                  dashArray: '8, 6',
                }}
              />
            )}
          </>
        )}
      </MapContainer>

      {/* Map Overlay Stats */}
      <div className="map-overlay">
        <div className="map-stat-card">
          <div className="map-stat-icon">📍</div>
          <div className="map-stat-info">
            <span className="map-stat-label">Latitude</span>
            <span className="map-stat-value">
              {current.lat !== null ? current.lat.toFixed(4) + '°' : '—'}
            </span>
          </div>
        </div>
        <div className="map-stat-card">
          <div className="map-stat-icon">🧭</div>
          <div className="map-stat-info">
            <span className="map-stat-label">Longitude</span>
            <span className="map-stat-value">
              {current.lng !== null ? current.lng.toFixed(4) + '°' : '—'}
            </span>
          </div>
        </div>
        <div className="map-stat-card">
          <div className="map-stat-icon">⚡</div>
          <div className="map-stat-info">
            <span className="map-stat-label">Speed</span>
            <span className="map-stat-value">
              {current.speed > 0
                ? current.speed.toLocaleString() + ' km/h'
                : 'Calculating...'}
            </span>
          </div>
        </div>
      </div>

      {/* ISS Location Label */}
      <div className="iss-info-overlay">
        <div className="iss-location-label">Current Location</div>
        <div className="iss-location-value">{current.location}</div>
        <div className="iss-coords">
          <div className="iss-coord">
            <span className="iss-coord-label">Altitude</span>
            <span className="iss-coord-value">~408 km</span>
          </div>
          <div className="iss-coord">
            <span className="iss-coord-label">Orbit</span>
            <span className="iss-coord-value">~92 min</span>
          </div>
        </div>
      </div>
    </div>
  );
}
