import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { compressImage } from './imageCompressor.js';
import { categorizeElements } from './elementCategorizer.js';
import { determineOptimalSettings, determineOptimalFormat } from './qualityController.js';
import { 
  DPI_SETTINGS, 
  SCALE_SETTINGS, 
  CANVAS_CAPTURE_CONFIG,
  getOptimalSettings 
} from './pdfOptimizationConfig.js';
import {
  estimateFileSize,
  displaySizeEstimation,
  checkSizeWarning,
  showSizeWarningDialog,
  displayActualFileSize,
  getReExportOptions,
  showReExportDialog,
  getActualFileSize
} from './fileSizeMonitor.js';

// Perfect A4 dimensions with precise calculations
const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
const MM_TO_INCH = 25.4;

// Use optimized DPI settings from configuration
const DPI_300 = DPI_SETTINGS.LEGACY_300;  // Keep for backward compatibility
const DPI_150 = DPI_SETTINGS.STANDARD;    // Optimized standard DPI
const DPI_200 = DPI_SETTINGS.HIGH;        // Optimized high DPI

// Precise A4 pixel calculations using optimized DPI
const A4_WIDTH_PX_300DPI = Math.round((A4_WIDTH_MM / MM_TO_INCH) * DPI_300); // 2480px
const A4_HEIGHT_PX_300DPI = Math.round((A4_HEIGHT_MM / MM_TO_INCH) * DPI_300); // 3508px
const A4_WIDTH_PX_150DPI = Math.round((A4_WIDTH_MM / MM_TO_INCH) * DPI_150); // 1240px
const A4_HEIGHT_PX_150DPI = Math.round((A4_HEIGHT_MM / MM_TO_INCH) * DPI_150); // 1754px
const A4_WIDTH_PX_200DPI = Math.round((A4_WIDTH_MM / MM_TO_INCH) * DPI_200); // 1654px
const A4_HEIGHT_PX_200DPI = Math.round((A4_HEIGHT_MM / MM_TO_INCH) * DPI_200); // 2339px

// Perfect print margins (industry standard)
const MARGIN_MM = 10; // Reduced for maximum content area
const BLEED_MM = 3; // Print bleed area
const SAFE_MARGIN_MM = 15; // Safe area from edges
const CONTENT_MARGIN_MM = 5; // Inner content spacing

// A4 print specifications
const A4_SPECS = {
  WIDTH_MM: A4_WIDTH_MM,
  HEIGHT_MM: A4_HEIGHT_MM,
  PRINTABLE_WIDTH_MM: A4_WIDTH_MM - (MARGIN_MM * 2),
  PRINTABLE_HEIGHT_MM: A4_HEIGHT_MM - (MARGIN_MM * 2),
  SAFE_WIDTH_MM: A4_WIDTH_MM - (SAFE_MARGIN_MM * 2),
  SAFE_HEIGHT_MM: A4_HEIGHT_MM - (SAFE_MARGIN_MM * 2)
};

// Perfect content bounds calculation for A4 optimization with enhanced bounds optimization
const calculateContentBounds = (element, forA4 = false, dpi = 150) => {
  const elements = element.querySelectorAll('[data-canvas-element="true"]');
  
  if (elements.length === 0) {
    const defaultWidth = forA4 ? A4_SPECS.PRINTABLE_WIDTH_MM * (dpi / MM_TO_INCH) : 1200;
    const defaultHeight = forA4 ? A4_SPECS.PRINTABLE_HEIGHT_MM * (dpi / MM_TO_INCH) : 800;
    return { minX: 0, minY: 0, maxX: defaultWidth, maxY: defaultHeight };
  }

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

  // Calculate precise element bounds with enhanced empty space detection
  elements.forEach(el => {
    const rect = el.getBoundingClientRect();
    const parentRect = element.getBoundingClientRect();
    
    // Account for scroll position and transforms
    const computedStyle = window.getComputedStyle(el);
    const transform = computedStyle.transform;
    
    let x = rect.left - parentRect.left + element.scrollLeft;
    let y = rect.top - parentRect.top + element.scrollTop;
    
    // Adjust for any CSS transforms
    if (transform && transform !== 'none') {
      const matrix = new DOMMatrix(transform);
      x += matrix.e;
      y += matrix.f;
    }
    
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x + rect.width);
    maxY = Math.max(maxY, y + rect.height);
  });

  // Enhanced padding calculation that excludes empty space more aggressively
  const contentWidth = maxX - minX;
  const contentHeight = maxY - minY;
  
  // Reduced padding for better space utilization (Requirements 3.4)
  const padding = forA4 ? Math.min(8, Math.max(3, contentWidth * 0.015)) : 30;
  
  const bounds = {
    minX: Math.max(0, minX - padding),
    minY: Math.max(0, minY - padding),
    maxX: maxX + padding,
    maxY: maxY + padding
  };

  // Perfect A4 fitting with aspect ratio preservation and optimized bounds
  if (forA4) {
    const maxContentWidthPx = A4_SPECS.PRINTABLE_WIDTH_MM * (dpi / MM_TO_INCH);
    const maxContentHeightPx = A4_SPECS.PRINTABLE_HEIGHT_MM * (dpi / MM_TO_INCH);
    
    const currentWidth = bounds.maxX - bounds.minX;
    const currentHeight = bounds.maxY - bounds.minY;
    
    // Scale to fit A4 while maintaining aspect ratio
    const scaleX = maxContentWidthPx / currentWidth;
    const scaleY = maxContentHeightPx / currentHeight;
    const scale = Math.min(scaleX, scaleY, 1);
    
    if (scale < 1) {
      const scaledWidth = currentWidth * scale;
      const scaledHeight = currentHeight * scale;
      const centerX = (bounds.minX + bounds.maxX) / 2;
      const centerY = (bounds.minY + bounds.maxY) / 2;
      
      bounds.minX = centerX - scaledWidth / 2;
      bounds.maxX = centerX + scaledWidth / 2;
      bounds.minY = centerY - scaledHeight / 2;
      bounds.maxY = centerY + scaledHeight / 2;
    }
  }

  return bounds;
};

// Perfect professional header for A4 print
const generatePerfectHeader = (boardData, pdf, pageWidth, pageHeight) => {
  const headerHeight = 35; // Optimized for maximum content space
  const margin = MARGIN_MM;
  
  // Clean professional background
  pdf.setFillColor(250, 250, 250);
  pdf.rect(0, 0, pageWidth, headerHeight, 'F');
  
  // Company branding - perfectly positioned
  pdf.setFontSize(14);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(44, 62, 80);
  pdf.text('Interior Design Studio', margin, 15);
  
  // Project information - optimized layout
  pdf.setFontSize(8);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(70, 70, 70);
  
  // Single line with all essential info
  const projectInfo = [
    boardData.projectName || 'Mood Board',
    boardData.clientName || 'Client',
    boardData.roomType || 'Interior',
    new Date().toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    })
  ].filter(Boolean).join(' • ');
  
  pdf.text(projectInfo, margin, 25);
  
  // Professional accent line
  pdf.setDrawColor(232, 184, 109);
  pdf.setLineWidth(0.5);
  pdf.line(margin, headerHeight - 2, pageWidth - margin, headerHeight - 2);
  
  // Quality indicator
  pdf.setFontSize(6);
  pdf.setTextColor(150, 150, 150);
  pdf.text('Print Quality: Professional A4', pageWidth - margin - 30, headerHeight - 5, { align: 'right' });
  
  return headerHeight;
};

// Generate professional footer
const generateFooter = (pdf, pageNum, totalPages, pageWidth, pageHeight) => {
  const footerY = pageHeight - 30;
  const margin = 20;
  
  // Divider line
  pdf.setDrawColor(232, 184, 109);
  pdf.setLineWidth(1);
  pdf.line(margin, footerY, pageWidth - margin, footerY);
  
  // Footer text
  pdf.setFontSize(8);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(120, 120, 120);
  
  // Left: Contact
  pdf.text('contact@interiordesign.com | +1 234 567 8900', margin, footerY + 10);
  
  // Center: Disclaimer
  pdf.setFont('helvetica', 'italic');
  pdf.text('For design reference only', pageWidth / 2, footerY + 10, { align: 'center' });
  
  // Right: Page number
  pdf.setFont('helvetica', 'normal');
  pdf.text(`Page ${pageNum} of ${totalPages}`, pageWidth - margin, footerY + 10, { align: 'right' });
};

