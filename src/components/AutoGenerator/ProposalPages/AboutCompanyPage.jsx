import React from 'react';
import EditableText from '../EditableText';
import useAutoGeneratorStore from '../../../store/autoGeneratorStore';

const AboutCompanyPage = ({ proposalData }) => {
    const { pages, companyInfo } = proposalData;
    const { updateProposalText } = useAutoGeneratorStore();

    return (
        <div className="w-full h-full bg-white relative overflow-hidden">

            {/* Left Content Area - Expanded */}
            <div className="absolute left-12 top-16 w-80">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-2xl font-light text-gray-400 mb-1" 
                        style={{ fontFamily: "'Playfair Display', serif" }}>
                        About our
                    </h1>
                    <h2 className="text-3xl font-normal text-gray-800 tracking-[0.02em] mb-4"
                        style={{ fontFamily: "'Playfair Display', serif" }}>
                        COMPANY
                    </h2>
                    <div className="w-40 h-px bg-gray-400"></div>
                </div>

                {/* Company Description */}
                <div className="space-y-4 text-gray-600 text-sm leading-5">
                    <p>
                        <EditableText
                            value="We focus on designing spaces that are both functional and visually appealing for residential and commercial clients. By partnering with architects, builders, and homeowners, we transform interiors into beautiful and harmonious environments."
                            onChange={(value) => updateProposalText('pages.aboutCompany.description.0', value)}
                            className="text-gray-600 text-sm leading-5"
                            multiline={true}
                        />
                    </p>
                    
                    <p>
                        <EditableText
                            value="Whether it's a cozy home, a boutique hotel, or an office space, our interior designers take into account factors like layout, color schemes, furniture, lighting, and decor to create spaces that reflect the client's vision and lifestyle. Our aim is to enhance both the functionality and aesthetic appeal of the space, making it comfortable, inviting, and personalized."
                            onChange={(value) => updateProposalText('pages.aboutCompany.description.1', value)}
                            className="text-gray-600 text-sm leading-5"
                            multiline={true}
                        />
                    </p>
                </div>
            </div>

            {/* Right Image Area - Focused on Chair and Artwork */}
            <div className="absolute left-96 top-0 right-0 h-full">
                {/* Modern Interior Image */}
                <div className="w-full h-full relative overflow-hidden">
                    {/* Background Image - Using original styling */}
                    <img 
                        src="https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80"
                        alt="Modern Interior Design"
                        className="w-full h-full object-cover object-center"
                        style={{ 
                            objectFit: 'cover', 
                            objectPosition: 'center center',
                            minWidth: '100%',
                            minHeight: '100%'
                        }}
                        crossOrigin="anonymous"
                    />
                    
                    {/* Subtle overlay for better contrast */}
                    <div className="absolute inset-0 bg-black/5"></div>
                </div>
            </div>
        </div>
    );
};

export default AboutCompanyPage;