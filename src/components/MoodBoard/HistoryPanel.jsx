import React from 'react';
import { Undo, Redo, RotateCcw } from 'lucide-react';
import useMoodBoardStore from '../../store/useMoodBoardStore';

const HistoryPanel = () => {
  const { undo, redo, canUndo, canRedo, clearHistory } = useMoodBoardStore();

  return (
    <div className="fixed top-24 left-1/2 -translate-x-1/2 bg-white/95 backdrop-blur-lg rounded-full shadow-2xl px-4 py-2 flex items-center gap-2 border border-gray-200 print-hide z-40">
      <button
        onClick={undo}
        disabled={!canUndo}
        className="p-2 hover:bg-gray-100 rounded-full transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
        title="Undo (Ctrl+Z)"
      >
        <Undo size={18} />
      </button>
      
      <div className="w-px h-6 bg-gray-300" />
      
      <button
        onClick={redo}
        disabled={!canRedo}
        className="p-2 hover:bg-gray-100 rounded-full transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
        title="Redo (Ctrl+Y)"
      >
        <Redo size={18} />
      </button>
      
      <div className="w-px h-6 bg-gray-300" />
      
      <button
        onClick={clearHistory}
        className="p-2 hover:bg-red-50 text-red-600 rounded-full transition-colors"
        title="Clear History"
      >
        <RotateCcw size={18} />
      </button>
    </div>
  );
};

export default HistoryPanel;
