import React, { useState } from 'react';
import { Plus, StickyNote } from 'lucide-react';
import Button from '../Shared/Button';
import useMoodBoardStore from '../../store/useMoodBoardStore';

const NotesPanel = () => {
  const { addCanvasElement } = useMoodBoardStore();
  const [noteText, setNoteText] = useState('');

  const addNote = () => {
    if (!noteText.trim()) return;
    
    addCanvasElement({
      type: 'text',
      content: noteText,
      size: { width: 250, height: 150 }
    });
    
    setNoteText('');
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-4 border border-gray-100">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-8 h-8 bg-gradient-to-br from-yellow-400 to-orange-400 rounded-lg flex items-center justify-center shadow-md">
          <StickyNote size={18} className="text-white" />
        </div>
        <h3 className="font-display font-semibold text-lg text-primary">Notes</h3>
      </div>

      <div className="space-y-3">
        <textarea
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          placeholder="Add notes about materials, finishes, or design ideas..."
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary resize-none"
          rows={4}
        />
        <Button
          size="sm"
          icon={<Plus size={16} />}
          onClick={addNote}
          disabled={!noteText.trim()}
          className="w-full"
        >
          Add Note to Canvas
        </Button>
      </div>

      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
        <p className="text-xs text-gray-600">
          💡 Tip: Click on notes in the canvas to edit, move, or resize them
        </p>
      </div>
    </div>
  );
};

export default NotesPanel;