export const exportAsImage = async (element, filename = 'moodboard', options = {}) => {
  const { quality = 'high' } = options;
  const bounds = calculateContentBounds(element);
  const width = bounds.maxX - bounds.minX;
  const height = bounds.maxY - bounds.minY;

  // Use optimized scale settings
  const scale = quality === 'high' ? SCALE_SETTINGS.HIGH : SCALE_SETTINGS.STANDARD;

  // Use optimized canvas capture configuration
  const captureConfig = quality === 'high' ? 
    CANVAS_CAPTURE_CONFIG.HIGH_QUALITY : 
    CANVAS_CAPTURE_CONFIG.STANDARD_QUALITY;

  const canvas = await html2canvas(element, {
    ...captureConfig,
    scale: scale,
    x: bounds.minX,
    y: bounds.minY,
    width: width,
    height: height,
    scrollX: -element.scrollLeft,
    scrollY: -element.scrollTop
  });
  
  const link = document.createElement('a');
  link.download = `${filename}.png`;
  link.href = canvas.toDataURL('image/png', 1.0);
  link.click();
};

// Export optimized for WhatsApp and messaging apps
export const exportForWhatsApp = async (element, boardData = {}) => {
  const bounds = calculateContentBounds(element);
  const width = bounds.maxX - bounds.minX;
  const height = bounds.maxY - bounds.minY;

  // Use optimized settings for messaging apps (lower resolution for faster sharing)
  const canvas = await html2canvas(element, {
    ...CANVAS_CAPTURE_CONFIG.STANDARD_QUALITY,
    scale: 1.5, // Slightly lower scale for messaging
    x: bounds.minX,
    y: bounds.minY,
    width: width,
    height: height,
    scrollX: -element.scrollLeft,
    scrollY: -element.scrollTop
  });
  
  // Compress for messaging apps (max 1200px width)
  const maxWidth = 1200;
  const ratio = Math.min(maxWidth / canvas.width, 1);
  
  if (ratio < 1) {
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = canvas.width * ratio;
    tempCanvas.height = canvas.height * ratio;
    const ctx = tempCanvas.getContext('2d');
    ctx.drawImage(canvas, 0, 0, tempCanvas.width, tempCanvas.height);
    
    const link = document.createElement('a');
    const filename = `${boardData.clientName || 'Client'}_${boardData.roomType || 'Room'}_MoodBoard`.replace(/[^a-z0-9_-]/gi, '_');
    link.download = `${filename}_WhatsApp.jpg`;
    link.href = tempCanvas.toDataURL('image/jpeg', 0.85);
    link.click();
  } else {
    const link = document.createElement('a');
    const filename = `${boardData.clientName || 'Client'}_${boardData.roomType || 'Room'}_MoodBoard`.replace(/[^a-z0-9_-]/gi, '_');
    link.download = `${filename}_WhatsApp.jpg`;
    link.href = canvas.toDataURL('image/jpeg', 0.85);
    link.click();
  }
};

// Generate shareable read-only link
export const generateShareLink = async (boardData) => {
  // In a real app, this would save to database and return a unique URL
  // For now, generate a mock shareable link
  const boardId = boardData?.id || 'demo';
  const shareUrl = `${window.location.origin}/view/${boardId}`;
  
  // In production, you would:
  // 1. Save board state to Firebase with public read permissions
  // 2. Generate a unique share token
  // 3. Return the shareable URL
  
  return shareUrl;
};

