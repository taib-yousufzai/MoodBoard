import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import MoodBoardHeader from './components/MoodBoard/MoodBoardHeader';
import MoodBoardCanvas from './components/MoodBoard/MoodBoardCanvas';
import ImageLibrary from './components/ImageLibrary/ImageLibrary';
import Sidebar from './components/Layout/Sidebar';
import AutoGenerator from './components/AutoGenerator/AutoGenerator';
import useMoodBoardStore from './store/useMoodBoardStore';

function App() {
  const { isLibraryOpen, toggleLibrary } = useMoodBoardStore();

  return (
    <Router>
      <Routes>
        {/* Auto Generator is now the default */}
        <Route path="/" element={<AutoGenerator />} />

        {/* Manual Editor Mode */}
        <Route path="/editor" element={<EditorApp isLibraryOpen={isLibraryOpen} toggleLibrary={toggleLibrary} />} />

        {/* Legacy routes */}
        <Route path="/view/:boardId" element={<ViewOnlyBoard />} />

        {/* Redirect any unknown routes to auto generator */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

const EditorApp = ({ isLibraryOpen, toggleLibrary }) => {
  return (
    <div className="h-screen flex flex-col overflow-hidden">
      <MoodBoardHeader onToggleLibrary={toggleLibrary} />

      <div className="flex-1 flex overflow-hidden">
        {/* Image Library */}
        {isLibraryOpen && (
          <div className="w-96 flex-shrink-0">
            <ImageLibrary />
          </div>
        )}

        {/* Main Canvas */}
        <div className="flex-1 overflow-auto mood-board-canvas">
          <MoodBoardCanvas />
        </div>

        {/* Right Sidebar */}
        <Sidebar />
      </div>
    </div>
  );
};

const ViewOnlyBoard = () => {
  // This would fetch and display a read-only version of the mood board
  return (
    <div className="h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <h1 className="text-3xl font-display font-bold text-primary mb-4">
          View-Only Mood Board
        </h1>
        <p className="text-gray-600">
          This feature displays a read-only version of the mood board for clients.
        </p>
      </div>
    </div>
  );
};

export default App;

