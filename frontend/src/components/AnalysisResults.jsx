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
  User
} from 'lucide-react'

const geminiResponseResults = ({ data, onReset }) => {
  const [activeTab, setActiveTab] = useState('overview')
  console.log(data);

  const renderStars = (score) => {
    const numericScore = parseInt(score.toString().replace('/10', ''))
    const stars = []
    for (let i = 1; i <= 10; i++) {
      stars.push(
        <Star
          key={i}
          className={`h-4 w-4 ${
            i <= numericScore ? 'text-yellow-400 fill-current' : 'text-gray-300'
          }`}
        />
      )
    }
    return stars
  }

  const renderList = (items, icon) => {
    if (!items || items.length === 0) return <p className="text-gray-500 italic">No data available</p>
    
    return (
      <ul className="space-y-2">
        {items.map((item, index) => (
          <li key={index} className="flex items-start space-x-2">
            <icon className="h-4 w-4 text-green-500 mt-1 flex-shrink-0" />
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
        <div className="text-sm text-gray-500">geminiResponse completed</div>
      </div>

      {/* Score Card */}
      {data.geminiResponse.overallScore && (
        <div className="card bg-gradient-to-r from-primary-50 to-blue-50">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                Overall Score
              </h3>
              <p className="text-sm text-gray-600">
                Based on comprehensive geminiResponse
              </p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-primary-600">
                {data.geminiResponse.overallScore}
              </div>
              <div className="flex items-center justify-end space-x-1 mt-1">
                {renderStars(data.geminiResponse.overallScore)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab.id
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
                {data.geminiResponse.summary || "No summary available"}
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
                    {data.geminiResponse.careerLevel || "Unknown"}
                  </p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">
                    Suitable Roles:
                  </span>
                  {renderList(data.geminiResponse.suitableRoles, CheckCircle)}
                </div>
              </div>
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Award className="h-5 w-5 mr-2 text-primary-600" />
                Key Highlights
              </h3>
              {renderList(data.geminiResponse.keyHighlights, Star)}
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
                    {data.geminiResponse.education?.degree || "Not specified"}
                  </p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">
                    Institution:
                  </span>
                  <p className="text-gray-900">
                    {data.geminiResponse.education?.institution || "Not specified"}
                  </p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">
                    Year:
                  </span>
                  <p className="text-gray-900">
                    {data.geminiResponse.education?.graduationYear || "Not specified"}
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
              {renderList(data.geminiResponse.technicalSkills, CheckCircle)}
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Soft Skills
              </h3>
              {renderList(data.geminiResponse.softSkills, CheckCircle)}
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                All Skills
              </h3>
              {renderList(data.geminiResponse.skills, CheckCircle)}
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Missing Skills
              </h3>
              {renderList(data.geminiResponse.missingSkills, XCircle)}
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
                    {data.geminiResponse.experience?.years || "Unknown"}
                  </p>
                </div>
                <div>
                  <span className="text-sm font-medium text-gray-600">
                    Roles:
                  </span>
                  <div className="mt-1">
                    {data.geminiResponse.experience?.roles?.map((role, index) => (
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
                    {data.geminiResponse.experience?.companies?.map(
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
              {renderList(data.geminiResponse.strengths, CheckCircle)}
            </div>

            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <XCircle className="h-5 w-5 mr-2 text-red-600" />
                Areas for Improvement
              </h3>
              {renderList(data.geminiResponse.weaknesses, XCircle)}
            </div>

            <div className="card md:col-span-2">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Lightbulb className="h-5 w-5 mr-2 text-yellow-600" />
                Recommendations
              </h3>
              {renderList(data.geminiResponse.recommendations, Lightbulb)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default geminiResponseResults
