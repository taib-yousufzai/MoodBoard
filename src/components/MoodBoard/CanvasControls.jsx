import React from 'react';
import { ZoomIn, ZoomOut, Maximize2, Grid } from 'lucide-react';

import { useState } from 'react';
import { Sparkles } from 'lucide-react';

const CanvasControls = ({ onZoomIn, onZoomOut, onFitToScreen, onToggleGrid, onAutoArrange, autoOrganize, onToggleAutoOrganize, showGrid }) => {
  const [showLayoutMenu, setShowLayoutMenu] = useState(false);

  const layouts = [
    { id: 'auto', label: 'Auto', icon: '✨' },
    { id: 'masonry', label: 'Masonry', icon: '🧱' },
    { id: 'grid', label: 'Grid', icon: '⊞' },
    { id: 'scattered', label: 'Scattered', icon: '🎨' },
    { id: 'collage', label: 'Collage', icon: '🎭' }
  ];

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 print-hide z-50">
      {/* Layout Menu */}
      {showLayoutMenu && (
        <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl p-3 border border-gray-200 animate-in slide-in-from-bottom">
          <div className="text-xs font-semibold text-gray-600 mb-2 px-2">Choose Layout</div>
          <div className="grid grid-cols-5 gap-2">
            {layouts.map((layout) => (
              <button
                key={layout.id}
                onClick={() => {
                  onAutoArrange(layout.id);
                  setShowLayoutMenu(false);
                }}
                className="flex flex-col items-center gap-1 p-3 hover:bg-gradient-to-br hover:from-secondary/10 hover:to-accent/10 rounded-xl transition-all group"
                title={layout.label}
              >
                <span className="text-2xl group-hover:scale-110 transition-transform">{layout.icon}</span>
                <span className="text-xs text-gray-600 font-medium">{layout.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Controls */}
      <div className="bg-white/90 backdrop-blur-lg rounded-full shadow-2xl px-4 py-3 flex items-center gap-2 border border-gray-200">
        <button
          onClick={onZoomOut}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          title="Zoom Out"
        >
          <ZoomOut size={18} />
        </button>
        
        <div className="w-px h-6 bg-gray-300" />
        
        <button
          onClick={onZoomIn}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          title="Zoom In"
        >
          <ZoomIn size={18} />
        </button>
        
        <div className="w-px h-6 bg-gray-300" />
        
        <button
          onClick={onFitToScreen}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          title="Fit to Screen"
        >
          <Maximize2 size={18} />
        </button>
        
        <div className="w-px h-6 bg-gray-300" />
        
        <button
          onClick={onToggleGrid}
          className={`p-2 rounded-full transition-all ${
            showGrid 
              ? 'bg-gradient-to-r from-secondary to-accent text-white' 
              : 'hover:bg-gray-100'
          }`}
          title="Toggle Grid"
        >
          <Grid size={18} />
        </button>
        
        <div className="w-px h-6 bg-gray-300" />
        
        <button
          onClick={() => setShowLayoutMenu(!showLayoutMenu)}
          className="p-2 hover:bg-gradient-to-r hover:from-secondary hover:to-accent rounded-full transition-all group relative"
          title="Auto Arrange"
        >
          <Sparkles size={18} className="group-hover:text-white transition-colors" />
          {autoOrganize && (
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white" />
          )}
        </button>
        
        <div className="ml-2 flex items-center gap-2">
          <label className="flex items-center gap-2 cursor-pointer group">
            <input
              type="checkbox"
              checked={autoOrganize}
              onChange={(e) => onToggleAutoOrganize(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-secondary focus:ring-secondary cursor-pointer"
            />
            <span className="text-xs text-gray-600 font-medium group-hover:text-secondary transition-colors">
              Auto-organize
            </span>
          </label>
        </div>
      </div>
    </div>
  );
};

export default CanvasControls;
