import React, { useState } from 'react';
import { Download, FileText, Image, Link as LinkIcon, Printer, X, Check } from 'lucide-react';
import { exportAsImage, exportAsPDF, exportForWhatsApp, generateShareLink, printMoodBoard, exportMultiPagePDF, printMultiPageMoodBoard, exportSmartLayout, analyzeContentForOptimalLayout } from '../../utils/exportUtils';
import useMoodBoardStore from '../../store/useMoodBoardStore';
import Button from '../Shared/Button';

const ExportModal = ({ isOpen, onClose }) => {
  const { currentBoard } = useMoodBoardStore();
  const [exportSettings, setExportSettings] = useState({
    format: 'pdf',
    orientation: 'portrait',
    quality: 'high',
    includeHeader: true,
    includeFooter: true,
    includeColorPalette: true,
    multiPage: false,
    autoCategories: true
  });
  const [isExporting, setIsExporting] = useState(false);
  const [shareLink, setShareLink] = useState('');
  const [layoutAnalysis, setLayoutAnalysis] = useState(null);

  // Analyze content when modal opens
  React.useEffect(() => {
    if (isOpen) {
      const canvas = document.querySelector('.mood-board-canvas');
      if (canvas) {
        const analysis = analyzeContentForOptimalLayout(canvas);
        setLayoutAnalysis(analysis);
      }
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleExport = async () => {
    setIsExporting(true);
    const canvas = document.querySelector('.mood-board-canvas');
    
    try {
      if (exportSettings.format === 'pdf') {
        if (exportSettings.multiPage) {
          await exportMultiPagePDF(canvas, 'moodboard', currentBoard, {
            orientation: exportSettings.orientation,
            includeHeader: exportSettings.includeHeader,
            includeFooter: exportSettings.includeFooter,
            quality: exportSettings.quality,
            autoCategories: exportSettings.autoCategories
          });
        } else {
          await exportAsPDF(canvas, 'moodboard', currentBoard, {
            orientation: exportSettings.orientation,
            includeHeader: exportSettings.includeHeader,
            includeFooter: exportSettings.includeFooter,
            quality: exportSettings.quality
          });
        }
      } else if (exportSettings.format === 'png') {
        await exportAsImage(canvas, currentBoard?.projectName || 'moodboard', {
          quality: exportSettings.quality
        });
      } else if (exportSettings.format === 'whatsapp') {
        await exportForWhatsApp(canvas, currentBoard);
      }
      
      // Show success message
      setTimeout(() => {
        setIsExporting(false);
        onClose();
      }, 1000);
    } catch (error) {
      setIsExporting(false);
      alert('Export failed. Please try again.');
    }
  };

  const handleGenerateLink = async () => {
    const link = await generateShareLink(currentBoard);
    setShareLink(link);
    navigator.clipboard.writeText(link);
  };

  const handlePrint = () => {
    const canvas = document.querySelector('.mood-board-canvas');
    // Always use smart print that preserves canvas style and auto-detects pages
    printMultiPageMoodBoard(canvas, currentBoard);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b bg-gradient-to-r from-secondary/10 to-accent/10">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-display font-bold text-primary flex items-center gap-3">
                <Download size={28} />
                Export & Share
              </h2>
              <p className="text-sm text-gray-600 mt-1">
                Professional print-ready formats
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/50 rounded-full transition-colors"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-180px)] scrollbar-custom">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left: Format Selection */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg text-primary mb-4">Export Format</h3>
              
              {/* PDF Option */}
              <button
                onClick={() => setExportSettings({ ...exportSettings, format: 'pdf' })}
                className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                  exportSettings.format === 'pdf'
                    ? 'border-secondary bg-secondary/5'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <FileText size={24} className="text-red-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-primary">PDF Document</h4>
                      {exportSettings.format === 'pdf' && (
                        <Check size={20} className="text-secondary" />
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      Print-ready A4, 300 DPI, with header & footer
                    </p>
                    <div className="flex gap-2 mt-2">
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded">Professional</span>
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded">Print-ready</span>
                      {exportSettings.multiPage && (
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">📚 Multi-page</span>
                      )}
                    </div>
                  </div>
                </div>
              </button>

              {/* PNG Option */}
              <button
                onClick={() => setExportSettings({ ...exportSettings, format: 'png' })}
                className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                  exportSettings.format === 'png'
                    ? 'border-secondary bg-secondary/5'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Image size={24} className="text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-primary">High-Res Image</h4>
                      {exportSettings.format === 'png' && (
                        <Check size={20} className="text-secondary" />
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      PNG format, high resolution, transparent background
                    </p>
                    <div className="flex gap-2 mt-2">
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded">Versatile</span>
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded">High-quality</span>
                    </div>
                  </div>
                </div>
              </button>

              {/* WhatsApp Option */}
              <button
                onClick={() => setExportSettings({ ...exportSettings, format: 'whatsapp' })}
                className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                  exportSettings.format === 'whatsapp'
                    ? 'border-secondary bg-secondary/5'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-2xl">💬</span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-semibold text-primary">WhatsApp Ready</h4>
                      {exportSettings.format === 'whatsapp' && (
                        <Check size={20} className="text-secondary" />
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      Optimized for messaging apps, smaller file size
                    </p>
                    <div className="flex gap-2 mt-2">
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded">Quick share</span>
                      <span className="text-xs bg-gray-100 px-2 py-1 rounded">Optimized</span>
                    </div>
                  </div>
                </div>
              </button>
            </div>

            {/* Right: Settings */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg text-primary mb-4">Export Settings</h3>
              
              {exportSettings.format === 'pdf' && (
                <>
                  {/* Orientation */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Page Orientation
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => setExportSettings({ ...exportSettings, orientation: 'portrait' })}
                        className={`p-3 rounded-lg border-2 transition-all ${
                          exportSettings.orientation === 'portrait'
                            ? 'border-secondary bg-secondary/5'
                            : 'border-gray-200'
                        }`}
                      >
                        <div className="text-center">
                          <div className="w-8 h-12 bg-gray-200 rounded mx-auto mb-2"></div>
                          <span className="text-sm font-medium">Portrait</span>
                        </div>
                      </button>
                      <button
                        onClick={() => setExportSettings({ ...exportSettings, orientation: 'landscape' })}
                        className={`p-3 rounded-lg border-2 transition-all ${
                          exportSettings.orientation === 'landscape'
                            ? 'border-secondary bg-secondary/5'
                            : 'border-gray-200'
                        }`}
                      >
                        <div className="text-center">
                          <div className="w-12 h-8 bg-gray-200 rounded mx-auto mb-2"></div>
                          <span className="text-sm font-medium">Landscape</span>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Quality */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Print Quality
                    </label>
                    <select
                      value={exportSettings.quality}
                      onChange={(e) => setExportSettings({ ...exportSettings, quality: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-secondary"
                    >
                      <option value="high">High (300 DPI) - Print Ready</option>
                      <option value="medium">Medium (150 DPI) - Screen/Email</option>
                    </select>
                  </div>

                  {/* Multi-page Options */}
                  <div className="space-y-3">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={exportSettings.multiPage}
                        onChange={(e) => setExportSettings({ ...exportSettings, multiPage: e.target.checked })}
                        className="w-4 h-4 rounded border-gray-300 text-secondary focus:ring-secondary"
                      />
                      <div className="flex-1">
                        <span className="text-sm font-medium text-gray-700">Multi-page layout</span>
                        <p className="text-xs text-gray-500">Automatically organize by categories</p>
                      </div>
                    </label>
                    
                    {exportSettings.multiPage && (
                      <div className="ml-6 space-y-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={exportSettings.autoCategories}
                            onChange={(e) => setExportSettings({ ...exportSettings, autoCategories: e.target.checked })}
                            className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-sm text-blue-800">Auto-categorize by image type</span>
                        </label>
                        <p className="text-xs text-blue-600 ml-6">
                          Groups: Furniture, Lighting, Materials, Colors, Accessories, etc.
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Include Options */}
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={exportSettings.includeHeader}
                        onChange={(e) => setExportSettings({ ...exportSettings, includeHeader: e.target.checked })}
                        className="w-4 h-4 rounded border-gray-300 text-secondary focus:ring-secondary"
                      />
                      <span className="text-sm text-gray-700">Include header (logo, project details)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={exportSettings.includeFooter}
                        onChange={(e) => setExportSettings({ ...exportSettings, includeFooter: e.target.checked })}
                        className="w-4 h-4 rounded border-gray-300 text-secondary focus:ring-secondary"
                      />
                      <span className="text-sm text-gray-700">Include footer (contact, disclaimer)</span>
                    </label>
                  </div>
                </>
              )}

              {/* Quick Actions */}
              <div className="pt-4 border-t space-y-3">
                <h4 className="font-semibold text-sm text-gray-700">Perfect Print Actions</h4>
                
                {/* Smart Layout Recommendation */}
                {layoutAnalysis && (
                  <div className="mb-3 p-3 bg-gradient-to-r from-purple-50 to-blue-50 rounded-lg border border-purple-200">
                    <div className="flex items-start gap-2">
                      <span className="text-lg">🤖</span>
                      <div className="flex-1">
                        <h5 className="font-semibold text-purple-900 text-sm">Smart Layout Recommendation</h5>
                        <p className="text-xs text-purple-700 mt-1">
                          <strong>{layoutAnalysis.recommendation === 'multi' ? 'Multi-page' : 'Single page'}</strong> - {layoutAnalysis.reason}
                        </p>
                        {layoutAnalysis.categories && (
                          <p className="text-xs text-purple-600 mt-1">
                            Categories: {layoutAnalysis.categories.join(', ')}
                          </p>
                        )}
                        <button
                          onClick={() => setExportSettings({ 
                            ...exportSettings, 
                            multiPage: layoutAnalysis.recommendation === 'multi',
                            autoCategories: layoutAnalysis.recommendation === 'multi'
                          })}
                          className="text-xs text-purple-800 underline hover:text-purple-900 mt-1"
                        >
                          Apply recommendation
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Multi-page Info */}
                {exportSettings.multiPage && (
                  <div className="mb-3 p-3 bg-gradient-to-r from-green-50 to-blue-50 rounded-lg border border-green-200">
                    <div className="flex items-start gap-2">
                      <span className="text-lg">📚</span>
                      <div className="flex-1">
                        <h5 className="font-semibold text-green-900 text-sm">Multi-Page Mode Active</h5>
                        <p className="text-xs text-green-700 mt-1">
                          Each category will be organized on separate pages with professional headers
                        </p>
                        <p className="text-xs text-green-600 mt-1">
                          Expected pages: Hero Images, Furniture, Lighting, Materials, Colors, Accessories
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                
                <button
                  onClick={handlePrint}
                  className="w-full flex items-center gap-3 p-4 bg-gradient-to-r from-blue-50 to-green-50 hover:from-blue-100 hover:to-green-100 rounded-xl transition-all border-2 border-blue-200 hover:border-blue-300 shadow-sm hover:shadow-md"
                >
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-green-500 rounded-lg flex items-center justify-center">
                      <Printer size={24} className="text-white" />
                    </div>
                  </div>
                  <div className="text-left flex-1">
                    <div className="font-semibold text-blue-900 flex items-center gap-2">
                      {exportSettings.multiPage ? 'Multi-Page Print' : 'Perfect A4 Print'}
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                        {exportSettings.multiPage ? '📚 Organized' : '🎯 Pixel Perfect'}
                      </span>
                    </div>
                    <p className="text-xs text-blue-600 mt-1">
                      {exportSettings.multiPage 
                        ? 'Auto-categorized sections • Professional organization • Multiple pages'
                        : 'Pixel-perfect alignment • Golden ratio layout • Professional quality'
                      }
                    </p>
                  </div>
                </button>
                
                <button
                  onClick={handleGenerateLink}
                  className="w-full flex items-center gap-3 p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <LinkIcon size={20} />
                  <span className="text-sm font-medium">Generate Share Link</span>
                </button>
                
                {shareLink && (
                  <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-xs text-green-800 font-medium mb-1">✓ Link copied to clipboard!</p>
                    <p className="text-xs text-green-600 break-all">{shareLink}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t bg-gray-50 flex items-center justify-between">
          <div className="text-sm text-gray-600">
            <p className="font-medium">💡 Pro Tip:</p>
            <p>PDF format is recommended for client presentations and printing</p>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleExport} disabled={isExporting}>
              {isExporting ? 'Exporting...' : 'Export Now'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExportModal;
