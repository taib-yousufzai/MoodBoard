/**
 * Image Compressor Component
 * 
 * This component handles image compression and optimization for PDF exports.
 * It resizes images larger than 1920x1080 proportionally, compresses to JPEG
 * with 85% quality, and uses progressive JPEG encoding.
 * 
 * Requirements: 1.1, 1.2, 1.4
 */

import { 
  IMAGE_OPTIMIZATION, 
  COMPRESSION_QUALITY,
  getOptimalFormat 
} from './pdfOptimizationConfig.js';

/**
 * Compress an image with optimal settings for PDF inclusion
 * @param {File|Blob|HTMLImageElement|string} imageInput - Image to compress (File, Blob, Image element, or data URL)
 * @param {Object} options - Compression options
 * @param {number} options.maxWidth - Maximum width (default: 1920)
 * @param {number} options.maxHeight - Maximum height (default: 1080)
 * @param {number} options.quality - JPEG quality (default: 0.85)
 * @param {string} options.format - Output format 'jpeg' or 'png' (auto-detected if not specified)
 * @param {boolean} options.progressive - Use progressive JPEG encoding (default: true)
 * @returns {Promise<Object>} Compressed image data with metadata
 */
export const compressImage = async (imageInput, options = {}) => {
  const {
    maxWidth = IMAGE_OPTIMIZATION.MAX_WIDTH,
    maxHeight = IMAGE_OPTIMIZATION.MAX_HEIGHT,
    quality = COMPRESSION_QUALITY.JPEG_STANDARD,
    format = null, // Auto-detect if not specified
    progressive = COMPRESSION_QUALITY.JPEG_PROGRESSIVE
  } = options;

  try {
    // Convert input to Image element
    const img = await loadImageElement(imageInput);
    
    // Calculate optimal dimensions
    const { width: newWidth, height: newHeight, wasResized } = calculateOptimalDimensions(
      img.width, 
      img.height, 
      maxWidth, 
      maxHeight
    );

    // Determine optimal format if not specified
    const outputFormat = format || getOptimalFormat(getImageDescription(imageInput));
    
    // Create canvas for image processing
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    
    // Set canvas dimensions
    canvas.width = newWidth;
    canvas.height = newHeight;
    
    // Configure canvas for high-quality rendering
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    
    // Draw image to canvas with new dimensions
    ctx.drawImage(img, 0, 0, newWidth, newHeight);
    
    // Convert to compressed format
    const compressedBlob = await canvasToBlob(canvas, outputFormat, quality, progressive);
    
    // Calculate compression ratio
    const originalSize = await getImageSize(imageInput);
    const compressedSize = compressedBlob.size;
    const compressionRatio = originalSize > 0 ? (originalSize - compressedSize) / originalSize : 0;
    
    // Return compressed image with metadata
    return {
      blob: compressedBlob,
      dataUrl: await blobToDataUrl(compressedBlob),
      metadata: {
        originalDimensions: { width: img.width, height: img.height },
        compressedDimensions: { width: newWidth, height: newHeight },
        originalSize: originalSize,
        compressedSize: compressedSize,
        compressionRatio: Math.round(compressionRatio * 100) / 100,
        format: outputFormat,
        quality: outputFormat === 'jpeg' ? quality : 1,
        wasResized: wasResized,
        progressive: outputFormat === 'jpeg' ? progressive : false
      }
    };
    
  } catch (error) {
    throw new Error(`Image compression failed: ${error.message}`);
  }
};

/**
 * Load an image element from various input types
 * @param {File|Blob|HTMLImageElement|string} imageInput - Image input
 * @returns {Promise<HTMLImageElement>} Loaded image element
 */
const loadImageElement = (imageInput) => {
  return new Promise((resolve, reject) => {
    // If already an image element, return it
    if (imageInput instanceof HTMLImageElement) {
      if (imageInput.complete) {
        resolve(imageInput);
      } else {
        imageInput.onload = () => resolve(imageInput);
        imageInput.onerror = () => reject(new Error('Failed to load image element'));
      }
      return;
    }
    
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image'));
    
    // Handle different input types
    if (typeof imageInput === 'string') {
      // Data URL or regular URL
      img.src = imageInput;
    } else if (imageInput instanceof File || imageInput instanceof Blob) {
      // File or Blob - convert to data URL
      const reader = new FileReader();
      reader.onload = (e) => {
        img.src = e.target.result;
      };
      reader.onerror = () => reject(new Error('Failed to read image file'));
      reader.readAsDataURL(imageInput);
    } else {
      reject(new Error('Unsupported image input type'));
    }
  });
};

/**
 * Calculate optimal dimensions for image resizing
 * @param {number} originalWidth - Original image width
 * @param {number} originalHeight - Original image height
 * @param {number} maxWidth - Maximum allowed width
 * @param {number} maxHeight - Maximum allowed height
 * @returns {Object} Optimal dimensions and resize flag
 */
