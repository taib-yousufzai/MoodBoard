import React, { useState } from 'react';
import { Copy, Trash2, Lock, Unlock, Eye, EyeOff, Layers } from 'lucide-react';
import useMoodBoardStore from '../../store/useMoodBoardStore';

const QuickActions = () => {
  const { 
    canvasElements, 
    selectedElement, 
    deleteCanvasElement,
    updateCanvasElement,
    duplicateElement,
    lockElement,
    toggleVisibility
  } = useMoodBoardStore();
  
  const [showPanel, setShowPanel] = useState(true);
  
  const selected = canvasElements.find(el => el.id === selectedElement);
  
  if (!selected) return null;

  return (
    <div className="fixed right-6 top-24 bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl border border-gray-200 print-hide z-40 overflow-hidden">
      <div className="p-4 border-b bg-gradient-to-r from-secondary/10 to-accent/10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers size={18} className="text-secondary" />
            <h3 className="font-semibold text-sm">Quick Actions</h3>
          </div>
          <button
            onClick={() => setShowPanel(!showPanel)}
            className="p-1 hover:bg-white/50 rounded"
          >
            {showPanel ? <EyeOff size={16} /> : <Eye size={16} />}
          </button>
        </div>
      </div>
      
      {showPanel && (
        <div className="p-3 space-y-2">
          <button
            onClick={() => duplicateElement(selectedElement)}
            className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 rounded-lg transition-colors text-left"
          >
            <Copy size={16} className="text-blue-600" />
            <span className="text-sm font-medium">Duplicate</span>
            <span className="ml-auto text-xs text-gray-400">Ctrl+D</span>
          </button>
          
          <button
            onClick={() => lockElement(selectedElement, !selected.locked)}
            className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 rounded-lg transition-colors text-left"
          >
            {selected.locked ? (
              <Unlock size={16} className="text-orange-600" />
            ) : (
              <Lock size={16} className="text-green-600" />
            )}
            <span className="text-sm font-medium">
              {selected.locked ? 'Unlock' : 'Lock'}
            </span>
            <span className="ml-auto text-xs text-gray-400">Ctrl+L</span>
          </button>
          
          <button
            onClick={() => toggleVisibility(selectedElement)}
            className="w-full flex items-center gap-3 px-4 py-2 hover:bg-gray-50 rounded-lg transition-colors text-left"
          >
            {selected.hidden ? (
              <Eye size={16} className="text-purple-600" />
            ) : (
              <EyeOff size={16} className="text-gray-600" />
            )}
            <span className="text-sm font-medium">
              {selected.hidden ? 'Show' : 'Hide'}
            </span>
            <span className="ml-auto text-xs text-gray-400">Ctrl+H</span>
          </button>
          
          <div className="border-t pt-2 mt-2">
            <button
              onClick={() => deleteCanvasElement(selectedElement)}
              className="w-full flex items-center gap-3 px-4 py-2 hover:bg-red-50 rounded-lg transition-colors text-left text-red-600"
            >
              <Trash2 size={16} />
              <span className="text-sm font-medium">Delete</span>
              <span className="ml-auto text-xs text-red-400">Del</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuickActions;
