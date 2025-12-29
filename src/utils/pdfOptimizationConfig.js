/**
 * PDF Optimization Configuration
 * 
 * This file contains all optimization constants and configuration settings
 * for reducing PDF file sizes while maintaining professional quality.
 * 
 * Requirements: 1.1, 3.1, 3.2, 3.3
 */

// ===== DPI AND SCALE SETTINGS =====
// Reduced from previous high values for better file size optimization

export const DPI_SETTINGS = {
  STANDARD: 150,    // Reduced from 300 DPI (Requirements 3.1)
  HIGH: 200,        // Reduced from 300 DPI (Requirements 3.2)
  LEGACY_300: 300   // Keep for backward compatibility
};

export const SCALE_SETTINGS = {
  STANDARD: 2,      // Reduced from 4 (Requirements 3.3)
  HIGH: 2,          // Consistent scale factor
  LEGACY_HIGH: 4    // Keep for backward compatibility
};

// ===== COMPRESSION QUALITY SETTINGS =====
// Optimized for file size while maintaining visual quality

export const COMPRESSION_QUALITY = {
  JPEG_STANDARD: 0.85,      // 85% quality (Requirements 1.1)
  JPEG_HIGH: 0.90,          // 90% quality for high-quality exports
  JPEG_PROGRESSIVE: true,   // Use progressive JPEG encoding
  PNG_COMPRESSION: 6        // PNG compression level (0-9)
};

// ===== FILE SIZE LIMITS =====
// Target file sizes and thresholds for optimization decisions

export const FILE_SIZE_LIMITS = {
  TARGET_SIZE_MB: 8,        // Target file size in MB
  MAX_SIZE_MB: 10,          // Maximum acceptable file size
  WARNING_THRESHOLD_MB: 5,  // Show warning above this size
  AUTO_REDUCE_THRESHOLD_MB: 8  // Auto-reduce quality above this size
};

// ===== IMAGE OPTIMIZATION SETTINGS =====
// Settings for image processing and resizing

export const IMAGE_OPTIMIZATION = {
  MAX_WIDTH: 1920,          // Maximum image width in pixels
  MAX_HEIGHT: 1080,         // Maximum image height in pixels
  RESIZE_QUALITY: 0.85,     // Quality when resizing images
  PROGRESSIVE_THRESHOLD: 10 // Use progressive compression for >10 images
};

// ===== CONTENT TYPE DETECTION PATTERNS =====
// Patterns for determining optimal compression format

export const CONTENT_TYPE_PATTERNS = {
  TEXT_INDICATORS: [
    'text', 'document', 'plan', 'drawing', 'sketch', 
    'blueprint', 'diagram', 'chart', 'graph'
  ],
  PHOTO_INDICATORS: [
    'photo', 'image', 'picture', 'jpg', 'jpeg', 
    'photography', 'shot', 'pic'
  ],
  LINE_ART_INDICATORS: [
    'icon', 'logo', 'symbol', 'vector', 'illustration',
    'graphic', 'design', 'pattern'
  ]
};

// ===== FORMAT SELECTION RULES =====
// Rules for choosing between PNG and JPEG compression

export const FORMAT_SELECTION = {
  USE_PNG_FOR: [
    'text-heavy content',
    'line art',
    'graphics with sharp edges',
    'images with transparency',
    'screenshots'
  ],
  USE_JPEG_FOR: [
    'photographs',
    'complex images',
    'images with gradients',
    'natural scenes',
    'high-detail content'
  ]
};

// ===== CANVAS CAPTURE OPTIMIZATION =====
// Settings for html2canvas optimization

export const CANVAS_CAPTURE_CONFIG = {
  STANDARD_QUALITY: {
    scale: SCALE_SETTINGS.STANDARD,
    backgroundColor: '#ffffff',
    logging: false,
    useCORS: true,
    allowTaint: false,
    foreignObjectRendering: true,
    imageTimeout: 15000,
    removeContainer: true
  },
  HIGH_QUALITY: {
    scale: SCALE_SETTINGS.HIGH,
    backgroundColor: '#ffffff',
    logging: false,
    useCORS: true,
    allowTaint: false,
    foreignObjectRendering: true,
    imageTimeout: 20000,
    removeContainer: true
  }
};

// ===== QUALITY CONTROLLER THRESHOLDS =====
// Thresholds for automatic quality adjustments

export const QUALITY_THRESHOLDS = {
  ELEMENT_COUNT_HIGH: 10,       // Consider high element count above this
  ELEMENT_COUNT_VERY_HIGH: 20,  // Consider very high element count above this
  ESTIMATED_SIZE_WARNING: 6,    // MB - warn about estimated size
  ESTIMATED_SIZE_CRITICAL: 9    // MB - critical size threshold
};

// ===== OPTIMIZATION PRESETS =====
// Pre-configured optimization settings for different use cases

