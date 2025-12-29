/**
 * Quality Controller Component
 * 
 * Manages compression vs quality trade-offs for PDF optimization.
 * Implements smart quality control based on element count and estimated file size.
 * 
 * Requirements: 4.1, 4.2, 4.3, 4.4
 */

import {
  DPI_SETTINGS,
  SCALE_SETTINGS,
  COMPRESSION_QUALITY,
  FILE_SIZE_LIMITS,
  IMAGE_OPTIMIZATION,
  CONTENT_TYPE_PATTERNS,
  QUALITY_THRESHOLDS,
  OPTIMIZATION_PRESETS
} from './pdfOptimizationConfig.js';

/**
 * Determine optimal settings based on element count and estimated file size
 * Implements automatic quality reduction for large files (Requirements 4.1, 4.2)
 * 
 * @param {number} elementCount - Number of elements to export
 * @param {number} estimatedSizeMB - Estimated file size in MB (optional)
 * @returns {Object} Optimal settings object with dpi, scale, jpegQuality, format
 */
export const determineOptimalSettings = (elementCount, estimatedSizeMB = 0) => {
  // Input validation
  if (typeof elementCount !== 'number' || elementCount < 0) {
    throw new Error('Element count must be a non-negative number');
  }
  
  if (typeof estimatedSizeMB !== 'number' || estimatedSizeMB < 0) {
    throw new Error('Estimated size must be a non-negative number');
  }

  // Start with balanced preset as baseline
  let settings = { ...OPTIMIZATION_PRESETS.BALANCED };
  
  // Automatic quality reduction based on element count (Requirement 4.1)
  if (elementCount > QUALITY_THRESHOLDS.ELEMENT_COUNT_VERY_HIGH) {
    // Very high element count - use fast sharing preset for maximum compression
    settings = { ...OPTIMIZATION_PRESETS.FAST_SHARING };
  } else if (elementCount > QUALITY_THRESHOLDS.ELEMENT_COUNT_HIGH) {
    // High element count - reduce quality slightly
    settings.jpegQuality = Math.max(0.75, settings.jpegQuality - 0.05);
    settings.dpi = DPI_SETTINGS.STANDARD; // Ensure standard DPI
  }
  
  // Progressive compression activation for many images (Requirement 4.2)
  if (elementCount > IMAGE_OPTIMIZATION.PROGRESSIVE_THRESHOLD) {
    settings.useProgressiveCompression = true;
    settings.jpegQuality = Math.max(0.80, settings.jpegQuality - 0.05);
  }
  
  // Automatic quality reduction based on estimated size (Requirement 4.1)
  if (estimatedSizeMB > QUALITY_THRESHOLDS.ESTIMATED_SIZE_CRITICAL) {
    // Critical size - use fast sharing preset
    settings = { ...OPTIMIZATION_PRESETS.FAST_SHARING };
    settings.useProgressiveCompression = true;
  } else if (estimatedSizeMB > FILE_SIZE_LIMITS.AUTO_REDUCE_THRESHOLD_MB) {
    // Above auto-reduce threshold - reduce quality
    settings.jpegQuality = Math.max(0.75, settings.jpegQuality - 0.10);
    settings.dpi = DPI_SETTINGS.STANDARD;
  } else if (estimatedSizeMB > QUALITY_THRESHOLDS.ESTIMATED_SIZE_WARNING) {
    // Above warning threshold - slight quality reduction
    settings.jpegQuality = Math.max(0.80, settings.jpegQuality - 0.05);
  }
  
  // Ensure DPI limits are enforced
  settings.dpi = Math.min(settings.dpi, DPI_SETTINGS.HIGH);
  
  // Ensure scale factor consistency
  settings.scale = SCALE_SETTINGS.STANDARD;
  
  // Add metadata about the optimization decisions
  settings.optimizationReason = [];
  
  if (elementCount > QUALITY_THRESHOLDS.ELEMENT_COUNT_VERY_HIGH) {
    settings.optimizationReason.push(`High element count (${elementCount})`);
  }
  
  if (estimatedSizeMB > FILE_SIZE_LIMITS.AUTO_REDUCE_THRESHOLD_MB) {
    settings.optimizationReason.push(`Large estimated size (${estimatedSizeMB}MB)`);
  }
  
  if (elementCount > IMAGE_OPTIMIZATION.PROGRESSIVE_THRESHOLD) {
    settings.optimizationReason.push('Progressive compression enabled');
  }
  
  return settings;
};