// Perfect A4 PDF export with pixel-perfect alignment and file size monitoring
export const exportAsPDF = async (element, filename = 'moodboard', boardData = {}, options = {}) => {
  const {
    orientation = 'portrait',
    includeHeader = true,
    includeFooter = true,
    quality = 'high' // 'high' = 200 DPI, 'medium' = 150 DPI (optimized)
  } = options;

  // Step 1: Get element count for Quality Controller optimization decisions
  const canvasElements = Array.from(element.querySelectorAll('[data-canvas-element="true"]'));
  const elementCount = canvasElements.length;
  
  // Step 2: Estimate file size before export (Requirements 5.1)
  const estimation = estimateFileSize(element, { quality, orientation });
  
  // Step 3: Use Quality Controller to determine optimal settings (Requirements 1.3)
  const optimalSettings = determineOptimalSettings(elementCount, estimation.estimatedSizeMB);
  
  // Step 4: Check for size warnings and get user preference (Requirements 5.2)
  const warningResult = checkSizeWarning(estimation.estimatedSizeMB);
  let finalQuality = quality;
  let finalSettings = optimalSettings;
  
  if (warningResult.shouldWarn) {
    const userChoice = await showSizeWarningDialog(warningResult);
    if (userChoice === 'cancel') {
      return false; // User cancelled export
    }
    if (userChoice === 'standard') {
      finalQuality = 'standard';
      // Recalculate optimal settings for standard quality
      finalSettings = determineOptimalSettings(elementCount, estimation.estimatedSizeMB * 0.7);
    } else if (userChoice === 'compress') {
      finalQuality = 'compress';
      // Recalculate optimal settings for compressed quality
      finalSettings = determineOptimalSettings(elementCount, estimation.estimatedSizeMB * 0.5);
    }
    // If 'high' or 'continue', keep original quality and settings
  }

  // Enhanced loading indicator with size estimation
  const loadingEl = document.createElement('div');
  loadingEl.className = 'fixed inset-0 bg-black/60 backdrop-blur-sm z-[9999] flex items-center justify-content';
  loadingEl.innerHTML = `
    <div class="bg-white rounded-3xl p-10 shadow-2xl text-center max-w-md">
      <div class="relative mb-6">
        <div class="animate-spin rounded-full h-20 w-20 border-4 border-gray-200 border-t-secondary mx-auto"></div>
        <div class="absolute inset-0 flex items-center justify-center">
          <span class="text-2xl">📄</span>
        </div>
      </div>
      <h3 class="text-xl font-bold text-primary mb-2">Creating Optimized A4 PDF</h3>
      <p class="text-sm text-gray-600 mb-2">Estimated size: ${estimation.estimatedSizeMB} MB</p>
      <p class="text-sm text-gray-600 mb-4">Using ${finalQuality} quality settings (DPI: ${Math.round(finalSettings.dpi)})...</p>
      <div class="bg-gray-100 rounded-full h-2 overflow-hidden">
        <div class="bg-secondary h-full rounded-full animate-pulse" style="width: 75%"></div>
      </div>
    </div>
  `;
  document.body.appendChild(loadingEl);

  try {
    // Use Quality Controller settings instead of hardcoded values
    const dpi = finalSettings.dpi;
    const scale = finalSettings.scale;
    
    // Perfect content bounds calculation with optimized DPI
    const bounds = calculateContentBounds(element, true, dpi);
    const width = bounds.maxX - bounds.minX;
    const height = bounds.maxY - bounds.minY;
    
    // Prepare element for perfect capture
    const originalStyles = {
      overflow: element.style.overflow,
      transform: element.style.transform,
      position: element.style.position
    };
    
    // Optimize element for capture
    element.style.overflow = 'visible';
    element.style.transform = 'none';
    element.style.position = 'relative';
    
    // Wait for any pending renders
    await new Promise(resolve => requestAnimationFrame(resolve));
    
    // Use Quality Controller settings for canvas capture
    const captureConfig = finalQuality === 'high' ? 
      CANVAS_CAPTURE_CONFIG.HIGH_QUALITY : 
      CANVAS_CAPTURE_CONFIG.STANDARD_QUALITY;

    const canvas = await html2canvas(element, {
      ...captureConfig,
      scale: scale,
      x: bounds.minX,
      y: bounds.minY,
      width: width,
      height: height,
      scrollX: -element.scrollLeft,
      scrollY: -element.scrollTop,
      onclone: (clonedDoc) => {
        // Ensure all styles are preserved in clone
        const clonedElement = clonedDoc.querySelector('.mood-board-canvas');
        if (clonedElement) {
          clonedElement.style.transform = 'none';
          clonedElement.style.overflow = 'visible';
        }
      }
    });
    
    // Restore original styles
    Object.assign(element.style, originalStyles);
    
    // Use Image Compressor for all images (Requirements 1.3)
    let imgData;
    try {
      // Convert canvas to blob first
      const canvasBlob = await new Promise(resolve => {
        canvas.toBlob(resolve, 'image/png', 1.0);
      });
      
      // Use Image Compressor with Quality Controller settings
      const compressionOptions = {
        quality: finalSettings.jpegQuality,
        format: finalSettings.format || 'jpeg',
        progressive: finalSettings.useProgressiveCompression || false
      };
      
      const compressedResult = await compressImage(canvasBlob, compressionOptions);
      imgData = compressedResult.dataUrl;
      
      console.log('Image compression applied:', {
        originalSize: compressedResult.metadata.originalSize,
        compressedSize: compressedResult.metadata.compressedSize,
        compressionRatio: compressedResult.metadata.compressionRatio,
        format: compressedResult.metadata.format
      });
      
    } catch (compressionError) {
      console.warn('Image compression failed, using fallback:', compressionError);
      // Fallback to original canvas data with Quality Controller format
      const imageFormat = finalSettings.format === 'png' ? 'image/png' : 'image/jpeg';
      const imageQuality = finalSettings.jpegQuality || 0.85;
      imgData = canvas.toDataURL(imageFormat, imageQuality);
    }
    
    // A4 setup with perfect dimensions
    const isLandscape = orientation === 'landscape';
    const pageWidth = isLandscape ? A4_HEIGHT_MM : A4_WIDTH_MM;
    const pageHeight = isLandscape ? A4_WIDTH_MM : A4_HEIGHT_MM;
    
    // Create PDF with perfect settings
    const pdf = new jsPDF({
      orientation: orientation,
      unit: 'mm',
      format: 'a4',
      compress: true,
      precision: 32, // Maximum precision
      putOnlyUsedFonts: true,
      floatPrecision: 16
    });
    
    let currentY = MARGIN_MM;
    
    // Perfect header
    if (includeHeader) {
      const headerHeight = generatePerfectHeader(boardData, pdf, pageWidth, pageHeight);
      currentY = headerHeight + CONTENT_MARGIN_MM;
    }
    
    // Calculate perfect content area
    const footerSpace = includeFooter ? 12 : 0;
    const availableWidth = pageWidth - (MARGIN_MM * 2);
    const availableHeight = pageHeight - currentY - MARGIN_MM - footerSpace;
    
    // Perfect scaling calculations using Quality Controller DPI
    const pxToMM = MM_TO_INCH / dpi;
    const imgWidthMM = (canvas.width / scale) * pxToMM;
    const imgHeightMM = (canvas.height / scale) * pxToMM;
    
    // Perfect fit with aspect ratio preservation
    const scaleX = availableWidth / imgWidthMM;
    const scaleY = availableHeight / imgHeightMM;
    const finalScale = Math.min(scaleX, scaleY, 1);
    
    const scaledWidth = imgWidthMM * finalScale;
    const scaledHeight = imgHeightMM * finalScale;
    
    // Perfect centering
    const x = MARGIN_MM + (availableWidth - scaledWidth) / 2;
    const y = currentY + (availableHeight - scaledHeight) / 2;
    
    // Add image with Quality Controller format
    const pdfFormat = finalSettings.format === 'png' ? 'PNG' : 'JPEG';
    const compressionMode = finalQuality === 'compress' ? 'FAST' : 'SLOW';
    
    pdf.addImage(
      imgData, 
      pdfFormat, 
      x, 
      y, 
      scaledWidth, 
      scaledHeight, 
      undefined, 
      compressionMode
    );
    
    // Perfect footer
    if (includeFooter) {
      generateFooter(pdf, 1, 1, pageWidth, pageHeight);
    }
    
    // Perfect filename
    const timestamp = new Date().toISOString().split('T')[0];
    const projectName = (boardData.projectName || 'MoodBoard')
      .replace(/[^a-zA-Z0-9]/g, '_')
      .substring(0, 20);
    const clientName = (boardData.clientName || 'Client')
      .replace(/[^a-zA-Z0-9]/g, '_')
      .substring(0, 15);
    
    const perfectFilename = `${clientName}_${projectName}_${timestamp}_A4_Perfect_${finalQuality.toUpperCase()}DPI`;
    
    // Get PDF as blob to measure actual size (Requirements 5.3)
    const pdfBlob = pdf.output('blob');
    const actualSizeMB = getActualFileSize(pdfBlob);
    
    // Apply file size constraints (Requirements 1.3)
    const maxAllowedSize = 10; // 10MB limit from requirements
    if (actualSizeMB > maxAllowedSize) {
      console.warn(`PDF size (${actualSizeMB}MB) exceeds limit (${maxAllowedSize}MB)`);
      
      // Offer to re-export with more aggressive compression
      const reExportChoice = confirm(
        `The generated PDF is ${actualSizeMB}MB, which exceeds the 10MB limit.\n\n` +
        `Would you like to re-export with more aggressive compression?`
      );
      
      if (reExportChoice) {
        // Close current loading dialog
        document.body.removeChild(loadingEl);
        
        // Re-export with compress quality
        const compressOptions = { ...options, quality: 'compress' };
        return await exportAsPDF(element, filename, boardData, compressOptions);
      }
    }
    
    // Save with perfect settings
    pdf.save(`${perfectFilename}.pdf`);
    
    // Step 5: Display actual file size and offer re-export options (Requirements 5.3, 5.4)
    const reExportOptions = getReExportOptions(actualSizeMB, { quality: finalQuality, orientation });
    
    // Success feedback with file size info and Quality Controller details
    loadingEl.innerHTML = `
      <div class="bg-white rounded-3xl p-10 shadow-2xl text-center max-w-md">
        <div class="text-6xl mb-4">✅</div>
        <h3 class="text-xl font-bold text-green-600 mb-2">Optimized A4 PDF Created!</h3>
        <div class="text-sm text-gray-600 mb-2">
          <div>Final size: ${actualSizeMB} MB (estimated: ${estimation.estimatedSizeMB} MB)</div>
          <div>Quality: ${finalQuality} • DPI: ${Math.round(dpi)} • Scale: ${scale}x</div>
          <div>Format: ${finalSettings.format} • Compression: ${finalSettings.jpegQuality}</div>
        </div>
        ${reExportOptions.needsReExport ? `
          <div class="mt-4 p-3 bg-orange-50 rounded-lg">
            <div class="text-sm text-orange-700 mb-2">${reExportOptions.message}</div>
            <button onclick="window.showReExportOptions()" class="px-3 py-1 bg-orange-600 text-white text-sm rounded hover:bg-orange-700">
              View Options
            </button>
          </div>
        ` : ''}
      </div>
    `;
    
    // Store re-export options for later use
    if (reExportOptions.needsReExport) {
      window.showReExportOptions = async () => {
        const choice = await showReExportDialog(reExportOptions);
        if (choice !== 'cancel' && choice !== 'keep' && choice !== 'none') {
          // Re-export with new settings
          const newOptions = { ...options };
          if (choice === 'standard') newOptions.quality = 'standard';
          else if (choice === 'compress') newOptions.quality = 'compress';
          else if (choice === 'multipage') {
            // Switch to multi-page export
            return await exportMultiPagePDF(element, filename, boardData, newOptions);
          }
          
          // Close current success dialog and re-export
          document.body.removeChild(loadingEl);
          return await exportAsPDF(element, filename, boardData, newOptions);
        }
      };
    }
    
    setTimeout(() => {
      if (document.body.contains(loadingEl)) {
        document.body.removeChild(loadingEl);
      }
      // Clean up global function
      if (window.showReExportOptions) {
        delete window.showReExportOptions;
      }
    }, 5000);
    
    return true;
  } catch (error) {
    console.error('Perfect PDF export failed:', error);
    
    // Error feedback
    loadingEl.innerHTML = `
      <div class="bg-white rounded-3xl p-10 shadow-2xl text-center max-w-md">
        <div class="text-6xl mb-4">❌</div>
        <h3 class="text-xl font-bold text-red-600 mb-2">Export Failed</h3>
        <p class="text-sm text-gray-600 mb-4">${error.message || 'Please try again'}</p>
        <button onclick="this.parentElement.parentElement.parentElement.remove()" 
                class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
          Close
        </button>
      </div>
    `;
    
    return false;
  }
};

