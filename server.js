require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const shortid = require('shortid');
const fetch = require('node-fetch');

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet());
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173'],
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static files for simple-demo
app.use(express.static(path.join(__dirname, '../simple-demo')));

// Database setup
const dbPath = path.join(__dirname, '../database.sqlite');
const db = new sqlite3.Database(dbPath);

// Initialize database
db.serialize(() => {
  // Create links table
  db.run(`CREATE TABLE IF NOT EXISTS links (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    original_url TEXT NOT NULL,
    short_code TEXT UNIQUE NOT NULL,
    title TEXT,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    is_active BOOLEAN DEFAULT 1
  )`);

  // Create visits table
  db.run(`CREATE TABLE IF NOT EXISTS visits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    link_id INTEGER NOT NULL,
    ip_address TEXT,
    user_agent TEXT,
    country TEXT,
    city TEXT,
    region TEXT,
    latitude REAL,
    longitude REAL,
    accuracy REAL,
    battery_level REAL,
    charging_status BOOLEAN,
    wifi_ssid TEXT,
    wifi_signal_strength INTEGER,
    network_type TEXT,
    screen_resolution TEXT,
    timezone TEXT,
    language TEXT,
    referrer TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (link_id) REFERENCES links (id)
  )`);

  // Create indexes
  db.run(`CREATE INDEX IF NOT EXISTS idx_short_code ON links (short_code)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_link_id ON visits (link_id)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_timestamp ON visits (timestamp)`);
});

// Location tracking service
async function getLocationFromIP(ip) {
  try {
    // Using ipapi.co for IP geolocation (free tier)
    const response = await fetch(`http://ipapi.co/${ip}/json/`);
    const data = await response.json();
    
    if (data.error) {
      console.error('IP geolocation error:', data.error);
      return {
        country: null,
        city: null,
        region: null,
        latitude: null,
        longitude: null
      };
    }
    
    return {
      country: data.country_name,
      city: data.city,
      region: data.region,
      latitude: data.latitude,
      longitude: data.longitude
    };
  } catch (error) {
    console.error('Error fetching location:', error);
    return {
      country: null,
      city: null,
      region: null,
      latitude: null,
      longitude: null
    };
  }
}

// API Routes

// Create new tracking link
app.post('/api/links', (req, res) => {
  const { originalUrl, title, description } = req.body;
  
  if (!originalUrl) {
    return res.status(400).json({ error: 'Original URL is required' });
  }
  
  const shortCode = shortid.generate();
  const query = `INSERT INTO links (original_url, short_code, title, description) VALUES (?, ?, ?, ?)`;
  
  db.run(query, [originalUrl, shortCode, title || null, description || null], function(err) {
    if (err) {
      console.error('Error creating link:', err);
      return res.status(500).json({ error: 'Failed to create tracking link' });
    }
    
    const trackingUrl = `${req.protocol}://${req.get('host')}/t/${shortCode}`;
    
    res.status(201).json({
      id: this.lastID,
      originalUrl,
      shortCode,
      trackingUrl,
      title,
      description,
      createdAt: new Date().toISOString()
    });
  });
});

// Get all tracking links
app.get('/api/links', (req, res) => {
  const query = `SELECT 
    l.*, 
    COUNT(v.id) as visit_count,
    MAX(v.timestamp) as last_visit
    FROM links l 
    LEFT JOIN visits v ON l.id = v.link_id 
    WHERE l.is_active = 1 
    GROUP BY l.id 
    ORDER BY l.created_at DESC`;
  
  db.all(query, [], (err, rows) => {
    if (err) {
      console.error('Error fetching links:', err);
      return res.status(500).json({ error: 'Failed to fetch links' });
    }
    
    res.json(rows.map(link => ({
      ...link,
      trackingUrl: `${req.protocol}://${req.get('host')}/t/${link.short_code}`
    })));
  });
});

// Get specific link details
app.get('/api/links/:id', (req, res) => {
  const linkId = req.params.id;
  
  const query = `SELECT * FROM links WHERE id = ?`;
  
  db.get(query, [linkId], (err, row) => {
    if (err) {
      console.error('Error fetching link:', err);
      return res.status(500).json({ error: 'Failed to fetch link' });
    }
    
    if (!row) {
      return res.status(404).json({ error: 'Link not found' });
    }
    
    res.json({
      ...row,
      trackingUrl: `${req.protocol}://${req.get('host')}/t/${row.short_code}`
    });
  });
});

// Delete tracking link
app.delete('/api/links/:id', (req, res) => {
  const linkId = req.params.id;
  
  const query = `UPDATE links SET is_active = 0 WHERE id = ?`;
  
  db.run(query, [linkId], function(err) {
    if (err) {
      console.error('Error deleting link:', err);
      return res.status(500).json({ error: 'Failed to delete link' });
    }
    
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Link not found' });
    }
    
    res.json({ message: 'Link deleted successfully' });
  });
});

