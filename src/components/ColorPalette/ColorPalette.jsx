import React, { useState } from 'react';
import { Plus, Trash2, Copy } from 'lucide-react';
import Button from '../Shared/Button';
import useMoodBoardStore from '../../store/useMoodBoardStore';

const ColorPalette = () => {
  const { currentBoard, updateBoard, addCanvasElement } = useMoodBoardStore();
  const [newColor, setNewColor] = useState('#E8B86D');
  const [showPicker, setShowPicker] = useState(false);

  const colors = currentBoard?.colorPalette || [];

  const addColor = () => {
    if (!currentBoard) return;
    const updatedPalette = [...colors, newColor];
    updateBoard(currentBoard.id, { colorPalette: updatedPalette });
    setShowPicker(false);
  };

  const removeColor = (index) => {
    if (!currentBoard) return;
    const updatedPalette = colors.filter((_, i) => i !== index);
    updateBoard(currentBoard.id, { colorPalette: updatedPalette });
  };

  const copyToClipboard = (color) => {
    navigator.clipboard.writeText(color);
    alert(`Copied ${color} to clipboard`);
  };

  const addColorToCanvas = (color) => {
    addCanvasElement({
      type: 'color',
      color,
      size: { width: 100, height: 100 }
    });
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-4 border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gradient-to-br from-secondary to-accent rounded-lg flex items-center justify-center">
            🎨
          </div>
          <h3 className="font-display font-semibold text-lg text-primary">Color Palette</h3>
        </div>
        <Button
          size="sm"
          variant="ghost"
          icon={<Plus size={16} />}
          onClick={() => setShowPicker(!showPicker)}
          className="hover:bg-gradient-to-r hover:from-secondary/10 hover:to-accent/10"
        >
          Add
        </Button>
      </div>

      {showPicker && (
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <div className="flex gap-2 items-center">
            <input
              type="color"
              value={newColor}
              onChange={(e) => setNewColor(e.target.value)}
              className="w-12 h-12 rounded cursor-pointer"
            />
            <input
              type="text"
              value={newColor}
              onChange={(e) => setNewColor(e.target.value)}
              className="flex-1 px-3 py-2 border rounded-lg"
              placeholder="#000000"
            />
            <Button size="sm" onClick={addColor}>Add</Button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-4 gap-3">
        {colors.map((color, index) => (
          <div key={index} className="group relative">
            <div
              className="aspect-square rounded-xl shadow-md cursor-pointer hover:scale-110 hover:rotate-3 transition-all duration-300 hover:shadow-xl ring-2 ring-transparent hover:ring-secondary"
              style={{ backgroundColor: color }}
              onClick={() => addColorToCanvas(color)}
            />
            <div className="mt-1 flex items-center justify-between">
              <span className="text-xs font-mono text-gray-600">{color}</span>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => copyToClipboard(color)}
                  className="p-1 hover:bg-gray-100 rounded"
                  title="Copy"
                >
                  <Copy size={12} />
                </button>
                <button
                  onClick={() => removeColor(index)}
                  className="p-1 hover:bg-red-50 text-red-600 rounded"
                  title="Remove"
                >
                  <Trash2 size={12} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {colors.length === 0 && (
        <p className="text-center text-gray-400 text-sm py-8">
          No colors added yet
        </p>
      )}
    </div>
  );
};

export default ColorPalette;
