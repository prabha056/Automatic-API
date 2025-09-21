const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// In-memory storage (for demo purposes)
// In production, use a database like MongoDB, PostgreSQL, etc.
const jsonDataStore = new Map();

// Upload endpoint
app.post('/upload', (req, res) => {
  try {
    const jsonData = req.body;
    
    // Validate JSON data
    if (!jsonData || typeof jsonData !== 'object') {
      return res.status(400).json({ error: 'Invalid JSON data' });
    }

    // Generate unique ID
    const id = uuidv4();
    
    // Store the JSON data
    jsonDataStore.set(id, jsonData);
    
    // Generate public URL
    const baseUrl = process.env.VERCEL_URL 
      ? `https://${process.env.VERCEL_URL}` 
      : 'http://localhost:3000';
    const publicUrl = `${baseUrl}/api/data/${id}`;
    
    res.json({
      id,
      url: publicUrl,
      message: 'JSON data uploaded successfully'
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get JSON data endpoint
app.get('/data/:id', (req, res) => {
  try {
    const { id } = req.params;
    const jsonData = jsonDataStore.get(id);
    
    if (!jsonData) {
      return res.status(404).json({ error: 'Data not found' });
    }
    
    res.json(jsonData);
  } catch (error) {
    console.error('Get data error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

module.exports = app;
