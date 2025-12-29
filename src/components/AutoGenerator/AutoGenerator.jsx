import React, { useState } from 'react';
import { Sparkles, Home, ChefHat, Bed, Bath, Sofa, Tv, DoorOpen, ArrowRight, Loader2 } from 'lucide-react';
import useAutoGeneratorStore, { ROOM_TYPES, DESIGN_STYLES, COLOR_PREFERENCES } from '../../store/autoGeneratorStore';
import PreviewGallery from './PreviewGallery';
import Button from '../Shared/Button';

const AutoGenerator = () => {
    const {
        projectName,
        clientName,
        selectedRooms,
        designStyle,
        colorPreference,
        budgetRange,
        generatedPages,
        proposalData,
        isGenerating,
        generationProgress,
        setProjectName,
        setClientName,
        toggleRoom,
        selectAllRooms,
        clearRooms,
        setDesignStyle,
        setColorPreference,
        setBudgetRange,
        generateMoodBoards,
    } = useAutoGeneratorStore();

    const [showPreview, setShowPreview] = useState(false);
    const [error, setError] = useState('');

    const handleGenerate = async () => {
        if (!projectName.trim()) {
            setError('Please enter a project name');
            return;
        }
        if (selectedRooms.length === 0) {
            setError('Please select at least one room');
            return;
        }

        setError('');
        try {
            await generateMoodBoards();
            setShowPreview(true);
        } catch (err) {
            setError('Failed to generate mood boards. Please try again.');
            console.error(err);
        }
    };

    if (showPreview && (generatedPages.length > 0 || proposalData)) {
        return <PreviewGallery onBack={() => setShowPreview(false)} />;
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100">
            {/* Header */}
            <header className="bg-white/80 backdrop-blur-lg border-b border-gray-200 sticky top-0 z-50">
                <div className="max-w-5xl mx-auto px-6 py-4">
                    <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg">
                            <Sparkles className="w-6 h-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-display font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                                Auto Mood Board Creator
                            </h1>
                            <p className="text-sm text-gray-500">Create designer-quality presentations in minutes</p>
                        </div>
                    </div>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-6 py-8">
                {/* Progress Indicator */}
                {isGenerating && (
                    <div className="mb-8 p-6 bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl border border-amber-200">
                        <div className="flex items-center gap-4 mb-4">
                            <Loader2 className="w-6 h-6 text-amber-600 animate-spin" />
                            <span className="font-semibold text-amber-800">Generating your mood boards...</span>
                        </div>
                        <div className="h-3 bg-amber-200 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all duration-300"
                                style={{ width: `${generationProgress}%` }}
                            />
                        </div>
                        <p className="text-sm text-amber-700 mt-2">{generationProgress}% complete</p>
                    </div>
                )}

                {/* Error Display */}
                {error && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700">
                        {error}
                    </div>
                )}

                {/* Form */}
                <div className="space-y-8">
                    {/* Project Details */}
                    <section className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                        <h2 className="text-xl font-display font-bold text-gray-800 mb-6 flex items-center gap-2">
                            <span className="text-2xl">📋</span> Project Details
                        </h2>

                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Project Name <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="text"
                                    value={projectName}
                                    onChange={(e) => setProjectName(e.target.value)}
                                    placeholder="e.g., Villa Serenity Interior"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Client Name
                                </label>
                                <input
                                    type="text"
                                    value={clientName}
                                    onChange={(e) => setClientName(e.target.value)}
                                    placeholder="e.g., Mr. & Mrs. Sharma"
                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent transition-all"
                                />
                            </div>
                        </div>
                    </section>

                    {/* Room Selection */}
                    <section className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-display font-bold text-gray-800 flex items-center gap-2">
                                <span className="text-2xl">🏠</span> Select Rooms
                            </h2>
                            <div className="flex gap-2">
                                <button
                                    onClick={selectAllRooms}
                                    className="text-sm text-amber-600 hover:text-amber-700 font-medium"
                                >
                                    Select All
                                </button>
                                <span className="text-gray-300">|</span>
                                <button
                                    onClick={clearRooms}
                                    className="text-sm text-gray-500 hover:text-gray-700 font-medium"
                                >
                                    Clear
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                            {ROOM_TYPES.map((room) => (
                                <button
                                    key={room.id}
                                    onClick={() => toggleRoom(room.id)}
                                    className={`p-4 rounded-xl border-2 transition-all duration-200 text-center ${selectedRooms.includes(room.id)
                                            ? 'border-amber-400 bg-amber-50 shadow-md'
                                            : 'border-gray-200 hover:border-gray-300 bg-white'
                                        }`}
                                >
                                    <span className="text-3xl mb-2 block">{room.icon}</span>
                                    <span className={`text-sm font-medium ${selectedRooms.includes(room.id) ? 'text-amber-700' : 'text-gray-700'
                                        }`}>
                                        {room.label}
                                    </span>
                                </button>
                            ))}
                        </div>

                        {selectedRooms.length > 0 && (
                            <p className="mt-4 text-sm text-gray-500">
                                {selectedRooms.length} room{selectedRooms.length > 1 ? 's' : ''} selected
                            </p>
                        )}
                    </section>

                    {/* Design Style */}
                    <section className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                        <h2 className="text-xl font-display font-bold text-gray-800 mb-6 flex items-center gap-2">
                            <span className="text-2xl">🎨</span> Design Style
                        </h2>

                        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                            {DESIGN_STYLES.map((style) => (
                                <button
                                    key={style.id}
                                    onClick={() => setDesignStyle(style.id)}
                                    className={`p-4 rounded-xl border-2 transition-all duration-200 text-center ${designStyle === style.id
                                            ? 'border-amber-400 bg-amber-50 shadow-md'
                                            : 'border-gray-200 hover:border-gray-300 bg-white'
                                        }`}
                                >
                                    <span className={`font-semibold ${designStyle === style.id ? 'text-amber-700' : 'text-gray-700'
                                        }`}>
                                        {style.label}
                                    </span>
                                    <p className="text-xs text-gray-500 mt-1">{style.description}</p>
                                </button>
                            ))}
                        </div>
                    </section>

                    {/* Color Preference */}
                    <section className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                        <h2 className="text-xl font-display font-bold text-gray-800 mb-6 flex items-center gap-2">
                            <span className="text-2xl">🎭</span> Color Preference
                        </h2>

                        <div className="grid grid-cols-3 gap-4">
                            {COLOR_PREFERENCES.map((pref) => (
                                <button
                                    key={pref.id}
                                    onClick={() => setColorPreference(pref.id)}
                                    className={`p-6 rounded-xl border-2 transition-all duration-200 ${colorPreference === pref.id
                                            ? 'border-amber-400 bg-amber-50 shadow-md'
                                            : 'border-gray-200 hover:border-gray-300 bg-white'
                                        }`}
                                >
                                    <span className={`font-semibold text-lg ${colorPreference === pref.id ? 'text-amber-700' : 'text-gray-700'
                                        }`}>
                                        {pref.label}
                                    </span>
                                    <div className="flex gap-2 mt-3 justify-center">
                                        {pref.colors.slice(0, 5).map((color, idx) => (
                                            <div
                                                key={idx}
                                                className="w-6 h-6 rounded-full shadow-sm"
                                                style={{ backgroundColor: color }}
                                            />
                                        ))}
                                    </div>
                                </button>
                            ))}
                        </div>
                    </section>

                    {/* Budget Range (Optional) */}
                    <section className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                        <h2 className="text-xl font-display font-bold text-gray-800 mb-6 flex items-center gap-2">
                            <span className="text-2xl">💰</span> Budget Range
                            <span className="text-sm font-normal text-gray-400">(Optional)</span>
                        </h2>

                        <div className="grid grid-cols-4 gap-4">
                            {['Basic', 'Standard', 'Premium', 'Luxury'].map((range) => (
                                <button
                                    key={range}
                                    onClick={() => setBudgetRange(budgetRange === range ? '' : range)}
                                    className={`p-4 rounded-xl border-2 transition-all duration-200 ${budgetRange === range
                                            ? 'border-amber-400 bg-amber-50 shadow-md'
                                            : 'border-gray-200 hover:border-gray-300 bg-white'
                                        }`}
                                >
                                    <span className={`font-medium ${budgetRange === range ? 'text-amber-700' : 'text-gray-700'
                                        }`}>
                                        {range}
                                    </span>
                                </button>
                            ))}
                        </div>
                    </section>

                    {/* Generate Button */}
                    <div className="flex justify-center pt-4 pb-8">
                        <button
                            onClick={handleGenerate}
                            disabled={isGenerating || selectedRooms.length === 0}
                            className="group relative px-12 py-5 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-bold text-lg rounded-2xl shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:hover:scale-100 disabled:cursor-not-allowed"
                        >
                            <span className="flex items-center gap-3">
                                {isGenerating ? (
                                    <>
                                        <Loader2 className="w-6 h-6 animate-spin" />
                                        Generating...
                                    </>
                                ) : (
                                    <>
                                        <Sparkles className="w-6 h-6" />
                                        Generate Mood Boards
                                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </span>
                        </button>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default AutoGenerator;
