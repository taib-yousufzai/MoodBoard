import { useState } from 'react';
import { PINTEREST_CONFIG } from '../config/pinterest';

export const usePinterest = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Get user's Pinterest boards
  const getBoards = async () => {
    setLoading(true);
    setError(null);
    try {
      console.log('Fetching Pinterest boards via proxy...');
      const headers = {
        'Content-Type': 'application/json'
      };
      
      // Only add Authorization if not using proxy
      if (!PINTEREST_CONFIG.useProxy && PINTEREST_CONFIG.accessToken) {
        headers['Authorization'] = `Bearer ${PINTEREST_CONFIG.accessToken}`;
      }

      const response = await fetch(`${PINTEREST_CONFIG.apiBaseUrl}/boards`, {
        method: 'GET',
        headers
      });

      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Pinterest API Error:', errorData);
        throw new Error(errorData.message || `Failed to fetch boards (${response.status})`);
      }

      const data = await response.json();
      console.log('Boards data:', data);
      setLoading(false);
      return data.items || data.data || [];
    } catch (err) {
      console.error('Error fetching boards:', err);
      setError(err.message);
      setLoading(false);
      throw err;
    }
  };

  // Create a new Pinterest board
  const createBoard = async (name, description = '') => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${PINTEREST_CONFIG.apiBaseUrl}/boards`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${PINTEREST_CONFIG.accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name,
          description,
          privacy: 'PUBLIC'
        })
      });

      if (!response.ok) {
        throw new Error('Failed to create Pinterest board');
      }

      const data = await response.json();
      setLoading(false);
      return data;
    } catch (err) {
      setError(err.message);
      setLoading(false);
      throw err;
    }
  };

  // Create a pin (save image to Pinterest)
  const createPin = async (boardId, imageUrl, title, description, link = null) => {
    setLoading(true);
    setError(null);
    try {
      const pinData = {
        board_id: boardId,
        title,
        description,
        media_source: {
          source_type: 'image_url',
          url: imageUrl
        }
      };

      if (link) {
        pinData.link = link;
      }

      const response = await fetch(`${PINTEREST_CONFIG.apiBaseUrl}/pins`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${PINTEREST_CONFIG.accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(pinData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create pin');
      }

      const data = await response.json();
      setLoading(false);
      return data;
    } catch (err) {
      setError(err.message);
      setLoading(false);
      throw err;
    }
  };

  // Save mood board to Pinterest
  const saveMoodBoardToPinterest = async (boardId, moodBoardImageUrl, projectName, clientName, roomType) => {
    const title = `${projectName} - ${roomType}`;
    const description = `Interior design mood board for ${clientName}. Room: ${roomType}. Created with Mood Board Builder.`;
    
    return await createPin(boardId, moodBoardImageUrl, title, description);
  };

  // Get pins from a specific board
  const getBoardPins = async (boardId) => {
    setLoading(true);
    setError(null);
    try {
      console.log('Fetching pins for board via proxy:', boardId);
      const headers = {
        'Content-Type': 'application/json'
      };
      
      // Only add Authorization if not using proxy
      if (!PINTEREST_CONFIG.useProxy && PINTEREST_CONFIG.accessToken) {
        headers['Authorization'] = `Bearer ${PINTEREST_CONFIG.accessToken}`;
      }

      const response = await fetch(`${PINTEREST_CONFIG.apiBaseUrl}/boards/${boardId}/pins`, {
        method: 'GET',
        headers
      });

      console.log('Pins response status:', response.status);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Pinterest Pins API Error:', errorData);
        throw new Error(errorData.message || `Failed to fetch pins (${response.status})`);
      }

      const data = await response.json();
      console.log('Pins data:', data);
      setLoading(false);
      return data.items || data.data || [];
    } catch (err) {
      console.error('Error fetching pins:', err);
      setError(err.message);
      setLoading(false);
      throw err;
    }
  };

  // Upload image to temporary hosting (needed for Pinterest)
  const uploadImageForPinterest = async (imageBlob) => {
    // You'll need to implement this based on your hosting solution
    // Options: Firebase Storage, Cloudinary, AWS S3, etc.
    // For now, we'll return a placeholder
    console.warn('Image upload not implemented. You need to host the image publicly first.');
    return null;
  };

  return {
    loading,
    error,
    getBoards,
    getBoardPins,
    createBoard,
    createPin,
    saveMoodBoardToPinterest,
    uploadImageForPinterest
  };
};
