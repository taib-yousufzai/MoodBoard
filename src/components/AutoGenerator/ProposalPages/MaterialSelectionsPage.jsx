import React from 'react';
import EditableText from '../EditableText';
import useAutoGeneratorStore from '../../../store/autoGeneratorStore';

const MaterialSelectionsPage = ({ proposalData }) => {
    const { pages } = proposalData;
    const { updateProposalText } = useAutoGeneratorStore();

    return (
        <div className="w-full h-full bg-white p-12 relative">
            {/* Header */}
            <div className="mb-10">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center">
                        <span className="text-white text-lg">🏗️</span>
                    </div>
                    <h1 className="text-3xl font-display font-bold text-gray-800">
                        Material Selections
                    </h1>
                </div>
                <div className="h-1 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full w-32"></div>
            </div>

            {/* Materials Grid */}
            <div className="grid grid-cols-2 gap-8 mb-10">
                {/* Flooring */}
                <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-2xl p-6 border border-amber-200">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-orange-500 rounded-lg flex items-center justify-center">
                            <span className="text-white text-sm">🏠</span>
                        </div>
                        <h2 className="text-xl font-semibold text-gray-800">Flooring</h2>
                    </div>
                    <div className="space-y-3">
                        {pages.materialSelections.flooring.map((material, idx) => (
                            <div key={idx} className="flex items-center gap-3 p-3 bg-white rounded-lg">
                                <div className="w-4 h-4 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full"></div>
                                <span className="text-gray-700 font-medium">{material}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Walls */}
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-200">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-lg flex items-center justify-center">
                            <span className="text-white text-sm">🎨</span>
                        </div>
                        <h2 className="text-xl font-semibold text-gray-800">Wall Treatments</h2>
                    </div>
                    <div className="space-y-3">
                        {pages.materialSelections.walls.map((material, idx) => (
                            <div key={idx} className="flex items-center gap-3 p-3 bg-white rounded-lg">
                                <div className="w-4 h-4 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full"></div>
                                <span className="text-gray-700 font-medium">{material}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Furniture */}
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-200">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-emerald-500 rounded-lg flex items-center justify-center">
                            <span className="text-white text-sm">🪑</span>
                        </div>
                        <h2 className="text-xl font-semibold text-gray-800">Furniture & Finishes</h2>
                    </div>
                    <div className="space-y-3">
                        {pages.materialSelections.furniture.map((material, idx) => (
                            <div key={idx} className="flex items-center gap-3 p-3 bg-white rounded-lg">
                                <div className="w-4 h-4 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full"></div>
                                <span className="text-gray-700 font-medium">{material}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Lighting */}
                <div className="bg-gradient-to-br from-purple-50 to-violet-50 rounded-2xl p-6 border border-purple-200">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-violet-500 rounded-lg flex items-center justify-center">
                            <span className="text-white text-sm">💡</span>
                        </div>
                        <h2 className="text-xl font-semibold text-gray-800">Lighting Solutions</h2>
                    </div>
                    <div className="space-y-3">
                        {pages.materialSelections.lighting.map((material, idx) => (
                            <div key={idx} className="flex items-center gap-3 p-3 bg-white rounded-lg">
                                <div className="w-4 h-4 bg-gradient-to-br from-purple-400 to-violet-500 rounded-full"></div>
                                <span className="text-gray-700 font-medium">{material}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Quality Standards */}
            <div className="mb-8">
                <h2 className="text-xl font-semibold text-gray-800 mb-6">Quality Standards</h2>
                <div className="grid grid-cols-3 gap-6">
                    <div className="text-center p-6 bg-gray-50 rounded-xl">
                        <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                            <span className="text-white text-lg">⭐</span>
                        </div>
                        <h3 className="font-semibold text-gray-800 mb-2">Premium Quality</h3>
                        <p className="text-sm text-gray-600">All materials sourced from trusted suppliers with quality certifications</p>
                    </div>
                    <div className="text-center p-6 bg-gray-50 rounded-xl">
                        <div className="w-12 h-12 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                            <span className="text-white text-lg">🌱</span>
                        </div>
                        <h3 className="font-semibold text-gray-800 mb-2">Sustainable Choice</h3>
                        <p className="text-sm text-gray-600">Eco-friendly materials that minimize environmental impact</p>
                    </div>
                    <div className="text-center p-6 bg-gray-50 rounded-xl">
                        <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-xl flex items-center justify-center mx-auto mb-4">
                            <span className="text-white text-lg">🛡️</span>
                        </div>
                        <h3 className="font-semibold text-gray-800 mb-2">Warranty Protected</h3>
                        <p className="text-sm text-gray-600">Comprehensive warranty coverage on all materials and installations</p>
                    </div>
                </div>
            </div>



            {/* Decorative Elements */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-amber-100 to-transparent rounded-bl-full opacity-30"></div>
        </div>
    );
};

export default MaterialSelectionsPage;