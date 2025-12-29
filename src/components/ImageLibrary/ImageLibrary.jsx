import React, { useState, useEffect } from 'react';
import { Search, Upload, Filter, X, FolderOpen, CheckSquare, Square, Plus } from 'lucide-react';
import useMoodBoardStore from '../../store/useMoodBoardStore';
import { useFirebase } from '../../hooks/useFirebase';
import { useLocalImages } from '../../hooks/useLocalImages';
import ImageCard from './ImageCard';
import ImageUpload from './ImageUpload';
import PinterestBrowser from '../Pinterest/PinterestBrowser';
import Modal from '../Shared/Modal';
import Button from '../Shared/Button';
import Input from '../Shared/Input';
import Select from '../Shared/Select';
import { IMAGE_CATEGORIES, SORT_OPTIONS } from '../../utils/constants';

const ImageLibrary = () => {
  const {
    filteredImages,
    categoryFilter,
    searchQuery,
    sortBy,
    selectedImages,
    setCategoryFilter,
    setSearchQuery,
    setSortBy,
    setImages,
    addImage,
    addImages,
    deleteImage: deleteImageFromStore,
    incrementImageUsage,
    toggleImageSelection,
    selectAllImages,
    clearImageSelection,
    addSelectedImagesToCanvas
  } = useMoodBoardStore();

  const { uploadImage, fetchImages, deleteImage, loading: firebaseLoading } = useFirebase();
  const { loading: localLoading, error: localError } = useLocalImages();
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [selectionMode, setSelectionMode] = useState(false);
  const [showPinterestBrowser, setShowPinterestBrowser] = useState(false);

  const loading = localLoading;

  const handleUpload = async (file, metadata) => {
    try {
      const newImage = await uploadImage(file, metadata);
      addImage(newImage);
    } catch (error) {
      throw error;
    }
  };

  const handleDelete = async (image) => {
    try {
      await deleteImage(image.id, image.storagePath);
      deleteImageFromStore(image.id);
      setShowDeleteConfirm(null);
    } catch (error) {
      console.error('Failed to delete image:', error);
    }
  };

  const handleDragStart = (e, image) => {
    e.dataTransfer.setData('image', JSON.stringify(image));
    incrementImageUsage(image.id);
  };

  const handleBulkUpload = async (files) => {
    const uploadedImages = [];
    for (const file of files) {
      try {
        const metadata = {
          name: file.name.split('.')[0],
          category: 'Uncategorized',
          tags: [],
          uploadedBy: 'Current User'
        };
        const newImage = await uploadImage(file, metadata);
        uploadedImages.push(newImage);
      } catch (error) {
        console.error(`Failed to upload ${file.name}:`, error);
      }
    }
    addImages(uploadedImages);
  };

  const handleAddSelectedToCanvas = () => {
    addSelectedImagesToCanvas();
    setSelectionMode(false);
  };

  const toggleSelectionMode = () => {
    setSelectionMode(!selectionMode);
    if (selectionMode) {
      clearImageSelection();
    }
  };

  return (
    <div className="h-full flex flex-col bg-gradient-to-b from-white to-gray-50 border-r border-gray-200 shadow-lg">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 bg-white/50 backdrop-blur-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-display font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Image Library
            </h2>
            <div className="flex items-center gap-2 mt-1">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <p className="text-xs text-gray-600 font-medium">
                {filteredImages.length} images {selectedImages.length > 0 && `• ${selectedImages.length} selected`}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setShowPinterestBrowser(true)}
              className="shadow-lg hover:shadow-xl transition-shadow"
            >
              <span className="text-base">📌</span>
            </Button>
            <Button
              size="sm"
              variant={selectionMode ? 'primary' : 'secondary'}
              icon={selectionMode ? <CheckSquare size={16} /> : <Square size={16} />}
              onClick={toggleSelectionMode}
              className="shadow-lg hover:shadow-xl transition-shadow"
            >
              {selectionMode ? 'Done' : 'Select'}
            </Button>
            <Button
              size="sm"
              icon={<Upload size={16} />}
              onClick={() => setShowUploadModal(true)}
              className="shadow-lg hover:shadow-xl transition-shadow"
            >
              Upload
            </Button>
          </div>
        </div>

        {/* Bulk Actions Bar */}
        {selectionMode && (
          <div className="mb-4 p-3 bg-secondary/10 rounded-lg border border-secondary/20">
            <div className="flex items-center justify-between">
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={selectAllImages}
                >
                  Select All
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={clearImageSelection}
                >
                  Clear
                </Button>
              </div>
              {selectedImages.length > 0 && (
                <Button
                  size="sm"
                  icon={<Plus size={16} />}
                  onClick={handleAddSelectedToCanvas}
                >
                  Add {selectedImages.length} to Canvas
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Search */}
        <div className="relative mb-3">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search images..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary"
          />
        </div>

        {/* Filters */}
        <div className="space-y-2">
          <Select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            options={[
              { value: 'all', label: 'All Categories' },
              ...IMAGE_CATEGORIES.map(cat => ({ value: cat, label: cat }))
            ]}
          />
          <Select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            options={SORT_OPTIONS}
          />
        </div>
      </div>

      {/* Image Grid */}
      <div className="flex-1 overflow-y-auto p-4">
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-secondary mb-4"></div>
            <p className="text-gray-500">Loading images from local folders...</p>
          </div>
        ) : localError ? (
          <div className="text-center py-12">
            <p className="text-red-500 mb-4">Failed to load images</p>
            <p className="text-sm text-gray-500">{localError}</p>
          </div>
        ) : filteredImages.length === 0 ? (
          <div className="text-center py-12">
            <FolderOpen size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500 mb-2">No images found</p>
            <p className="text-sm text-gray-400">Try adjusting your filters or search</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {filteredImages.map((image) => (
              <ImageCard
                key={image.id}
                image={image}
                onEdit={() => {}}
                onDelete={(img) => setShowDeleteConfirm(img)}
                onDragStart={handleDragStart}
                isSelected={selectedImages.includes(image.id)}
                onToggleSelect={toggleImageSelection}
                selectionMode={selectionMode}
              />
            ))}
          </div>
        )}
      </div>

      {/* Upload Modal */}
      <Modal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        title="Upload Images"
        size="md"
      >
        <ImageUpload
          onUpload={handleUpload}
          onBulkUpload={handleBulkUpload}
          onClose={() => setShowUploadModal(false)}
        />
      </Modal>

      {/* Delete Confirmation */}
      {showDeleteConfirm && (
        <Modal
          isOpen={true}
          onClose={() => setShowDeleteConfirm(null)}
          title="Delete Image"
          size="sm"
        >
          <div className="space-y-4">
            <p className="text-gray-600">
              Are you sure you want to delete "{showDeleteConfirm.name}"? This action cannot be undone.
            </p>
            <div className="flex gap-3 justify-end">
              <Button variant="secondary" onClick={() => setShowDeleteConfirm(null)}>
                Cancel
              </Button>
              <Button variant="danger" onClick={() => handleDelete(showDeleteConfirm)}>
                Delete
              </Button>
            </div>
          </div>
        </Modal>
      )}

      {/* Pinterest Browser */}
      {showPinterestBrowser && (
        <PinterestBrowser onClose={() => setShowPinterestBrowser(false)} />
      )}
    </div>
  );
};

export default ImageLibrary;
