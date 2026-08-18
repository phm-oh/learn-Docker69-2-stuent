const API_BASE = 'http://localhost:4500/api';

function getStatusClass(status) {
  const map = {
    Good: 'status-good',
    Moderate: 'status-moderate',
    Unhealthy: 'status-unhealthy',
  };
  return map[status] || 'status-moderate';
}

async function fetchSystemInfo() {
  const el = document.getElementById('system-info');
  if (!el) return;

  try {
    const res = await fetch(`${API_BASE}/system-info`);
    if (!res.ok) throw new Error('Failed to fetch system info');
    const data = await res.json();
    el.innerHTML = `
      <div><strong>Hostname:</strong> <span>${data.hostname}</span></div>
      <div><strong>Platform:</strong> <span>${data.platform}</span></div>
      <div><strong>Exam:</strong> <span>${data.exam_title}</span></div>
    `;
  } catch (err) {
    el.innerHTML = `<div class="error">Cannot connect to backend API. Ensure backend is running on port 4500.</div>`;
  }
}

async function loadStations() {
  const container = document.getElementById('stations-grid');
  if (!container) return;

  container.innerHTML = '<div class="loading">Loading stations...</div>';

  try {
    const res = await fetch(`${API_BASE}/stations`);
    if (!res.ok) throw new Error('Failed to fetch stations');
    const stations = await res.json();

    container.innerHTML = stations
      .map(
        (s) => `
      <a href="detail.html?id=${s.id}" class="station-card">
        <h3>${s.station_name}</h3>
        <div class="station-metrics">
          <div class="metric">
            <div class="metric-label">PM2.5</div>
            <div class="metric-value">${s.pm25} µg/m³</div>
          </div>
          <div class="metric">
            <div class="metric-label">AQI</div>
            <div class="metric-value">${s.aqi}</div>
          </div>
          <div class="metric">
            <div class="metric-label">Temp</div>
            <div class="metric-value">${s.temp}°C</div>
          </div>
          <div class="metric">
            <div class="metric-label">Humidity</div>
            <div class="metric-value">${s.humidity}%</div>
          </div>
        </div>
        <span class="status-badge ${getStatusClass(s.status)}">${s.status}</span>
      </a>
    `
      )
      .join('');
  } catch (err) {
    container.innerHTML = `<div class="error">Failed to load stations: ${err.message}</div>`;
  }
}

async function loadStationDetail() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  const container = document.getElementById('detail-content');
  if (!container || !id) {
    if (container) {
      container.innerHTML = '<div class="error">No station ID provided.</div>';
    }
    return;
  }

  container.innerHTML = '<div class="loading">Loading station details...</div>';

  try {
    const res = await fetch(`${API_BASE}/stations/${id}`);
    if (!res.ok) throw new Error('Station not found');
    const s = await res.json();

    container.innerHTML = `
      <div class="detail-card">
        <h2>${s.station_name}</h2>
        <div class="detail-metrics">
          <div class="detail-row">
            <span class="label">PM2.5</span>
            <span class="value">${s.pm25} µg/m³</span>
          </div>
          <div class="detail-row">
            <span class="label">Air Quality Index (AQI)</span>
            <span class="value">${s.aqi}</span>
          </div>
          <div class="detail-row">
            <span class="label">Temperature</span>
            <span class="value">${s.temp}°C</span>
          </div>
          <div class="detail-row">
            <span class="label">Humidity</span>
            <span class="value">${s.humidity}%</span>
          </div>
          <div class="detail-row">
            <span class="label">Status</span>
            <span class="status-badge ${getStatusClass(s.status)}">${s.status}</span>
          </div>
        </div>
      </div>
    `;
  } catch (err) {
    container.innerHTML = `<div class="error">${err.message}</div>`;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  fetchSystemInfo();

  if (document.getElementById('stations-grid')) {
    loadStations();
  }

  if (document.getElementById('detail-content')) {
    loadStationDetail();
  }
});
