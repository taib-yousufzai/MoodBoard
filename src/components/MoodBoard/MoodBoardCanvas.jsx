import React, { useRef, useState, useEffect } from 'react';
import useMoodBoardStore from '../../store/useMoodBoardStore';
import CanvasElement from './CanvasElement';
import CanvasControls from './CanvasControls';
import QuickActions from './QuickActions';
import LayersPanel from './LayersPanel';
import HistoryPanel from './HistoryPanel';
import TemplateSelector from './TemplateSelector';
import AlignmentTools from './AlignmentTools';

const MoodBoardCanvas = () => {
  const {
    canvasElements,
    selectedElement,
    autoOrganize,
    setSelectedElement,
    addCanvasElement,
    updateCanvasElement,
    deleteCanvasElement,
    arrangeElements,
    setAutoOrganize
  } = useMoodBoardStore();

  const canvasRef = useRef(null);
  const [showGrid, setShowGrid] = useState(true);

  const handleDrop = async (e) => {
    e.preventDefault();
    const imageData = e.dataTransfer.getData('image');
    if (!imageData) return;

    const image = JSON.parse(imageData);
    const rect = canvasRef.current.getBoundingClientRect();
    
    let position = {
      x: e.clientX - rect.left + canvasRef.current.scrollLeft - 100,
      y: e.clientY - rect.top + canvasRef.current.scrollTop - 100
    };
    
    // If auto-organize is enabled, find non-overlapping position
    if (autoOrganize) {
      const { findNonOverlappingPosition } = await import('../../utils/layoutUtils');
      const newElement = {
        size: { width: 200, height: 200 }
      };
      position = findNonOverlappingPosition(canvasElements, newElement);
    }
    
    addCanvasElement({
      type: 'image',
      url: image.url,
      name: image.name,
      position,
      size: { width: 200, height: 200 }
    });
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleCanvasClick = (e) => {
    if (e.target === canvasRef.current) {
      setSelectedElement(null);
    }
  };

  const handleWheel = (e) => {
    // Enable smooth scrolling with mouse wheel
    if (e.ctrlKey) {
      e.preventDefault();
      // Zoom functionality can be added here if needed
    }
  };

  const handleZoomIn = () => {
    // Zoom in functionality
    console.log('Zoom in');
  };

  const handleZoomOut = () => {
    // Zoom out functionality
    console.log('Zoom out');
  };

  const handleFitToScreen = () => {
    if (canvasRef.current) {
      canvasRef.current.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    }
  };

  const handleToggleGrid = () => {
    setShowGrid(!showGrid);
  };

  const handleAutoArrange = async (layoutType) => {
    const { autoArrangeElements } = await import('../../utils/layoutUtils');
    const arranged = autoArrangeElements(canvasElements, 1200, 800, layoutType);
    
    // Update store with arranged elements
    const { setCanvasElements } = useMoodBoardStore.getState();
    setCanvasElements(arranged);
  };

  const handleToggleAutoOrganize = (value) => {
    setAutoOrganize(value);
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Ctrl/Cmd + Z for undo
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        const { undo } = useMoodBoardStore.getState();
        undo();
      }
      
      // Ctrl/Cmd + Y or Ctrl/Cmd + Shift + Z for redo
      if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.shiftKey && e.key === 'z'))) {
        e.preventDefault();
        const { redo } = useMoodBoardStore.getState();
        redo();
      }
      
      // Delete key
      if (e.key === 'Delete' && selectedElement) {
        deleteCanvasElement(selectedElement);
      }
      
      // Ctrl/Cmd + D for duplicate
      if ((e.ctrlKey || e.metaKey) && e.key === 'd' && selectedElement) {
        e.preventDefault();
        const { duplicateElement } = useMoodBoardStore.getState();
        duplicateElement(selectedElement);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedElement, deleteCanvasElement]);

  const [showLayers, setShowLayers] = useState(false);

  return (
    <>
    <HistoryPanel />
    <LayersPanel isOpen={showLayers} onClose={() => setShowLayers(false)} />
    <QuickActions />
    <TemplateSelector />
    <AlignmentTools />
    
    {/* Floating Layer Toggle Button */}
    {!showLayers && (
      <button
        onClick={() => setShowLayers(true)}
        className="fixed right-6 top-24 bg-white/95 backdrop-blur-lg rounded-full shadow-2xl p-3 border border-gray-200 print-hide z-40 hover:scale-110 transition-transform group"
        title="Show Layers"
      >
        <div className="relative">
          <span className="text-xl">📚</span>
          {canvasElements.length > 0 && (
            <div className="absolute -top-2 -right-2 bg-secondary text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
              {canvasElements.length}
            </div>
          )}
        </div>
      </button>
    )}
    
    <div
      ref={canvasRef}
      className="relative w-full h-full bg-gray-50 overflow-auto print-canvas mood-board-canvas"
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onClick={handleCanvasClick}
      onWheel={handleWheel}
      style={{ 
        minHeight: '200vh',
        minWidth: '100%'
      }}
    >
      {/* Infinite Grid Pattern */}
      {showGrid && (
        <div 
          className="absolute inset-0 opacity-10 pointer-events-none print-hide"
          style={{
            backgroundImage: `
              linear-gradient(to right, #ccc 1px, transparent 1px),
              linear-gradient(to bottom, #ccc 1px, transparent 1px)
            `,
            backgroundSize: '40px 40px',
            width: '300%',
            height: '300%'
          }}
        />
      )}
      
      {/* Canvas boundary indicator */}
      <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-lg shadow-lg text-xs text-gray-600 print-hide z-50">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span>Infinite Canvas • Scroll to explore</span>
        </div>
      </div>

      {/* Canvas Elements */}
      {canvasElements.map((element) => {
        // Skip hidden elements
        if (element.hidden) return null;
        
        return (
          <CanvasElement
            key={element.id}
            element={element}
            isSelected={selectedElement === element.id}
            onSelect={setSelectedElement}
            onUpdate={updateCanvasElement}
            onDelete={deleteCanvasElement}
          />
        );
      })}

      {/* Empty State */}
      {canvasElements.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-center">
            <div className="mb-6 float-animation">
              <div className="w-24 h-24 mx-auto bg-gradient-to-br from-secondary to-accent rounded-3xl flex items-center justify-center shadow-2xl">
                <span className="text-5xl">🎨</span>
              </div>
            </div>
            <p className="text-2xl font-display font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-2">
              Your canvas awaits
            </p>
            <p className="text-sm text-gray-500 max-w-md mx-auto">
              Drag images from the library to start creating your masterpiece
            </p>
            <div className="mt-6 flex items-center justify-center gap-4 text-xs text-gray-400">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 bg-secondary rounded-full animate-pulse" />
                Drag & Drop
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 bg-accent rounded-full animate-pulse" />
                Resize & Rotate
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                Export & Share
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
    
    <CanvasControls
      onZoomIn={handleZoomIn}
      onZoomOut={handleZoomOut}
      onFitToScreen={handleFitToScreen}
      onToggleGrid={handleToggleGrid}
      onAutoArrange={handleAutoArrange}
      autoOrganize={autoOrganize}
      onToggleAutoOrganize={handleToggleAutoOrganize}
      showGrid={showGrid}
    />
    </>
  );
};

export default MoodBoardCanvas;
