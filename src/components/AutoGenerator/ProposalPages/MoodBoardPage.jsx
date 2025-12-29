import React from 'react';

const MoodBoardPage = ({ page }) => {
    const { roomLabel, roomIcon, heroImage, supportingImages, colorPalette } = page;

    return (
        <div className="w-full h-full bg-gray-50 p-8 relative overflow-hidden">
            {/* Header */}
            <div className="mb-8">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center">
                        <span className="text-white text-xl">{roomIcon}</span>
                    </div>
                    <h1 className="text-3xl font-display font-bold text-gray-800">
                        {roomLabel}
                    </h1>
                </div>
                <div className="h-1 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full w-24"></div>
            </div>

            {/* Main Layout */}
            <div className="grid grid-cols-12 grid-rows-8 gap-4 h-[calc(100%-120px)]">
                {/* Hero Image - Large */}
                {heroImage && (
                    <div className="col-span-7 row-span-5 relative">
                        <img
                            src={heroImage.url}
                            alt={`${roomLabel} - Hero`}
                            className="w-full h-full object-cover rounded-2xl shadow-lg"
                            crossOrigin="anonymous"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-2xl"></div>
                    </div>
                )}

                {/* Supporting Image 1 - Medium */}
                {supportingImages[0] && (
                    <div className="col-span-5 row-span-3 relative">
                        <img
                            src={supportingImages[0].url}
                            alt={`${roomLabel} - Support 1`}
                            className="w-full h-full object-cover rounded-xl shadow-md"
                            crossOrigin="anonymous"
                        />
                    </div>
                )}

                {/* Supporting Image 2 - Small */}
                {supportingImages[1] && (
                    <div className="col-span-3 row-span-2 relative">
                        <img
                            src={supportingImages[1].url}
                            alt={`${roomLabel} - Support 2`}
                            className="w-full h-full object-cover rounded-xl shadow-md"
                            crossOrigin="anonymous"
                        />
                    </div>
                )}

                {/* Supporting Image 3 - Small */}
                {supportingImages[2] && (
                    <div className="col-span-2 row-span-2 relative">
                        <img
                            src={supportingImages[2].url}
                            alt={`${roomLabel} - Support 3`}
                            className="w-full h-full object-cover rounded-xl shadow-md"
                            crossOrigin="anonymous"
                        />
                    </div>
                )}

                {/* Color Palette Section */}
                <div className="col-span-7 row-span-3 bg-white rounded-2xl shadow-lg p-6 flex flex-col justify-center">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">Color Palette</h3>
                    <div className="grid grid-cols-5 gap-4">
                        {colorPalette.map((color, idx) => (
                            <div key={idx} className="text-center">
                                <div
                                    className="w-full h-16 rounded-xl shadow-sm border-2 border-gray-100 mb-2"
                                    style={{ backgroundColor: color }}
                                ></div>
                                <span className="text-xs text-gray-600 font-mono block">
                                    {color}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Design Notes */}
                <div className="col-span-5 row-span-5 bg-white rounded-2xl shadow-lg p-4">
                    <h3 className="text-lg font-semibold text-gray-800 mb-3">Design Notes</h3>
                    <div className="space-y-4 text-sm text-gray-600">
                        <div>
                            <h4 className="font-medium text-gray-800 mb-2">Materials</h4>
                            <ul className="space-y-1 text-xs">
                                <li>• Premium wood finishes</li>
                                <li>• Soft textile accents</li>
                                <li>• Quality hardware details</li>
                            </ul>
                        </div>
                        <div>
                            <h4 className="font-medium text-gray-800 mb-2">Lighting</h4>
                            <ul className="space-y-1 text-xs">
                                <li>• Ambient ceiling fixtures</li>
                                <li>• Task-specific lighting</li>
                                <li>• Natural light enhancement</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>

            {/* Decorative Elements */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-amber-200/30 to-transparent rounded-bl-full"></div>
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-orange-200/30 to-transparent rounded-tr-full"></div>
        </div>
    );
};

export default MoodBoardPage;