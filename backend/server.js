const express = require('express');
const cors = require('cors');
const os = require('os');

const app = express();
const PORT = process.env.PORT || 4500;

app.use(cors());

const stations = [
  {
    id: 1,
    station_name: 'Bangkok - Pathumwan',
    pm25: 42.5,
    aqi: 95,
    temp: 34.2,
    humidity: 68,
    status: 'Moderate',
  },
  {
    id: 2,
    station_name: 'Chiang Mai - Old City',
    pm25: 78.3,
    aqi: 158,
    temp: 28.5,
    humidity: 55,
    status: 'Unhealthy',
  },
  {
    id: 3,
    station_name: 'Phuket - Patong Beach',
    pm25: 18.7,
    aqi: 52,
    temp: 31.0,
    humidity: 72,
    status: 'Good',
  },
  {
    id: 4,
    station_name: 'Khon Kaen - Central',
    pm25: 35.1,
    aqi: 82,
    temp: 33.8,
    humidity: 60,
    status: 'Moderate',
  },
];

app.get('/api/stations', (req, res) => {
  res.json(stations);
});

app.get('/api/stations/:id', (req, res) => {
  const station = stations.find((s) => s.id === parseInt(req.params.id, 10));
  if (!station) {
    return res.status(404).json({ error: 'Station not found' });
  }
  res.json(station);
});

app.get('/api/system-info', (req, res) => {
  res.json({
    hostname: os.hostname(),
    platform: os.platform(),
    exam_title: process.env.EXAM_TITLE || 'N/A',
  });
});

app.listen(PORT, () => {
  console.log(`Air Quality API running on port ${PORT}`);
});