// Perfect A4 print function with pixel-perfect alignment
export const printMoodBoard = (element, boardData = {}) => {
  // Calculate perfect content bounds
  const bounds = calculateContentBounds(element, true);
  
  // Create perfect print container
  const printContainer = document.createElement('div');
  printContainer.className = 'perfect-print-container';
  printContainer.style.cssText = `
    position: fixed;
    top: -99999px;
    left: -99999px;
    width: ${A4_WIDTH_MM}mm;
    height: ${A4_HEIGHT_MM}mm;
    background: white;
    z-index: -9999;
    box-sizing: border-box;
    padding: ${MARGIN_MM}mm;
  `;
  
  // Perfect header
  const header = document.createElement('div');
  header.className = 'perfect-print-header';
  header.style.cssText = `
    width: 100%;
    height: 30mm;
    margin-bottom: ${CONTENT_MARGIN_MM}mm;
    border-bottom: 0.5pt solid #E8B86D;
    padding-bottom: 3mm;
    box-sizing: border-box;
  `;
  
  header.innerHTML = `
    <div style="display: flex; justify-content: space-between; align-items: flex-start; height: 100%;">
      <div style="flex: 1;">
        <h1 style="margin: 0 0 2mm 0; font-size: 14pt; font-weight: bold; color: #2C3E50; font-family: Arial, sans-serif;">
          ${boardData.projectName || 'Professional Mood Board'}
        </h1>
        <p style="margin: 0; font-size: 8pt; color: #666; font-family: Arial, sans-serif; line-height: 1.2;">
          ${[
            boardData.clientName ? `Client: ${boardData.clientName}` : null,
            boardData.roomType ? `Room: ${boardData.roomType}` : null,
            `Date: ${new Date().toLocaleDateString('en-US', { 
              year: 'numeric', 
              month: 'short', 
              day: 'numeric' 
            })}`
          ].filter(Boolean).join(' • ')}
        </p>
      </div>
      <div style="text-align: right; font-size: 6pt; color: #999; font-family: Arial, sans-serif;">
        <div>A4 Print Ready</div>
        <div>Professional Quality</div>
      </div>
    </div>
  `;
  
  // Perfect content area
  const contentArea = document.createElement('div');
  contentArea.className = 'perfect-print-content';
  contentArea.style.cssText = `
    width: 100%;
    height: calc(100% - 35mm);
    position: relative;
    overflow: hidden;
    background: white;
  `;
  
  // Clone and optimize canvas
  const canvasClone = element.cloneNode(true);
  canvasClone.className = 'perfect-print-canvas';
  
  // Calculate perfect scaling
  const contentWidth = bounds.maxX - bounds.minX;
  const contentHeight = bounds.maxY - bounds.minY;
  const availableWidth = (A4_WIDTH_MM - MARGIN_MM * 2) * 3.779527559; // Convert mm to px
  const availableHeight = (A4_HEIGHT_MM - MARGIN_MM * 2 - 35) * 3.779527559; // Account for header
  
  const scaleX = availableWidth / contentWidth;
  const scaleY = availableHeight / contentHeight;
  const perfectScale = Math.min(scaleX, scaleY, 1);
  
  canvasClone.style.cssText = `
    transform: scale(${perfectScale});
    transform-origin: top left;
    width: ${contentWidth}px;
    height: ${contentHeight}px;
    position: absolute;
    top: 50%;
    left: 50%;
    margin-top: ${-(contentHeight * perfectScale) / 2}px;
    margin-left: ${-(contentWidth * perfectScale) / 2}px;
    background: white;
  `;
  
  contentArea.appendChild(canvasClone);
  printContainer.appendChild(header);
  printContainer.appendChild(contentArea);
  document.body.appendChild(printContainer);
  
  // Perfect print styles
  const perfectPrintStyles = document.createElement('style');
  perfectPrintStyles.id = 'perfect-print-styles';
  perfectPrintStyles.textContent = `
    @media print {
      /* Hide everything except our perfect print container */
      body > *:not(.perfect-print-container) {
        display: none !important;
        visibility: hidden !important;
      }
      
      /* Perfect A4 page setup */
      @page {
        size: A4 portrait;
        margin: 0;
        padding: 0;
      }
      
      /* Perfect print container */
      .perfect-print-container {
        position: static !important;
        top: 0 !important;
        left: 0 !important;
        z-index: 1 !important;
        width: 100% !important;
        height: 100vh !important;
        max-width: 210mm !important;
        max-height: 297mm !important;
        margin: 0 !important;
        padding: ${MARGIN_MM}mm !important;
        background: white !important;
        box-sizing: border-box !important;
        display: block !important;
        visibility: visible !important;
      }
      
      /* Perfect header */
      .perfect-print-header {
        display: block !important;
        visibility: visible !important;
      }
      
      /* Perfect content */
      .perfect-print-content {
        display: block !important;
        visibility: visible !important;
      }
      
      .perfect-print-content * {
        visibility: visible !important;
      }
      
      /* Hide all interactive elements */
      .print-hide,
      button,
      .fixed,
      .absolute,
      nav,
      .sidebar,
      .floating-button,
      .resize-handle,
      .canvas-controls,
      .layers-panel,
      .alignment-tools,
      .template-selector,
      .history-panel,
      .quick-actions {
        display: none !important;
        visibility: hidden !important;
      }
      
      /* Perfect image rendering */
      img {
        max-width: 100% !important;
        height: auto !important;
        image-rendering: -webkit-optimize-contrast !important;
        image-rendering: optimize-contrast !important;
        image-rendering: crisp-edges !important;
      }
      
      /* Remove all effects for clean print */
      * {
        box-shadow: none !important;
        text-shadow: none !important;
        backdrop-filter: none !important;
        filter: none !important;
        border-radius: 0 !important;
        transition: none !important;
        animation: none !important;
      }
      
      /* Perfect color reproduction */
      * {
        -webkit-print-color-adjust: exact !important;
        print-color-adjust: exact !important;
        color-adjust: exact !important;
      }
      
      /* Prevent page breaks */
      .perfect-print-container,
      .perfect-print-content,
      .canvas-element,
      .mood-board-element {
        page-break-inside: avoid !important;
        break-inside: avoid !important;
      }
    }
  `;
  document.head.appendChild(perfectPrintStyles);
  
  // Perfect print execution
  setTimeout(() => {
    // Show print preview notification
    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #4CAF50;
      color: white;
      padding: 12px 20px;
      border-radius: 8px;
      font-family: Arial, sans-serif;
      font-size: 14px;
      z-index: 10000;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
    `;
    notification.textContent = '📄 Perfect A4 print ready! Check your print preview.';
    document.body.appendChild(notification);
    
    // Trigger perfect print
    window.print();
    
    // Cleanup after print
    setTimeout(() => {
      if (document.body.contains(printContainer)) {
        document.body.removeChild(printContainer);
      }
      if (document.head.contains(perfectPrintStyles)) {
        document.head.removeChild(perfectPrintStyles);
      }
      if (document.body.contains(notification)) {
        document.body.removeChild(notification);
      }
    }, 2000);
  }, 200);
};

// Smart room/category detection based on image content and board data
const detectRoomCategories = (elements, boardData) => {
  const categories = {};
  
  // Room type keywords for categorization
  const roomKeywords = {
    'Kitchen': ['kitchen', 'cook', 'cabinet', 'counter', 'stove', 'fridge', 'sink', 'island'],
    'Bedroom': ['bedroom', 'bed', 'sleep', 'nightstand', 'dresser', 'closet', 'wardrobe'],
    'Living Room': ['living', 'sofa', 'couch', 'tv', 'entertainment', 'coffee table', 'lounge'],
    'Bathroom': ['bathroom', 'bath', 'shower', 'toilet', 'vanity', 'mirror', 'washroom'],
    'Dining Room': ['dining', 'table', 'chair', 'eat', 'meal', 'chandelier'],
    'Office': ['office', 'desk', 'work', 'study', 'computer', 'chair', 'bookshelf'],
    'Entrance': ['entrance', 'foyer', 'entry', 'hallway', 'door', 'console'],
    'Balcony': ['balcony', 'outdoor', 'patio', 'terrace', 'garden', 'deck']
  };

  // First, try to use the board's room type if available
  const boardRoomType = boardData?.roomType;
  if (boardRoomType && boardRoomType !== 'N/A') {
    // If board has a specific room type, use it as primary category
    const primaryCategory = boardRoomType.charAt(0).toUpperCase() + boardRoomType.slice(1);
    
    if (elements.length <= 6) {
      categories[primaryCategory] = elements;
      return categories;
    }
    
    // For larger collections, create sub-sections within the room type
    const itemsPerSection = Math.ceil(elements.length / Math.ceil(elements.length / 6));
    const subCategories = [
      `${primaryCategory} - Main Design`,
      `${primaryCategory} - Details`,
      `${primaryCategory} - Materials`,
      `${primaryCategory} - Accessories`,
      `${primaryCategory} - Inspiration`
    ];
    
    for (let i = 0; i < elements.length; i += itemsPerSection) {
      const sectionElements = elements.slice(i, i + itemsPerSection);
      const categoryIndex = Math.floor(i / itemsPerSection);
      const categoryName = subCategories[categoryIndex] || `${primaryCategory} - Section ${categoryIndex + 1}`;
      categories[categoryName] = sectionElements;
    }
    
    return categories;
  }

  // If no board room type, try to detect from image names/content
  elements.forEach(element => {
    const name = (element.name || element.alt || element.url || '').toLowerCase();
    let categorized = false;
    
    for (const [roomType, keywords] of Object.entries(roomKeywords)) {
      if (keywords.some(keyword => name.includes(keyword))) {
        if (!categories[roomType]) categories[roomType] = [];
        categories[roomType].push(element);
        categorized = true;
        break;
      }
    }
    
    if (!categorized) {
      if (!categories['Design Elements']) categories['Design Elements'] = [];
      categories['Design Elements'].push(element);
    }
  });

  // If still no clear categories, create logical sections
  if (Object.keys(categories).length === 0 || (Object.keys(categories).length === 1 && categories['Design Elements'])) {
    const fallbackCategories = {};
    const itemsPerSection = Math.ceil(elements.length / Math.ceil(elements.length / 6));
    
    const fallbackNames = [
      'Main Collection',
      'Design Details', 
      'Style Elements',
      'Material & Color',
      'Additional Items'
    ];
    
    for (let i = 0; i < elements.length; i += itemsPerSection) {
      const sectionElements = elements.slice(i, i + itemsPerSection);
      const sectionIndex = Math.floor(i / itemsPerSection);
      const sectionName = fallbackNames[sectionIndex] || `Section ${sectionIndex + 1}`;
      fallbackCategories[sectionName] = sectionElements;
    }
    
    return fallbackCategories;
  }

  return categories;
};

// Calculate optimal layout for category pages
const calculateCategoryLayout = (elements, availableWidth, availableHeight) => {
  const elementCount = elements.length;
  const minImageSize = 120; // Minimum image size in mm
  const maxImageSize = 80; // Maximum image size in mm (percentage of available width)
  const spacing = 8; // Spacing between images in mm

  let cols, rows;
  
  // Determine optimal grid based on element count
  if (elementCount <= 2) {
    cols = elementCount;
    rows = 1;
  } else if (elementCount <= 4) {
    cols = 2;
    rows = Math.ceil(elementCount / 2);
  } else if (elementCount <= 6) {
    cols = 3;
    rows = Math.ceil(elementCount / 3);
  } else if (elementCount <= 9) {
    cols = 3;
    rows = Math.ceil(elementCount / 3);
  } else {
    cols = 4;
    rows = Math.ceil(elementCount / 4);
  }

  // Calculate image dimensions
  const imageWidth = Math.min(
    (availableWidth - spacing * (cols - 1)) / cols,
    availableWidth * (maxImageSize / 100)
  );
  const imageHeight = imageWidth * 0.75; // 4:3 aspect ratio

  // Check if layout fits in available height
  const totalHeight = rows * imageHeight + (rows - 1) * spacing;
  if (totalHeight > availableHeight) {
    // Reduce image size to fit
    const scaleFactor = availableHeight / totalHeight;
    return {
      cols,
      rows,
      imageWidth: imageWidth * scaleFactor,
      imageHeight: imageHeight * scaleFactor,
      spacing: spacing * scaleFactor
    };
  }

  return { cols, rows, imageWidth, imageHeight, spacing };
};

// Generate prominent section header for categories
const generateSectionHeader = (pdf, categoryName, elementCount, pageWidth, currentY) => {
  const headerHeight = 20;
  const margin = MARGIN_MM;
  
  // Elegant section background with gradient effect
  pdf.setFillColor(250, 250, 250);
  pdf.rect(margin, currentY, pageWidth - margin * 2, headerHeight, 'F');
  
  // Add subtle border
  pdf.setDrawColor(230, 230, 230);
  pdf.setLineWidth(0.5);
  pdf.rect(margin, currentY, pageWidth - margin * 2, headerHeight);
  
  // Category title - larger and more prominent
  pdf.setFontSize(18);
  pdf.setFont('helvetica', 'bold');
  pdf.setTextColor(44, 62, 80);
  pdf.text(categoryName, margin + 8, currentY + 13);
  
  // Element count with better styling
  pdf.setFontSize(9);
  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(120, 120, 120);
  pdf.text(`${elementCount} items`, pageWidth - margin - 8, currentY + 13, { align: 'right' });
  
  // Elegant accent line
  pdf.setDrawColor(232, 184, 109);
  pdf.setLineWidth(3);
  pdf.line(margin + 8, currentY + headerHeight - 2, margin + 60, currentY + headerHeight - 2);
  
  return headerHeight;
};

// Multi-page PDF export with automatic categorization and file size monitoring
export const exportMultiPagePDF = async (element, filename = 'moodboard', boardData = {}, options = {}) => {
  const {
    orientation = 'portrait',
    includeHeader = true,
    includeFooter = true,
    quality = 'high',
    autoCategories = true
  } = options;

  // Get all canvas elements for Quality Controller optimization decisions
  const canvasElements = Array.from(element.querySelectorAll('[data-canvas-element="true"]'));
  
  if (canvasElements.length === 0) {
    throw new Error('No content found to export');
  }

  const elementCount = canvasElements.length;

  // Step 1: Estimate file size before export (Requirements 5.1)
  const estimation = estimateFileSize(element, { quality, orientation });
  
  // Step 2: Use Quality Controller to determine optimal settings (Requirements 2.1, 2.2, 2.3)
  const optimalSettings = determineOptimalSettings(elementCount, estimation.estimatedSizeMB);
  
  // Step 3: Check for size warnings and get user preference (Requirements 5.2)
  const warningResult = checkSizeWarning(estimation.estimatedSizeMB);
  let finalQuality = quality;
  let finalSettings = optimalSettings;
  
  if (warningResult.shouldWarn) {
    const userChoice = await showSizeWarningDialog(warningResult);
    if (userChoice === 'cancel') {
      return false; // User cancelled export
    }
    if (userChoice === 'standard') {
      finalQuality = 'standard';
      // Recalculate optimal settings for standard quality
      finalSettings = determineOptimalSettings(elementCount, estimation.estimatedSizeMB * 0.7);
    } else if (userChoice === 'compress') {
      finalQuality = 'compress';
      // Recalculate optimal settings for compressed quality
      finalSettings = determineOptimalSettings(elementCount, estimation.estimatedSizeMB * 0.5);
    }
  }

  // Enhanced loading indicator with size estimation
  const loadingEl = document.createElement('div');
  loadingEl.className = 'fixed inset-0 bg-black/60 backdrop-blur-sm z-[9999] flex items-center justify-center';
  loadingEl.innerHTML = `
    <div class="bg-white rounded-3xl p-10 shadow-2xl text-center max-w-md">
      <div class="relative mb-6">
        <div class="animate-spin rounded-full h-20 w-20 border-4 border-gray-200 border-t-secondary mx-auto"></div>
        <div class="absolute inset-0 flex items-center justify-center">
          <span class="text-2xl">📚</span>
        </div>
      </div>
      <h3 class="text-xl font-bold text-primary mb-2">Creating Multi-Page Mood Board</h3>
      <p class="text-sm text-gray-600 mb-2">Estimated size: ${estimation.estimatedSizeMB} MB</p>
      <p class="text-sm text-gray-600 mb-4">Organizing by categories and optimizing layouts (DPI: ${Math.round(finalSettings.dpi)})...</p>
      <div class="bg-gray-100 rounded-full h-2 overflow-hidden">
        <div class="bg-secondary h-full rounded-full animate-pulse" style="width: 60%"></div>
      </div>
    </div>
  `;
  document.body.appendChild(loadingEl);

  try {
    // Extract element data for categorization with error handling
    const elementData = canvasElements.map((el, index) => {
      try {
        const img = el.querySelector('img');
        const rect = el.getBoundingClientRect();
        const parentRect = element.getBoundingClientRect();
        
        return {
          element: el,
          url: img?.src || '',
          name: img?.alt || el.dataset.name || `Element ${index + 1}`,
          position: {
            x: rect.left - parentRect.left + element.scrollLeft,
            y: rect.top - parentRect.top + element.scrollTop
          },
          size: {
            width: rect.width,
            height: rect.height
          }
        };
      } catch (error) {
        console.warn(`Failed to extract data for element ${index}:`, error);
        // Provide fallback data for corrupted elements
        return {
          element: el,
          url: '',
          name: `Element ${index + 1}`,
          position: { x: 0, y: 0 },
          size: { width: 100, height: 100 }
        };
      }
    }).filter(Boolean); // Remove any null/undefined elements

    // Handle case where no valid element data was extracted
    if (elementData.length === 0) {
      throw new Error('No valid elements found for categorization');
    }

    // Categorize elements with error handling
    let categories;
    try {
      categories = autoCategories ? categorizeElements(elementData, boardData) : { 'All Items': elementData };
      
      // Validate that categories were created successfully
      if (!categories || typeof categories !== 'object' || Object.keys(categories).length === 0) {
        console.warn('Categorization failed, falling back to single category');
        categories = { 'All Items': elementData };
      }
    } catch (error) {
      console.error('Error during element categorization:', error);
      // Graceful fallback to simple pagination
      categories = { 'All Items': elementData };
    }
    
    // A4 setup
    const isLandscape = orientation === 'landscape';
    const pageWidth = isLandscape ? A4_HEIGHT_MM : A4_WIDTH_MM;
    const pageHeight = isLandscape ? A4_WIDTH_MM : A4_HEIGHT_MM;
    
    // Create PDF
    const pdf = new jsPDF({
      orientation: orientation,
      unit: 'mm',
      format: 'a4',
      compress: true,
      precision: 32
    });

    let pageNumber = 1;
    const totalCategories = Object.keys(categories).length;
    let isFirstPage = true;

    // Process each category on separate pages
    for (const [categoryName, categoryElements] of Object.entries(categories)) {
      if (!isFirstPage) {
        pdf.addPage();
        pageNumber++;
      }
      isFirstPage = false;

      let currentY = MARGIN_MM;

      // Add project header on first page only
      if (pageNumber === 1 && includeHeader) {
        const headerHeight = generatePerfectHeader(boardData, pdf, pageWidth, pageHeight);
        currentY = headerHeight + CONTENT_MARGIN_MM;
      } else {
        // Add simplified header for subsequent pages
        pdf.setFontSize(12);
        pdf.setFont('helvetica', 'bold');
        pdf.setTextColor(44, 62, 80);
        pdf.text(boardData.projectName || 'Mood Board', MARGIN_MM, currentY + 8);
        
        pdf.setFontSize(8);
        pdf.setFont('helvetica', 'normal');
        pdf.setTextColor(100, 100, 100);
        pdf.text(`Page ${pageNumber} of ${totalCategories}`, pageWidth - MARGIN_MM, currentY + 8, { align: 'right' });
        
        currentY += 15;
      }

      // Add prominent section header for each category
      const sectionHeaderHeight = generateSectionHeader(pdf, categoryName, categoryElements.length, pageWidth, currentY);
      currentY += sectionHeaderHeight + CONTENT_MARGIN_MM;

      // Calculate available space for this page
      const footerSpace = includeFooter ? 15 : 0;
      const availableWidth = pageWidth - (MARGIN_MM * 2);
      const availableHeight = pageHeight - currentY - MARGIN_MM - footerSpace;

      // Calculate optimal layout for this category
      const layout = calculateCategoryLayout(categoryElements, availableWidth, availableHeight);

      // Capture and place images for this category with Quality Controller settings
      const dpi = finalSettings.dpi;
      const scale = finalSettings.scale;

      let elementIndex = 0;
      const maxElementsPerPage = layout.rows * layout.cols;
      const elementsToProcess = categoryElements.slice(0, maxElementsPerPage);

      for (let row = 0; row < layout.rows && elementIndex < elementsToProcess.length; row++) {
        for (let col = 0; col < layout.cols && elementIndex < elementsToProcess.length; col++) {
          const elementInfo = elementsToProcess[elementIndex];
          
          try {
            // Capture individual element with Quality Controller settings
            const captureConfig = finalQuality === 'high' ? 
              CANVAS_CAPTURE_CONFIG.HIGH_QUALITY : 
              CANVAS_CAPTURE_CONFIG.STANDARD_QUALITY;

            const canvas = await html2canvas(elementInfo.element, {
              ...captureConfig,
              scale: scale,
              width: elementInfo.size.width,
              height: elementInfo.size.height
            });

            // Use Quality Controller settings for image format and quality
            const imageFormat = finalSettings.format === 'png' ? 'image/png' : 'image/jpeg';
            const imageQuality = finalSettings.jpegQuality || 0.85;
            const imgData = canvas.toDataURL(imageFormat, imageQuality);

            // Calculate position on page
            const x = MARGIN_MM + col * (layout.imageWidth + layout.spacing);
            const y = currentY + row * (layout.imageHeight + layout.spacing);

            // Add image to PDF with Quality Controller format
            const pdfFormat = imageFormat === 'image/jpeg' ? 'JPEG' : 'PNG';
            const compressionMode = finalQuality === 'compress' ? 'FAST' : 'MEDIUM';
            pdf.addImage(imgData, pdfFormat, x, y, layout.imageWidth, layout.imageHeight, undefined, compressionMode);

            // Add image label if available
            if (elementInfo.name) {
              pdf.setFontSize(6);
              pdf.setFont('helvetica', 'normal');
              pdf.setTextColor(80, 80, 80);
              const labelY = y + layout.imageHeight + 2;
              const labelText = elementInfo.name.length > 25 ? 
                elementInfo.name.substring(0, 22) + '...' : 
                elementInfo.name;
              pdf.text(labelText, x + layout.imageWidth / 2, labelY, { align: 'center' });
            }

          } catch (error) {
            console.warn(`Failed to capture element ${elementIndex} in ${categoryName}:`, error);
            
            // Add placeholder for failed captures
            pdf.setFillColor(240, 240, 240);
            const x = MARGIN_MM + col * (layout.imageWidth + layout.spacing);
            const y = currentY + row * (layout.imageHeight + layout.spacing);
            pdf.rect(x, y, layout.imageWidth, layout.imageHeight, 'F');
            
            pdf.setFontSize(8);
            pdf.setTextColor(150, 150, 150);
            pdf.text('Image not available', x + layout.imageWidth / 2, y + layout.imageHeight / 2, { align: 'center' });
          }

          elementIndex++;
        }
      }

      // Add category summary if there are more elements than fit
      if (categoryElements.length > maxElementsPerPage) {
        const remainingCount = categoryElements.length - maxElementsPerPage;
        pdf.setFontSize(8);
        pdf.setFont('helvetica', 'italic');
        pdf.setTextColor(120, 120, 120);
        pdf.text(
          `+ ${remainingCount} more items in this category`, 
          pageWidth / 2, 
          pageHeight - MARGIN_MM - 5, 
          { align: 'center' }
        );
      }

      // Add footer to each page
      if (includeFooter) {
        generateFooter(pdf, pageNumber, totalCategories, pageWidth, pageHeight);
      }

      // Update loading progress
      const progress = (pageNumber / totalCategories) * 100;
      const progressBar = loadingEl.querySelector('.bg-secondary');
      if (progressBar) {
        progressBar.style.width = `${Math.min(progress, 95)}%`;
      }
    }

    // Perfect filename
    const timestamp = new Date().toISOString().split('T')[0];
    const projectName = (boardData.projectName || 'MoodBoard')
      .replace(/[^a-zA-Z0-9]/g, '_')
      .substring(0, 20);
    const clientName = (boardData.clientName || 'Client')
      .replace(/[^a-zA-Z0-9]/g, '_')
      .substring(0, 15);
    
    const multiPageFilename = `${clientName}_${projectName}_${timestamp}_MultiPage_${finalQuality.toUpperCase()}DPI`;
    
    // Get PDF as blob to measure actual size (Requirements 5.3)
    const pdfBlob = pdf.output('blob');
    const actualSizeMB = getActualFileSize(pdfBlob);
    
    // Save PDF
    pdf.save(`${multiPageFilename}.pdf`);
    
    // Step 3: Display actual file size and offer re-export options (Requirements 5.3, 5.4)
    const reExportOptions = getReExportOptions(actualSizeMB, { quality: finalQuality, orientation });
    
    // Success feedback with file size info
    loadingEl.innerHTML = `
      <div class="bg-white rounded-3xl p-10 shadow-2xl text-center max-w-md">
        <div class="text-6xl mb-4">📚</div>
        <h3 class="text-xl font-bold text-green-600 mb-2">Optimized Multi-Page PDF Created!</h3>
        <div class="text-sm text-gray-600 mb-2">
          <div>Final size: ${actualSizeMB} MB (estimated: ${estimation.estimatedSizeMB} MB)</div>
          <div>${Object.keys(categories).length} sections • Quality: ${finalQuality} • DPI: ${Math.round(finalSettings.dpi)}</div>
          <div>Format: ${finalSettings.format} • Compression: ${finalSettings.jpegQuality}</div>
        </div>
        ${reExportOptions.needsReExport ? `
          <div class="mt-4 p-3 bg-orange-50 rounded-lg">
            <div class="text-sm text-orange-700 mb-2">${reExportOptions.message}</div>
            <button onclick="window.showMultiPageReExportOptions()" class="px-3 py-1 bg-orange-600 text-white text-sm rounded hover:bg-orange-700">
              View Options
            </button>
          </div>
        ` : ''}
      </div>
    `;
    
    // Store re-export options for later use
    if (reExportOptions.needsReExport) {
      window.showMultiPageReExportOptions = async () => {
        const choice = await showReExportDialog(reExportOptions);
        if (choice !== 'cancel' && choice !== 'keep' && choice !== 'none') {
          // Re-export with new settings
          const newOptions = { ...options };
          if (choice === 'standard') newOptions.quality = 'standard';
          else if (choice === 'compress') newOptions.quality = 'compress';
          
          // Close current success dialog and re-export
          document.body.removeChild(loadingEl);
          return await exportMultiPagePDF(element, filename, boardData, newOptions);
        }
      };
    }
    
    setTimeout(() => {
      if (document.body.contains(loadingEl)) {
        document.body.removeChild(loadingEl);
      }
      // Clean up global function
      if (window.showMultiPageReExportOptions) {
        delete window.showMultiPageReExportOptions;
      }
    }, 5000);
    
    return true;
  } catch (error) {
    console.error('Multi-page PDF export failed:', error);
    
    // Error feedback
    loadingEl.innerHTML = `
      <div class="bg-white rounded-3xl p-10 shadow-2xl text-center max-w-md">
        <div class="text-6xl mb-4">❌</div>
        <h3 class="text-xl font-bold text-red-600 mb-2">Export Failed</h3>
        <p class="text-sm text-gray-600 mb-4">${error.message || 'Please try again'}</p>
        <button onclick="this.parentElement.parentElement.parentElement.remove()" 
                class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">
          Close
        </button>
      </div>
    `;
    
    return false;
  }
};

// Smart auto-detection print function that preserves canvas style
export const printMoodBoardSmart = async (element, boardData = {}) => {
  // Get all canvas elements with their exact positions and styles
  const canvasElements = Array.from(element.querySelectorAll('[data-canvas-element="true"]'));
  
  if (canvasElements.length === 0) {
    alert('No content found to print');
    return;
  }

  // Enhanced debugging to understand board data structure
  console.log('=== PRINT DEBUG INFO ===');
  console.log('Full Board Data:', boardData);
  console.log('Board Data Keys:', boardData ? Object.keys(boardData) : 'boardData is null/undefined');
  console.log('Room Type Value:', boardData?.roomType);
  console.log('Room Type Type:', typeof boardData?.roomType);
  console.log('========================');

  // Handle case when boardData is null or undefined
  if (!boardData) {
    console.log('No board data provided, using defaults');
    boardData = {
      projectName: 'Mood Board',
      clientName: 'Client',
      roomType: 'Interior Design'
    };
  }

  // Get canvas dimensions and calculate how many pages needed
  const canvasRect = element.getBoundingClientRect();
  const A4_HEIGHT_PX = 1123; // A4 height in pixels at 96 DPI
  const A4_WIDTH_PX = 794;   // A4 width in pixels at 96 DPI
  const MARGIN_PX = 40;      // Margin in pixels
  const HEADER_HEIGHT_PX = 80; // Space for category headers

  // Calculate available space per page
  const availableHeight = A4_HEIGHT_PX - (MARGIN_PX * 2) - HEADER_HEIGHT_PX;
  const availableWidth = A4_WIDTH_PX - (MARGIN_PX * 2);

  // Group elements by their Y position to create logical sections
  const elementData = canvasElements.map(el => {
    const rect = el.getBoundingClientRect();
    const canvasRect = element.getBoundingClientRect();
    const img = el.querySelector('img');
    
    return {
      element: el,
      x: rect.left - canvasRect.left + element.scrollLeft,
      y: rect.top - canvasRect.top + element.scrollTop,
      width: rect.width,
      height: rect.height,
      img: img,
      name: img?.alt || img?.src || '',
      url: img?.src || ''
    };
  });

  // Sort by Y position and group into sections
  elementData.sort((a, b) => a.y - b.y);
  
  // Auto-detect sections based on Y gaps
  const sections = [];
  let currentSection = [];
  let lastY = -1;
  const GAP_THRESHOLD = 100; // If Y gap > 100px, start new section

  elementData.forEach(item => {
    if (lastY >= 0 && (item.y - lastY) > GAP_THRESHOLD && currentSection.length > 0) {
      sections.push([...currentSection]);
      currentSection = [];
    }
    currentSection.push(item);
    lastY = item.y + item.height;
  });
  
  if (currentSection.length > 0) {
    sections.push(currentSection);
  }

  // If no clear sections detected, create sections based on content density
  if (sections.length === 1 && elementData.length > 6) {
    const itemsPerSection = Math.ceil(elementData.length / Math.ceil(elementData.length / 6));
    const newSections = [];
    for (let i = 0; i < elementData.length; i += itemsPerSection) {
      newSections.push(elementData.slice(i, i + itemsPerSection));
    }
    sections.length = 0;
    sections.push(...newSections);
  }

  // ENHANCED: Generate category names based on board data and content
  const categoryNames = [];
  
  // Try multiple ways to get room type with better validation
  let roomType = null;
  
  if (boardData && typeof boardData === 'object') {
    // Check direct properties
    roomType = boardData.roomType || boardData.room || boardData.type || boardData.category;
    
    // Also check nested properties in case board data has different structure
    if (!roomType && boardData.data && typeof boardData.data === 'object') {
      roomType = boardData.data.roomType || boardData.data.room || boardData.data.type;
    }
    
    // Check if it's stored in a different case
    if (!roomType) {
      const keys = Object.keys(boardData);
      const roomKey = keys.find(key => key.toLowerCase().includes('room') || key.toLowerCase().includes('type'));
      if (roomKey) {
        roomType = boardData[roomKey];
      }
    }
  }
  
  console.log('Extracted room type:', roomType);
  
  // Clean and validate room type with better checks
  const isValidRoomType = roomType && 
    typeof roomType === 'string' && 
    roomType.trim() !== '' && 
    roomType.toLowerCase() !== 'n/a' && 
    roomType.toLowerCase() !== 'undefined' && 
    roomType.toLowerCase() !== 'null' &&
    roomType.toLowerCase() !== 'other' &&
    roomType.trim().length > 1;
  
  if (isValidRoomType) {
    const cleanRoomType = roomType.trim()
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
    
    console.log('Using clean room type:', cleanRoomType);
    
    if (sections.length === 1) {
      categoryNames.push(cleanRoomType);
    } else {
      sections.forEach((_, index) => {
        if (index === 0) categoryNames.push(`${cleanRoomType} - Main Collection`);
        else if (index === 1) categoryNames.push(`${cleanRoomType} - Design Details`);
        else if (index === 2) categoryNames.push(`${cleanRoomType} - Materials & Colors`);
        else if (index === 3) categoryNames.push(`${cleanRoomType} - Accessories`);
        else categoryNames.push(`${cleanRoomType} - Additional Items`);
      });
    }
  } else {
    console.log('No valid room type found, trying image content detection...');
    
    // Enhanced room detection from image content and folder names
    let detectedRoom = null;
    const roomKeywords = {
      'Kitchen': ['kitchen', 'cook', 'cabinet', 'counter', 'stove', 'fridge', 'sink', 'modular', 'culinary'],
      'Bedroom': ['bedroom', 'bed', 'sleep', 'nightstand', 'dresser', 'closet', 'wardrobe', 'master', 'guest'],
      'Living Room': ['living', 'sofa', 'couch', 'tv', 'entertainment', 'lounge', 'family', 'sitting'],
      'Bathroom': ['bathroom', 'bath', 'shower', 'toilet', 'vanity', 'mirror', 'washroom', 'powder'],
      'Dining Room': ['dining', 'table', 'chair', 'eat', 'meal', 'dining area', 'breakfast'],
      'Office': ['office', 'desk', 'work', 'study', 'computer', 'workspace', 'home office'],
      'Balcony': ['balcony', 'outdoor', 'patio', 'terrace', 'garden', 'deck', 'veranda']
    };
    
    // Check all images for room keywords with better scoring
    let bestMatch = null;
    let bestScore = 0;
    
    for (const [room, keywords] of Object.entries(roomKeywords)) {
      let score = 0;
      elementData.forEach(item => {
        // Check both the image name/alt and the URL path
        const text = (item.name + ' ' + item.url).toLowerCase();
        
        keywords.forEach(keyword => {
          // Give higher score for folder path matches (more reliable)
          if (item.url.toLowerCase().includes(`/${keyword}/`) || item.url.toLowerCase().includes(`${keyword}/`)) {
            score += 3; // Higher weight for folder path matches
          } else if (text.includes(keyword)) {
            score += 1; // Lower weight for general text matches
          }
        });
      });
      
      if (score > bestScore) {
        bestScore = score;
        bestMatch = room;
      }
    }
    
    detectedRoom = bestMatch;
    console.log('Detected room from content:', detectedRoom, 'with score:', bestScore);
    console.log('Sample URLs for detection:', elementData.slice(0, 3).map(item => item.url));
    
    const baseName = detectedRoom || 'Interior Design';
    console.log('Using base name:', baseName);
    
    if (sections.length === 1) {
      categoryNames.push(baseName);
    } else {
      sections.forEach((_, index) => {
        if (index === 0) categoryNames.push(`${baseName} - Main Collection`);
        else if (index === 1) categoryNames.push(`${baseName} - Design Details`);
        else if (index === 2) categoryNames.push(`${baseName} - Style Elements`);
        else categoryNames.push(`${baseName} - Section ${index + 1}`);
      });
    }
  }
  
  console.log('Final category names:', categoryNames);

  // Create new window for printing with preserved styles
  const printWindow = window.open('', '_blank', 'width=800,height=600');
  
  // Get original canvas styles
  const canvasStyles = window.getComputedStyle(element);
  
  let htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>${boardData.projectName || 'Mood Board'} - Print</title>
      <style>
        @page {
          size: A4 portrait;
          margin: 15mm;
        }
        
        body {
          margin: 0;
          padding: 0;
          background: ${canvasStyles.backgroundColor || '#f5f5f5'};
          font-family: ${canvasStyles.fontFamily || 'Arial, sans-serif'};
        }
        
        .page {
          page-break-after: always;
          page-break-inside: avoid;
          width: 100%;
          min-height: 100vh;
          position: relative;
          background: ${canvasStyles.backgroundColor || '#f5f5f5'};
          padding: 20px;
          box-sizing: border-box;
        }
        
        .page:last-child {
          page-break-after: auto;
        }
        
        .category-header {
          position: absolute;
          top: 20px;
          left: 20px;
          right: 20px;
          height: 60px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(255, 255, 255, 0.9);
          border-radius: 8px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          z-index: 10;
        }
        
        .category-title {
          font-size: 24px;
          font-weight: bold;
          color: #2C3E50;
          text-align: center;
        }
        
        .canvas-area {
          position: relative;
          margin-top: 80px;
          width: 100%;
          height: calc(100vh - 120px);
          background: ${canvasStyles.backgroundColor || '#f5f5f5'};
        }
        
        .canvas-element {
          position: absolute;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
          overflow: hidden;
          background: white;
        }
        
        .canvas-element img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }
        
        @media print {
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      </style>
    </head>
    <body>
  `;

  // Create pages for each section
  sections.forEach((sectionElements, sectionIndex) => {
    const categoryName = categoryNames[sectionIndex];
    
    htmlContent += `
      <div class="page">
        <div class="category-header">
          <div class="category-title">${categoryName}</div>
        </div>
        <div class="canvas-area">
    `;
    
    // Calculate scaling to fit elements on page
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    
    sectionElements.forEach(item => {
      minX = Math.min(minX, item.x);
      minY = Math.min(minY, item.y);
      maxX = Math.max(maxX, item.x + item.width);
      maxY = Math.max(maxY, item.y + item.height);
    });
    
    const contentWidth = maxX - minX;
    const contentHeight = maxY - minY;
    
    // Calculate scale to fit in available space
    const scaleX = availableWidth / contentWidth;
    const scaleY = availableHeight / contentHeight;
    const scale = Math.min(scaleX, scaleY, 1);
    
    // Add elements with preserved positioning
    sectionElements.forEach(item => {
      const scaledX = (item.x - minX) * scale;
      const scaledY = (item.y - minY) * scale;
      const scaledWidth = item.width * scale;
      const scaledHeight = item.height * scale;
      
      const imgSrc = item.img ? item.img.src : '';
      
      htmlContent += `
        <div class="canvas-element" style="
          left: ${scaledX}px;
          top: ${scaledY}px;
          width: ${scaledWidth}px;
          height: ${scaledHeight}px;
        ">
          ${imgSrc ? `<img src="${imgSrc}" alt="Design Element" />` : ''}
        </div>
      `;
    });
    
    htmlContent += `
        </div>
      </div>
    `;
  });

  htmlContent += `
    </body>
    </html>
  `;

  // Write content to new window
  printWindow.document.write(htmlContent);
  printWindow.document.close();

  // Show notification
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: #4CAF50;
    color: white;
    padding: 15px 25px;
    border-radius: 8px;
    font-family: Arial, sans-serif;
    font-size: 14px;
    z-index: 10000;
    box-shadow: 0 4px 12px rgba(0,0,0,0.3);
  `;
  notification.innerHTML = `
    <div style="font-weight: bold;">🎯 Smart Print Ready!</div>
    <div style="font-size: 12px; margin-top: 4px;">
      ${sections.length} pages auto-detected • Canvas style preserved
    </div>
  `;
  document.body.appendChild(notification);

  // Wait for images to load, then trigger print
  printWindow.onload = () => {
    setTimeout(() => {
      printWindow.print();
    }, 1000);
  };

  // Cleanup notification
  setTimeout(() => {
    if (document.body.contains(notification)) {
      document.body.removeChild(notification);
    }
  }, 5000);
};

// Update the multi-page function to use the smart version
export const printMultiPageMoodBoard = printMoodBoardSmart;

// Smart layout detection and recommendation
export const analyzeContentForOptimalLayout = (element) => {
  const canvasElements = Array.from(element.querySelectorAll('[data-canvas-element="true"]'));
  
  if (canvasElements.length === 0) {
    return { recommendation: 'single', reason: 'No content found' };
  }

  // Extract element data with error handling
  const elementData = canvasElements.map((el, index) => {
    try {
      const img = el.querySelector('img');
      return {
        url: img?.src || '',
        name: img?.alt || el.dataset.name || `Element ${index + 1}`,
      };
    } catch (error) {
      console.warn(`Failed to extract data for element ${index} in analysis:`, error);
      return {
        url: '',
        name: `Element ${index + 1}`,
      };
    }
  }).filter(Boolean);

  // Categorize elements with error handling
  let categories;
  try {
    categories = categorizeElements(elementData, boardData);
  } catch (error) {
    console.error('Error during categorization in analysis:', error);
    // Fallback to simple categorization
    categories = { 'Design Elements': elementData };
  }
  const categoryCount = Object.keys(categories).filter(cat => categories[cat].length > 0).length;
  const totalElements = canvasElements.length;

  // Decision logic
  if (totalElements <= 6) {
    return {
      recommendation: 'single',
      reason: `${totalElements} items fit well on a single page`,
      layout: 'Perfect A4 Grid'
    };
  }

  if (categoryCount >= 3 && totalElements > 8) {
    return {
      recommendation: 'multi',
      reason: `${categoryCount} distinct categories with ${totalElements} items`,
      layout: 'Multi-page with auto-categorization',
      categories: Object.keys(categories).filter(cat => categories[cat].length > 0)
    };
  }

  if (totalElements > 12) {
    return {
      recommendation: 'multi',
      reason: `${totalElements} items would be crowded on single page`,
      layout: 'Multi-page for better readability'
    };
  }

  return {
    recommendation: 'single',
    reason: `${totalElements} items can fit on single page`,
    layout: 'Perfect A4 Grid with optimal spacing'
  };
};

// Smart export function that chooses optimal layout
export const exportSmartLayout = async (element, filename = 'moodboard', boardData = {}, options = {}) => {
  const analysis = analyzeContentForOptimalLayout(element);
  
  // Show recommendation dialog
  const useRecommendation = confirm(
    `Smart Layout Recommendation: ${analysis.recommendation === 'multi' ? 'Multi-page' : 'Single page'}\n\n` +
    `Reason: ${analysis.reason}\n\n` +
    `Click OK to use recommended layout, or Cancel to choose manually.`
  );

  if (useRecommendation) {
    const exportOptions = {
      ...options,
      multiPage: analysis.recommendation === 'multi',
      autoCategories: analysis.recommendation === 'multi'
    };

    if (analysis.recommendation === 'multi') {
      return await exportMultiPagePDF(element, filename, boardData, exportOptions);
    } else {
      return await exportAsPDF(element, filename, boardData, exportOptions);
    }
  }

  // If user declined recommendation, use regular export
  return await exportAsPDF(element, filename, boardData, options);
};

// Enhanced print function with template optimization
export const printMoodBoardWithTemplate = async (element, boardData = {}, templateName = 'professional') => {
  // Apply print-optimized template before printing
  const { LAYOUT_TEMPLATES } = await import('./professionalLayouts');
  
  if (LAYOUT_TEMPLATES[templateName]) {
    // This would apply the template in a print-optimized way
    // For now, use the standard print function
    printMoodBoard(element, boardData);
  } else {
    printMoodBoard(element, boardData);
  }
};
