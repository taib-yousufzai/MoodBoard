import React, { useState } from 'react';
import { AlignLeft, AlignCenter, AlignRight, AlignVerticalJustifyCenter, AlignHorizontalJustifyCenter, Grid3x3 } from 'lucide-react';
import { alignElements, snapElementToGrid } from '../../utils/professionalLayouts';
import useMoodBoardStore from '../../store/useMoodBoardStore';

const AlignmentTools = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { canvasElements, selectedElement, setCanvasElements } = useMoodBoardStore();

  const selectedElements = selectedElement 
    ? canvasElements.filter(el => el.id === selectedElement)
    : [];

  if (selectedElements.length === 0) return null;

  const handleAlign = (type) => {
    const aligned = alignElements(selectedElements, type);
    const updated = canvasElements.map(el => {
      const alignedEl = aligned.find(a => a.id === el.id);
      return alignedEl || el;
    });
    setCanvasElements(updated);
  };

  const handleSnapToGrid = () => {
    const snapped = canvasElements.map(el => 
      el.id === selectedElement ? snapElementToGrid(el) : el
    );
    setCanvasElements(snapped);
  };

  return (
    <div className="fixed right-6 top-1/2 -translate-y-1/2 print-hide z-40">
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-white/95 backdrop-blur-lg rounded-full shadow-2xl p-3 border border-gray-200 hover:scale-110 transition-transform"
          title="Alignment Tools"
        >
          <Grid3x3 size={20} />
        </button>
      ) : (
        <div className="bg-white/95 backdrop-blur-lg rounded-2xl shadow-2xl border border-gray-200 p-3 space-y-2 animate-in slide-in-from-right">
          <div className="flex items-center justify-between mb-2 pb-2 border-b">
            <span className="text-xs font-semibold text-gray-600">Align</span>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          </div>

          {/* Horizontal Alignment */}
          <div className="space-y-1">
            <p className="text-xs text-gray-500 mb-1">Horizontal</p>
            <div className="flex gap-1">
              <button
                onClick={() => handleAlign('left')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Align Left"
              >
                <AlignLeft size={16} />
              </button>
              <button
                onClick={() => handleAlign('center')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Align Center"
              >
                <AlignCenter size={16} />
              </button>
              <button
                onClick={() => handleAlign('right')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Align Right"
              >
                <AlignRight size={16} />
              </button>
            </div>
          </div>

          {/* Vertical Alignment */}
          <div className="space-y-1">
            <p className="text-xs text-gray-500 mb-1">Vertical</p>
            <div className="flex gap-1">
              <button
                onClick={() => handleAlign('top')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors rotate-90"
                title="Align Top"
              >
                <AlignLeft size={16} />
              </button>
              <button
                onClick={() => handleAlign('middle')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Align Middle"
              >
                <AlignVerticalJustifyCenter size={16} />
              </button>
              <button
                onClick={() => handleAlign('bottom')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors rotate-90"
                title="Align Bottom"
              >
                <AlignRight size={16} />
              </button>
            </div>
          </div>

          {/* Distribute */}
          <div className="space-y-1 pt-2 border-t">
            <p className="text-xs text-gray-500 mb-1">Distribute</p>
            <div className="flex gap-1">
              <button
                onClick={() => handleAlign('distribute-horizontal')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Distribute Horizontally"
              >
                <AlignHorizontalJustifyCenter size={16} />
              </button>
              <button
                onClick={() => handleAlign('distribute-vertical')}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                title="Distribute Vertically"
              >
                <AlignVerticalJustifyCenter size={16} />
              </button>
            </div>
          </div>

          {/* Snap to Grid */}
          <div className="pt-2 border-t">
            <button
              onClick={handleSnapToGrid}
              className="w-full p-2 hover:bg-gradient-to-r hover:from-secondary/10 hover:to-accent/10 rounded-lg transition-colors text-xs font-medium flex items-center justify-center gap-2"
              title="Snap to 8px Grid"
            >
              <Grid3x3 size={14} />
              Snap to Grid
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AlignmentTools;
