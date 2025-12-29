/**
 * File Size Monitor Component
 * 
 * Provides file size estimation, warnings, and monitoring for PDF exports.
 * Implements Requirements 5.1, 5.2, 5.3, 5.4
 */

import { 
  FILE_SIZE_LIMITS,
  DPI_SETTINGS,
  SCALE_SETTINGS,
  COMPRESSION_QUALITY 
} from './pdfOptimizationConfig.js';

/**
 * Calculate estimated file size before export (Requirements 5.1)
 * 
 * @param {HTMLElement} element - Canvas element to analyze
 * @param {Object} options - Export options (quality, orientation, etc.)
 * @returns {Object} Estimation result with size in MB and breakdown
 */
export const estimateFileSize = (element, options = {}) => {
  const { quality = 'high', orientation = 'portrait' } = options;
  
  try {
    // Get all canvas elements
    const canvasElements = Array.from(element.querySelectorAll('[data-canvas-element="true"]'));
    
    if (canvasElements.length === 0) {
      return {
        estimatedSizeMB: 0.1, // Minimal PDF with just headers
        breakdown: {
          baseSize: 0.1,
          imageSize: 0,
          elementCount: 0
        },
        confidence: 'high'
      };
    }

    // Calculate base PDF size (headers, structure, etc.)
    const baseSizeMB = 0.05; // ~50KB for PDF structure

    // Estimate image sizes based on DPI and compression settings
    const dpi = quality === 'high' ? DPI_SETTINGS.HIGH : DPI_SETTINGS.STANDARD;
    const scale = quality === 'high' ? SCALE_SETTINGS.HIGH : SCALE_SETTINGS.STANDARD;
    const jpegQuality = COMPRESSION_QUALITY.JPEG_STANDARD;

    let totalImageSizeMB = 0;
    let processedElements = 0;

    canvasElements.forEach(el => {
      try {
        const rect = el.getBoundingClientRect();
        const img = el.querySelector('img');
        
        if (img && rect.width > 0 && rect.height > 0) {
          // Calculate capture dimensions
          const captureWidth = rect.width * scale;
          const captureHeight = rect.height * scale;
          
          // Estimate compressed size based on dimensions and quality
          // Formula: (width * height * 3 bytes per pixel * compression ratio) / (1024^2)
          const compressionRatio = jpegQuality * 0.3; // Approximate compression ratio
          const imageSizeMB = (captureWidth * captureHeight * 3 * compressionRatio) / (1024 * 1024);
          
          totalImageSizeMB += imageSizeMB;
          processedElements++;
        }
      } catch (error) {
        console.warn('Error estimating size for element:', error);
        // Add fallback estimate for problematic elements
        totalImageSizeMB += 0.1; // 100KB fallback per element
        processedElements++;
      }
    });

    // Apply overhead factor for PDF structure and metadata
    const overheadFactor = 1.2; // 20% overhead
    const estimatedSizeMB = (baseSizeMB + totalImageSizeMB) * overheadFactor;

    // Determine confidence based on element analysis success
    const confidence = processedElements === canvasElements.length ? 'high' : 'medium';

    return {
      estimatedSizeMB: Math.round(estimatedSizeMB * 100) / 100, // Round to 2 decimal places
      breakdown: {
        baseSize: baseSizeMB,
        imageSize: totalImageSizeMB,
        elementCount: processedElements,
        overhead: (estimatedSizeMB - baseSizeMB - totalImageSizeMB)
      },
      confidence,
      settings: {
        dpi,
        scale,
        jpegQuality,
        quality
      }
    };
  } catch (error) {
    console.error('Error in file size estimation:', error);
    return {
      estimatedSizeMB: 2.0, // Conservative fallback estimate
      breakdown: {
        baseSize: 0.1,
        imageSize: 1.9,
        elementCount: 0
      },
      confidence: 'low',
      error: error.message
    };
  }
};

/**
 * Display file size estimation to user during export (Requirements 5.1)
 * 
 * @param {Object} estimation - Result from estimateFileSize()
 * @param {HTMLElement} container - Container to show estimation in
 */
