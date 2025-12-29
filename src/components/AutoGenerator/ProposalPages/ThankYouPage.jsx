import React from 'react';
import EditableText from '../EditableText';
import useAutoGeneratorStore from '../../../store/autoGeneratorStore';

const ThankYouPage = ({ proposalData }) => {
    const { companyInfo } = proposalData;
    const { updateProposalText } = useAutoGeneratorStore();

    return (
        <div className="w-full h-full bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 relative overflow-hidden flex items-center justify-center">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-10">
                <div className="absolute top-10 left-10 w-32 h-32 border border-amber-400 rounded-full"></div>
                <div className="absolute top-20 right-20 w-24 h-24 border border-orange-400 rounded-full"></div>
                <div className="absolute bottom-20 left-20 w-28 h-28 border border-amber-300 rounded-full"></div>
                <div className="absolute bottom-10 right-10 w-20 h-20 border border-orange-300 rounded-full"></div>
            </div>

            {/* Main Content */}
            <div className="text-center text-white z-10 max-w-4xl mx-auto px-8">
                {/* Thank You Header */}
                <div className="mb-8">
                    <h1 className="text-5xl font-display font-bold text-amber-300 mb-4">
                        Thank You
                    </h1>
                    <h2 className="text-3xl font-light text-white mb-6">
                        for Considering Us
                    </h2>
                    <div className="w-32 h-1 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full mx-auto"></div>
                </div>

                {/* Main Message */}
                <div className="mb-12">
                    <p className="text-xl text-gray-300 leading-relaxed mb-6">
                        <EditableText
                            value="We look forward to transforming your space and creating the home of your dreams."
                            onChange={(value) => updateProposalText('pages.thankYou.mainMessage', value)}
                            className="text-xl text-gray-300 leading-relaxed"
                            multiline={true}
                        />
                    </p>
                    <p className="text-lg text-gray-400 leading-relaxed">
                        <EditableText
                            value="Our team is excited to bring your vision to life with our expertise, attention to detail, and commitment to excellence."
                            onChange={(value) => updateProposalText('pages.thankYou.subMessage', value)}
                            className="text-lg text-gray-400 leading-relaxed"
                            multiline={true}
                        />
                    </p>
                </div>

                {/* Company Tagline */}
                <div className="mb-12">
                    <div className="flex items-center justify-center gap-4 text-amber-300">
                        <span className="text-3xl">✨</span>
                        <span className="text-2xl font-semibold">{companyInfo.tagline}</span>
                        <span className="text-3xl">✨</span>
                    </div>
                </div>

                {/* Contact Reminder */}
                <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
                    <h3 className="text-xl font-semibold text-amber-300 mb-4">
                        Ready to Get Started?
                    </h3>
                    <p className="text-gray-300 mb-6">
                        <EditableText
                            value="Contact us today to schedule your consultation and take the first step toward your dream interior."
                            onChange={(value) => updateProposalText('pages.thankYou.contactMessage', value)}
                            className="text-gray-300"
                            multiline={true}
                        />
                    </p>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                        <div className="text-center">
                            <div className="text-amber-400 text-lg mb-2">📞</div>
                            <p className="text-gray-300">{companyInfo.phone}</p>
                        </div>
                        <div className="text-center">
                            <div className="text-amber-400 text-lg mb-2">✉️</div>
                            <p className="text-gray-300">{companyInfo.email}</p>
                        </div>
                        <div className="text-center">
                            <div className="text-amber-400 text-lg mb-2">🌐</div>
                            <p className="text-gray-300">{companyInfo.website}</p>
                        </div>
                    </div>
                </div>

                {/* Company Name */}
                <div className="mt-12">
                    <p className="text-2xl font-display font-bold text-white">
                        {companyInfo.name}
                    </p>
                    <p className="text-gray-400 text-sm mt-2">
                        Interior Design Excellence
                    </p>
                </div>
            </div>

            {/* Decorative Elements */}
            <div className="absolute top-0 left-0 w-64 h-64 bg-gradient-to-br from-amber-400/20 to-transparent rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 right-0 w-64 h-64 bg-gradient-to-tl from-orange-400/20 to-transparent rounded-full blur-3xl"></div>
        </div>
    );
};

export default ThankYouPage;