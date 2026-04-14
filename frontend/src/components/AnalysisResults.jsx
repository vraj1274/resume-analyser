import { useState } from 'react'
import {
  ArrowLeft,
  Star,
  Briefcase,
  GraduationCap,
  CheckCircle,
  XCircle,
  Lightbulb,
  Target,
  Award,
  User,
  Zap
} from 'lucide-react'
import ATSRadarChart from './ATSRadarChart'
import ResumePersonalityMeter from './ResumePersonalityMeter'
import ResumeSectionStrength from './ResumeSectionStrength'
import JobMatches from './JobMatches'

const AnalysisResults = ({ data, onReset }) => {
  const [activeTab, setActiveTab] = useState('overview')
  const [showJobMatches, setShowJobMatches] = useState(false)
  console.log(data);

  // Parse geminiResponse if it's a string
  const geminiResponse = typeof data.geminiResponse === 'string' 
    ? JSON.parse(data.geminiResponse) 
    : data.geminiResponse;

  const renderStars = (score) => {
    const numericScore = parseInt(score.toString().replace('/10', ''))
    const stars = []
    for (let i = 1; i <= 10; i++) {
      stars.push(
        <Star
          key={i}
          className={`h-4 w-4 ${i <= numericScore ? 'text-yellow-400 fill-current' : 'text-gray-300'
            }`}
        />
      )
    }
    return stars
  }

  const renderList = (items, IconComponent) => {
    if (!items || items.length === 0) return <p className="text-gray-500 italic">No data available</p>

    return (
      <ul className="space-y-2">
        {items.map((item, index) => (
          <li key={index} className="flex items-start space-x-2">
            <IconComponent className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
            <span className="text-gray-700">{item}</span>
          </li>
        ))}
      </ul>
    )
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: User },
    { id: 'skills', label: 'Skills', icon: Award },
    { id: 'experience', label: 'Experience', icon: Briefcase },
    { id: 'recommendations', label: 'Recommendations', icon: Lightbulb }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <button
            onClick={onReset}
            className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="h-5 w-5" />
            <span>Upload Another Resume</span>
          </button>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowJobMatches(true)}
            className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all shadow-md"
          >
            <Zap className="h-4 w-4" />
            <span>Find Matching Jobs</span>
          </button>
          <div className="text-sm text-gray-500">Analysis completed</div>
        </div>
      </div>

      {/* Score Card & Radar Chart Section */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <div className="space-y-6">
          {geminiResponse.overallScore && (
            <div className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white rounded-3xl p-8 shadow-xl border-none">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-bold mb-1">
                    Overall Resume Score
                  </h3>
                  <p className="text-blue-100 text-sm">
                    AI-powered evaluation based on industry standards
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-5xl font-black mb-2 tracking-tighter">
                    {geminiResponse.overallScore}
                  </div>
                  <div className="flex items-center justify-end space-x-1.5 p-1 bg-white/10 rounded-lg">
                    {renderStars(geminiResponse.overallScore)}
                  </div>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-white/10 grid grid-cols-2 gap-4 text-center">
                <div className="p-3 bg-white/5 rounded-2xl">
                  <p className="text-[10px] uppercase font-bold text-blue-200 tracking-widest mb-1">ATS Compatibility</p>
                  <p className="text-2xl font-black">{geminiResponse.atsScore || "N/A"}</p>
                </div>
                <div className="p-3 bg-white/5 rounded-2xl">
                  <p className="text-[10px] uppercase font-bold text-blue-200 tracking-widest mb-1">Career Level</p>
                  <p className="text-lg font-bold capitalize">{geminiResponse.careerLevel || "N/A"}</p>
                </div>
              </div>
            </div>
          )}

          {/* Key Insights Quick View */}
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-gray-900">Key Highlights</h3>
              <span className="text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded">Optimized</span>
            </div>
            <div className="space-y-4">
              {(geminiResponse.keyHighlights || []).slice(0, 3).map((item, i) => (
                <div key={i} className="flex items-start space-x-3 p-3 rounded-xl hover:bg-gray-50 transition-colors">
                  <div className="w-6 h-6 rounded-full bg-blue-50 flex items-center justify-center flex-shrink-0 text-blue-600 font-bold text-xs">
                    {i + 1}
                  </div>
                  <p className="text-sm text-gray-600">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-8">
          <ATSRadarChart analysisData={data} />
        </div>
      </div>

      {/* New Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ResumePersonalityMeter personalityData={geminiResponse.personalityAnalysis} />
        <ResumeSectionStrength sectionData={geminiResponse.sectionStrength} />
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === tab.id
                ? "border-primary-500 text-primary-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
            >
              <tab.icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <User className="h-5 w-5 mr-2 text-primary-600" />
                Summary
              </h3>
              <p className="text-gray-700">
                {typeof geminiResponse.summary === 'object' ? JSON.stringify(geminiResponse.summary) : (geminiResponse.summary || "No summary available")}
              </p>
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Target className="h-5 w-5 mr-2 text-primary-600" />
                Career Level
              </h3>
              <div className="space-y-3">
                <div>
                  <span className="text-sm font-medium text-gray-600">
                    Level:
                  </span>
                  <p className="text-gray-900 capitalize">
                    {geminiResponse.careerLevel || "Unknown"}
                  </p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">
                    Suitable Roles:
                  </span>
                  {renderList(geminiResponse.suitableRoles, CheckCircle)}
                </div>
              </div>
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Award className="h-5 w-5 mr-2 text-primary-600" />
                Key Highlights
              </h3>
              {renderList(geminiResponse.keyHighlights, Star)}
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <GraduationCap className="h-5 w-5 mr-2 text-primary-600" />
                Education
              </h3>
              <div className="space-y-2">
                <div>
                  <span className="text-sm font-medium text-gray-600">
                    Degree:
                  </span>
                  <p className="text-gray-900">
                    {typeof geminiResponse.education?.degree === 'object' ? JSON.stringify(geminiResponse.education.degree) : (geminiResponse.education?.degree || "Not specified")}
                  </p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">
                    Institution:
                  </span>
                  <p className="text-gray-900">
                    {typeof geminiResponse.education?.institution === 'object' ? JSON.stringify(geminiResponse.education.institution) : (geminiResponse.education?.institution || "Not specified")}
                  </p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">
                    Year:
                  </span>
                  <p className="text-gray-900">
                    {geminiResponse.education?.graduationYear || "Not specified"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "skills" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Technical Skills
              </h3>
              {renderList(geminiResponse.technicalSkills, CheckCircle)}
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Soft Skills
              </h3>
              {renderList(geminiResponse.softSkills, CheckCircle)}
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                All Skills
              </h3>
              {renderList(geminiResponse.skills, CheckCircle)}
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Missing Skills
              </h3>
              {renderList(geminiResponse.missingSkills, XCircle)}
            </div>
          </div>
        )}

        {activeTab === "experience" && (
          <div className="space-y-6">
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Briefcase className="h-5 w-5 mr-2 text-primary-600" />
                Experience Overview
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <span className="text-sm font-medium text-gray-600">
                    Total Experience:
                  </span>
                  <p className="text-gray-900 text-lg font-semibold">
                    {geminiResponse.experience?.years || "Unknown"}
                  </p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">
                    Roles:
                  </span>
                  <div className="mt-1">
                    {geminiResponse.experience?.roles?.map((role, index) => (
                      <span
                        key={index}
                        className="inline-block bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded mr-1 mb-1"
                      >
                        {role}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">
                    Companies:
                  </span>
                  <div className="mt-1">
                    {geminiResponse.experience?.companies?.map(
                      (company, index) => (
                        <span
                          key={index}
                          className="inline-block bg-green-100 text-green-800 text-xs px-2 py-1 rounded mr-1 mb-1"
                        >
                          {company}
                        </span>
                      )
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "recommendations" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <CheckCircle className="h-5 w-5 mr-2 text-green-600" />
                Strengths
              </h3>
              {renderList(geminiResponse.strengths, CheckCircle)}
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <XCircle className="h-5 w-5 mr-2 text-red-600" />
                Areas for Improvement
              </h3>
              {renderList(geminiResponse.weaknesses, XCircle)}
            </div>

            <div className="card md:col-span-2">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Lightbulb className="h-5 w-5 mr-2 text-yellow-600" />
                Recommendations
              </h3>
              {renderList(geminiResponse.recommendations, Lightbulb)}
            </div>
          </div>
        )}
      </div>

      {/* Job Matches Modal */}
      {showJobMatches && (
        <JobMatches 
          analysisId={data.id} 
          onClose={() => setShowJobMatches(false)} 
        />
      )}
    </div>
  );
}

export default AnalysisResults
