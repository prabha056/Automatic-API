const express = require('express');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());

// In-memory storage (should match the one in upload.js)
// In production, use a database
const jsonDataStore = new Map();

// Get JSON data by ID
app.get('/:id', (req, res) => {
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

module.exports = app;
