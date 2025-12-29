import React, { useState, useRef } from 'react';
import { ArrowLeft, Download, FileText, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import useAutoGeneratorStore from '../../store/autoGeneratorStore';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { CANVAS_CAPTURE_CONFIG, SCALE_SETTINGS } from '../../utils/pdfOptimizationConfig.js';

// Import all page components
import CoverPage from './ProposalPages/CoverPage';
import TableOfContentsPage from './ProposalPages/TableOfContentsPage';
import AboutCompanyPage from './ProposalPages/AboutCompanyPage';
import ProjectOverviewPage from './ProposalPages/ProjectOverviewPage';
import DesignConceptPage from './ProposalPages/DesignConceptPage';
import MoodBoardPage from './ProposalPages/MoodBoardPage';
import VisualGalleryPage from './ProposalPages/VisualGalleryPage';
import MaterialSelectionsPage from './ProposalPages/MaterialSelectionsPage';
import BudgetBreakdownPage from './ProposalPages/BudgetBreakdownPage';
import TimelinePage from './ProposalPages/TimelinePage';
import TimelinePage2 from './ProposalPages/TimelinePage2';
import ContactPage from './ProposalPages/ContactPage';
import ContactPage2 from './ProposalPages/ContactPage2';
import ThankYouPage from './ProposalPages/ThankYouPage';

const A4_WIDTH = 595;
const A4_HEIGHT = 842;

const ProposalViewer = ({ onBack }) => {
    const { proposalData, projectName, clientName } = useAutoGeneratorStore();
    const [selectedPageIndex, setSelectedPageIndex] = useState(0);
    const [isExporting, setIsExporting] = useState(false);
    const pageRefs = useRef({});

    if (!proposalData) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">No Proposal Data</h2>
                    <button
                        onClick={onBack}
                        className="px-6 py-3 bg-amber-500 text-white rounded-xl hover:bg-amber-600 transition-colors"
                    >
                        Go Back
                    </button>
                </div>
            </div>
        );
    }

    // Build all pages
    const allPages = [
        { id: 'cover', title: 'Cover Page', component: CoverPage },
        { id: 'toc', title: 'Table of Contents', component: TableOfContentsPage },
        { id: 'about', title: 'About Company', component: AboutCompanyPage },
        { id: 'overview', title: 'Project Overview', component: ProjectOverviewPage },
        { id: 'concept', title: 'Design Concept', component: DesignConceptPage },
        { id: 'gallery', title: 'Mood Board', component: VisualGalleryPage },
        ...proposalData.moodBoardPages.map((page, idx) => ({
            id: `mood-${page.roomId}`,
            title: `${page.roomLabel} Mood Board`,
            component: MoodBoardPage,
            props: { page }
        })),
        { id: 'materials', title: 'Material Selections', component: MaterialSelectionsPage },
        { id: 'budget', title: 'Budget Breakdown', component: BudgetBreakdownPage },
        { id: 'timeline', title: 'Project Timeline', component: TimelinePage },
        { id: 'timeline2', title: 'Project Timeline (Continued)', component: TimelinePage2 },
        { id: 'contact', title: 'Next Steps', component: ContactPage },
        { id: 'contact2', title: 'Contact Information', component: ContactPage2 },
        { id: 'thankyou', title: 'Thank You', component: ThankYouPage }
    ];

    const currentPage = allPages[selectedPageIndex];

    const handleExportPDF = async () => {
        setIsExporting(true);

        try {
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'px',
                format: [A4_WIDTH, A4_HEIGHT],
                compress: true,
            });

            for (let i = 0; i < allPages.length; i++) {
                const page = allPages[i];
                const pageElement = pageRefs.current[page.id];

                if (!pageElement) continue;

                // Add new page (except first)
                if (i > 0) {
                    pdf.addPage([A4_WIDTH, A4_HEIGHT], 'portrait');
                }

                // Small delay to ensure proper rendering
                await new Promise(resolve => setTimeout(resolve, 100));

                // Capture page with optimized settings for consistency
                const canvas = await html2canvas(pageElement, {
                    ...CANVAS_CAPTURE_CONFIG.STANDARD_QUALITY,
                    scale: SCALE_SETTINGS.STANDARD, // Use optimized scale factor of 2
                    width: A4_WIDTH,
                    height: A4_HEIGHT,
                    scrollX: 0,
                    scrollY: 0,
                    windowWidth: A4_WIDTH,
                    windowHeight: A4_HEIGHT,
                    foreignObjectRendering: false
                });

                const imgData = canvas.toDataURL('image/png', 1.0);
                pdf.addImage(imgData, 'PNG', 0, 0, A4_WIDTH, A4_HEIGHT, undefined, 'FAST');
            }

            // Download PDF
            const filename = `${projectName || 'Interior_Design_Proposal'}_${clientName || 'Client'}.pdf`.replace(/\s+/g, '_');
            pdf.save(filename);
        } catch (error) {
            console.error('PDF export failed:', error);
            alert('Failed to export PDF. Please try again.');
        }

        setIsExporting(false);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-100 via-gray-50 to-gray-100">
            {/* Header */}
            <header className="bg-white/90 backdrop-blur-lg border-b border-gray-200 sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-6 py-4">
                    <div className="flex items-center justify-between">
                        <button
                            onClick={onBack}
                            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
                        >
                            <ArrowLeft className="w-5 h-5" />
                            <span className="font-medium">Back to Generator</span>
                        </button>

                        <div className="text-center">
                            <h1 className="text-xl font-display font-bold text-gray-800">
                                {proposalData.projectName}
                            </h1>
                            <p className="text-sm text-gray-500">
                                Complete Design Proposal • {allPages.length} Pages
                            </p>
                        </div>

                        <button
                            onClick={handleExportPDF}
                            disabled={isExporting}
                            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50"
                        >
                            {isExporting ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                                <FileText className="w-4 h-4" />
                            )}
                            <span>{isExporting ? 'Generating PDF...' : 'Export PDF'}</span>
                        </button>
                    </div>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-6 py-8">
                <div className="flex gap-8">
                    {/* Page Navigation Sidebar */}
                    <div className="w-64 flex-shrink-0 space-y-2">
                        <h3 className="font-semibold text-gray-700 mb-4">
                            Pages ({allPages.length})
                        </h3>
                        
                        <div className="space-y-1 max-h-[calc(100vh-200px)] overflow-y-auto">
                            {allPages.map((page, idx) => (
                                <button
                                    key={page.id}
                                    onClick={() => setSelectedPageIndex(idx)}
                                    className={`w-full p-3 rounded-lg border text-left transition-all ${
                                        idx === selectedPageIndex
                                            ? 'border-amber-400 bg-amber-50 shadow-md'
                                            : 'border-gray-200 bg-white hover:border-gray-300'
                                    }`}
                                >
                                    <div className="text-sm font-medium text-gray-800">
                                        {idx + 1}. {page.title}
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Main Preview */}
                    <div className="flex-1">
                        {/* Page Controls */}
                        <div className="flex items-center justify-between mb-6">
                            <button
                                onClick={() => setSelectedPageIndex(Math.max(0, selectedPageIndex - 1))}
                                disabled={selectedPageIndex === 0}
                                className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-30 transition-all"
                            >
                                <ChevronLeft className="w-4 h-4" />
                                <span>Previous</span>
                            </button>

                            <div className="text-center">
                                <div className="text-lg font-semibold text-gray-800">
                                    {currentPage.title}
                                </div>
                                <div className="text-sm text-gray-500">
                                    Page {selectedPageIndex + 1} of {allPages.length}
                                </div>
                            </div>

                            <button
                                onClick={() => setSelectedPageIndex(Math.min(allPages.length - 1, selectedPageIndex + 1))}
                                disabled={selectedPageIndex === allPages.length - 1}
                                className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-30 transition-all"
                            >
                                <span>Next</span>
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Page Preview */}
                        <div className="bg-white rounded-2xl shadow-2xl p-8 flex items-center justify-center">
                            <div
                                className="transform origin-center"
                                style={{
                                    transform: 'scale(0.8)',
                                    transformOrigin: 'center',
                                }}
                            >
                                <div
                                    ref={el => pageRefs.current[currentPage.id] = el}
                                    style={{
                                        width: A4_WIDTH,
                                        height: A4_HEIGHT,
                                        backgroundColor: '#FFFFFF',
                                        position: 'relative',
                                        overflow: 'hidden',
                                        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                                    }}
                                >
                                    <currentPage.component 
                                        proposalData={proposalData} 
                                        {...(currentPage.props || {})}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Hidden Full-Size Pages for Export */}
            <div style={{ position: 'absolute', left: '-9999px', top: 0 }}>
                {allPages.map((page) => (
                    <div
                        key={page.id}
                        ref={el => pageRefs.current[page.id] = el}
                        style={{
                            width: A4_WIDTH,
                            height: A4_HEIGHT,
                            backgroundColor: '#FFFFFF',
                            position: 'relative',
                            overflow: 'hidden',
                        }}
                    >
                        <page.component 
                            proposalData={proposalData} 
                            {...(page.props || {})}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ProposalViewer;