export const displaySizeEstimation = (estimation, container) => {
  if (!container) return;

  const { estimatedSizeMB, breakdown, confidence, settings } = estimation;
  
  // Create estimation display element
  const estimationEl = document.createElement('div');
  estimationEl.className = 'file-size-estimation';
  estimationEl.innerHTML = `
    <div class="flex items-center justify-between mb-2">
      <span class="text-sm font-medium text-gray-700">Estimated File Size:</span>
      <span class="text-lg font-bold ${estimatedSizeMB > FILE_SIZE_LIMITS.WARNING_THRESHOLD_MB ? 'text-orange-600' : 'text-green-600'}">
        ${estimatedSizeMB} MB
      </span>
    </div>
    <div class="text-xs text-gray-500 space-y-1">
      <div>Elements: ${breakdown.elementCount} • Quality: ${settings?.quality || 'standard'}</div>
      <div>Confidence: ${confidence}</div>
      ${estimatedSizeMB > FILE_SIZE_LIMITS.WARNING_THRESHOLD_MB ? 
        '<div class="text-orange-600 font-medium">⚠️ Large file size - consider reducing quality</div>' : 
        '<div class="text-green-600">✓ Optimal file size</div>'
      }
    </div>
  `;

  // Clear previous estimation and add new one
  const existingEstimation = container.querySelector('.file-size-estimation');
  if (existingEstimation) {
    existingEstimation.remove();
  }
  
  container.appendChild(estimationEl);
};

/**
 * Check if file size exceeds warning threshold and show warning (Requirements 5.2)
 * 
 * @param {number} estimatedSizeMB - Estimated file size in MB
 * @returns {Object} Warning result with shouldWarn flag and options
 */
export const checkSizeWarning = (estimatedSizeMB) => {
  const shouldWarn = estimatedSizeMB > FILE_SIZE_LIMITS.WARNING_THRESHOLD_MB;
  
  if (!shouldWarn) {
    return {
      shouldWarn: false,
      message: null,
      options: []
    };
  }

  const options = [
    {
      label: 'Reduce to Standard Quality (150 DPI)',
      value: 'standard',
      description: 'Smaller file size, good quality',
      estimatedReduction: '~40%'
    },
    {
      label: 'Continue with High Quality (200 DPI)',
      value: 'high',
      description: 'Best quality, larger file size',
      estimatedReduction: 'No reduction'
    }
  ];

  if (estimatedSizeMB > FILE_SIZE_LIMITS.MAX_SIZE_MB) {
    options.unshift({
      label: 'Compress Images Further',
      value: 'compress',
      description: 'Reduce image quality to fit size limit',
      estimatedReduction: '~60%'
    });
  }

  return {
    shouldWarn: true,
    message: `Estimated file size (${estimatedSizeMB} MB) exceeds recommended limit (${FILE_SIZE_LIMITS.WARNING_THRESHOLD_MB} MB)`,
    options,
    severity: estimatedSizeMB > FILE_SIZE_LIMITS.MAX_SIZE_MB ? 'error' : 'warning'
  };
};

/**
 * Show file size warning dialog with quality options (Requirements 5.2)
 * 
 * @param {Object} warningResult - Result from checkSizeWarning()
 * @returns {Promise<string>} Selected option value
 */
export const showSizeWarningDialog = (warningResult) => {
  return new Promise((resolve) => {
    if (!warningResult.shouldWarn) {
      resolve('continue');
      return;
    }

    // Create warning modal
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black/60 backdrop-blur-sm z-[10000] flex items-center justify-center';
    
    const severityColor = warningResult.severity === 'error' ? 'red' : 'orange';
    const severityIcon = warningResult.severity === 'error' ? '🚫' : '⚠️';
    
    modal.innerHTML = `
      <div class="bg-white rounded-2xl p-8 shadow-2xl max-w-md w-full mx-4">
        <div class="text-center mb-6">
          <div class="text-4xl mb-3">${severityIcon}</div>
          <h3 class="text-xl font-bold text-${severityColor}-600 mb-2">
            ${warningResult.severity === 'error' ? 'File Size Too Large' : 'Large File Size Warning'}
          </h3>
          <p class="text-sm text-gray-600">${warningResult.message}</p>
        </div>
        
        <div class="space-y-3 mb-6">
          ${warningResult.options.map((option, index) => `
            <label class="flex items-start space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
              <input type="radio" name="sizeOption" value="${option.value}" class="mt-1" ${index === 0 ? 'checked' : ''}>
              <div class="flex-1">
                <div class="font-medium text-gray-900">${option.label}</div>
                <div class="text-sm text-gray-600">${option.description}</div>
                <div class="text-xs text-${severityColor}-600 font-medium">${option.estimatedReduction}</div>
              </div>
            </label>
          `).join('')}
        </div>
        
        <div class="flex space-x-3">
          <button class="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors" onclick="this.closest('.fixed').remove(); window.fileSizeWarningResolve('cancel')">
            Cancel
          </button>
          <button class="flex-1 px-4 py-2 bg-${severityColor}-600 text-white rounded-lg hover:bg-${severityColor}-700 transition-colors" onclick="
            const selected = this.closest('.bg-white').querySelector('input[name=sizeOption]:checked').value;
            this.closest('.fixed').remove();
            window.fileSizeWarningResolve(selected);
          ">
            Continue
          </button>
        </div>
      </div>
    `;

    // Store resolve function globally for button access
    window.fileSizeWarningResolve = resolve;
    
    document.body.appendChild(modal);
    
    // Auto-remove after 30 seconds with default option
    setTimeout(() => {
      if (document.body.contains(modal)) {
        document.body.removeChild(modal);
        resolve(warningResult.options[0]?.value || 'standard');
      }
    }, 30000);
  });
};

/**
 * Display actual file size after export completion (Requirements 5.3)
 * 
 * @param {number} actualSizeMB - Actual file size in MB
 * @param {number} estimatedSizeMB - Previously estimated size in MB
 * @param {HTMLElement} container - Container to show results in
 */
export const displayActualFileSize = (actualSizeMB, estimatedSizeMB, container) => {
  if (!container) return;

  const accuracy = estimatedSizeMB > 0 ? Math.abs(actualSizeMB - estimatedSizeMB) / estimatedSizeMB : 0;
  const accuracyPercent = Math.round((1 - accuracy) * 100);
  
  const resultEl = document.createElement('div');
  resultEl.className = 'file-size-result';
  resultEl.innerHTML = `
    <div class="flex items-center justify-between mb-2">
      <span class="text-sm font-medium text-gray-700">Final File Size:</span>
      <span class="text-lg font-bold ${actualSizeMB > FILE_SIZE_LIMITS.WARNING_THRESHOLD_MB ? 'text-orange-600' : 'text-green-600'}">
        ${actualSizeMB} MB
      </span>
    </div>
    <div class="text-xs text-gray-500 space-y-1">
      <div>Estimated: ${estimatedSizeMB} MB • Accuracy: ${accuracyPercent}%</div>
      ${actualSizeMB > FILE_SIZE_LIMITS.WARNING_THRESHOLD_MB ? 
        '<div class="text-orange-600 font-medium">Large file - consider re-exporting with lower quality</div>' : 
        '<div class="text-green-600">✓ File size within optimal range</div>'
      }
    </div>
  `;

  // Clear previous results and add new one
  const existingResult = container.querySelector('.file-size-result');
  if (existingResult) {
    existingResult.remove();
  }
  
  container.appendChild(resultEl);
};

/**
 * Provide re-export options for oversized files (Requirements 5.4)
 * 
 * @param {number} actualSizeMB - Actual file size in MB
 * @param {Object} originalOptions - Original export options
 * @returns {Object} Re-export options and recommendations
 */
export const getReExportOptions = (actualSizeMB, originalOptions = {}) => {
  if (actualSizeMB <= FILE_SIZE_LIMITS.WARNING_THRESHOLD_MB) {
    return {
      needsReExport: false,
      message: 'File size is within optimal range',
      options: []
    };
  }

  const options = [];
  
  // If currently high quality, suggest standard
  if (originalOptions.quality === 'high') {
    options.push({
      label: 'Re-export with Standard Quality',
      value: 'standard',
      description: '150 DPI, smaller file size',
      estimatedSize: Math.round(actualSizeMB * 0.6 * 100) / 100,
      savings: '~40% smaller'
    });
  }

  // If still too large, suggest compression
  if (actualSizeMB > FILE_SIZE_LIMITS.MAX_SIZE_MB) {
    options.push({
      label: 'Re-export with Maximum Compression',
      value: 'compress',
      description: 'Reduced image quality for size compliance',
      estimatedSize: Math.round(actualSizeMB * 0.4 * 100) / 100,
      savings: '~60% smaller'
    });
  }

  // Always offer multi-page option for large files
  options.push({
    label: 'Split into Multi-Page PDF',
    value: 'multipage',
    description: 'Organize content across multiple pages',
    estimatedSize: Math.round(actualSizeMB * 0.8 * 100) / 100,
    savings: '~20% smaller + better organization'
  });

  return {
    needsReExport: true,
    message: `File size (${actualSizeMB} MB) exceeds recommended limit. Consider re-exporting:`,
    options,
    severity: actualSizeMB > FILE_SIZE_LIMITS.MAX_SIZE_MB ? 'error' : 'warning'
  };
};

/**
 * Show re-export options dialog (Requirements 5.4)
 * 
 * @param {Object} reExportResult - Result from getReExportOptions()
 * @returns {Promise<string>} Selected re-export option
 */
export const showReExportDialog = (reExportResult) => {
  return new Promise((resolve) => {
    if (!reExportResult.needsReExport) {
      resolve('none');
      return;
    }

    // Create re-export modal
    const modal = document.createElement('div');
    modal.className = 'fixed inset-0 bg-black/60 backdrop-blur-sm z-[10000] flex items-center justify-center';
    
    const severityColor = reExportResult.severity === 'error' ? 'red' : 'orange';
    
    modal.innerHTML = `
      <div class="bg-white rounded-2xl p-8 shadow-2xl max-w-md w-full mx-4">
        <div class="text-center mb-6">
          <div class="text-4xl mb-3">📄</div>
          <h3 class="text-xl font-bold text-${severityColor}-600 mb-2">Re-export Options</h3>
          <p class="text-sm text-gray-600">${reExportResult.message}</p>
        </div>
        
        <div class="space-y-3 mb-6">
          ${reExportResult.options.map((option, index) => `
            <label class="flex items-start space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
              <input type="radio" name="reExportOption" value="${option.value}" class="mt-1" ${index === 0 ? 'checked' : ''}>
              <div class="flex-1">
                <div class="font-medium text-gray-900">${option.label}</div>
                <div class="text-sm text-gray-600">${option.description}</div>
                <div class="text-xs text-green-600 font-medium">
                  Est. ${option.estimatedSize} MB (${option.savings})
                </div>
              </div>
            </label>
          `).join('')}
          
          <label class="flex items-start space-x-3 p-3 border rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
            <input type="radio" name="reExportOption" value="keep" class="mt-1">
            <div class="flex-1">
              <div class="font-medium text-gray-900">Keep Current Export</div>
              <div class="text-sm text-gray-600">Use the file as-is</div>
            </div>
          </label>
        </div>
        
        <div class="flex space-x-3">
          <button class="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors" onclick="this.closest('.fixed').remove(); window.reExportResolve('cancel')">
            Cancel
          </button>
          <button class="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors" onclick="
            const selected = this.closest('.bg-white').querySelector('input[name=reExportOption]:checked').value;
            this.closest('.fixed').remove();
            window.reExportResolve(selected);
          ">
            Apply
          </button>
        </div>
      </div>
    `;

    // Store resolve function globally for button access
    window.reExportResolve = resolve;
    
    document.body.appendChild(modal);
    
    // Auto-remove after 60 seconds with keep option
    setTimeout(() => {
      if (document.body.contains(modal)) {
        document.body.removeChild(modal);
        resolve('keep');
      }
    }, 60000);
  });
};

/**
 * Get actual file size from blob or file object
 * 
 * @param {Blob|File} fileData - File data to measure
 * @returns {number} File size in MB
 */
export const getActualFileSize = (fileData) => {
  if (!fileData || typeof fileData.size !== 'number') {
    return 0;
  }
  
  return Math.round((fileData.size / (1024 * 1024)) * 100) / 100; // Convert to MB with 2 decimal places
};