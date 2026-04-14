import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import {
  BarChart3,
  Users,
  FileText,
  TrendingUp,
  Award,
  Target,
  Briefcase,
  Upload,
  Star,
  Clock,
  CheckCircle,
  ArrowRight,
  Sparkles,
  Brain,
  Zap
} from 'lucide-react'

const Dashboard = () => {
  const { user, isAuthenticated } = useAuth()
  const navigate = useNavigate()
  const [stats, setStats] = useState({
    candidate: {
      totalAnalyses: 0,
      averageScore: 0,
      bestScore: 0,
      recommendations: 0,
      jobMatches: 0
    },
    recruiter: {
      totalCandidates: 0,
      shortlisted: 0,
      jobPostings: 0,
      avgScore: 0,
      topScore: 0
    }
  })
  const [loading, setLoading] = useState(true)
  const [recentActivity, setRecentActivity] = useState([])

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login')
      return
    }
    fetchDashboardData()
  }, [isAuthenticated, user, navigate])

  const fetchDashboardData = async () => {
    try {
      setLoading(true)
      const token = localStorage.getItem('authToken')
      
      if (user?.role === 'candidate') {
        // Fetch candidate data
        const analysesResponse = await fetch('http://localhost:5000/api/analysis/user', {
          headers: { Authorization: `Bearer ${token}` }
        })
        
        if (analysesResponse.ok) {
          const analysesData = await analysesResponse.json()
          const analyses = analysesData.data || []
          
          const scores = analyses.map(a => parseFloat(a.overall_score?.split('/')[0] || 0))
          const avgScore = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0
          const bestScore = scores.length > 0 ? Math.max(...scores) : 0
          
          setStats(prev => ({
            ...prev,
            candidate: {
              totalAnalyses: analyses.length,
              averageScore: avgScore.toFixed(1),
              bestScore: bestScore.toFixed(1),
              recommendations: analyses.length * 3, // Approximate
              jobMatches: analyses.length * 2 // Approximate
            }
          }))
          
          // Set recent activity
          setRecentActivity(analyses.slice(0, 5).map(analysis => ({
            type: 'analysis',
            title: `Resume Analysis: ${analysis.file_name}`,
            score: analysis.overall_score,
            date: new Date(analysis.created_at).toLocaleDateString(),
            icon: <FileText className="h-4 w-4" />
          })))
        }
      } else if (user?.role === 'recruiter') {
        // Fetch recruiter data
        const candidatesResponse = await fetch('http://localhost:5000/api/recruiter/candidates', {
          headers: { Authorization: `Bearer ${token}` }
        })
        
        const shortlistedResponse = await fetch('http://localhost:5000/api/recruiter/shortlisted', {
          headers: { Authorization: `Bearer ${token}` }
        })
        
        const jobPostingsResponse = await fetch('http://localhost:5000/api/job-matching/job-postings', {
          headers: { Authorization: `Bearer ${token}` }
        })
        
        if (candidatesResponse.ok && shortlistedResponse.ok && jobPostingsResponse.ok) {
          const candidatesData = await candidatesResponse.json()
          const shortlistedData = await shortlistedResponse.json()
          const jobPostingsData = await jobPostingsResponse.json()
          
          const candidates = candidatesData.data || []
          const shortlisted = shortlistedData.data || []
          const jobPostings = jobPostingsData.data || []
          
          const scores = candidates.map(c => parseFloat(c.overall_score?.split('/')[0] || 0))
          const avgScore = scores.length > 0 ? scores.reduce((a, b) => a + b, 0) / scores.length : 0
          const topScore = scores.length > 0 ? Math.max(...scores) : 0
          
          setStats(prev => ({
            ...prev,
            recruiter: {
              totalCandidates: candidates.length,
              shortlisted: shortlisted.length,
              jobPostings: jobPostings.length,
              avgScore: avgScore.toFixed(1),
              topScore: topScore.toFixed(1)
            }
          }))
          
          // Set recent activity
          setRecentActivity([
            ...candidates.slice(0, 3).map(candidate => ({
              type: 'candidate',
              title: `New Candidate: ${candidate.candidate_name}`,
              score: candidate.overall_score,
              date: new Date(candidate.created_at).toLocaleDateString(),
              icon: <Users className="h-4 w-4" />
            })),
            ...jobPostings.slice(0, 2).map(job => ({
              type: 'job',
              title: `Job Posted: ${job.title}`,
              score: null,
              date: new Date(job.created_at).toLocaleDateString(),
              icon: <Briefcase className="h-4 w-4" />
            }))
          ])
        }
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleQuickAction = (action) => {
    switch (action) {
      case 'analyze':
        navigate('/analyze')
        break
      case 'candidate-dashboard':
        navigate('/candidate-dashboard')
        break
      case 'recruiter-dashboard':
        navigate('/recruiter-dashboard')
        break
      case 'profile':
        navigate('/profile')
        break
      default:
        break
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-4 animate-pulse">
            <BarChart3 className="h-8 w-8 text-white" />
          </div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      <div className="container-custom py-8">
        {/* Header */}
        <div className="mb-8 animate-slide-up">
          <div className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-full mb-6">
            <Sparkles className="h-4 w-4 text-blue-600 mr-2" />
            <span className="text-sm font-semibold text-blue-700">
              {user?.role === 'candidate' ? 'Candidate Portal' : 'Recruiter Portal'}
            </span>
          </div>
          
          <h1 className="heading-xl text-gray-900 mb-4">
            Welcome back,
            <span className="text-gradient block mt-2">
              {user?.name || user?.email || 'User'}
            </span>
          </h1>
          
          <p className="text-xl text-gray-600 max-w-2xl">
            {user?.role === 'candidate' 
              ? 'Track your resume analysis progress and discover new career opportunities.'
              : 'Manage your recruitment pipeline and find the perfect candidates.'
            }
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {user?.role === 'candidate' ? (
            <>
              <div className="card p-6 animate-scale-in">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                    <FileText className="h-6 w-6 text-white" />
                  </div>
                  <span className="text-2xl font-bold text-gray-900">{stats.candidate.totalAnalyses}</span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">Total Analyses</h3>
                <p className="text-sm text-gray-600">Resume analyses completed</p>
              </div>

              <div className="card p-6 animate-scale-in animation-delay-100">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
                    <TrendingUp className="h-6 w-6 text-white" />
                  </div>
                  <span className="text-2xl font-bold text-gray-900">{stats.candidate.averageScore}</span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">Average Score</h3>
                <p className="text-sm text-gray-600">Across all analyses</p>
              </div>

              <div className="card p-6 animate-scale-in animation-delay-200">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-xl flex items-center justify-center">
                    <Award className="h-6 w-6 text-white" />
                  </div>
                  <span className="text-2xl font-bold text-gray-900">{stats.candidate.bestScore}</span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">Best Score</h3>
                <p className="text-sm text-gray-600">Your highest achievement</p>
              </div>

              <div className="card p-6 animate-scale-in animation-delay-300">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
                    <Briefcase className="h-6 w-6 text-white" />
                  </div>
                  <span className="text-2xl font-bold text-gray-900">{stats.candidate.jobMatches}</span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">Job Matches</h3>
                <p className="text-sm text-gray-600">Potential opportunities</p>
              </div>
            </>
          ) : (
            <>
              <div className="card p-6 animate-scale-in">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                    <Users className="h-6 w-6 text-white" />
                  </div>
                  <span className="text-2xl font-bold text-gray-900">{stats.recruiter.totalCandidates}</span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">Total Candidates</h3>
                <p className="text-sm text-gray-600">In your pipeline</p>
              </div>

              <div className="card p-6 animate-scale-in animation-delay-100">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
                    <Star className="h-6 w-6 text-white" />
                  </div>
                  <span className="text-2xl font-bold text-gray-900">{stats.recruiter.shortlisted}</span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">Shortlisted</h3>
                <p className="text-sm text-gray-600">Top candidates</p>
              </div>

              <div className="card p-6 animate-scale-in animation-delay-200">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center">
                    <Briefcase className="h-6 w-6 text-white" />
                  </div>
                  <span className="text-2xl font-bold text-gray-900">{stats.recruiter.jobPostings}</span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">Job Postings</h3>
                <p className="text-sm text-gray-600">Active positions</p>
              </div>

              <div className="card p-6 animate-scale-in animation-delay-300">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-xl flex items-center justify-center">
                    <TrendingUp className="h-6 w-6 text-white" />
                  </div>
                  <span className="text-2xl font-bold text-gray-900">{stats.recruiter.avgScore}</span>
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">Avg Score</h3>
                <p className="text-sm text-gray-600">Candidate average</p>
              </div>
            </>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Quick Actions */}
          <div className="lg:col-span-1">
            <div className="card p-6 animate-slide-up">
              <h2 className="heading-sm text-gray-900 mb-6 flex items-center">
                <Zap className="h-5 w-5 mr-2 text-blue-600" />
                Quick Actions
              </h2>
              
              <div className="space-y-4">
                {user?.role === 'candidate' ? (
                  <>
                    <button
                      onClick={() => handleQuickAction('analyze')}
                      className="w-full btn-primary justify-between group"
                    >
                      <div className="flex items-center">
                        <Upload className="h-4 w-4 mr-3" />
                        <span>Analyze Resume</span>
                      </div>
                      <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                    
                    <button
                      onClick={() => handleQuickAction('candidate-dashboard')}
                      className="w-full btn-secondary justify-between group"
                    >
                      <div className="flex items-center">
                        <BarChart3 className="h-4 w-4 mr-3" />
                        <span>View Full Dashboard</span>
                      </div>
                      <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => handleQuickAction('recruiter-dashboard')}
                      className="w-full btn-primary justify-between group"
                    >
                      <div className="flex items-center">
                        <Users className="h-4 w-4 mr-3" />
                        <span>Manage Candidates</span>
                      </div>
                      <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                    
                    <button
                      onClick={() => handleQuickAction('recruiter-dashboard')}
                      className="w-full btn-secondary justify-between group"
                    >
                      <div className="flex items-center">
                        <Briefcase className="h-4 w-4 mr-3" />
                        <span>Post New Job</span>
                      </div>
                      <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </>
                )}
                
                <button
                  onClick={() => handleQuickAction('profile')}
                  className="w-full btn-ghost justify-between group"
                >
                  <div className="flex items-center">
                    <Target className="h-4 w-4 mr-3" />
                    <span>Update Profile</span>
                  </div>
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="lg:col-span-2">
            <div className="card p-6 animate-slide-up animation-delay-200">
              <h2 className="heading-sm text-gray-900 mb-6 flex items-center">
                <Clock className="h-5 w-5 mr-2 text-blue-600" />
                Recent Activity
              </h2>
              
              {recentActivity.length > 0 ? (
                <div className="space-y-4">
                  {recentActivity.map((activity, index) => (
                    <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                      <div className="flex items-center space-x-4">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center text-white">
                          {activity.icon}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{activity.title}</p>
                          <p className="text-sm text-gray-600">{activity.date}</p>
                        </div>
                      </div>
                      {activity.score && (
                        <div className="text-right">
                          <span className="badge-info">{activity.score}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <Brain className="h-8 w-8 text-gray-400" />
                  </div>
                  <p className="text-gray-600">No recent activity</p>
                  <p className="text-sm text-gray-500 mt-1">
                    {user?.role === 'candidate' 
                      ? 'Start by analyzing your first resume!'
                      : 'Begin by posting your first job or reviewing candidates.'
                    }
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Tips Section */}
        <div className="mt-8 card p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200 animate-fade-in">
          <div className="flex items-start">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center mr-4">
              <Sparkles className="h-6 w-6 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-gray-900 mb-2">
                {user?.role === 'candidate' ? 'Pro Tip for Job Seekers' : 'Recruitment Best Practice'}
              </h3>
              <p className="text-gray-700 leading-relaxed">
                {user?.role === 'candidate' 
                  ? 'Regularly update your resume with new skills and experiences. Our AI analysis helps identify areas for improvement and ensures your resume passes ATS systems.'
                  : 'Use our AI-powered candidate matching to find the best talent efficiently. Review match scores and skill compatibility to make informed hiring decisions.'
                }
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard