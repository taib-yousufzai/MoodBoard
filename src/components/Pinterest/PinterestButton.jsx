import React, { useState } from 'react';
import { Share2 } from 'lucide-react';
import Button from '../Shared/Button';
import Modal from '../Shared/Modal';
import Select from '../Shared/Select';
import { usePinterest } from '../../hooks/usePinterest';
import html2canvas from 'html2canvas';
import { CANVAS_CAPTURE_CONFIG, SCALE_SETTINGS } from '../../utils/pdfOptimizationConfig.js';

const PinterestButton = ({ moodBoard }) => {
  const [showModal, setShowModal] = useState(false);
  const [boards, setBoards] = useState([]);
  const [selectedBoard, setSelectedBoard] = useState('');
  const [newBoardName, setNewBoardName] = useState('');
  const [createNew, setCreateNew] = useState(false);
  const { loading, error, getBoards, createBoard, saveMoodBoardToPinterest } = usePinterest();

  const handleOpenModal = async () => {
    setShowModal(true);
    try {
      const pinterestBoards = await getBoards();
      setBoards(pinterestBoards);
    } catch (err) {
      console.error('Failed to load Pinterest boards:', err);
    }
  };

  const handleSaveToPinterest = async () => {
    try {
      let boardId = selectedBoard;

      // Create new board if needed
      if (createNew && newBoardName) {
        const newBoard = await createBoard(newBoardName, `Mood boards for ${moodBoard.projectName}`);
        boardId = newBoard.id;
      }

      if (!boardId) {
        alert('Please select or create a board');
        return;
      }

      // Capture the mood board as image
      const canvas = document.querySelector('.mood-board-canvas');
      if (!canvas) {
        alert('Mood board canvas not found');
        return;
      }

      // Convert canvas to blob with optimized settings
      const canvasElement = await html2canvas(canvas, {
        ...CANVAS_CAPTURE_CONFIG.STANDARD_QUALITY,
        scale: SCALE_SETTINGS.STANDARD // Use optimized scale factor of 2
      });

      // Convert to blob
      const blob = await new Promise(resolve => canvasElement.toBlob(resolve, 'image/png'));
      
      // Note: You need to upload this blob to a public URL first
      // Pinterest requires a publicly accessible image URL
      alert('To save to Pinterest, you need to:\n1. Export the mood board as an image\n2. Upload it to a public hosting service\n3. Use that URL with Pinterest API\n\nFor now, please use the Export button and manually upload to Pinterest.');
      
      setShowModal(false);
    } catch (err) {
      console.error('Failed to save to Pinterest:', err);
      alert(`Failed to save to Pinterest: ${err.message}`);
    }
  };

  return (
    <>
      <Button
        variant="secondary"
        size="sm"
        icon={<Share2 size={16} />}
        onClick={handleOpenModal}
      >
        Save to Pinterest
      </Button>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Save to Pinterest"
        size="md"
      >
        <div className="space-y-4">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
              {error}
            </div>
          )}

          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>Note:</strong> To save to Pinterest, your mood board image needs to be publicly accessible. 
              We recommend exporting your mood board first, then uploading it manually to Pinterest.
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <input
                type="radio"
                id="existing-board"
                checked={!createNew}
                onChange={() => setCreateNew(false)}
                className="w-4 h-4"
              />
              <label htmlFor="existing-board" className="text-sm font-medium">
                Use existing board
              </label>
            </div>

            {!createNew && (
              <Select
                value={selectedBoard}
                onChange={(e) => setSelectedBoard(e.target.value)}
                options={boards.map(board => ({
                  value: board.id,
                  label: board.name
                }))}
                placeholder="Select a Pinterest board"
                disabled={loading}
              />
            )}

            <div className="flex items-center gap-2">
              <input
                type="radio"
                id="new-board"
                checked={createNew}
                onChange={() => setCreateNew(true)}
                className="w-4 h-4"
              />
              <label htmlFor="new-board" className="text-sm font-medium">
                Create new board
              </label>
            </div>

            {createNew && (
              <input
                type="text"
                value={newBoardName}
                onChange={(e) => setNewBoardName(e.target.value)}
                placeholder="Enter board name"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary"
              />
            )}
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveToPinterest} disabled={loading}>
              {loading ? 'Saving...' : 'Save to Pinterest'}
            </Button>
          </div>

          <div className="pt-4 border-t">
            <p className="text-xs text-gray-500">
              <strong>Alternative:</strong> Use the "Export as Image" button, then visit{' '}
              <a 
                href="https://www.pinterest.com/pin-builder/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-secondary hover:underline"
              >
                Pinterest Pin Builder
              </a>
              {' '}to upload manually.
            </p>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default PinterestButton;
