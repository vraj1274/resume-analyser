import { useState, useEffect } from 'react'
import { 
  Briefcase, 
  MapPin, 
  DollarSign, 
  Clock, 
  Star, 
  TrendingUp, 
  Target,
  BookOpen,
  ChevronRight,
  ExternalLink,
  Filter,
  Zap
} from 'lucide-react'
import axiosInstance from '../config/axiosConfig'

const JobMatches = ({ analysisId, onClose }) => {
  const [matches, setMatches] = useState([])
  const [careerProgression, setCareerProgression] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState('matches')
  const [selectedMatch, setSelectedMatch] = useState(null)

  useEffect(() => {
    if (analysisId) {
      fetchJobMatches()
      fetchCareerProgression()
    }
  }, [analysisId])

  const fetchJobMatches = async () => {
    try {
      const response = await axiosInstance.get(`/api/job-matching/matches/${analysisId}`)
      if (response.data.success) {
        setMatches(response.data.data)
      }
    } catch (error) {
      console.error('Error fetching job matches:', error)
      setError('Failed to load job matches')
    }
  }

  const fetchCareerProgression = async () => {
    try {
      const response = await axiosInstance.get(`/api/job-matching/career-progression/${analysisId}`)
      if (response.data.success) {
        setCareerProgression(response.data.data)
      }
    } catch (error) {
      console.error('Error fetching career progression:', error)
    } finally {
      setLoading(false)
    }
  }

  const getMatchScoreColor = (score) => {
    if (score >= 80) return 'text-green-600 bg-green-50'
    if (score >= 60) return 'text-blue-600 bg-blue-50'
    if (score >= 40) return 'text-yellow-600 bg-yellow-50'
    return 'text-red-600 bg-red-50'
  }

  const getMatchScoreLabel = (score) => {
    if (score >= 80) return 'Excellent Match'
    if (score >= 60) return 'Good Match'
    if (score >= 40) return 'Potential Match'
    return 'Skill Gap'
  }

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
          <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-3 text-gray-600">Finding your perfect job matches...</span>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">Smart Job Matching</h2>
              <p className="text-blue-100 mt-1">AI-powered career recommendations</p>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 text-2xl font-bold"
            >
              ×
            </button>
          </div>

          {/* Candidate Profile Summary */}
          {matches.candidateProfile && (
            <div className="mt-4 bg-white/10 rounded-lg p-4">
              <div className="flex items-center space-x-4">
                <div className="bg-white/20 rounded-full p-3">
                  <Target className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-semibold">{matches.candidateProfile.name}</h3>
                  <p className="text-blue-100 text-sm">
                    {matches.candidateProfile.careerLevel} • {matches.candidateProfile.experienceYears} years experience
                  </p>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {matches.candidateProfile.skills.slice(0, 5).map((skill, index) => (
                      <span key={index} className="bg-white/20 text-xs px-2 py-1 rounded">
                        {skill}
                      </span>
                    ))}
                    {matches.candidateProfile.skills.length > 5 && (
                      <span className="text-blue-100 text-xs">+{matches.candidateProfile.skills.length - 5} more</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            <button
              onClick={() => setActiveTab('matches')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'matches'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Job Matches ({matches.matches?.length || 0})
            </button>
            <button
              onClick={() => setActiveTab('career')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'career'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Career Progression
            </button>
          </nav>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          {activeTab === 'matches' && (
            <div className="space-y-6">
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-red-600">{error}</p>
                </div>
              )}

              {matches.matches && matches.matches.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {matches.matches.map((match, index) => (
                    <div
                      key={index}
                      className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-shadow cursor-pointer"
                      onClick={() => setSelectedMatch(match)}
                    >
                      {/* Job Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <h3 className="text-lg font-semibold text-gray-900 mb-1">
                            {match.title}
                          </h3>
                          <p className="text-gray-600 text-sm mb-2">{match.company_name}</p>
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <div className="flex items-center">
                              <MapPin className="h-4 w-4 mr-1" />
                              {match.location || 'Remote'}
                            </div>
                            {match.salary_min && (
                              <div className="flex items-center">
                                <DollarSign className="h-4 w-4 mr-1" />
                                ${match.salary_min.toLocaleString()}-${match.salary_max?.toLocaleString()}
                              </div>
                            )}
                          </div>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-sm font-medium ${getMatchScoreColor(match.matchScore)}`}>
                          {match.matchScore}% Match
                        </div>
                      </div>

                      {/* Match Details */}
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm font-medium text-gray-700 mb-1">Matching Skills</p>
                          <div className="flex flex-wrap gap-1">
                            {match.matchingSkills.slice(0, 4).map((skill, idx) => (
                              <span key={idx} className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded">
                                {skill}
                              </span>
                            ))}
                            {match.matchingSkills.length > 4 && (
                              <span className="text-green-600 text-xs">+{match.matchingSkills.length - 4} more</span>
                            )}
                          </div>
                        </div>

                        {match.missingRequiredSkills.length > 0 && (
                          <div>
                            <p className="text-sm font-medium text-gray-700 mb-1">Skills to Develop</p>
                            <div className="flex flex-wrap gap-1">
                              {match.missingRequiredSkills.slice(0, 3).map((skill, idx) => (
                                <span key={idx} className="bg-orange-100 text-orange-800 text-xs px-2 py-1 rounded">
                                  {skill}
                                </span>
                              ))}
                              {match.missingRequiredSkills.length > 3 && (
                                <span className="text-orange-600 text-xs">+{match.missingRequiredSkills.length - 3} more</span>
                              )}
                            </div>
                          </div>
                        )}

                        <div className="pt-3 border-t border-gray-100">
                          <p className="text-sm text-gray-600">{match.recommendation}</p>
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          <span className={`text-sm font-medium ${getMatchScoreColor(match.matchScore).split(' ')[0]}`}>
                            {getMatchScoreLabel(match.matchScore)}
                          </span>
                          <ChevronRight className="h-4 w-4 text-gray-400" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Briefcase className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Job Matches Found</h3>
                  <p className="text-gray-600">We couldn't find any suitable job matches at the moment. Try updating your skills or check back later.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'career' && careerProgression && (
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Current Position</h3>
                <p className="text-purple-700 font-medium">{careerProgression.currentRole}</p>
                <p className="text-gray-600 text-sm mt-1">Level: {careerProgression.currentLevel}</p>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Career Progression Paths</h3>
                <div className="space-y-4">
                  {careerProgression.careerPaths.map((path, index) => (
                    <div key={index} className="bg-white border border-gray-200 rounded-xl p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h4 className="text-lg font-medium text-gray-900">{path.to_role}</h4>
                          <p className="text-gray-600 text-sm">
                            {path.experience_years_min}-{path.experience_years_max} years experience
                          </p>
                          <p className="text-green-600 text-sm font-medium mt-1">
                            +{path.typical_salary_increase_percent}% salary increase
                          </p>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-sm font-medium ${getMatchScoreColor(path.readinessScore)}`}>
                          {path.readinessScore}% Ready
                        </div>
                      </div>

                      {path.missingSkills.length > 0 && (
                        <div className="mb-4">
                          <p className="text-sm font-medium text-gray-700 mb-2">Skills to Develop</p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {path.learningPlan.map((item, idx) => (
                              <div key={idx} className="bg-gray-50 rounded-lg p-3">
                                <div className="flex items-center justify-between mb-2">
                                  <span className="font-medium text-gray-900">{item.skill}</span>
                                  <span className="text-xs text-gray-500">{item.estimatedTime}</span>
                                </div>
                                <div className="space-y-1">
                                  {item.learningPath.slice(0, 2).map((step, stepIdx) => (
                                    <div key={stepIdx} className="flex items-center text-xs text-gray-600">
                                      <BookOpen className="h-3 w-3 mr-1 flex-shrink-0" />
                                      {step}
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <div className="flex items-center">
                            <Clock className="h-4 w-4 mr-1" />
                            {path.timeToReady}
                          </div>
                          <div className="flex items-center">
                            <TrendingUp className="h-4 w-4 mr-1" />
                            {path.difficulty_level} difficulty
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Job Detail Modal */}
        {selectedMatch && (
          <JobDetailModal 
            match={selectedMatch} 
            onClose={() => setSelectedMatch(null)} 
          />
        )}
      </div>
    </div>
  )
}

// Job Detail Modal Component
const JobDetailModal = ({ match, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60 p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold">{match.title}</h2>
              <p className="text-blue-100">{match.company_name}</p>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-gray-200 text-2xl font-bold"
            >
              ×
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto max-h-[70vh]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Job Details */}
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Job Details</h3>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <MapPin className="h-5 w-5 text-gray-400 mr-3" />
                    <span>{match.location || 'Remote'}</span>
                  </div>
                  {match.salary_min && (
                    <div className="flex items-center">
                      <DollarSign className="h-5 w-5 text-gray-400 mr-3" />
                      <span>${match.salary_min.toLocaleString()} - ${match.salary_max?.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex items-center">
                    <Briefcase className="h-5 w-5 text-gray-400 mr-3" />
                    <span>{match.job_type || 'Full-time'}</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Job Description</h3>
                <p className="text-gray-600 leading-relaxed">{match.description}</p>
              </div>
            </div>

            {/* Match Analysis */}
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Match Analysis</h3>
                <div className="bg-gray-50 rounded-lg p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">Overall Match</span>
                    <span className="text-lg font-bold text-blue-600">{match.matchScore}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">Skills Match</span>
                    <span className="text-sm font-semibold">{match.skillsMatchScore}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">Experience Fit</span>
                    <span className="text-sm font-semibold">{match.experienceScore}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">Salary Fit</span>
                    <span className="text-sm font-semibold">{match.salaryFitScore}%</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-2">Your Matching Skills</h4>
                <div className="flex flex-wrap gap-2">
                  {match.matchingSkills.map((skill, idx) => (
                    <span key={idx} className="bg-green-100 text-green-800 text-sm px-3 py-1 rounded-full">
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {match.missingRequiredSkills.length > 0 && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Skills to Develop</h4>
                  <div className="flex flex-wrap gap-2">
                    {match.missingRequiredSkills.map((skill, idx) => (
                      <span key={idx} className="bg-orange-100 text-orange-800 text-sm px-3 py-1 rounded-full">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {match.skillGapAnalysis && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Learning Recommendations</h4>
                  <div className="space-y-3">
                    {match.skillGapAnalysis.criticalGaps?.slice(0, 3).map((gap, idx) => (
                      <div key={idx} className="bg-red-50 border border-red-200 rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-red-900">{gap.skill}</span>
                          <span className="text-xs text-red-600 bg-red-100 px-2 py-1 rounded">
                            {gap.estimatedLearningTime}
                          </span>
                        </div>
                        <div className="space-y-1">
                          {gap.learningPath.slice(0, 2).map((step, stepIdx) => (
                            <div key={stepIdx} className="flex items-center text-xs text-red-700">
                              <BookOpen className="h-3 w-3 mr-1" />
                              {step}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="bg-blue-50 rounded-lg p-4">
              <h4 className="font-medium text-blue-900 mb-2">AI Recommendation</h4>
              <p className="text-blue-800">{match.recommendation}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default JobMatches