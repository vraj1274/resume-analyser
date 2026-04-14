import React from 'react';
import {
    Radar,
    RadarChart,
    PolarGrid,
    PolarAngleAxis,
    PolarRadiusAxis,
    ResponsiveContainer,
    Tooltip
} from 'recharts';

const ATSRadarChart = ({ analysisData }) => {
    // Mapping layer to convert analysis result into category scores
    const mapDataToScores = (data) => {
        // Handle both direct and wrapper response objects
        const res = data?.geminiResponse || data || {};

        // Default base scores
        const scores = {
            formatting: 85,
            skills: 70,
            keywords: 75,
            experience: 80,
            readability: 90,
            education: 85
        };

        // Calculate Skills score (Technical + Soft / Total)
        if (res.skills) {
            const technical = Array.isArray(res.technicalSkills) ? res.technicalSkills : (res.skills?.technical || []);
            const soft = Array.isArray(res.softSkills) ? res.softSkills : (res.skills?.soft || []);
            const missing = Array.isArray(res.missingSkills) ? res.missingSkills : (res.skills?.missing || []);

            const totalSkillsCount = technical.length + soft.length;
            const totalPotentialCount = totalSkillsCount + missing.length;

            if (totalPotentialCount > 0) {
                scores.skills = Math.max(40, Math.min(100, Math.round((totalSkillsCount / totalPotentialCount) * 100)));
            }
        }

        // Calculate Keyword Optimization score
        if (res.keywordOptimization) {
            const present = res.keywordOptimization.present?.length || 0;
            const missing = res.keywordOptimization.missing?.length || 0;
            const total = present + missing;

            if (total > 0) {
                scores.keywords = Math.max(30, Math.min(100, Math.round((present / total) * 100)));
            }
        }

        // Calculate Experience score based on years and key achievements
        if (res.experience) {
            const yearsMatch = res.experience.years?.match(/\d+/) || res.experience.totalYears?.match(/\d+/);
            const years = yearsMatch ? parseInt(yearsMatch[0]) : 0;
            const achievements = res.experience.keyAchievements?.length || 0;

            scores.experience = Math.min(100, 50 + (years * 3) + (achievements * 5));
        }

        // Calculate Education score
        if (res.education) {
            const hasDegree = !!(res.education.degree || res.education.highest);
            const certificationCount = res.education.certifications?.length || 0;
            scores.education = (hasDegree ? 80 : 50) + Math.min(20, certificationCount * 10);
        }

        // Calculate Formatting & Readability based on ATS issues
        if (res.atsIssues && Array.isArray(res.atsIssues)) {
            scores.formatting = Math.max(40, scores.formatting - (res.atsIssues.length * 8));
            scores.readability = Math.max(40, scores.readability - (res.atsIssues.length * 4));
        }

        return [
            {
                subject: 'Formatting',
                A: scores.formatting,
                fullMark: 100,
                suggestion: res.atsIssues?.length > 0
                    ? `Fix consistency: ${res.atsIssues[0]}`
                    : "Professional layout and clear structure detected."
            },
            {
                subject: 'Skills',
                A: scores.skills,
                fullMark: 100,
                suggestion: res.skills?.missing?.length > 0
                    ? `Bridge the gap: Add ${res.skills.missing.slice(0, 2).join(', ')}`
                    : "Highly relevant skill set for target roles."
            },
            {
                subject: 'Keywords',
                A: scores.keywords,
                fullMark: 100,
                suggestion: res.keywordOptimization?.suggestions?.length > 0
                    ? res.keywordOptimization.suggestions[0]
                    : "Excellent use of industry terminology."
            },
            {
                subject: 'Experience',
                A: scores.experience,
                fullMark: 100,
                suggestion: "Use active verbs and quantifiable results like 'Increased revenue by 20%'."
            },
            {
                subject: 'Readability',
                A: scores.readability,
                fullMark: 100,
                suggestion: "Avoid jargon and keep bullet points under 2 lines for best readability."
            },
            {
                subject: 'Education',
                A: scores.education,
                fullMark: 100,
                suggestion: "List relevant coursework or major projects if industry experience is low."
            },
        ];
    };

    const chartData = mapDataToScores(analysisData);

    const CustomTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-white p-4 border border-gray-100 shadow-xl rounded-xl max-w-[280px]">
                    <p className="font-bold text-gray-900 border-b border-gray-50 pb-2 mb-2 flex justify-between items-center">
                        <span>{payload[0].payload.subject}</span>
                        <span className="text-blue-600 bg-blue-50 px-2 py-0.5 rounded text-sm">{payload[0].value}%</span>
                    </p>
                    <div className="flex flex-col space-y-2">
                        <div>
                            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Suggestion</p>
                            <p className="text-xs text-gray-600 leading-normal italic">
                                "{payload[0].payload.suggestion}"
                            </p>
                        </div>
                    </div>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="w-full h-full min-h-[500px] flex flex-col">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-xl font-bold text-gray-900">ATS Competency Radar</h3>
                    <p className="text-sm text-gray-500">Visual breakdown of your resume's competitive standing</p>
                </div>
                <div className="flex items-center space-x-2 bg-blue-50 px-4 py-2 rounded-full border border-blue-100">
                    <div className="w-3 h-3 bg-blue-600 rounded-full animate-pulse"></div>
                    <span className="text-xs font-bold text-blue-700 uppercase">Interactive Analysis</span>
                </div>
            </div>

            <div className="flex-1 w-full flex items-center justify-center relative bg-gradient-to-b from-gray-50 to-white rounded-3xl overflow-hidden border border-gray-100 p-4" style={{ minHeight: '300px' }}>
                <ResponsiveContainer width="100%" height={300}>
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={chartData}>
                        <PolarGrid stroke="#cbd5e1" strokeDasharray="3 3" />
                        <PolarAngleAxis
                            dataKey="subject"
                            tick={{ fill: '#334155', fontSize: 13, fontWeight: 700 }}
                        />
                        <PolarRadiusAxis
                            angle={30}
                            domain={[0, 100]}
                            tick={false}
                            axisLine={false}
                        />
                        <Radar
                            name="ATS Score"
                            dataKey="A"
                            stroke="#2563eb"
                            strokeWidth={4}
                            fill="#3b82f6"
                            fillOpacity={0.4}
                            animationBegin={0}
                            animationDuration={1500}
                            animationEasing="ease-out"
                        />
                        <Tooltip content={<CustomTooltip />} />
                    </RadarChart>
                </ResponsiveContainer>

                {/* Visual Overlay Labels */}
                <div className="absolute inset-0 pointer-events-none border border-transparent">
                    {/* Center Point */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-2 h-2 bg-white border-2 border-blue-500 rounded-full shadow-lg z-10"></div>
                </div>
            </div>

            <div className="w-full mt-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
                {chartData.map((item) => (
                    <div key={item.subject} className="flex flex-col p-4 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow group">
                        <span className="text-[10px] uppercase font-bold text-gray-400 group-hover:text-blue-500 transition-colors mb-1 tracking-widest">{item.subject}</span>
                        <div className="flex items-baseline space-x-1">
                            <span className="text-2xl font-black text-gray-800">{item.A}</span>
                            <span className="text-xs text-gray-400 font-bold">%</span>
                        </div>
                        <div className="w-full h-1 bg-gray-100 rounded-full mt-3 overflow-hidden">
                            <div
                                className={`h-full rounded-full ${item.A > 80 ? 'bg-green-500' : item.A > 60 ? 'bg-blue-500' : 'bg-yellow-500'}`}
                                style={{ width: `${item.A}%` }}
                            ></div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ATSRadarChart;