export const OPTIMIZATION_PRESETS = {
  FAST_SHARING: {
    dpi: DPI_SETTINGS.STANDARD,
    scale: SCALE_SETTINGS.STANDARD,
    jpegQuality: 0.80,
    maxImageSize: 1600,
    targetFileSize: 5
  },
  BALANCED: {
    dpi: DPI_SETTINGS.STANDARD,
    scale: SCALE_SETTINGS.STANDARD,
    jpegQuality: COMPRESSION_QUALITY.JPEG_STANDARD,
    maxImageSize: IMAGE_OPTIMIZATION.MAX_WIDTH,
    targetFileSize: FILE_SIZE_LIMITS.TARGET_SIZE_MB
  },
  HIGH_QUALITY: {
    dpi: DPI_SETTINGS.HIGH,
    scale: SCALE_SETTINGS.HIGH,
    jpegQuality: COMPRESSION_QUALITY.JPEG_HIGH,
    maxImageSize: 2400,
    targetFileSize: FILE_SIZE_LIMITS.MAX_SIZE_MB
  }
};

// ===== UTILITY FUNCTIONS =====
// Helper functions for optimization configuration

/**
 * Get optimal settings based on element count and estimated size
 * @param {number} elementCount - Number of elements to export
 * @param {number} estimatedSizeMB - Estimated file size in MB
 * @returns {Object} Optimal settings object
 */
export const getOptimalSettings = (elementCount, estimatedSizeMB = 0) => {
  // Start with balanced preset
  let settings = { ...OPTIMIZATION_PRESETS.BALANCED };
  
  // Adjust based on element count
  if (elementCount > QUALITY_THRESHOLDS.ELEMENT_COUNT_VERY_HIGH) {
    settings = { ...OPTIMIZATION_PRESETS.FAST_SHARING };
  } else if (elementCount > QUALITY_THRESHOLDS.ELEMENT_COUNT_HIGH) {
    settings.jpegQuality = 0.80; // Reduce quality slightly
  }
  
  // Adjust based on estimated size
  if (estimatedSizeMB > QUALITY_THRESHOLDS.ESTIMATED_SIZE_CRITICAL) {
    settings = { ...OPTIMIZATION_PRESETS.FAST_SHARING };
  } else if (estimatedSizeMB > QUALITY_THRESHOLDS.ESTIMATED_SIZE_WARNING) {
    settings.jpegQuality = Math.max(0.75, settings.jpegQuality - 0.05);
  }
  
  return settings;
};

/**
 * Determine optimal format based on content type
 * @param {string} contentDescription - Description of the content
 * @returns {string} 'png' or 'jpeg'
 */
export const getOptimalFormat = (contentDescription = '') => {
  const description = contentDescription.toLowerCase();
  
  // Check for text/line art indicators
  const hasTextIndicators = CONTENT_TYPE_PATTERNS.TEXT_INDICATORS.some(
    indicator => description.includes(indicator)
  );
  
  const hasLineArtIndicators = CONTENT_TYPE_PATTERNS.LINE_ART_INDICATORS.some(
    indicator => description.includes(indicator)
  );
  
  if (hasTextIndicators || hasLineArtIndicators) {
    return 'png';
  }
  
  // Check for photo indicators
  const hasPhotoIndicators = CONTENT_TYPE_PATTERNS.PHOTO_INDICATORS.some(
    indicator => description.includes(indicator)
  );
  
  if (hasPhotoIndicators) {
    return 'jpeg';
  }
  
  // Default to JPEG for unknown content
  return 'jpeg';
};

/**
 * Calculate estimated file size based on element count and settings
 * @param {number} elementCount - Number of elements
 * @param {Object} settings - Optimization settings
 * @returns {number} Estimated file size in MB
 */
export const estimateFileSize = (elementCount, settings) => {
  // Base size calculation (rough estimate)
  const baseSize = elementCount * 0.3; // 0.3MB per element baseline
  
  // Adjust for quality settings
  const qualityMultiplier = settings.jpegQuality || 0.85;
  const dpiMultiplier = (settings.dpi || 150) / 150;
  const scaleMultiplier = (settings.scale || 2) / 2;
  
  const estimatedSize = baseSize * qualityMultiplier * dpiMultiplier * scaleMultiplier;
  
  return Math.round(estimatedSize * 100) / 100; // Round to 2 decimal places
};

// Export default configuration object
export default {
  DPI_SETTINGS,
  SCALE_SETTINGS,
  COMPRESSION_QUALITY,
  FILE_SIZE_LIMITS,
  IMAGE_OPTIMIZATION,
  CONTENT_TYPE_PATTERNS,
  FORMAT_SELECTION,
  CANVAS_CAPTURE_CONFIG,
  QUALITY_THRESHOLDS,
  OPTIMIZATION_PRESETS,
  getOptimalSettings,
  getOptimalFormat,
  estimateFileSize
};