import React, { useState } from 'react';
import { Eye, EyeOff, Lock, Unlock, Trash2, X } from 'lucide-react';
import useMoodBoardStore from '../../store/useMoodBoardStore';

const LayersPanel = ({ isOpen, onClose }) => {
  const {
    canvasElements,
    selectedElement,
    setSelectedElement,
    updateCanvasElement,
    deleteCanvasElement,
    bringToFront,
    sendToBack
  } = useMoodBoardStore();

  const sortedElements = [...canvasElements].sort((a, b) => b.zIndex - a.zIndex);

  if (!isOpen) return null;

  return (
    <div className="fixed right-6 top-24 w-64 bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl border border-gray-200 print-hide z-40 max-h-[60vh] overflow-hidden flex flex-col animate-in slide-in-from-right">
      <div className="p-4 border-b bg-gradient-to-r from-secondary/10 to-accent/10">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-sm flex items-center gap-2">
            <span>📚</span> Layers ({canvasElements.length})
          </h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-white/50 rounded transition-colors"
            title="Close Layers Panel"
          >
            <X size={16} />
          </button>
        </div>
      </div>
      
      <div className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-custom">
        {sortedElements.length === 0 ? (
          <div className="text-center py-8 text-gray-400 text-sm">
            No elements yet
          </div>
        ) : (
          sortedElements.map((element, index) => (
            <div
              key={element.id}
              onClick={() => setSelectedElement(element.id)}
              className={`group flex items-center gap-2 p-2 rounded-lg cursor-pointer transition-all ${
                selectedElement === element.id
                  ? 'bg-gradient-to-r from-secondary/20 to-accent/20 ring-2 ring-secondary'
                  : 'hover:bg-gray-50'
              }`}
            >
              <div className="flex-shrink-0 w-10 h-10 rounded overflow-hidden bg-gray-100">
                {element.type === 'image' && (
                  <img src={element.url} alt="" className="w-full h-full object-cover" />
                )}
                {element.type === 'color' && (
                  <div className="w-full h-full" style={{ backgroundColor: element.color }} />
                )}
                {element.type === 'text' && (
                  <div className="w-full h-full flex items-center justify-center text-xs">
                    📝
                  </div>
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate">
                  {element.name || `${element.type} ${index + 1}`}
                </p>
                <p className="text-xs text-gray-400">
                  {element.size.width}×{element.size.height}
                </p>
              </div>
              
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    updateCanvasElement(element.id, { hidden: !element.hidden });
                  }}
                  className="p-1 hover:bg-white rounded"
                  title={element.hidden ? 'Show' : 'Hide'}
                >
                  {element.hidden ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
                
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    updateCanvasElement(element.id, { locked: !element.locked });
                  }}
                  className="p-1 hover:bg-white rounded"
                  title={element.locked ? 'Unlock' : 'Lock'}
                >
                  {element.locked ? <Lock size={14} /> : <Unlock size={14} />}
                </button>
                
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    deleteCanvasElement(element.id);
                  }}
                  className="p-1 hover:bg-red-50 text-red-600 rounded"
                  title="Delete"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default LayersPanel;
