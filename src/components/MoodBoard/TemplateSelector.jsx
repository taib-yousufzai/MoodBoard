import React, { useState } from 'react';
import { Layout, X } from 'lucide-react';
import { LAYOUT_TEMPLATES } from '../../utils/professionalLayouts';
import useMoodBoardStore from '../../store/useMoodBoardStore';

const TemplateSelector = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { canvasElements, setCanvasElements } = useMoodBoardStore();

  const applyTemplate = (templateKey) => {
    const template = LAYOUT_TEMPLATES[templateKey];
    if (template && canvasElements.length > 0) {
      const arranged = template.apply(canvasElements);
      setCanvasElements(arranged);
      setIsOpen(false);
    }
  };

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed right-6 bottom-24 bg-gradient-to-r from-secondary to-accent text-white rounded-full shadow-2xl p-4 print-hide z-40 hover:scale-110 transition-transform group"
        title="Professional Templates"
      >
        <Layout size={24} />
        <div className="absolute -top-2 -left-2 bg-red-500 text-white text-xs w-6 h-6 rounded-full flex items-center justify-center font-bold animate-pulse">
          ✨
        </div>
      </button>

      {/* Template Modal */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden">
            {/* Header */}
            <div className="p-6 border-b bg-gradient-to-r from-secondary/10 to-accent/10">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-display font-bold text-primary">
                    Professional Templates
                  </h2>
                  <p className="text-sm text-gray-600 mt-1">
                    Choose a layout for presentation-ready mood boards
                  </p>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-white/50 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>
            </div>

            {/* Templates Grid */}
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)] scrollbar-custom">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Object.entries(LAYOUT_TEMPLATES).map(([key, template]) => (
                  <button
                    key={key}
                    onClick={() => applyTemplate(key)}
                    className="group relative bg-gradient-to-br from-gray-50 to-white rounded-2xl p-6 border-2 border-gray-200 hover:border-secondary hover:shadow-xl transition-all duration-300 text-left"
                  >
                    {/* Icon */}
                    <div className="w-16 h-16 bg-gradient-to-br from-secondary to-accent rounded-2xl flex items-center justify-center text-3xl mb-4 group-hover:scale-110 transition-transform">
                      {template.icon}
                    </div>

                    {/* Name */}
                    <h3 className="font-display font-bold text-lg text-primary mb-2">
                      {template.name}
                    </h3>

                    {/* Description */}
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {template.description}
                    </p>

                    {/* Perfect A4 Print Badges */}
                    <div className="mt-2 flex flex-wrap gap-1">
                      {(key === 'grid' || key === 'heroFocus' || key === 'perfectA4Print' || key === 'inspirationBoard') && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          📄 A4 Print Ready
                        </span>
                      )}
                      {key === 'perfectA4Print' && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          🎯 Pixel Perfect
                        </span>
                      )}
                      {(key === 'grid' || key === 'perfectA4Print') && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                          ✨ Golden Ratio
                        </span>
                      )}
                    </div>

                    {/* Hover Effect */}
                    <div className="absolute inset-0 bg-gradient-to-br from-secondary/5 to-accent/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />

                    {/* Apply Badge */}
                    <div className="absolute top-4 right-4 bg-secondary text-white text-xs px-3 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                      Apply
                    </div>
                  </button>
                ))}
              </div>

              {/* Info Box */}
              <div className="mt-8 p-6 bg-blue-50 border border-blue-200 rounded-2xl">
                <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
                  💡 Pro Tips
                </h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Templates automatically arrange your images professionally</li>
                  <li>• First image becomes the hero/focal point</li>
                  <li>• All layouts follow 8px grid for perfect alignment</li>
                  <li>• You can still manually adjust after applying</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TemplateSelector;
