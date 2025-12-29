import React from 'react';
import EditableText from '../EditableText';
import useAutoGeneratorStore from '../../../store/autoGeneratorStore';

const BudgetBreakdownPage = ({ proposalData }) => {
    const { pages } = proposalData;
    const budget = pages.budgetBreakdown;
    const { updateProposalText } = useAutoGeneratorStore();

    return (
        <div className="w-full h-full bg-white p-6 relative overflow-hidden">
            {/* Header */}
            <div className="mb-4">
                <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center">
                        <span className="text-white text-lg">💰</span>
                    </div>
                    <h1 className="text-3xl font-display font-bold text-gray-800">
                        Budget Breakdown
                    </h1>
                </div>
                <div className="h-1 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full w-32"></div>
            </div>

            {/* Budget Overview */}
            <div className="mb-4">
                <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-4 border border-amber-200">
                    <div className="grid grid-cols-3 gap-8">
                        <div className="text-center">
                            <h2 className="text-3xl font-bold text-amber-700 mb-2">
                                <EditableText
                                    value={budget.range}
                                    onChange={(value) => updateProposalText('pages.budgetBreakdown.range', value)}
                                    className="text-3xl font-bold text-amber-700"
                                />
                            </h2>
                            <p className="text-amber-600 font-medium">
                                <EditableText
                                    value="Estimated Range"
                                    onChange={(value) => updateProposalText('pages.budgetBreakdown.rangeLabel', value)}
                                    className="text-amber-600 font-medium"
                                />
                            </p>
                        </div>
                        <div className="text-center">
                            <h2 className="text-3xl font-bold text-amber-700 mb-2">
                                <EditableText
                                    value={proposalData.budgetRange}
                                    onChange={(value) => updateProposalText('budgetRange', value)}
                                    className="text-3xl font-bold text-amber-700"
                                />
                            </h2>
                            <p className="text-amber-600 font-medium">
                                <EditableText
                                    value="Selected Package"
                                    onChange={(value) => updateProposalText('pages.budgetBreakdown.packageLabel', value)}
                                    className="text-amber-600 font-medium"
                                />
                            </p>
                        </div>
                        <div className="text-center">
                            <h2 className="text-3xl font-bold text-amber-700 mb-2">{proposalData.selectedRooms.length}</h2>
                            <p className="text-amber-600 font-medium">
                                <EditableText
                                    value="Rooms Included"
                                    onChange={(value) => updateProposalText('pages.budgetBreakdown.roomsLabel', value)}
                                    className="text-amber-600 font-medium"
                                />
                            </p>
                        </div>
                    </div>
                    <div className="mt-4 text-center">
                        <p className="text-gray-700 leading-relaxed">
                            <EditableText
                                value={budget.description}
                                onChange={(value) => updateProposalText('pages.budgetBreakdown.description', value)}
                                className="text-gray-700 leading-relaxed"
                                multiline={true}
                            />
                        </p>
                    </div>
                </div>
            </div>

            {/* Cost Breakdown */}
            <div className="grid grid-cols-2 gap-4 mb-3">
                {/* Percentage Breakdown */}
                <div>
                    <h2 className="text-xl font-semibold text-gray-800 mb-2">Cost Distribution</h2>
                    <div className="space-y-2">
                        {Object.entries(budget.breakdown).map(([category, percentage], idx) => (
                            <div key={idx} className="bg-gray-50 rounded-xl p-3">
                                <div className="flex items-center justify-between mb-2">
                                    <span className="font-medium text-gray-800">
                                        <EditableText
                                            value={category}
                                            onChange={(value) => updateProposalText(`pages.budgetBreakdown.breakdown.${category}`, value)}
                                            className="font-medium text-gray-800"
                                        />
                                    </span>
                                    <span className="font-bold text-amber-600">{percentage}</span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-full h-2">
                                    <div
                                        className="bg-gradient-to-r from-amber-400 to-orange-500 h-2 rounded-full transition-all duration-500"
                                        style={{ width: percentage }}
                                    ></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Package Features */}
                <div>
                    <h2 className="text-xl font-semibold text-gray-800 mb-2">Package Includes</h2>
                    <div className="space-y-2">
                        {budget.features.map((feature, idx) => (
                            <div key={idx} className="flex items-start gap-2 p-2 bg-white border border-gray-200 rounded-lg">
                                <div className="w-4 h-4 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                                    <span className="text-white text-xs">✓</span>
                                </div>
                                <span className="text-gray-700 text-sm">
                                    <EditableText
                                        value={feature}
                                        onChange={(value) => updateProposalText(`pages.budgetBreakdown.features.${idx}`, value)}
                                        className="text-gray-700 text-sm"
                                    />
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Payment Structure */}
            <div className="mb-0">
                <h2 className="text-xl font-semibold text-gray-800 mb-2">Payment Structure</h2>
                <div className="grid grid-cols-3 gap-3">
                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-2 border border-blue-200 text-center">
                        <div className="text-xl font-bold text-blue-700 mb-1">10%</div>
                        <div className="text-xs text-blue-600 font-medium">
                            <EditableText
                                value="Booking Amount"
                                onChange={(value) => updateProposalText('pages.budgetBreakdown.paymentStructure.0.title', value)}
                                className="text-xs text-blue-600 font-medium"
                            />
                        </div>
                    </div>
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-2 border border-green-200 text-center">
                        <div className="text-xl font-bold text-green-700 mb-1">40%</div>
                        <div className="text-xs text-green-600 font-medium">
                            <EditableText
                                value="At Production"
                                onChange={(value) => updateProposalText('pages.budgetBreakdown.paymentStructure.1.title', value)}
                                className="text-xs text-green-600 font-medium"
                            />
                        </div>
                    </div>
                    <div className="bg-gradient-to-br from-purple-50 to-violet-50 rounded-lg p-2 border border-purple-200 text-center">
                        <div className="text-xl font-bold text-purple-700 mb-1">50%</div>
                        <div className="text-xs text-purple-600 font-medium">
                            <EditableText
                                value="At Dispatch"
                                onChange={(value) => updateProposalText('pages.budgetBreakdown.paymentStructure.2.title', value)}
                                className="text-xs text-purple-600 font-medium"
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Decorative Elements */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-amber-100 to-transparent rounded-bl-full opacity-30"></div>
        </div>
    );
};

export default BudgetBreakdownPage;