import React, { useState } from 'react';
import { Save, Download, Share2, Menu, Plus, Printer } from 'lucide-react';
import Button from '../Shared/Button';
import Modal from '../Shared/Modal';
import Input from '../Shared/Input';
import Select from '../Shared/Select';
import useMoodBoardStore from '../../store/useMoodBoardStore';
import { useFirebase } from '../../hooks/useFirebase';
import ExportModal from './ExportModal';
import { ROOM_TYPES } from '../../utils/constants';
import { printMoodBoard, printMultiPageMoodBoard } from '../../utils/exportUtils';

const MoodBoardHeader = ({ onToggleLibrary }) => {
  const { currentBoard, createNewBoard, canvasElements } = useMoodBoardStore();
  const { saveMoodBoard } = useFirebase();
  const [showNewBoardModal, setShowNewBoardModal] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [boardData, setBoardData] = useState({
    projectName: '',
    clientName: '',
    roomType: ''
  });

  const handleCreateBoard = () => {
    const newBoard = createNewBoard(boardData);
    setShowNewBoardModal(false);
    setBoardData({ projectName: '', clientName: '', roomType: '' });
  };

  const handleSave = async () => {
    if (!currentBoard) return;
    try {
      await saveMoodBoard({
        ...currentBoard,
        elements: canvasElements
      });
      alert('Mood board saved successfully!');
    } catch (error) {
      alert('Failed to save mood board');
    }
  };

  const handleShare = () => {
    const shareUrl = `${window.location.origin}/view/${currentBoard?.id}`;
    navigator.clipboard.writeText(shareUrl);
    alert('Share link copied to clipboard!');
  };

  const handleQuickPrint = () => {
    const canvas = document.querySelector('.mood-board-canvas');
    
    // Debug: Log what we're passing to print function
    console.log('=== HEADER DEBUG ===');
    console.log('Current Board:', currentBoard);
    console.log('Current Board Keys:', currentBoard ? Object.keys(currentBoard) : 'null');
    console.log('Room Type:', currentBoard?.roomType);
    console.log('==================');
    
    // Always use smart print that auto-detects pages needed
    printMultiPageMoodBoard(canvas, currentBoard);
  };

  return (
    <header className="bg-white/80 backdrop-blur-lg border-b border-gray-200 shadow-lg sticky top-0 z-50">
      <div className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-4">
          <button
            onClick={onToggleLibrary}
            className="p-2 hover:bg-gradient-to-r hover:from-secondary hover:to-accent rounded-lg transition-all duration-300 hover:shadow-lg group"
          >
            <Menu size={20} className="group-hover:text-white transition-colors" />
          </button>
          
          <div>
            <h1 className="text-2xl font-display font-bold bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
              {currentBoard?.projectName || 'Mood Board Builder'}
            </h1>
            {currentBoard && (
              <div className="flex items-center gap-2 mt-1">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <p className="text-sm text-gray-600 font-medium">
                  {currentBoard.clientName} • {currentBoard.roomType}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            icon={<Plus size={16} />}
            onClick={() => setShowNewBoardModal(true)}
          >
            New Board
          </Button>

          {currentBoard && (
            <>
              <Button
                variant="secondary"
                size="sm"
                icon={<Save size={16} />}
                onClick={handleSave}
              >
                Save
              </Button>

              <Button
                variant="secondary"
                size="sm"
                icon={<Printer size={16} />}
                onClick={handleQuickPrint}
                title="Smart Print (Auto-detects pages needed)"
              >
                Print
              </Button>

              <Button
                variant="secondary"
                size="sm"
                icon={<Download size={16} />}
                onClick={() => setShowExportModal(true)}
              >
                Export
              </Button>

              <Button
                size="sm"
                icon={<Share2 size={16} />}
                onClick={() => setShowShareModal(true)}
              >
                Share
              </Button>
            </>
          )}
        </div>
      </div>

      {/* New Board Modal */}
      <Modal
        isOpen={showNewBoardModal}
        onClose={() => setShowNewBoardModal(false)}
        title="Create New Mood Board"
        size="md"
      >
        <div className="space-y-4">
          <Input
            label="Project Name"
            value={boardData.projectName}
            onChange={(e) => setBoardData({ ...boardData, projectName: e.target.value })}
            placeholder="Enter project name"
            required
          />
          <Input
            label="Client Name"
            value={boardData.clientName}
            onChange={(e) => setBoardData({ ...boardData, clientName: e.target.value })}
            placeholder="Enter client name"
            required
          />
          <Select
            label="Room Type"
            value={boardData.roomType}
            onChange={(e) => setBoardData({ ...boardData, roomType: e.target.value })}
            options={ROOM_TYPES.map(room => ({ value: room, label: room }))}
            placeholder="Select room type"
            required
          />
          <div className="flex gap-3 justify-end pt-4">
            <Button variant="secondary" onClick={() => setShowNewBoardModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateBoard}>
              Create Board
            </Button>
          </div>
        </div>
      </Modal>

      {/* Share Modal */}
      <Modal
        isOpen={showShareModal}
        onClose={() => setShowShareModal(false)}
        title="Share Mood Board"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-gray-600">
            Share this read-only link with your client:
          </p>
          <div className="p-3 bg-gray-50 rounded-lg border">
            <code className="text-sm break-all">
              {window.location.origin}/view/{currentBoard?.id}
            </code>
          </div>
          <Button onClick={handleShare} className="w-full">
            Copy Link
          </Button>
        </div>
      </Modal>

      {/* Export Modal */}
      <ExportModal 
        isOpen={showExportModal} 
        onClose={() => setShowExportModal(false)} 
      />
    </header>
  );
};

export default MoodBoardHeader;