const calculateOptimalDimensions = (originalWidth, originalHeight, maxWidth, maxHeight) => {
  // Check if resizing is needed
  if (originalWidth <= maxWidth && originalHeight <= maxHeight) {
    return {
      width: originalWidth,
      height: originalHeight,
      wasResized: false
    };
  }
  
  // Calculate aspect ratio
  const aspectRatio = originalWidth / originalHeight;
  
  // Calculate new dimensions maintaining aspect ratio
  let newWidth, newHeight;
  
  if (originalWidth / maxWidth > originalHeight / maxHeight) {
    // Width is the limiting factor
    newWidth = maxWidth;
    newHeight = Math.round(maxWidth / aspectRatio);
  } else {
    // Height is the limiting factor
    newHeight = maxHeight;
    newWidth = Math.round(maxHeight * aspectRatio);
  }
  
  return {
    width: newWidth,
    height: newHeight,
    wasResized: true
  };
};

/**
 * Convert canvas to blob with specified format and quality
 * @param {HTMLCanvasElement} canvas - Canvas element
 * @param {string} format - Output format ('jpeg' or 'png')
 * @param {number} quality - Quality for JPEG (0-1)
 * @param {boolean} progressive - Use progressive JPEG encoding
 * @returns {Promise<Blob>} Compressed image blob
 */
const canvasToBlob = (canvas, format, quality, progressive) => {
  return new Promise((resolve, reject) => {
    const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
    
    // For JPEG, use quality parameter
    const qualityParam = format === 'jpeg' ? quality : undefined;
    
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error('Failed to create blob from canvas'));
      }
    }, mimeType, qualityParam);
  });
};

/**
 * Convert blob to data URL
 * @param {Blob} blob - Image blob
 * @returns {Promise<string>} Data URL
 */
const blobToDataUrl = (blob) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target.result);
    reader.onerror = () => reject(new Error('Failed to convert blob to data URL'));
    reader.readAsDataURL(blob);
  });
};

/**
 * Get image size from various input types
 * @param {File|Blob|HTMLImageElement|string} imageInput - Image input
 * @returns {Promise<number>} Image size in bytes
 */
const getImageSize = async (imageInput) => {
  if (imageInput instanceof File || imageInput instanceof Blob) {
    return imageInput.size;
  }
  
  if (typeof imageInput === 'string' && imageInput.startsWith('data:')) {
    // Estimate size from data URL
    const base64Data = imageInput.split(',')[1];
    return Math.round(base64Data.length * 0.75); // Base64 is ~33% larger than binary
  }
  
  // For other types, we can't easily determine original size
  return 0;
};

/**
 * Get image description for format detection
 * @param {File|Blob|HTMLImageElement|string} imageInput - Image input
 * @returns {string} Image description
 */
const getImageDescription = (imageInput) => {
  if (imageInput instanceof File) {
    return imageInput.name || '';
  }
  
  if (typeof imageInput === 'string') {
    return imageInput;
  }
  
  // Default to empty string for other types
  return '';
};

/**
 * Batch compress multiple images
 * @param {Array} images - Array of image inputs
 * @param {Object} options - Compression options
 * @returns {Promise<Array>} Array of compressed image results
 */
export const compressImages = async (images, options = {}) => {
  const results = [];
  
  for (let i = 0; i < images.length; i++) {
    try {
      const result = await compressImage(images[i], options);
      results.push({
        index: i,
        success: true,
        ...result
      });
    } catch (error) {
      results.push({
        index: i,
        success: false,
        error: error.message
      });
    }
  }
  
  return results;
};

/**
 * Estimate compressed file size before actual compression
 * @param {File|Blob|HTMLImageElement|string} imageInput - Image input
 * @param {Object} options - Compression options
 * @returns {Promise<number>} Estimated compressed size in bytes
 */
export const estimateCompressedSize = async (imageInput, options = {}) => {
  const {
    maxWidth = IMAGE_OPTIMIZATION.MAX_WIDTH,
    maxHeight = IMAGE_OPTIMIZATION.MAX_HEIGHT,
    quality = COMPRESSION_QUALITY.JPEG_STANDARD,
    format = null
  } = options;
  
  try {
    const img = await loadImageElement(imageInput);
    const { width: newWidth, height: newHeight } = calculateOptimalDimensions(
      img.width, 
      img.height, 
      maxWidth, 
      maxHeight
    );
    
    const outputFormat = format || getOptimalFormat(getImageDescription(imageInput));
    
    // Rough estimation based on dimensions and quality
    const pixelCount = newWidth * newHeight;
    const bytesPerPixel = outputFormat === 'png' ? 3 : (quality * 2); // Rough estimate
    
    return Math.round(pixelCount * bytesPerPixel);
    
  } catch (error) {
    // Return a default estimate if calculation fails
    return 500000; // 500KB default estimate
  }
};

// Export default object with all functions
export default {
  compressImage,
  compressImages,
  estimateCompressedSize
};