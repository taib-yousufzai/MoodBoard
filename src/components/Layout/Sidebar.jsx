import React from 'react';
import ColorPalette from '../ColorPalette/ColorPalette';
import NotesPanel from '../MoodBoard/NotesPanel';

const Sidebar = () => {
  return (
    <aside className="w-80 bg-gradient-to-b from-gray-50 to-white border-l border-gray-200 overflow-y-auto scrollbar-custom shadow-lg">
      <div className="p-4 space-y-4">
        <div className="transform hover:scale-[1.02] transition-transform duration-300">
          <ColorPalette />
        </div>
        <div className="transform hover:scale-[1.02] transition-transform duration-300">
          <NotesPanel />
        </div>
        
        {/* Quick Tips */}
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-100">
          <h4 className="font-semibold text-sm text-blue-900 mb-2 flex items-center gap-2">
            💡 Quick Tips
          </h4>
          <ul className="text-xs text-blue-700 space-y-1">
            <li>• Drag images from library</li>
            <li>• Click corners to resize</li>
            <li>• Use rotate button to adjust</li>
            <li>• Add colors for schemes</li>
          </ul>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
