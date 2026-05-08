/* ========================================
   App Component — ISS Command Center
   Main layout with all panels integrated
   ======================================== */

import { useStore } from './store/store';
import { useISSPipeline } from './hooks/useISSPipeline';
import { useNewsPipeline } from './hooks/useNewsPipeline';
import ISSMap from './components/ISSMap';
import SpeedChart from './components/SpeedChart';
import NewsPanel from './components/NewsPanel';
import ChatSidebar from './components/ChatSidebar';

function Dashboard() {
  const { state } = useStore();

  // Start data pipelines
  useISSPipeline();
  useNewsPipeline();

  const { current } = state.iss;

  return (
    <div className="app-layout" id="app-root">
      {/* ===== Header ===== */}
      <header className="app-header" id="app-header">
        <div className="header-left">
          <div className="header-logo">🛰️</div>
          <div>
            <div className="header-title">ISS Command Center</div>
            <div className="header-subtitle">Real-Time Orbital Tracker</div>
          </div>
        </div>

        <div className="header-right">
          <div className="header-stats">
            <div className="header-stat">
              <span className="header-stat-label">Position</span>
              <span className="header-stat-value">
                {current.lat !== null
                  ? `${current.lat.toFixed(2)}°, ${current.lng.toFixed(2)}°`
                  : 'Loading...'}
              </span>
            </div>
            <div className="header-stat">
              <span className="header-stat-label">Velocity</span>
              <span className="header-stat-value live">
                {current.speed > 0
                  ? `${current.speed.toLocaleString()} km/h`
                  : '—'}
              </span>
            </div>
            <div className="header-stat">
              <span className="header-stat-label">Region</span>
              <span className="header-stat-value">{current.location}</span>
            </div>
          </div>

          <div className="live-indicator" id="live-indicator">
            <div className="live-dot"></div>
            TRACKING
          </div>
        </div>
      </header>

      {/* ===== ISS Error Banner ===== */}
      {state.iss.error && (
        <div className="error-banner" id="iss-error">
          ⚠️ ISS data issue: {state.iss.error} — using last known position
        </div>
      )}

      {/* ===== Main Content ===== */}
      <div className="app-content">
        {/* Left: Map + Bottom Panels */}
        <div className="main-area">
          <div className="map-section">
            <ISSMap />
          </div>

          <div className="bottom-panels">
            <SpeedChart />
            <NewsPanel />
          </div>
        </div>

        {/* Right: Chat Sidebar */}
        <ChatSidebar />
      </div>
    </div>
  );
}

export default Dashboard;
