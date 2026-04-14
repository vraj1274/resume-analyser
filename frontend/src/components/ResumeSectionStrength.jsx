import React, { useState } from 'react';
import { CheckCircle, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react';

const ResumeSectionStrength = ({ sectionData }) => {
    const [activeTab, setActiveTab] = useState(null);

    if (!sectionData) return null;

    const { scores, suggestions } = sectionData;

    const sections = [
        { label: 'Skills', key: 'skills', icon: '🎯', color: 'blue' },
        { label: 'Projects', key: 'projects', icon: '🚀', color: 'indigo' },
        { label: 'Experience', key: 'experience', icon: '💼', color: 'emerald' },
        { label: 'Education', key: 'education', icon: '🎓', color: 'purple' }
    ];

    const getStrengthLabel = (score) => {
        if (score >= 80) return { text: 'Expert', color: 'text-emerald-600' };
        if (score >= 60) return { text: 'Strong', color: 'text-blue-600' };
        if (score >= 40) return { text: 'Average', color: 'text-yellow-600' };
        return { text: 'Needs Work', color: 'text-red-600' };
    };

    return (
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 flex flex-col h-full">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h3 className="text-xl font-bold text-gray-900">Section Strength</h3>
                    <p className="text-xs text-gray-500 font-medium uppercase tracking-widest mt-1">Impact & completeness audit</p>
                </div>
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600">
                    <CheckCircle className="w-6 h-6" />
                </div>
            </div>

            <div className="space-y-4 flex-grow">
                {sections.map((section) => {
                    const score = scores[section.key] || 0;
                    const sectionSuggestions = suggestions[section.key] || [];
                    const label = getStrengthLabel(score);
                    const isActive = activeTab === section.key;

                    return (
                        <div
                            key={section.key}
                            className={`rounded-2xl border transition-all duration-200 overflow-hidden ${isActive ? 'border-blue-200 bg-blue-50/30' : 'border-gray-50 hover:bg-gray-50'
                                }`}
                        >
                            <button
                                onClick={() => setActiveTab(isActive ? null : section.key)}
                                className="w-full px-5 py-4 flex items-center justify-between group"
                            >
                                <div className="flex items-center space-x-3">
                                    <span className="text-xl">{section.icon}</span>
                                    <div className="text-left">
                                        <span className="block text-sm font-bold text-gray-800">{section.label}</span>
                                        <span className={`text-[10px] font-black uppercase tracking-widest ${label.color}`}>{label.text}</span>
                                    </div>
                                </div>

                                <div className="flex items-center space-x-4">
                                    <div className="text-right hidden sm:block">
                                        <span className="text-lg font-black text-gray-900">{score}%</span>
                                    </div>
                                    {sectionSuggestions.length > 0 && (
                                        <div className="relative">
                                            <AlertCircle className={`w-4 h-4 ${score < 50 ? 'text-red-500' : 'text-yellow-500'}`} />
                                            {score < 50 && <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full animate-ping"></span>}
                                        </div>
                                    )}
                                    {isActive ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                                </div>
                            </button>

                            <div
                                className={`transition-all duration-300 ease-in-out ${isActive ? 'max-h-64 opacity-100 border-t border-blue-100 p-5' : 'max-h-0 opacity-0 overflow-hidden'
                                    }`}
                            >
                                <h5 className="text-[10px] font-black text-blue-600 uppercase tracking-widest mb-3">Improvement Roadmap</h5>
                                {sectionSuggestions.length > 0 ? (
                                    <ul className="space-y-2">
                                        {sectionSuggestions.map((sug, i) => (
                                            <li key={i} className="flex items-start space-x-2 text-xs text-gray-600">
                                                <span className="mt-1 w-1.5 h-1.5 rounded-full bg-blue-400 flex-shrink-0"></span>
                                                <span>{sug}</span>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <div className="flex items-center space-x-2 text-xs text-emerald-600 font-medium">
                                        <CheckCircle className="w-4 h-4" />
                                        <span>This section is well-optimized! No urgent improvements needed.</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ResumeSectionStrength;
