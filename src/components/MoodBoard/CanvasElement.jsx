import React, { useState, useRef } from 'react';
import { Trash2, RotateCw, Maximize2 } from 'lucide-react';

const CanvasElement = ({ element, isSelected, onSelect, onUpdate, onDelete }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const dragStartPos = useRef({ x: 0, y: 0 });
  const elementRef = useRef(null);

  const handleMouseDown = (e) => {
    // Don't allow interaction if locked
    if (element.locked) {
      onSelect(element.id);
      return;
    }
    
    if (e.target.classList.contains('resize-handle')) return;
    setIsDragging(true);
    dragStartPos.current = {
      x: e.clientX - element.position.x,
      y: e.clientY - element.position.y
    };
    onSelect(element.id);
  };

  const handleMouseMove = (e) => {
    if (!isDragging || element.locked) return;
    onUpdate(element.id, {
      position: {
        x: e.clientX - dragStartPos.current.x,
        y: e.clientY - dragStartPos.current.y
      }
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleResize = (e, corner) => {
    e.stopPropagation();
    setIsResizing(true);
    
    const startX = e.clientX;
    const startY = e.clientY;
    const startWidth = element.size.width;
    const startHeight = element.size.height;
    const startPosX = element.position.x;
    const startPosY = element.position.y;

    const onMouseMove = (moveEvent) => {
      const deltaX = moveEvent.clientX - startX;
      const deltaY = moveEvent.clientY - startY;
      
      let newWidth = startWidth;
      let newHeight = startHeight;
      let newX = startPosX;
      let newY = startPosY;

      if (corner.includes('e')) {
        newWidth = Math.max(50, startWidth + deltaX);
      }
      if (corner.includes('s')) {
        newHeight = Math.max(50, startHeight + deltaY);
      }
      if (corner.includes('w')) {
        newWidth = Math.max(50, startWidth - deltaX);
        newX = startPosX + deltaX;
      }
      if (corner.includes('n')) {
        newHeight = Math.max(50, startHeight - deltaY);
        newY = startPosY + deltaY;
      }

      onUpdate(element.id, {
        size: { width: newWidth, height: newHeight },
        position: { x: newX, y: newY }
      });
    };

    const onMouseUp = () => {
      setIsResizing(false);
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseup', onMouseUp);
    };

    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', onMouseUp);
  };

  React.useEffect(() => {
    if (isDragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging]);

  const elementStyle = {
    position: 'absolute',
    left: `${element.position.x}px`,
    top: `${element.position.y}px`,
    width: `${element.size.width}px`,
    height: `${element.size.height}px`,
    transform: `rotate(${element.rotation}deg)`,
    zIndex: element.zIndex,
    cursor: isDragging ? 'grabbing' : 'grab'
  };

  return (
    <div
      ref={elementRef}
      style={elementStyle}
      onMouseDown={handleMouseDown}
      className={`group canvas-element mood-board-element ${isSelected ? 'ring-2 ring-secondary' : ''} ${element.locked ? 'cursor-not-allowed' : ''}`}
      data-canvas-element="true"
    >
      {/* Locked indicator */}
      {element.locked && (
        <div className="absolute -top-6 left-0 bg-orange-500 text-white text-xs px-2 py-1 rounded-t flex items-center gap-1">
          🔒 Locked
        </div>
      )}
    
      {element.type === 'image' && (
        <img
          src={element.url}
          alt={element.name}
          className="w-full h-full object-cover rounded-lg shadow-lg"
          draggable={false}
        />
      )}

      {element.type === 'text' && (
        <div className="w-full h-full p-4 bg-white rounded-lg shadow-lg">
          <p className="text-sm">{element.content}</p>
        </div>
      )}

      {element.type === 'color' && (
        <div
          className="w-full h-full rounded-lg shadow-lg"
          style={{ backgroundColor: element.color }}
        />
      )}

      {isSelected && (
        <>
          {/* Resize Handles */}
          <div className="resize-handle absolute -top-1 -left-1 w-3 h-3 bg-secondary rounded-full cursor-nw-resize"
               onMouseDown={(e) => handleResize(e, 'nw')} />
          <div className="resize-handle absolute -top-1 -right-1 w-3 h-3 bg-secondary rounded-full cursor-ne-resize"
               onMouseDown={(e) => handleResize(e, 'ne')} />
          <div className="resize-handle absolute -bottom-1 -left-1 w-3 h-3 bg-secondary rounded-full cursor-sw-resize"
               onMouseDown={(e) => handleResize(e, 'sw')} />
          <div className="resize-handle absolute -bottom-1 -right-1 w-3 h-3 bg-secondary rounded-full cursor-se-resize"
               onMouseDown={(e) => handleResize(e, 'se')} />

          {/* Action Buttons */}
          <div className="absolute -top-10 left-0 flex gap-2 bg-white rounded-lg shadow-lg p-1">
            <button
              onClick={() => onUpdate(element.id, { rotation: (element.rotation + 15) % 360 })}
              className="p-1.5 hover:bg-gray-100 rounded"
              title="Rotate"
            >
              <RotateCw size={14} />
            </button>
            <button
              onClick={() => onDelete(element.id)}
              className="p-1.5 hover:bg-red-50 text-red-600 rounded"
              title="Delete"
            >
              <Trash2 size={14} />
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default CanvasElement;
