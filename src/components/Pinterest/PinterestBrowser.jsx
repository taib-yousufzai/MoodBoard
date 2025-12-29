import React, { useState, useEffect } from 'react';
import { RefreshCw, Download, X, Grid, List } from 'lucide-react';
import Button from '../Shared/Button';
import { usePinterest } from '../../hooks/usePinterest';
import { PINTEREST_CONFIG } from '../../config/pinterest';
import useMoodBoardStore from '../../store/useMoodBoardStore';

const PinterestBrowser = ({ onClose }) => {
  const [boards, setBoards] = useState([]);
  const [selectedBoard, setSelectedBoard] = useState(null);
  const [pins, setPins] = useState([]);
  const [viewMode, setViewMode] = useState('grid');
  const { loading, error, getBoards, getBoardPins } = usePinterest();
  const { addImages } = useMoodBoardStore();

  useEffect(() => {
    loadBoards();
  }, []);

  const loadBoards = async () => {
    try {
      const boardsData = await getBoards();
      console.log('Loaded boards:', boardsData);
      setBoards(boardsData);
      if (boardsData.length === 0) {
        console.warn('No boards found. Make sure your Pinterest account has boards.');
      }
    } catch (err) {
      console.error('Failed to load Pinterest boards:', err);
      // Show demo data if API fails due to CORS
      if (err.message.includes('Failed to fetch') || err.message.includes('CORS')) {
        console.log('Loading demo data due to CORS restrictions...');
        loadDemoData();
      }
    }
  };

  const loadDemoData = () => {
    // Demo boards data
    const demoBoards = [
      { id: 'demo-1', name: 'Interior Design Ideas', pin_count: 25 },
      { id: 'demo-2', name: 'Modern Kitchen', pin_count: 18 },
      { id: 'demo-3', name: 'Bedroom Inspiration', pin_count: 32 },
      { id: 'demo-4', name: 'Living Room Decor', pin_count: 15 }
    ];
    setBoards(demoBoards);
  };

  const loadDemoPins = (boardId) => {
    // Demo pins data
    const demoPins = [
      {
        id: 'demo-pin-1',
        title: 'Modern Interior Design',
        description: 'Beautiful modern interior design concept',
        media: {
          images: {
            '600x': { url: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=600' },
            original: { url: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800' }
          }
        },
        board: { name: 'Demo Board' }
      },
      {
        id: 'demo-pin-2',
        title: 'Minimalist Living Room',
        description: 'Clean and minimalist living room design',
        media: {
          images: {
            '600x': { url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600' },
            original: { url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800' }
          }
        },
        board: { name: 'Demo Board' }
      },
      {
        id: 'demo-pin-3',
        title: 'Cozy Bedroom',
        description: 'Warm and cozy bedroom interior',
        media: {
          images: {
            '600x': { url: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=600' },
            original: { url: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800' }
          }
        },
        board: { name: 'Demo Board' }
      },
      {
        id: 'demo-pin-4',
        title: 'Modern Kitchen Design',
        description: 'Contemporary kitchen with island',
        media: {
          images: {
            '600x': { url: 'https://images.unsplash.com/photo-1556912173-3bb406ef7e77?w=600' },
            original: { url: 'https://images.unsplash.com/photo-1556912173-3bb406ef7e77?w=800' }
          }
        },
        board: { name: 'Demo Board' }
      }
    ];
    setPins(demoPins);
    setSelectedBoard(boardId);
  };

  const loadBoardPins = async (boardId) => {
    try {
      const pinsData = await getBoardPins(boardId);
      console.log('Loaded pins:', pinsData);
      setPins(pinsData);
      setSelectedBoard(boardId);
      if (pinsData.length === 0) {
        console.warn('No pins found in this board.');
      }
    } catch (err) {
      console.error('Failed to load pins:', err);
      // Show demo pins if API fails due to CORS
      if (err.message.includes('Failed to fetch') || err.message.includes('CORS')) {
        console.log('Loading demo pins due to CORS restrictions...');
        loadDemoPins(boardId);
      }
    }
  };

  const importPinToLibrary = async (pin) => {
    try {
      const newImage = {
        id: `pinterest-${pin.id}`,
        url: pin.media?.images?.['600x']?.url || pin.media?.images?.original?.url,
        name: pin.title || 'Pinterest Image',
        category: 'Pinterest',
        tags: pin.board?.name ? [pin.board.name] : [],
        uploadedBy: 'Pinterest',
        uploadedAt: pin.created_at || new Date().toISOString(),
        usageCount: 0,
        source: 'pinterest',
        pinterestId: pin.id,
        pinterestUrl: pin.link
      };
      
      addImages([newImage]);
      alert('Image imported to library!');
    } catch (err) {
      console.error('Failed to import pin:', err);
      alert('Failed to import image');
    }
  };

  const importAllPins = () => {
    const newImages = pins.map(pin => ({
      id: `pinterest-${pin.id}`,
      url: pin.media?.images?.['600x']?.url || pin.media?.images?.original?.url,
      name: pin.title || 'Pinterest Image',
      category: 'Pinterest',
      tags: pin.board?.name ? [pin.board.name] : [],
      uploadedBy: 'Pinterest',
      uploadedAt: pin.created_at || new Date().toISOString(),
      usageCount: 0,
      source: 'pinterest',
      pinterestId: pin.id,
      pinterestUrl: pin.link
    }));
    
    addImages(newImages);
    alert(`${newImages.length} images imported to library!`);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-6 border-b bg-gradient-to-r from-red-50 to-pink-50">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-display font-bold text-primary flex items-center gap-3">
                <span className="text-3xl">📌</span>
                Pinterest Browser
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Import images from your Pinterest boards
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="secondary"
                icon={<RefreshCw size={16} />}
                onClick={loadBoards}
                disabled={loading}
              >
                Refresh
              </Button>
              <button
                onClick={() => {
                  console.log('Pinterest Config:', {
                    apiBaseUrl: 'https://api.pinterest.com/v5',
                    hasAccessToken: !!PINTEREST_CONFIG.accessToken,
                    tokenLength: PINTEREST_CONFIG.accessToken?.length
                  });
                  alert('Check browser console (F12) for Pinterest configuration details');
                }}
                className="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded transition-colors"
                title="Debug Info"
              >
                Debug
              </button>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/50 rounded-full transition-colors"
              >
                <X size={24} />
              </button>
            </div>
          </div>
        </div>

        {/* Info Banner */}
        <div className={`px-6 py-3 border-b ${
          error 
            ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200' 
            : 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200'
        }`}>
          <div className="flex items-start gap-2">
            <span className={error ? 'text-yellow-600' : 'text-green-600'}>
              {error ? '⚠️' : '✅'}
            </span>
            <div className="flex-1 text-xs">
              {error ? (
                <div className="text-yellow-900">
                  <p className="font-semibold mb-1">Demo Mode - Proxy Server Not Running</p>
                  <p className="mb-2">To connect your real Pinterest boards:</p>
                  <ol className="list-decimal list-inside space-y-1 ml-2">
                    <li>Open a new terminal in the project folder</li>
                    <li>Run: <code className="bg-yellow-100 px-1 rounded">cd server && npm install && npm start</code></li>
                    <li>Or double-click <code className="bg-yellow-100 px-1 rounded">start-with-pinterest.bat</code></li>
                    <li>Click "Refresh" button above</li>
                  </ol>
                  <p className="mt-2 text-xs text-yellow-700">
                    💡 Currently showing demo images - you can still test the import functionality
                  </p>
                </div>
              ) : (
                <div className="text-green-900">
                  <p className="font-semibold mb-1">✨ Connected to Pinterest API</p>
                  <p>Showing your real Pinterest boards and pins. Import any image to your library!</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden flex">
          {/* Sidebar - Boards List */}
          <div className="w-64 border-r bg-gray-50 overflow-y-auto">
            <div className="p-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Your Boards</h3>
              {loading && !boards.length ? (
                <div className="text-center py-8">
                  <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-secondary mb-2"></div>
                  <p className="text-xs text-gray-500">Loading boards...</p>
                </div>
              ) : error ? (
                <div className="text-center py-8 px-4">
                  <p className="text-sm text-red-600 mb-2">{error}</p>
                  <p className="text-xs text-gray-500">Check console for details</p>
                  <button
                    onClick={loadBoards}
                    className="mt-3 text-xs text-secondary hover:underline"
                  >
                    Try Again
                  </button>
                </div>
              ) : boards.length === 0 ? (
                <div className="text-center py-8 px-4">
                  <p className="text-sm text-gray-500 mb-2">No boards found</p>
                  <p className="text-xs text-gray-400">Create boards on Pinterest first</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {boards.map((board) => (
                    <button
                      key={board.id}
                      onClick={() => loadBoardPins(board.id)}
                      className={`w-full text-left p-3 rounded-lg transition-all ${
                        selectedBoard === board.id
                          ? 'bg-secondary text-white shadow-md'
                          : 'bg-white hover:bg-gray-100'
                      }`}
                    >
                      <div className="font-medium text-sm truncate">
                        {board.name}
                      </div>
                      <div className="text-xs opacity-75 mt-1">
                        {board.pin_count || 0} pins
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Main - Pins Grid */}
          <div className="flex-1 overflow-y-auto">
            {!selectedBoard ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <span className="text-6xl mb-4 block">📌</span>
                  <p className="text-gray-500">Select a board to view pins</p>
                </div>
              </div>
            ) : loading ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-secondary mb-4"></div>
                  <p className="text-gray-500">Loading pins...</p>
                </div>
              </div>
            ) : pins.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <span className="text-6xl mb-4 block">🖼️</span>
                  <p className="text-gray-500">No pins in this board</p>
                </div>
              </div>
            ) : (
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-primary">
                    {pins.length} Pins
                  </h3>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      icon={<Download size={16} />}
                      onClick={importAllPins}
                    >
                      Import All
                    </Button>
                    <div className="flex gap-1 ml-2">
                      <button
                        onClick={() => setViewMode('grid')}
                        className={`p-2 rounded ${viewMode === 'grid' ? 'bg-secondary text-white' : 'bg-gray-100'}`}
                      >
                        <Grid size={16} />
                      </button>
                      <button
                        onClick={() => setViewMode('list')}
                        className={`p-2 rounded ${viewMode === 'list' ? 'bg-secondary text-white' : 'bg-gray-100'}`}
                      >
                        <List size={16} />
                      </button>
                    </div>
                  </div>
                </div>

                <div className={viewMode === 'grid' 
                  ? 'grid grid-cols-3 gap-4' 
                  : 'space-y-3'
                }>
                  {pins.map((pin) => (
                    <div
                      key={pin.id}
                      className="group relative bg-white rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-all"
                    >
                      <div className={viewMode === 'grid' ? 'aspect-square' : 'flex gap-4'}>
                        <img
                          src={pin.media?.images?.['400x300']?.url || pin.media?.images?.['600x']?.url || pin.media?.images?.original?.url}
                          alt={pin.title || 'Pinterest pin'}
                          className={viewMode === 'grid' 
                            ? 'w-full h-full object-cover' 
                            : 'w-32 h-32 object-cover rounded-lg'
                          }
                        />
                        <div className={viewMode === 'grid' ? 'p-3' : 'flex-1 py-2'}>
                          <h4 className="font-medium text-sm text-primary truncate">
                            {pin.title || 'Untitled'}
                          </h4>
                          {pin.description && (
                            <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                              {pin.description}
                            </p>
                          )}
                        </div>
                      </div>
                      
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          size="sm"
                          icon={<Download size={14} />}
                          onClick={() => importPinToLibrary(pin)}
                          className="shadow-lg"
                        >
                          Import
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t bg-gray-50 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            <p className="font-medium">💡 Tip:</p>
            <p>Imported images will appear in your library with "Pinterest" category</p>
          </div>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PinterestBrowser;
