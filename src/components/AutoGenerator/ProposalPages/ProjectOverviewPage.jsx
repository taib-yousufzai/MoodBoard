import React from 'react';
import EditableText from '../EditableText';
import useAutoGeneratorStore from '../../../store/autoGeneratorStore';

const ProjectOverviewPage = ({ proposalData }) => {
    const { pages } = proposalData;
    const { updateProposalText } = useAutoGeneratorStore();

    return (
        <div className="w-full h-full bg-white p-12 relative">
            {/* Header */}
            <div className="mb-10">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center">
                        <span className="text-white text-lg">📋</span>
                    </div>
                    <h1 className="text-3xl font-display font-bold text-gray-800">
                        Project Overview
                    </h1>
                </div>
                <div className="h-1 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full w-32"></div>
            </div>

            {/* Project Details */}
            <div className="grid grid-cols-2 gap-16 mb-16">
                {/* Left Column */}
                <div className="space-y-8">
                    {/* Project Scope */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">Project Scope</h2>
                        <p className="text-gray-600 leading-relaxed">
                            <EditableText
                                value={pages.projectOverview.scope}
                                onChange={(value) => updateProposalText('pages.projectOverview.scope', value)}
                                className="text-gray-600 leading-relaxed"
                                multiline={true}
                            />
                        </p>
                    </div>

                    {/* Design Style */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">Design Style</h2>
                        <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl p-4 border border-amber-200">
                            <h3 className="font-semibold text-amber-800 mb-2 capitalize">
                                <EditableText
                                    value={pages.projectOverview.style}
                                    onChange={(value) => updateProposalText('pages.projectOverview.style', value)}
                                    className="font-semibold text-amber-800 capitalize"
                                />
                            </h3>
                            <p className="text-gray-700 text-sm leading-relaxed">
                                <EditableText
                                    value={pages.projectOverview.approach}
                                    onChange={(value) => updateProposalText('pages.projectOverview.approach', value)}
                                    className="text-gray-700 text-sm leading-relaxed"
                                    multiline={true}
                                />
                            </p>
                        </div>
                    </div>

                    {/* Color Palette Preview */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">Color Palette</h2>
                        <div className="grid grid-cols-3 gap-3 max-w-xs">
                            {proposalData.overallColorPalette.slice(0, 6).map((color, idx) => (
                                <div key={idx} className="text-center">
                                    <div
                                        className="w-12 h-12 rounded-xl shadow-md border-2 border-white mx-auto"
                                        style={{ backgroundColor: color }}
                                    ></div>
                                    <span className="text-xs text-gray-500 mt-1 block font-mono">
                                        {color}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Right Column */}
                <div className="space-y-8">
                    {/* Project Goals */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">Project Goals</h2>
                        <div className="space-y-3">
                            {pages.projectOverview.goals.map((goal, idx) => (
                                <div key={idx} className="flex items-start gap-3">
                                    <div className="w-6 h-6 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                                        <span className="text-white text-xs font-bold">{idx + 1}</span>
                                    </div>
                                    <span className="text-gray-700">
                                        <EditableText
                                            value={goal}
                                            onChange={(value) => updateProposalText(`pages.projectOverview.goals.${idx}`, value)}
                                            className="text-gray-700"
                                        />
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Room Breakdown */}
                    <div>
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">Spaces Included</h2>
                        <div className="grid grid-cols-2 gap-3">
                            {proposalData.selectedRooms.map((room, idx) => (
                                <div key={idx} className="bg-gray-50 rounded-lg p-3 text-center">
                                    <span className="text-gray-700 font-medium">{room}</span>
                                </div>
                            ))}
                        </div>
                    </div>


                </div>
            </div>



            {/* Decorative Elements */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-amber-100 to-transparent rounded-bl-full opacity-30"></div>
        </div>
    );
};

export default ProjectOverviewPage;