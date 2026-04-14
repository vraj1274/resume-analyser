import React from 'react';

const ResumePersonalityMeter = ({ personalityData }) => {
    if (!personalityData) return null;

    const traits = [
        { label: 'Leadership', key: 'leadership', color: 'bg-blue-600', icon: '👑' },
        { label: 'Technical', key: 'technical', color: 'bg-indigo-600', icon: '💻' },
        { label: 'Creativity', key: 'creativity', color: 'bg-purple-600', icon: '🎨' },
        { label: 'Communication', key: 'communication', color: 'bg-pink-600', icon: '💬' }
    ];

    return (
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 h-full">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h3 className="text-xl font-bold text-gray-900">Personality Detector</h3>
                    <p className="text-xs text-gray-500 font-medium uppercase tracking-widest mt-1">Based on semantic keyword matching</p>
                </div>
                <div className="w-10 h-10 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                </div>
            </div>

            <div className="space-y-6">
                {traits.map((trait) => {
                    const score = personalityData[trait.key] || 0;
                    return (
                        <div key={trait.key} className="group">
                            <div className="flex justify-between items-center mb-2">
                                <div className="flex items-center space-x-2">
                                    <span className="text-lg">{trait.icon}</span>
                                    <span className="text-sm font-bold text-gray-700">{trait.label}</span>
                                </div>
                                <span className="text-sm font-black text-gray-900 bg-gray-50 px-2 py-0.5 rounded border border-gray-100">{score}%</span>
                            </div>
                            <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                                <div
                                    className={`h-full ${trait.color} rounded-full transition-all duration-1000 ease-out shadow-sm`}
                                    style={{ width: `${score}%` }}
                                >
                                    <div className="w-full h-full opacity-20 bg-gradient-to-r from-transparent via-white to-transparent animate-shimmer"></div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="mt-8 p-4 bg-gray-50 rounded-2xl border border-gray-100 italic">
                <p className="text-[11px] text-gray-500 leading-normal">
                    * Heuristic analysis measures the density of "Action Verbs" and "Impact Keywords" associated with specific professional archetypes.
                </p>
            </div>
        </div>
    );
};

export default ResumePersonalityMeter;
