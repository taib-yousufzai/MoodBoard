import React from 'react';
import EditableText from '../EditableText';
import useAutoGeneratorStore from '../../../store/autoGeneratorStore';

const ContactPage2 = ({ proposalData }) => {
    const { companyInfo } = proposalData;
    const { updateProposalText, branches } = useAutoGeneratorStore();

    return (
        <div className="w-full h-full bg-white p-6 relative overflow-hidden">
            {/* Header */}
            <div className="mb-4">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center">
                        <span className="text-white text-lg">📞</span>
                    </div>
                    <h1 className="text-3xl font-display font-bold text-gray-800">
                        Contact Information
                    </h1>
                </div>
                <div className="h-1 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full w-32"></div>
            </div>

            {/* Contact Information */}
            <div className="mb-4">
                <h2 className="text-xl font-semibold text-gray-800 mb-3">Get in Touch</h2>
                <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                        <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center">
                            <span className="text-white text-sm">📞</span>
                        </div>
                        <div>
                            <p className="font-semibold text-gray-800 text-sm">Phone</p>
                            <p className="text-gray-600 text-xs">{companyInfo.phone}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-xl flex items-center justify-center">
                            <span className="text-white text-sm">✉️</span>
                        </div>
                        <div>
                            <p className="font-semibold text-gray-800 text-sm">Email</p>
                            <p className="text-gray-600 text-xs">{companyInfo.email}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                        <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-emerald-500 rounded-xl flex items-center justify-center">
                            <span className="text-white text-sm">🌐</span>
                        </div>
                        <div>
                            <p className="font-semibold text-gray-800 text-sm">Website</p>
                            <p className="text-gray-600 text-xs">{companyInfo.website}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Branch Locations */}
            <div className="mb-4">
                <h2 className="text-xl font-semibold text-gray-800 mb-3">Our Branches</h2>
                <div className="grid grid-cols-3 gap-3">
                    {branches.map((branch, index) => (
                        <div key={index} className="bg-gradient-to-br from-purple-50 to-violet-50 rounded-xl p-3 border border-purple-200">
                            <div className="flex items-start gap-3">
                                <div className="w-8 h-8 bg-gradient-to-br from-purple-400 to-violet-500 rounded-lg flex items-center justify-center flex-shrink-0">
                                    <span className="text-white text-xs">📍</span>
                                </div>
                                <div>
                                    <p className="font-semibold text-purple-800 text-sm mb-1">
                                        <EditableText
                                            value={branch.name}
                                            onChange={(value) => updateProposalText(`branches.${index}.name`, value)}
                                            className="font-semibold text-purple-800 text-sm"
                                        />
                                    </p>
                                    <p className="text-purple-600 text-xs leading-relaxed">
                                        <EditableText
                                            value={branch.address}
                                            onChange={(value) => updateProposalText(`branches.${index}.address`, value)}
                                            className="text-purple-600 text-xs leading-relaxed"
                                            multiline={true}
                                        />
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Business Hours */}
            <div className="mb-2">
                <h2 className="text-xl font-semibold text-gray-800 mb-3">Business Hours</h2>
                <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl p-3 border border-gray-200">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <h3 className="font-semibold text-gray-800 mb-2 text-sm">Office Hours</h3>
                            <div className="space-y-1 text-gray-600 text-xs">
                                <p>Monday - Friday: 9:00 AM - 6:00 PM</p>
                                <p>Saturday: 10:00 AM - 4:00 PM</p>
                                <p>Sunday: By appointment only</p>
                            </div>
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-800 mb-2 text-sm">Response Time</h3>
                            <div className="space-y-1 text-gray-600 text-xs">
                                <p>Email: Within 24 hours</p>
                                <p>Phone: Same day</p>
                                <p>Emergency: Within 2 hours</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Decorative Elements */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-amber-100 to-transparent rounded-bl-full opacity-30"></div>
        </div>
    );
};

export default ContactPage2;