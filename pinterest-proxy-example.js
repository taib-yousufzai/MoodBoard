/**
 * Pinterest API Proxy Server Example
 * 
 * This is a simple Node.js/Express server that acts as a proxy
 * between your frontend and Pinterest API to avoid CORS issues.
 * 
 * SETUP:
 * 1. npm install express cors node-fetch
 * 2. Create a .env file with: PINTEREST_ACCESS_TOKEN=your_token_here
 * 3. Run: node pinterest-proxy-example.js
 * 4. Update your frontend to call http://localhost:3001 instead of Pinterest API
 */

const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');
require('dotenv').config();

const app = express();
const PORT = 3001;

// Enable CORS for your frontend
app.use(cors({
  origin: 'http://localhost:3000' // Your Vite dev server
}));

app.use(express.json());

const PINTEREST_API_BASE = 'https://api.pinterest.com/v5';
const ACCESS_TOKEN = process.env.PINTEREST_ACCESS_TOKEN || 'YOUR_PINTEREST_ACCESS_TOKEN_HERE';

// Get all boards
app.get('/api/pinterest/boards', async (req, res) => {
  try {
    const response = await fetch(`${PINTEREST_API_BASE}/boards`, {
      headers: {
        'Authorization': `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      const error = await response.json();
      return res.status(response.status).json(error);
    }

    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('Error fetching boards:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get pins from a board
app.get('/api/pinterest/boards/:boardId/pins', async (req, res) => {
  try {
    const { boardId } = req.params;
    const response = await fetch(`${PINTEREST_API_BASE}/boards/${boardId}/pins`, {
      headers: {
        'Authorization': `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      const error = await response.json();
      return res.status(response.status).json(error);
    }

    const data = await response.json();
    res.json(data);
  } catch (error) {
    console.error('Error fetching pins:', error);
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Pinterest Proxy Server running on http://localhost:${PORT}`);
  console.log('Frontend should call:');
  console.log(`  - GET http://localhost:${PORT}/api/pinterest/boards`);
  console.log(`  - GET http://localhost:${PORT}/api/pinterest/boards/:boardId/pins`);
});

/**
 * FRONTEND CHANGES NEEDED:
 * 
 * In src/config/pinterest.js, change:
 * 
 * export const PINTEREST_CONFIG = {
 *   appId: '1539909',
 *   accessToken: '', // Not needed in frontend anymore
 *   apiBaseUrl: 'http://localhost:3001/api/pinterest' // Your proxy server
 * };
 * 
 * In src/hooks/usePinterest.js, remove Authorization header:
 * 
 * const response = await fetch(`${PINTEREST_CONFIG.apiBaseUrl}/boards`, {
 *   headers: {
 *     'Content-Type': 'application/json'
 *     // No Authorization header - proxy handles it
 *   }
 * });
 */
