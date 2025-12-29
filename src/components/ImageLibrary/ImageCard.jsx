import React, { useState } from 'react';
import { MoreVertical, Edit2, Trash2, Tag, Check } from 'lucide-react';

const ImageCard = ({ image, onEdit, onDelete, onDragStart, isSelected, onToggleSelect, selectionMode }) => {
  const [showMenu, setShowMenu] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className={`group relative bg-white rounded-xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 ${
        selectionMode ? 'cursor-pointer' : 'cursor-move'
      } ${isSelected ? 'ring-4 ring-secondary' : ''}`}
      draggable={!selectionMode}
      onDragStart={(e) => !selectionMode && onDragStart(e, image)}
      onClick={() => selectionMode && onToggleSelect(image.id)}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Selection checkbox */}
      {selectionMode && (
        <div className="absolute top-2 left-2 z-30">
          <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all ${
            isSelected 
              ? 'bg-secondary text-white' 
              : 'bg-white/90 border-2 border-gray-300'
          }`}>
            {isSelected && <Check size={16} />}
          </div>
        </div>
      )}
      
      {/* Gradient overlay on hover */}
      <div className={`absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent z-10 transition-opacity duration-300 ${isHovered ? 'opacity-100' : 'opacity-0'}`} />
      
      <div className="aspect-square overflow-hidden bg-gradient-to-br from-gray-100 to-gray-200 relative">
        <img
          src={image.url}
          alt={image.name}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          loading="lazy"
        />
        
        {/* Shimmer effect on load */}
        <div className="absolute inset-0 shimmer opacity-0 group-hover:opacity-100" />
      </div>
      
      <div className="p-3 relative z-20">
        <h3 className="font-medium text-sm text-primary truncate group-hover:text-secondary transition-colors">
          {image.name}
        </h3>
        <div className="flex items-center justify-between mt-2">
          <span className="text-xs text-white bg-gradient-to-r from-secondary to-accent px-3 py-1 rounded-full shadow-sm">
            {image.category}
          </span>
          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
            ❤️ {image.usageCount || 0}
          </span>
        </div>
        
        {image.tags && image.tags.length > 0 && (
          <div className="flex items-center gap-1 mt-2 flex-wrap">
            <Tag size={12} className="text-gray-400" />
            {image.tags.slice(0, 2).map((tag, i) => (
              <span key={i} className="text-xs text-gray-500">
                {tag}
              </span>
            ))}
            {image.tags.length > 2 && (
              <span className="text-xs text-gray-400">+{image.tags.length - 2}</span>
            )}
          </div>
        )}
      </div>

      {!selectionMode && (
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-20">
          <button
            onClick={(e) => { e.stopPropagation(); setShowMenu(!showMenu); }}
            className="p-2 bg-white rounded-lg shadow-lg hover:bg-gray-50"
          >
            <MoreVertical size={16} />
          </button>
        
          {showMenu && (
            <div className="absolute right-0 mt-2 w-40 bg-white rounded-lg shadow-xl border z-30">
              <button
                onClick={(e) => { e.stopPropagation(); onEdit(image); setShowMenu(false); }}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50"
              >
                <Edit2 size={14} /> Edit
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); onDelete(image); setShowMenu(false); }}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
              >
                <Trash2 size={14} /> Delete
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ImageCard;
