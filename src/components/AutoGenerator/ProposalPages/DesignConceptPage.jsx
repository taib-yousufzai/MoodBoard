import React from 'react';
import EditableText from '../EditableText';
import useAutoGeneratorStore from '../../../store/autoGeneratorStore';

const DesignConceptPage = ({ proposalData }) => {
    const { pages } = proposalData;
    const { updateProposalText } = useAutoGeneratorStore();

    return (
        <div className="w-full h-full bg-gray-100 p-12 relative">
            {/* Header */}
            <div className="mb-10">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center">
                        <span className="text-white text-lg">💡</span>
                    </div>
                    <h1 className="text-3xl font-display font-bold text-gray-800">
                        Design Concept & Vision
                    </h1>
                </div>
                <div className="h-1 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full w-32"></div>
            </div>

            {/* Vision Statement */}
            <div className="mb-10">
                <h2 className="text-2xl font-semibold text-gray-800 mb-6">Our Vision for Your Space</h2>
                <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-8 border border-amber-200">
                    <p className="text-lg text-gray-700 leading-relaxed italic">
                        "<EditableText
                            value={pages.designConcept.vision}
                            onChange={(value) => updateProposalText('pages.designConcept.vision', value)}
                            className="text-lg text-gray-700 leading-relaxed italic"
                            multiline={true}
                        />"
                    </p>
                </div>
            </div>

            {/* Two Column Layout */}
            <div className="grid grid-cols-2 gap-12 mb-10">
                {/* Design Principles */}
                <div>
                    <h2 className="text-xl font-semibold text-gray-800 mb-6">Design Principles</h2>
                    <div className="space-y-4">
                        {pages.designConcept.principles.map((principle, idx) => (
                            <div key={idx} className="flex items-center gap-4 p-4 bg-gray-50 rounded-xl">
                                <div className="w-8 h-8 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
                                    <span className="text-white text-sm font-bold">{idx + 1}</span>
                                </div>
                                <span className="font-medium text-gray-800">
                                    <EditableText
                                        value={principle}
                                        onChange={(value) => updateProposalText(`pages.designConcept.principles.${idx}`, value)}
                                        className="font-medium text-gray-800"
                                    />
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Color Story */}
                <div>
                    <h2 className="text-xl font-semibold text-gray-800 mb-6">Color Story</h2>
                    <p className="text-gray-600 leading-relaxed mb-6">
                        <EditableText
                            value={pages.designConcept.colorStory}
                            onChange={(value) => updateProposalText('pages.designConcept.colorStory', value)}
                            className="text-gray-600 leading-relaxed"
                            multiline={true}
                        />
                    </p>

                    {/* Design Elements */}
                    <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                        <h3 className="font-semibold text-gray-800 mb-4">Key Design Elements</h3>
                        <div className="space-y-3">
                            <div className="flex items-center gap-3">
                                <div className="w-3 h-3 bg-amber-400 rounded-full"></div>
                                <span className="text-gray-700">
                                    <EditableText
                                        value="Balanced proportions and scale"
                                        onChange={(value) => updateProposalText('pages.designConcept.elements.0', value)}
                                        className="text-gray-700"
                                    />
                                </span>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-3 h-3 bg-amber-400 rounded-full"></div>
                                <span className="text-gray-700">
                                    <EditableText
                                        value="Natural light optimization"
                                        onChange={(value) => updateProposalText('pages.designConcept.elements.1', value)}
                                        className="text-gray-700"
                                    />
                                </span>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-3 h-3 bg-amber-400 rounded-full"></div>
                                <span className="text-gray-700">
                                    <EditableText
                                        value="Texture and material harmony"
                                        onChange={(value) => updateProposalText('pages.designConcept.elements.2', value)}
                                        className="text-gray-700"
                                    />
                                </span>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-3 h-3 bg-amber-400 rounded-full"></div>
                                <span className="text-gray-700">
                                    <EditableText
                                        value="Functional flow and circulation"
                                        onChange={(value) => updateProposalText('pages.designConcept.elements.3', value)}
                                        className="text-gray-700"
                                    />
                                </span>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-3 h-3 bg-amber-400 rounded-full"></div>
                                <span className="text-gray-700">
                                    <EditableText
                                        value="Personalized comfort zones"
                                        onChange={(value) => updateProposalText('pages.designConcept.elements.4', value)}
                                        className="text-gray-700"
                                    />
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Style Characteristics */}
            <div className="mb-8">
                <h2 className="text-xl font-semibold text-gray-800 mb-6">
                    {proposalData.designStyle.charAt(0).toUpperCase() + proposalData.designStyle.slice(1)} Style Characteristics
                </h2>
                <div className="grid grid-cols-3 gap-6">
                    {getStyleCharacteristics(proposalData.designStyle).map((char, idx) => (
                        <div key={idx} className="text-center p-6 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl">
                            <div className="text-3xl mb-3">{char.icon}</div>
                            <h3 className="font-semibold text-gray-800 mb-2">
                                <EditableText
                                    value={char.title}
                                    onChange={(value) => updateProposalText(`pages.designConcept.styleCharacteristics.${idx}.title`, value)}
                                    className="font-semibold text-gray-800"
                                />
                            </h3>
                            <p className="text-sm text-gray-600">
                                <EditableText
                                    value={char.description}
                                    onChange={(value) => updateProposalText(`pages.designConcept.styleCharacteristics.${idx}.description`, value)}
                                    className="text-sm text-gray-600"
                                    multiline={true}
                                />
                            </p>
                        </div>
                    ))}
                </div>
            </div>



            {/* Decorative Elements */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-amber-100 to-transparent rounded-bl-full opacity-30"></div>
        </div>
    );
};

// Helper function to get style characteristics
const getStyleCharacteristics = (style) => {
    const characteristics = {
        modern: [
            { icon: '📐', title: 'Clean Lines', description: 'Geometric forms and minimal ornamentation' },
            { icon: '🔲', title: 'Functional Design', description: 'Every element serves a purpose' },
            { icon: '🌟', title: 'Open Spaces', description: 'Emphasis on flow and natural light' }
        ],
        luxury: [
            { icon: '💎', title: 'Premium Materials', description: 'High-end finishes and textures' },
            { icon: '✨', title: 'Sophisticated Details', description: 'Elegant accents and craftsmanship' },
            { icon: '🏛️', title: 'Timeless Elegance', description: 'Classic beauty with modern comfort' }
        ],
        minimal: [
            { icon: '⚪', title: 'Simplicity', description: 'Less is more philosophy' },
            { icon: '🕳️', title: 'Negative Space', description: 'Strategic use of empty areas' },
            { icon: '🌱', title: 'Natural Elements', description: 'Organic materials and textures' }
        ],
        contemporary: [
            { icon: '🔄', title: 'Current Trends', description: 'Fresh, up-to-date design elements' },
            { icon: '🎨', title: 'Mixed Styles', description: 'Blend of different design approaches' },
            { icon: '🏠', title: 'Comfortable Living', description: 'Focus on livability and function' }
        ],
        classic: [
            { icon: '🏺', title: 'Traditional Forms', description: 'Time-tested design principles' },
            { icon: '📚', title: 'Rich Details', description: 'Ornate elements and craftsmanship' },
            { icon: '🕰️', title: 'Enduring Appeal', description: 'Designs that stand the test of time' }
        ]
    };

    return characteristics[style] || characteristics.modern;
};

export default DesignConceptPage;