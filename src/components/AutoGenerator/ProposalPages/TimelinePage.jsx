import React from 'react';

const TimelinePage = ({ proposalData }) => {
    const { pages } = proposalData;
    const timeline = pages.timeline;

    return (
        <div className="w-full h-full bg-white p-8 relative overflow-hidden">
            {/* Header */}
            <div className="mb-6">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center">
                        <span className="text-white text-lg">📅</span>
                    </div>
                    <h1 className="text-3xl font-display font-bold text-gray-800">
                        Project Timeline
                    </h1>
                </div>
                <div className="h-1 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full w-32"></div>
            </div>

            {/* Timeline Overview */}
            <div className="mb-6">
                <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-4 border border-amber-200">
                    <div className="grid grid-cols-3 gap-6 text-center">
                        <div>
                            <h2 className="text-3xl font-bold text-amber-700 mb-2">{timeline.totalWeeks}</h2>
                            <p className="text-amber-600 font-medium">Total Weeks</p>
                        </div>
                        <div>
                            <h2 className="text-3xl font-bold text-amber-700 mb-2">{proposalData.selectedRooms.length}</h2>
                            <p className="text-amber-600 font-medium">Rooms</p>
                        </div>
                        <div>
                            <h2 className="text-3xl font-bold text-amber-700 mb-2">5</h2>
                            <p className="text-amber-600 font-medium">Phases</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Timeline Phases - First 3 phases */}
            <div className="space-y-4 mb-6">
                {timeline.phases.slice(0, 3).map((phase, idx) => (
                    <div key={idx} className="relative">
                        {/* Timeline Line */}
                        {idx < 2 && (
                            <div className="absolute left-6 top-14 w-0.5 h-16 bg-gradient-to-b from-amber-400 to-orange-500"></div>
                        )}
                        
                        <div className="flex items-start gap-4">
                            {/* Phase Number */}
                            <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center flex-shrink-0 shadow-lg">
                                <span className="text-white font-bold">{idx + 1}</span>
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

            {/* Continue indicator */}
            <div className="text-center mb-6">
                <div className="inline-flex items-center gap-2 bg-amber-100 text-amber-700 px-4 py-2 rounded-full text-sm font-medium">
                    <span>Continued on next page</span>
                    <span>→</span>
                </div>
            </div>



            {/* Decorative Elements */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-amber-100 to-transparent rounded-bl-full opacity-30"></div>
        </div>
    );
};

export default TimelinePage;