/**
 * Detect content type based on image analysis and metadata
 * Used for format selection between PNG and JPEG (Requirements 4.3, 4.4)
 * 
 * @param {string} contentDescription - Description of the content (filename, alt text, etc.)
 * @param {HTMLImageElement|null} imageElement - Optional image element for analysis
 * @returns {string} 'png' or 'jpeg'
 */
export const detectContentType = (contentDescription = '', imageElement = null) => {
  const description = contentDescription.toLowerCase();
  
  // Check for text/line art indicators (Requirement 4.3)
  const hasTextIndicators = CONTENT_TYPE_PATTERNS.TEXT_INDICATORS.some(
    indicator => description.includes(indicator)
  );
  
  const hasLineArtIndicators = CONTENT_TYPE_PATTERNS.LINE_ART_INDICATORS.some(
    indicator => description.includes(indicator)
  );
  
  if (hasTextIndicators || hasLineArtIndicators) {
    return 'png';
  }
  
  // Check for photo indicators (Requirement 4.4)
  const hasPhotoIndicators = CONTENT_TYPE_PATTERNS.PHOTO_INDICATORS.some(
    indicator => description.includes(indicator)
  );
  
  if (hasPhotoIndicators) {
    return 'jpeg';
  }
  
  // Advanced image analysis if image element is provided
  if (imageElement && imageElement.complete) {
    try {
      // Create a small canvas to analyze the image
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      // Use a small sample size for analysis
      const sampleSize = 32;
      canvas.width = sampleSize;
      canvas.height = sampleSize;
      
      // Draw the image scaled down
      ctx.drawImage(imageElement, 0, 0, sampleSize, sampleSize);
      
      // Get image data for analysis
      const imageData = ctx.getImageData(0, 0, sampleSize, sampleSize);
      const data = imageData.data;
      
      // Analyze color complexity
      let uniqueColors = new Set();
      let hasTransparency = false;
      
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const a = data[i + 3];
        
        if (a < 255) {
          hasTransparency = true;
        }
        
        // Create color key (reduce precision for better grouping)
        const colorKey = `${Math.floor(r/16)}-${Math.floor(g/16)}-${Math.floor(b/16)}`;
        uniqueColors.add(colorKey);
      }
      
      // If image has transparency, use PNG
      if (hasTransparency) {
        return 'png';
      }
      
      // If image has few colors (likely line art/graphics), use PNG
      if (uniqueColors.size < 64) {
        return 'png';
      }
      
      // If image has many colors (likely photograph), use JPEG
      if (uniqueColors.size > 200) {
        return 'jpeg';
      }
      
    } catch (error) {
      console.warn('Image analysis failed, using fallback detection:', error);
    }
  }
  
  // Default to JPEG for unknown content (better compression for most cases)
  return 'jpeg';
};

/**
 * Determine optimal format based on content analysis
 * Combines content description and image analysis (Requirements 4.3, 4.4)
 * 
 * @param {Object} elementData - Element data with content information
 * @returns {string} 'png' or 'jpeg'
 */
export const determineOptimalFormat = (elementData) => {
  if (!elementData) {
    return 'jpeg'; // Default fallback
  }
  
  // Gather content description from multiple sources
  const contentParts = [
    elementData.name || '',
    elementData.alt || '',
    elementData.url || '',
    elementData.filename || ''
  ].filter(Boolean);
  
  const contentDescription = contentParts.join(' ');
  
  // Get image element if available
  const imageElement = elementData.element?.querySelector('img') || elementData.imageElement || null;
  
  return detectContentType(contentDescription, imageElement);
};