// Get link analytics
app.get('/api/links/:id/analytics', (req, res) => {
  const linkId = req.params.id;
  
  // Get basic stats
  const statsQuery = `SELECT 
    COUNT(*) as total_visits,
    COUNT(DISTINCT ip_address) as unique_visitors,
    MAX(timestamp) as last_visit
    FROM visits WHERE link_id = ?`;
  
  db.get(statsQuery, [linkId], (err, stats) => {
    if (err) {
      console.error('Error fetching analytics:', err);
      return res.status(500).json({ error: 'Failed to fetch analytics' });
    }
    
    // Get location breakdown
    const locationQuery = `SELECT 
      country, 
      city, 
      COUNT(*) as visits 
      FROM visits 
      WHERE link_id = ? 
      GROUP BY country, city 
      ORDER BY visits DESC`;
    
    db.all(locationQuery, [linkId], (err, locations) => {
      if (err) {
        console.error('Error fetching location analytics:', err);
        return res.status(500).json({ error: 'Failed to fetch location analytics' });
      }
      
      res.json({
        totalVisits: stats.total_visits || 0,
        uniqueVisitors: stats.unique_visitors || 0,
        lastVisit: stats.last_visit,
        locations: locations || []
      });
    });
  });
});

// Get detailed visits for a link
app.get('/api/links/:id/visits', (req, res) => {
  const linkId = req.params.id;
  const limit = parseInt(req.query.limit) || 100;
  
  const query = `SELECT 
    * 
    FROM visits 
    WHERE link_id = ? 
    ORDER BY timestamp DESC 
    LIMIT ?`;
  
  db.all(query, [linkId, limit], (err, rows) => {
    if (err) {
      console.error('Error fetching visits:', err);
      return res.status(500).json({ error: 'Failed to fetch visits' });
    }
    
    res.json(rows);
  });
});

// Tracking endpoint - handles link click and redirects
app.get('/t/:shortCode', async (req, res) => {
  const shortCode = req.params.shortCode;
  const clientIP = req.ip || req.connection.remoteAddress || req.socket.remoteAddress;
  const userAgent = req.get('User-Agent');
  const referrer = req.get('Referrer');
  
  // Get enhanced device information from query parameters
  const { 
    latitude, 
    longitude, 
    accuracy, 
    battery, 
    charging, 
    wifiSSID, 
    wifiSignal, 
    networkType, 
    screenRes, 
    timezone, 
    language 
  } = req.query;
  
  // Find the link
  const query = `SELECT * FROM links WHERE short_code = ? AND is_active = 1`;
  
  db.get(query, [shortCode], async (err, link) => {
    if (err) {
      console.error('Error finding link:', err);
      return res.status(500).send('Internal Server Error');
    }
    
    if (!link) {
      return res.status(404).send('Link not found');
    }
    
    // Get IP-based location
    let location = {
      country: null,
      city: null,
      region: null,
      latitude: latitude ? parseFloat(latitude) : null,
      longitude: longitude ? parseFloat(longitude) : null,
      accuracy: accuracy ? parseFloat(accuracy) : null
    };
    
    // Only fetch IP location if we don't have browser coordinates
    if (!location.latitude || !location.longitude) {
      const ipLocation = await getLocationFromIP(clientIP);
      location = { ...location, ...ipLocation };
    }
    
    // Parse device information
    const deviceInfo = {
      batteryLevel: battery ? parseFloat(battery) : null,
      chargingStatus: charging === 'true' ? 1 : (charging === 'false' ? 0 : null),
      wifiSSID: wifiSSID || null,
      wifiSignal: wifiSignal ? parseInt(wifiSignal) : null,
      networkType: networkType || null,
      screenResolution: screenRes || null,
      timezone: timezone || null,
      language: language || null
    };
    
    // Log the visit with enhanced device information
    const visitQuery = `INSERT INTO visits (
      link_id, ip_address, user_agent, country, city, region, 
      latitude, longitude, accuracy, battery_level, charging_status,
      wifi_ssid, wifi_signal_strength, network_type, screen_resolution,
      timezone, language, referrer
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`;
    
    db.run(visitQuery, [
      link.id,
      clientIP,
      userAgent,
      location.country,
      location.city,
      location.region,
      location.latitude,
      location.longitude,
      location.accuracy,
      deviceInfo.batteryLevel,
      deviceInfo.chargingStatus,
      deviceInfo.wifiSSID,
      deviceInfo.wifiSignal,
      deviceInfo.networkType,
      deviceInfo.screenResolution,
      deviceInfo.timezone,
      deviceInfo.language,
      referrer
    ], (err) => {
      if (err) {
        console.error('Error logging visit:', err);
      }
      
      // Redirect to original URL
      res.redirect(link.original_url);
    });
  });
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

app.listen(PORT, () => {
  console.log(`Link Tracking Server running on port ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});
