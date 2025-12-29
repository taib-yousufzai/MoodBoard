# Pinterest Proxy Server

This server acts as a proxy between your frontend and Pinterest API to avoid CORS issues.

## Setup

1. Install dependencies:
```bash
cd server
npm install
```

2. Create `.env` file (optional - token is already in code):
```bash
cp .env.example .env
```

3. Start the server:
```bash
npm start
```

Or for development with auto-reload:
```bash
npm run dev
```

## Usage

The server will run on `http://localhost:3001`

### Endpoints:

- `GET /health` - Health check
- `GET /api/pinterest/boards` - Get all Pinterest boards
- `GET /api/pinterest/boards/:boardId/pins` - Get pins from a board
- `POST /api/pinterest/boards` - Create a new board

## Frontend Configuration

Update `src/config/pinterest.js`:

```javascript
export const PINTEREST_CONFIG = {
  appId: '1539909',
  accessToken: '', // Not needed - proxy handles it
  apiBaseUrl: 'http://localhost:3001/api/pinterest'
};
```

Update `src/hooks/usePinterest.js` to remove Authorization header:

```javascript
const response = await fetch(`${PINTEREST_CONFIG.apiBaseUrl}/boards`, {
  headers: {
    'Content-Type': 'application/json'
    // No Authorization header - proxy handles it
  }
});
```

## Testing

1. Start the proxy server: `npm start`
2. Visit: http://localhost:3001/health
3. You should see: `{"status":"ok","message":"Pinterest Proxy Server is running"}`
4. Start your frontend and test the Pinterest browser