/**
 * Calculate estimated file size based on settings and element data
 * 
 * @param {number} elementCount - Number of elements
 * @param {Object} settings - Optimization settings
 * @param {Array} elementData - Optional array of element data for more accurate estimation
 * @returns {number} Estimated file size in MB
 */
export const calculateEstimatedFileSize = (elementCount, settings, elementData = null) => {
  // Base size calculation (rough estimate)
  let baseSize = elementCount * 0.3; // 0.3MB per element baseline
  
  // Adjust for quality settings
  const qualityMultiplier = settings.jpegQuality || COMPRESSION_QUALITY.JPEG_STANDARD;
  const dpiMultiplier = (settings.dpi || DPI_SETTINGS.STANDARD) / DPI_SETTINGS.STANDARD;
  const scaleMultiplier = (settings.scale || SCALE_SETTINGS.STANDARD) / SCALE_SETTINGS.STANDARD;
  
  // Apply multipliers
  let estimatedSize = baseSize * qualityMultiplier * dpiMultiplier * scaleMultiplier;
  
  // Adjust for progressive compression
  if (settings.useProgressiveCompression) {
    estimatedSize *= 0.85; // Progressive compression typically reduces size by ~15%
  }
  
  // If we have detailed element data, make more accurate estimates
  if (elementData && Array.isArray(elementData)) {
    let totalPixels = 0;
    let pngCount = 0;
    let jpegCount = 0;
    
    elementData.forEach(element => {
      const width = element.size?.width || element.width || 200;
      const height = element.size?.height || element.height || 200;
      totalPixels += width * height;
      
      const format = determineOptimalFormat(element);
      if (format === 'png') {
        pngCount++;
      } else {
        jpegCount++;
      }
    });
    
    // More accurate calculation based on pixel count and format distribution
    const avgPixelsPerElement = totalPixels / elementData.length;
    const pixelSizeMultiplier = Math.sqrt(avgPixelsPerElement / (200 * 200)); // Normalize to 200x200 baseline
    
    // PNG files are typically larger than JPEG
    const formatMultiplier = (pngCount * 1.5 + jpegCount * 1.0) / elementData.length;
    
    estimatedSize = estimatedSize * pixelSizeMultiplier * formatMultiplier;
  }
  
  return Math.round(estimatedSize * 100) / 100; // Round to 2 decimal places
};

/**
 * Get quality recommendation based on use case
 * 
 * @param {string} useCase - Use case: 'sharing', 'printing', 'archival'
 * @param {number} elementCount - Number of elements
 * @returns {Object} Recommended settings
 */
export const getQualityRecommendation = (useCase, elementCount) => {
  switch (useCase.toLowerCase()) {
    case 'sharing':
    case 'email':
    case 'whatsapp':
      return determineOptimalSettings(elementCount, 3); // Target 3MB for sharing
      
    case 'printing':
    case 'professional':
      return {
        ...OPTIMIZATION_PRESETS.HIGH_QUALITY,
        dpi: DPI_SETTINGS.HIGH,
        jpegQuality: COMPRESSION_QUALITY.JPEG_HIGH
      };
      
    case 'archival':
    case 'backup':
      return {
        ...OPTIMIZATION_PRESETS.HIGH_QUALITY,
        dpi: DPI_SETTINGS.HIGH,
        jpegQuality: 0.95,
        useProgressiveCompression: false
      };
      
    default:
      return determineOptimalSettings(elementCount);
  }
};

// Export all functions
export default {
  determineOptimalSettings,
  detectContentType,
  determineOptimalFormat,
  calculateEstimatedFileSize,
  getQualityRecommendation
};