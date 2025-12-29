import React from 'react';
import EditableText from '../EditableText';
import useAutoGeneratorStore from '../../../store/autoGeneratorStore';

const TimelinePage2 = ({ proposalData }) => {
    const { pages } = proposalData;
    const timeline = pages.timeline;
    const { updateProposalText } = useAutoGeneratorStore();

    return (
        <div className="w-full h-full bg-white p-8 relative overflow-hidden">
            {/* Header */}
            <div className="mb-6">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center">
                        <span className="text-white text-lg">📅</span>
                    </div>
                    <h1 className="text-3xl font-display font-bold text-gray-800">
                        Project Timeline (Continued)
                    </h1>
                </div>
                <div className="h-1 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full w-32"></div>
            </div>

            {/* Timeline Phases - Remaining phases */}
            <div className="space-y-4 mb-8">
                {timeline.phases.slice(3).map((phase, idx) => (
                    <div key={idx} className="relative">
                        {/* Timeline Line */}
                        {idx < timeline.phases.slice(3).length - 1 && (
                            <div className="absolute left-6 top-14 w-0.5 h-16 bg-gradient-to-b from-amber-400 to-orange-500"></div>
                        )}
                        
                        <div className="flex items-start gap-4">
                            {/* Phase Number */}
                            <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center flex-shrink-0 shadow-lg">
                                <span className="text-white font-bold">{idx + 4}</span>
                            </div>

                            {/* Phase Content */}
                            <div className="flex-1 bg-gray-50 rounded-2xl p-4">
                                <div className="flex items-center justify-between mb-3">
                                    <h3 className="text-xl font-semibold text-gray-800">{phase.phase}</h3>
                                    <span className="bg-gradient-to-r from-amber-400 to-orange-500 text-white px-4 py-2 rounded-full text-sm font-medium">
                                        {phase.duration}
                                    </span>
                                </div>
                                
                                <div className="grid grid-cols-2 gap-3">
                                    {phase.tasks.map((task, taskIdx) => (
                                        <div key={taskIdx} className="flex items-center gap-3">
                                            <div className="w-2 h-2 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full"></div>
                                            <span className="text-gray-700">{task}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Key Milestones */}
            <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Key Milestones</h2>
                <div className="grid grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                            <span className="text-white text-lg">📐</span>
                        </div>
                        <h3 className="font-semibold text-gray-800 mb-2">Design Approval</h3>
                        <p className="text-sm text-gray-600">Week 3-4</p>
                    </div>
                    <div className="text-center p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border border-green-200">
                        <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                            <span className="text-white text-lg">🔨</span>
                        </div>
                        <h3 className="font-semibold text-gray-800 mb-2">Construction Start</h3>
                        <p className="text-sm text-gray-600">Week 6-7</p>
                    </div>
                    <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-violet-50 rounded-xl border border-purple-200">
                        <div className="w-10 h-10 bg-gradient-to-br from-purple-400 to-violet-500 rounded-xl flex items-center justify-center mx-auto mb-3">
                            <span className="text-white text-lg">🏠</span>
                        </div>
                        <h3 className="font-semibold text-gray-800 mb-2">Project Completion</h3>
                        <p className="text-sm text-gray-600">Week {timeline.totalWeeks}</p>
                    </div>
                </div>
            </div>

            {/* Decorative Elements */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-amber-100 to-transparent rounded-bl-full opacity-30"></div>
        </div>
    );
};

export default TimelinePage2;