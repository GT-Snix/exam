/* ========================================
   ISS Data Pipeline
   - Fetches real-time ISS position
   - Computes speed via Haversine
   - Maintains position & speed buffers
   ======================================== */

const ISS_API = 'http://api.open-notify.org/iss-now.json';
const MAX_POSITIONS = 15;
const MAX_SPEEDS = 30;

/**
 * Haversine formula — distance between two lat/lng points in km
 */
function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371; // Earth radius in km
  const toRad = (deg) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Reverse geocode ISS position to a human-readable location
 */
function getLocationLabel(lat, lng) {
  const latNum = parseFloat(lat);
  const lngNum = parseFloat(lng);

  // Simple ocean/continent detection
  if (latNum > 66.5) return 'Over Arctic';
  if (latNum < -66.5) return 'Over Antarctic';

  // Basic continent detection by lng ranges
  if (latNum > 15 && latNum < 72 && lngNum > -30 && lngNum < 60) return 'Over Europe/Africa';
  if (latNum > -35 && latNum < 37 && lngNum > 25 && lngNum < 145) return 'Over Asia/Indian Ocean';
  if (latNum > 5 && latNum < 78 && lngNum > 60 && lngNum < 150) return 'Over East Asia';
  if (latNum > -55 && latNum < 15 && lngNum > 95 && lngNum < 180) return 'Over Oceania';
  if (latNum > 10 && latNum < 75 && lngNum > -170 && lngNum < -50) return 'Over North America';
  if (latNum > -60 && latNum < 15 && lngNum > -85 && lngNum < -30) return 'Over South America';

  // Check if likely over ocean
  if (lngNum > -180 && lngNum < -100 && latNum > 10 && latNum < 60) return 'Over Pacific Ocean';
  if (lngNum > 100 && lngNum < 180) return 'Over Pacific Ocean';
  if (lngNum > -80 && lngNum < 0 && latNum > -5 && latNum < 40) return 'Over Atlantic Ocean';
  if (lngNum > 40 && lngNum < 100 && latNum > -40 && latNum < 25) return 'Over Indian Ocean';

  return 'Over Ocean';
}

/**
 * Fetch current ISS position
 */
export async function fetchISSPosition() {
  const response = await fetch(ISS_API);
  if (!response.ok) throw new Error(`ISS API error: ${response.status}`);

  const data = await response.json();
  if (data.message !== 'success') throw new Error('ISS API returned failure');

  return {
    lat: parseFloat(data.iss_position.latitude),
    lng: parseFloat(data.iss_position.longitude),
    timestamp: data.timestamp * 1000, // Convert to ms
  };
}

/**
 * Process a new ISS position and update the store
 * Returns the updated ISS store
 */
export function processISSPosition(newPos, prevStore) {
  const history = [...prevStore.history];
  const speeds = [...prevStore.speeds];

  // Calculate speed if we have a previous position
  let speed = prevStore.current.speed || 0;

  if (prevStore.current.lat !== null && prevStore.current.timestamp) {
    const dist = haversine(
      prevStore.current.lat,
      prevStore.current.lng,
      newPos.lat,
      newPos.lng
    );
    const timeDeltaHours = (newPos.timestamp - prevStore.current.timestamp) / 3600000;

    if (timeDeltaHours > 0 && dist < 500) {
      // Sanity check: ISS moves ~7.66 km/s = ~27,600 km/h
      speed = Math.round(dist / timeDeltaHours);
      if (speed > 35000) speed = prevStore.current.speed || 27600; // Fallback
    }
  }

  // Update position history buffer (last 15)
  history.push({ lat: newPos.lat, lng: newPos.lng });
  if (history.length > MAX_POSITIONS) history.shift();

  // Update speed buffer (last 30)
  if (speed > 0) {
    speeds.push(speed);
    if (speeds.length > MAX_SPEEDS) speeds.shift();
  }

  const location = getLocationLabel(newPos.lat, newPos.lng);

  return {
    current: {
      lat: newPos.lat,
      lng: newPos.lng,
      speed,
      location,
      timestamp: newPos.timestamp,
    },
    history,
    speeds,
  };
}
