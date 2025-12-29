import React, { useState } from 'react';
import { Upload, X, FileImage } from 'lucide-react';
import Button from '../Shared/Button';
import Input from '../Shared/Input';
import Select from '../Shared/Select';
import { IMAGE_CATEGORIES } from '../../utils/constants';
import { validateImage } from '../../utils/imageUtils';

const ImageUpload = ({ onUpload, onBulkUpload, onClose }) => {
  const [file, setFile] = useState(null);
  const [files, setFiles] = useState([]);
  const [preview, setPreview] = useState(null);
  const [uploadMode, setUploadMode] = useState('single'); // 'single' or 'bulk'
  const [metadata, setMetadata] = useState({
    name: '',
    category: '',
    tags: '',
    uploadedBy: 'Current User'
  });
  const [errors, setErrors] = useState([]);
  const [uploading, setUploading] = useState(false);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    const validationErrors = validateImage(selectedFile);
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    setFile(selectedFile);
    setErrors([]);
    setMetadata(prev => ({ ...prev, name: selectedFile.name.split('.')[0] }));

    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result);
    reader.readAsDataURL(selectedFile);
  };

  const handleBulkFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    if (selectedFiles.length === 0) return;

    const validFiles = [];
    const validationErrors = [];

    selectedFiles.forEach(file => {
      const errors = validateImage(file);
      if (errors.length === 0) {
        validFiles.push(file);
      } else {
        validationErrors.push(`${file.name}: ${errors.join(', ')}`);
      }
    });

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
    } else {
      setErrors([]);
    }

    setFiles(validFiles);
  };

  const removeFile = (index) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (uploadMode === 'single') {
      if (!file || !metadata.category) {
        setErrors(['Please select a file and category']);
        return;
      }

      setUploading(true);
      try {
        const tags = metadata.tags.split(',').map(tag => tag.trim()).filter(Boolean);
        await onUpload(file, { ...metadata, tags });
        onClose();
      } catch (error) {
        setErrors([error.message]);
      } finally {
        setUploading(false);
      }
    } else {
      if (files.length === 0) {
        setErrors(['Please select at least one file']);
        return;
      }

      setUploading(true);
      try {
        await onBulkUpload(files);
        onClose();
      } catch (error) {
        setErrors([error.message]);
      } finally {
        setUploading(false);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {errors.length > 0 && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg max-h-32 overflow-y-auto">
          {errors.map((error, i) => (
            <p key={i} className="text-sm text-red-600">{error}</p>
          ))}
        </div>
      )}

      {/* Upload Mode Toggle */}
      <div className="flex gap-2 p-1 bg-gray-100 rounded-lg">
        <button
          type="button"
          onClick={() => setUploadMode('single')}
          className={`flex-1 py-2 px-4 rounded-md transition-all ${
            uploadMode === 'single'
              ? 'bg-white shadow-md text-primary font-medium'
              : 'text-gray-600 hover:text-primary'
          }`}
        >
          <Upload size={16} className="inline mr-2" />
          Single Image
        </button>
        <button
          type="button"
          onClick={() => setUploadMode('bulk')}
          className={`flex-1 py-2 px-4 rounded-md transition-all ${
            uploadMode === 'bulk'
              ? 'bg-white shadow-md text-primary font-medium'
              : 'text-gray-600 hover:text-primary'
          }`}
        >
          <FileImage size={16} className="inline mr-2" />
          Bulk Upload
        </button>
      </div>

      {uploadMode === 'single' ? (
        <>
          {/* Single Upload */}
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-secondary transition-colors">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
              id="file-upload"
            />
            <label htmlFor="file-upload" className="cursor-pointer">
              {preview ? (
                <div className="relative">
                  <img src={preview} alt="Preview" className="max-h-64 mx-auto rounded-lg" />
                  <button
                    type="button"
                    onClick={() => { setFile(null); setPreview(null); }}
                    className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-lg hover:bg-gray-100"
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <Upload size={48} className="mx-auto text-gray-400" />
                  <div>
                    <p className="text-lg font-medium text-primary">Click to upload image</p>
                    <p className="text-sm text-gray-500 mt-1">JPG, PNG, or WEBP (max 10MB)</p>
                  </div>
                </div>
              )}
            </label>
          </div>

          <Input
            label="Image Name"
            value={metadata.name}
            onChange={(e) => setMetadata({ ...metadata, name: e.target.value })}
            placeholder="Enter image name"
            required
          />

          <Select
            label="Category"
            value={metadata.category}
            onChange={(e) => setMetadata({ ...metadata, category: e.target.value })}
            options={IMAGE_CATEGORIES.map(cat => ({ value: cat, label: cat }))}
            placeholder="Select category"
            required
          />

          <Input
            label="Tags"
            value={metadata.tags}
            onChange={(e) => setMetadata({ ...metadata, tags: e.target.value })}
            placeholder="Enter tags separated by commas"
          />
        </>
      ) : (
        <>
          {/* Bulk Upload */}
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-secondary transition-colors">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleBulkFileChange}
              className="hidden"
              id="bulk-file-upload"
              multiple
            />
            <label htmlFor="bulk-file-upload" className="cursor-pointer">
              {files.length > 0 ? (
                <div className="space-y-4">
                  <FileImage size={48} className="mx-auto text-secondary" />
                  <div>
                    <p className="text-lg font-medium text-primary">{files.length} files selected</p>
                    <p className="text-sm text-gray-500 mt-1">Click to change selection</p>
                  </div>
                  <div className="max-h-40 overflow-y-auto">
                    <div className="grid grid-cols-1 gap-2 text-left">
                      {files.map((file, i) => (
                        <div key={i} className="flex items-center justify-between text-xs text-gray-600 bg-gray-50 px-3 py-2 rounded group hover:bg-gray-100">
                          <span className="truncate flex-1">{file.name}</span>
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); removeFile(i); }}
                            className="ml-2 p-1 hover:bg-red-100 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            <X size={14} className="text-red-600" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <FileImage size={48} className="mx-auto text-gray-400" />
                  <div>
                    <p className="text-lg font-medium text-primary">Click to select multiple images</p>
                    <p className="text-sm text-gray-500 mt-1">JPG, PNG, or WEBP (max 10MB each)</p>
                  </div>
                </div>
              )}
            </label>
          </div>

          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-800">
              <strong>💡 Bulk Upload:</strong> Images will be automatically categorized as "Uncategorized". 
              You can edit them individually after upload.
            </p>
          </div>
        </>
      )}

      <div className="flex gap-3 justify-end">
        <Button variant="secondary" onClick={onClose} type="button">
          Cancel
        </Button>
        <Button 
          type="submit" 
          disabled={uploading || (uploadMode === 'single' ? !file : files.length === 0)}
        >
          {uploading 
            ? `Uploading${uploadMode === 'bulk' ? ` ${files.length} files...` : '...'}` 
            : `Upload ${uploadMode === 'bulk' ? `${files.length} Images` : 'Image'}`
          }
        </Button>
      </div>
    </form>
  );
};

export default ImageUpload;
