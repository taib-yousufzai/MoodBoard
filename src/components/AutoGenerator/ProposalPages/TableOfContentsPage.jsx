import React from 'react';
import EditableText from '../EditableText';
import useAutoGeneratorStore from '../../../store/autoGeneratorStore';

const TableOfContentsPage = ({ proposalData }) => {
    const { pages } = proposalData;
    const { updateProposalText } = useAutoGeneratorStore();

    // Calculate dynamic page numbers based on actual page structure
    const calculatePageNumbers = () => {
        let currentPage = 1;
        const sections = [];

        // Page 1: Cover Page (not in TOC)
        currentPage++;
        
        // Page 2: Table of Contents (not in TOC)
        currentPage++;

        // Page 3: About Company
        sections.push({ title: 'ABOUT US', page: currentPage.toString() });
        currentPage++;

        // Page 4: Project Overview
        sections.push({ title: 'PROJECT OVERVIEW', page: currentPage.toString() });
        currentPage++;

        // Page 5: Design Concept
        sections.push({ title: 'DESIGN CONCEPT', page: currentPage.toString() });
        currentPage++;

        // Page 6: Visual Gallery (main mood board)
        const moodBoardStartPage = currentPage;
        currentPage++;

        // Additional mood board pages (one per selected room)
        const moodBoardPages = proposalData.moodBoardPages?.length || 0;
        currentPage += moodBoardPages;

        // Mood board section shows range if multiple pages
        if (moodBoardPages > 0) {
            const moodBoardEndPage = moodBoardStartPage + moodBoardPages;
            sections.push({ 
                title: 'MOOD BOARD', 
                page: moodBoardPages > 1 ? `${moodBoardStartPage}-${moodBoardEndPage}` : moodBoardStartPage.toString()
            });
        } else {
            sections.push({ title: 'MOOD BOARD', page: moodBoardStartPage.toString() });
        }

        // Material Selections
        sections.push({ title: 'MATERIAL SELECTIONS', page: currentPage.toString() });
        currentPage++;

        // Budget Breakdown
        sections.push({ title: 'BUDGET BREAKDOWN', page: currentPage.toString() });
        currentPage++;

        // Timeline (2 pages)
        sections.push({ title: 'PROJECT TIMELINE', page: `${currentPage}-${currentPage + 1}` });
        currentPage += 2;

        // Next Steps
        sections.push({ title: 'NEXT STEPS', page: currentPage.toString() });
        currentPage++;

        // Contact Information
        sections.push({ title: 'CONTACT INFO', page: currentPage.toString() });
        currentPage++;

        // Thank You
        sections.push({ title: 'THANK YOU', page: currentPage.toString() });

        return sections;
    };

    const sections = calculatePageNumbers();

    return (
        <div className="w-full h-full bg-gray-100 relative overflow-hidden">

            {/* Main Title */}
            <div className="absolute top-12 left-0 right-0 text-center">
                <h1 className="text-4xl font-light text-gray-600 mb-2" 
                    style={{ fontFamily: "'Playfair Display', serif" }}>
                    Table of
                </h1>
                <h2 className="text-5xl font-light text-gray-800 tracking-[0.1em]"
                    style={{ fontFamily: "'Playfair Display', serif" }}>
                    CONTENT
                </h2>
            </div>

            {/* Content Grid */}
            <div className="absolute top-48 left-0 right-0 bottom-0 px-16">
                <div className="grid grid-cols-3 gap-x-16 gap-y-12 max-w-5xl mx-auto">
                    {sections.map((section, idx) => (
                        <div key={idx} className="text-center">
                            <h3 className="text-sm font-medium text-gray-600 tracking-wide uppercase mb-4">
                                <EditableText
                                    value={section.title}
                                    onChange={(value) => updateProposalText(`pages.tableOfContents.sections.${idx}.title`, value)}
                                    className="text-sm font-medium text-gray-600 tracking-wide uppercase"
                                />
                            </h3>
                            <div className="text-4xl font-light text-gray-500"
                                 style={{ fontFamily: "'Playfair Display', serif" }}>
                                <EditableText
                                    value={section.page}
                                    onChange={(value) => updateProposalText(`pages.tableOfContents.sections.${idx}.page`, value)}
                                    className="text-4xl font-light text-gray-500"
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Bottom decorative element */}
            <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2 w-32 h-px bg-gray-400"></div>
        </div>
    );
};

export default TableOfContentsPage;