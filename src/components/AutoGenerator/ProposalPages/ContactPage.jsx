import React from 'react';
import EditableText from '../EditableText';
import useAutoGeneratorStore from '../../../store/autoGeneratorStore';

const ContactPage = ({ proposalData }) => {
    const { pages, companyInfo } = proposalData;
    const { updateProposalText } = useAutoGeneratorStore();

    return (
        <div className="w-full h-full bg-white p-8 relative overflow-hidden">
            {/* Header */}
            <div className="mb-8">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center">
                        <span className="text-white text-lg">🤝</span>
                    </div>
                    <h1 className="text-3xl font-display font-bold text-gray-800">
                        Next Steps
                    </h1>
                </div>
                <div className="h-1 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full w-32"></div>
            </div>

            {/* Call to Action */}
            <div className="mb-8">
                <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-6 border border-amber-200 text-center">
                    <h2 className="text-2xl font-bold text-amber-800 mb-4">
                        <EditableText
                            value={pages.nextSteps.contact.callToAction}
                            onChange={(value) => updateProposalText('pages.nextSteps.contact.callToAction', value)}
                            className="text-2xl font-bold text-amber-800"
                        />
                    </h2>
                    <p className="text-lg text-gray-700 leading-relaxed max-w-3xl mx-auto">
                        <EditableText
                            value={pages.nextSteps.contact.message}
                            onChange={(value) => updateProposalText('pages.nextSteps.contact.message', value)}
                            className="text-lg text-gray-700 leading-relaxed"
                            multiline={true}
                        />
                    </p>
                </div>
            </div>

            {/* Two Column Layout */}
            <div className="grid grid-cols-2 gap-8 mb-8">
                {/* Immediate Next Steps */}
                <div>
                    <h2 className="text-xl font-semibold text-gray-800 mb-6">Immediate Next Steps</h2>
                    <div className="space-y-4">
                        {pages.nextSteps.immediate.map((step, idx) => (
                            <div key={idx} className="flex items-start gap-4 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200">
                                <div className="w-8 h-8 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full flex items-center justify-center flex-shrink-0">
                                    <span className="text-white text-sm font-bold">{idx + 1}</span>
                                </div>
                                <span className="text-gray-700 font-medium">
                                    <EditableText
                                        value={step}
                                        onChange={(value) => updateProposalText(`pages.nextSteps.immediate.${idx}`, value)}
                                        className="text-gray-700 font-medium"
                                    />
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Design Process */}
                <div>
                    <h2 className="text-xl font-semibold text-gray-800 mb-6">Our Design Process</h2>
                    <div className="space-y-4">
                        {pages.nextSteps.process.map((step, idx) => (
                            <div key={idx} className="flex items-start gap-4 p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl border border-green-200">
                                <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center flex-shrink-0">
                                    <span className="text-white text-sm font-bold">{idx + 1}</span>
                                </div>
                                <span className="text-gray-700 font-medium">{step}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Decorative Elements */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-amber-100 to-transparent rounded-bl-full opacity-30"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-tr from-orange-100 to-transparent rounded-tr-full opacity-30"></div>
        </div>
    );
};

export default ContactPage;