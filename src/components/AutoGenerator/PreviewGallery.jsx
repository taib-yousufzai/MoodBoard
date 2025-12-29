import React from 'react';
import useAutoGeneratorStore from '../../store/autoGeneratorStore';
import ProposalViewer from './ProposalViewer';

const PreviewGallery = ({ onBack }) => {
    const { proposalData } = useAutoGeneratorStore();

    // If we have proposal data, show the full proposal viewer
    if (proposalData) {
        return <ProposalViewer onBack={onBack} />;
    }

    // Fallback for old mood board only view
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-100 via-gray-50 to-gray-100">
            <div className="text-center">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">No Proposal Generated</h2>
                <p className="text-gray-600 mb-6">Please generate a new proposal to view the complete document.</p>
                <button
                    onClick={onBack}
                    className="px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white rounded-xl hover:shadow-lg transition-all"
                >
                    Back to Generator
                </button>
            </div>
        </div>
    );
};

export default PreviewGallery;
