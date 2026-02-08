import React from 'react';
import EditableText from '../EditableText';
import useAutoGeneratorStore from '../../../store/autoGeneratorStore';

const CoverPage = ({ proposalData }) => {
    const { pages, companyInfo } = proposalData;
    const { updateProposalText } = useAutoGeneratorStore();

    return (
        <div className="w-full h-full relative overflow-hidden">
            {/* Background Image with Overlay */}
            <div className="absolute inset-0">
                {/* Modern Interior Background */}
                <div className="w-full h-full bg-gradient-to-br from-gray-100 via-gray-200 to-gray-300 relative">
                    {/* Simulated Interior Space */}
                    <div className="absolute inset-0 opacity-30">
                        {/* Floor */}
                        <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-gradient-to-t from-gray-400 to-gray-300"></div>
                        
                        {/* Wall panels */}
                        <div className="absolute left-0 top-0 w-1/3 h-2/3 bg-gradient-to-br from-gray-800 to-gray-700"></div>
                        <div className="absolute right-0 top-0 w-1/4 h-2/3 bg-gradient-to-bl from-gray-600 to-gray-500"></div>
                        
                        {/* Furniture silhouettes */}
                        <div className="absolute bottom-1/4 left-1/2 transform -translate-x-1/2 w-32 h-16 bg-gray-700 rounded-lg opacity-40"></div>
                        <div className="absolute bottom-1/4 right-1/4 w-12 h-24 bg-gray-600 rounded opacity-30"></div>
                    </div>
                </div>
                
                {/* Dark overlay for text readability */}
                <div className="absolute inset-0 bg-black/40"></div>
            </div>

            {/* Geometric Lines */}
            <div className="absolute inset-0">
                {/* Top horizontal line */}
                <div className="absolute top-1/3 left-0 right-0 h-px bg-white/60"></div>
                {/* Bottom horizontal line */}
                <div className="absolute bottom-1/3 left-0 right-0 h-px bg-white/60"></div>
                {/* Left vertical line */}
                <div className="absolute left-1/4 top-0 bottom-0 w-px bg-white/40"></div>
                {/* Right vertical line */}
                <div className="absolute right-1/4 top-0 bottom-0 w-px bg-white/40"></div>
            </div>

            {/* Header */}
            <div className="absolute top-8 left-8 right-8 z-10">
                <div className="flex items-start justify-between">
                    <div className="text-white">
                        <h1 className="text-lg font-light tracking-[0.2em] uppercase">
                            <EditableText
                                value={companyInfo.name}
                                onChange={(value) => updateProposalText('companyInfo.name', value)}
                                className="text-lg font-light tracking-[0.2em] uppercase"
                            />
                        </h1>
                        <p className="text-white/80 text-xs mt-1 font-light tracking-wide">
                            <EditableText
                                value={companyInfo.tagline}
                                onChange={(value) => updateProposalText('companyInfo.tagline', value)}
                                className="text-white/80 text-xs mt-1 font-light tracking-wide"
                            />
                        </p>
                    </div>
                    <div className="text-right text-white/70 text-xs font-light">
                        <p>
                            <EditableText
                                value={pages.cover.date}
                                onChange={(value) => updateProposalText('pages.cover.date', value)}
                                className="text-white/70 text-xs font-light"
                            />
                        </p>
                    </div>
                </div>
            </div>

            {/* Main Title */}
            <div className="absolute inset-0 flex items-center justify-center z-10">
                <div className="text-center text-white">
                    <h1 className="text-4xl md:text-5xl font-light tracking-[0.15em] uppercase mb-2" 
                        style={{ fontFamily: "'Playfair Display', serif" }}>
                        Brass Space Interior Solution
                    </h1>
                    <h2 className="text-6xl md:text-7xl font-light tracking-[0.2em] uppercase leading-none"
                        style={{ fontFamily: "'Playfair Display', serif" }}>
                        PROJECT
                    </h2>
                    <h2 className="text-6xl md:text-7xl font-light tracking-[0.2em] uppercase leading-none mt-2"
                        style={{ fontFamily: "'Playfair Display', serif" }}>
                        PROPOSAL
                    </h2>
                </div>
            </div>

            {/* Project Details - Bottom Left */}
            <div className="absolute bottom-8 left-8 text-white z-10">
                <div className="space-y-2">
                    <div>
                        <p className="text-xs text-white/60 uppercase tracking-wide font-light">Project</p>
                        <p className="text-sm font-medium">
                            <EditableText
                                value={proposalData.projectName}
                                onChange={(value) => updateProposalText('projectName', value)}
                                className="text-sm font-medium"
                            />
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-white/60 uppercase tracking-wide font-light">Client</p>
                        <p className="text-sm font-medium">
                            <EditableText
                                value={proposalData.clientName}
                                onChange={(value) => updateProposalText('clientName', value)}
                                className="text-sm font-medium"
                            />
                        </p>
                    </div>
                    <div>
                        <p className="text-xs text-white/60 uppercase tracking-wide font-light">Style</p>
                        <p className="text-sm font-medium capitalize">
                            <EditableText
                                value={proposalData.designStyle}
                                onChange={(value) => updateProposalText('designStyle', value)}
                                className="text-sm font-medium capitalize"
                            />
                        </p>
                    </div>
                </div>
            </div>

            {/* Contact Info - Bottom Right */}
            <div className="absolute bottom-8 right-8 text-white z-10 text-right">
                <div className="space-y-1 text-xs font-light">
                    <p className="text-white/80">
                        <EditableText
                            value={companyInfo.website}
                            onChange={(value) => updateProposalText('companyInfo.website', value)}
                            className="text-white/80"
                        />
                    </p>
                    <p className="text-white/80">
                        <EditableText
                            value={companyInfo.phone}
                            onChange={(value) => updateProposalText('companyInfo.phone', value)}
                            className="text-white/80"
                        />
                    </p>
                    <p className="text-white/80">
                        <EditableText
                            value={companyInfo.email}
                            onChange={(value) => updateProposalText('companyInfo.email', value)}
                            className="text-white/80"
                        />
                    </p>
                </div>
            </div>

            {/* Subtle Brand Mark */}
            <div className="absolute top-1/2 left-8 transform -translate-y-1/2 z-10">
                <div className="w-1 h-16 bg-gradient-to-b from-white/60 to-transparent"></div>
            </div>

            <div className="absolute top-1/2 right-8 transform -translate-y-1/2 z-10">
                <div className="w-1 h-16 bg-gradient-to-b from-white/60 to-transparent"></div>
            </div>
        </div>
    );
};

export default CoverPage;