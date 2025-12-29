/**
 * Pinterest API Proxy Server
 * Handles Pinterest API calls to avoid CORS issues
 */

const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
const PORT = process.env.PORT || 3001;

// Pinterest Configuration
const PINTEREST_API_BASE = 'https://api.pinterest.com/v5';
const ACCESS_TOKEN = process.env.PINTEREST_ACCESS_TOKEN || 'YOUR_PINTEREST_ACCESS_TOKEN_HERE';

// Enable CORS for frontend
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173'], // Vite default ports
  credentials: true
}));

app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: 'Pinterest Proxy Server is running' });
});

// Get all boards
app.get('/api/pinterest/boards', async (req, res) => {
  try {
    console.log('Fetching Pinterest boards...');
    
    const response = await fetch(`${PINTEREST_API_BASE}/boards`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      }
    });

    const data = await response.json();
    
    if (!response.ok) {
      console.error('Pinterest API Error:', data);
      return res.status(response.status).json(data);
    }

    console.log(`Successfully fetched ${data.items?.length || 0} boards`);
    res.json(data);
  } catch (error) {
    console.error('Error fetching boards:', error);
    res.status(500).json({ 
      error: error.message,
      message: 'Failed to fetch Pinterest boards'
    });
  }
});

// Get pins from a specific board
app.get('/api/pinterest/boards/:boardId/pins', async (req, res) => {
  try {
    const { boardId } = req.params;
    console.log(`Fetching pins for board: ${boardId}`);
    
    const response = await fetch(`${PINTEREST_API_BASE}/boards/${boardId}/pins`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      }
    });

    const data = await response.json();
    
    if (!response.ok) {
      console.error('Pinterest API Error:', data);
      return res.status(response.status).json(data);
    }

    console.log(`Successfully fetched ${data.items?.length || 0} pins`);
    res.json(data);
  } catch (error) {
    console.error('Error fetching pins:', error);
    res.status(500).json({ 
      error: error.message,
      message: 'Failed to fetch board pins'
    });
  }
});

// Create a new board
app.post('/api/pinterest/boards', async (req, res) => {
  try {
    const { name, description, privacy } = req.body;
    
    const response = await fetch(`${PINTEREST_API_BASE}/boards`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        name,
        description: description || '',
        privacy: privacy || 'PUBLIC'
      })
    });

    const data = await response.json();
    
    if (!response.ok) {
      return res.status(response.status).json(data);
    }

    res.json(data);
  } catch (error) {
    console.error('Error creating board:', error);
    res.status(500).json({ 
      error: error.message,
      message: 'Failed to create Pinterest board'
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log('\n🚀 Pinterest Proxy Server Started!');
  console.log(`📍 Server running on: http://localhost:${PORT}`);
  console.log(`✅ Health check: http://localhost:${PORT}/health`);
  console.log('\n📌 Available endpoints:');
  console.log(`   GET  http://localhost:${PORT}/api/pinterest/boards`);
  console.log(`   GET  http://localhost:${PORT}/api/pinterest/boards/:boardId/pins`);
  console.log(`   POST http://localhost:${PORT}/api/pinterest/boards`);
  console.log('\n💡 Make sure your frontend is configured to use this proxy URL\n');
});
