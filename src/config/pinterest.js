export const PINTEREST_CONFIG = {
  appId: import.meta.env.VITE_PINTEREST_APP_ID || '1539909',
  accessToken: '', // Not needed - proxy server handles authentication
  apiBaseUrl: import.meta.env.VITE_PINTEREST_API_URL || 'http://localhost:3001/api/pinterest',
  useProxy: true // Using proxy server to avoid CORS
};

export const PINTEREST_SCOPES = [
  'boards:read',
  'boards:write',
  'pins:read',
  'pins:write'
];
