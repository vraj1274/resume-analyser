import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import {
  Upload,
  FileText,
  TrendingUp,
  Award,
  Target,
  CheckCircle,
  XCircle,
  Loader,
  Star,
  Lightbulb,
  Briefcase,
  Zap,
  MapPin,
  DollarSign
} from "lucide-react";
import axiosInstance from '../config/axiosConfig';
import RewriterPanel from '../components/RewriterPanel';

const CandidateDashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [analyses, setAnalyses] = useState([]);
  const [selectedAnalysis, setSelectedAnalysis] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [jobMatches, setJobMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    // Check if user is candidate
    if (user && user.role !== 'candidate') {
      navigate('/recruiter-dashboard');
      return;
    }
    fetchAnalyses();
  }, [user, navigate]);

  const fetchAnalyses = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("authToken");
      const response = await fetch("http://localhost:5000/api/analysis/user", {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) throw new Error("Failed to fetch analyses");

      const data = await response.json();
      setAnalyses(data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecommendations = async (analysisId) => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(
        `http://localhost:5000/api/analysis/recommendations/${analysisId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (!response.ok) throw new Error("Failed to fetch recommendations");

      const data = await response.json();
      setRecommendations(data.data || []);
    } catch (err) {
      console.error("Error fetching recommendations:", err);
    }
  };

  const fetchJobMatches = async (analysisId) => {
    try {
      const response = await axiosInstance.get(`/api/job-matching/matches/${analysisId}`);
      if (response.data.success) {
        setJobMatches(response.data.data.matches || []);
      }
    } catch (err) {
      console.error("Error fetching job matches:", err);
    }
  };

  const handleViewDetails = (analysis) => {
    setSelectedAnalysis(analysis);
    fetchRecommendations(analysis.id);
    fetchJobMatches(analysis.id);
  };

  const parseResponse = (response) => {
    try {
      return typeof response === "string" ? JSON.parse(response) : response;
    } catch {
      return response;
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case "high": return "text-red-600 bg-red-50 border-red-200";
      case "medium": return "text-yellow-600 bg-yellow-50 border-yellow-200";
      case "low": return "text-green-600 bg-green-50 border-green-200";
      default: return "text-gray-600 bg-gray-50 border-gray-200";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader className="h-12 w-12 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Candidate Dashboard</h1>
              <p className="text-gray-600 mt-1">Welcome back, {user?.name}</p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => navigate("/analyze")}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg flex items-center space-x-2"
              >
                <Upload className="h-4 w-4" />
                <span>Upload Resume</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Analyses</p>
                <p className="text-3xl font-bold text-gray-900">{analyses.length}</p>
              </div>
              <FileText className="h-10 w-10 text-blue-600" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Average Score</p>
                <p className="text-3xl font-bold text-gray-900">
                  {analyses.length > 0
                    ? (
                      analyses.reduce((acc, a) => {
                        const score = parseFloat(a.overall_score?.split("/")[0] || 0);
                        return acc + score;
                      }, 0) / analyses.length
                    ).toFixed(1)
                    : "N/A"}
                </p>
              </div>
              <TrendingUp className="h-10 w-10 text-green-600" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Best Score</p>
                <p className="text-3xl font-bold text-gray-900">
                  {analyses.length > 0
                    ? Math.max(
                      ...analyses.map((a) =>
                        parseFloat(a.overall_score?.split("/")[0] || 0)
                      )
                    ).toFixed(1)
                    : "N/A"}
                </p>
              </div>
              <Award className="h-10 w-10 text-yellow-600" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Recommendations</p>
                <p className="text-3xl font-bold text-gray-900">{recommendations.length}</p>
              </div>
              <Target className="h-10 w-10 text-purple-600" />
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Analyses List */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="p-4 border-b">
                <h2 className="text-xl font-bold text-gray-900">Your Resumes</h2>
              </div>
              <div className="divide-y max-h-[600px] overflow-y-auto">
                {analyses.length === 0 ? (
                  <div className="p-8 text-center">
                    <FileText className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-600">No analyses yet</p>
                    <button
                      onClick={() => navigate("/analyze")}
                      className="mt-4 text-blue-600 hover:text-blue-700"
                    >
                      Upload your first resume
                    </button>
                  </div>
                ) : (
                  analyses.map((analysis) => (
                    <div
                      key={analysis.id}
                      onClick={() => handleViewDetails(analysis)}
                      className={`p-4 cursor-pointer hover:bg-gray-50 transition ${selectedAnalysis?.id === analysis.id ? "bg-blue-50" : ""
                        }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-medium text-gray-900 truncate">
                            {analysis.file_name}
                          </p>
                          <p className="text-sm text-gray-600 mt-1">
                            {new Date(analysis.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="ml-3">
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                            {analysis.overall_score || "N/A"}
                          </span>
                        </div>
                      </div>
                      {analysis.career_level && (
                        <p className="text-xs text-gray-500 mt-2 capitalize">
                          {analysis.career_level} Level
                        </p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Details Panel */}
          <div className="lg:col-span-2">
            {selectedAnalysis ? (
              <div className="space-y-6">
                {/* Analysis Details */}
                <div className="bg-white rounded-lg shadow-sm border p-6">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900">
                        {selectedAnalysis.file_name}
                      </h2>
                      <p className="text-gray-600 mt-1">
                        Analyzed on {new Date(selectedAnalysis.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-4xl font-bold text-blue-600">
                        {selectedAnalysis.overall_score || "N/A"}
                      </div>
                      <p className="text-sm text-gray-600">Overall Score</p>
                    </div>
                  </div>

                  {selectedAnalysis.summary && (
                    <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                      <h3 className="font-semibold text-gray-900 mb-2">Summary</h3>
                      <p className="text-gray-700">
                        {typeof selectedAnalysis.summary === 'object' ? JSON.stringify(selectedAnalysis.summary) : selectedAnalysis.summary}
                      </p>
                    </div>
                  )}

                  {/* Full Analysis */}
                  {(() => {
                    const parsed = parseResponse(selectedAnalysis.gemini_response);
                    return (
                      <div className="space-y-4">
                        {parsed.skills && (
                          <div>
                            <h3 className="font-semibold text-gray-900 mb-2 flex items-center">
                              <Star className="h-5 w-5 mr-2 text-yellow-600" />
                              Skills
                            </h3>
                            <div className="flex flex-wrap gap-2">
                              {(Array.isArray(parsed.skills) ? parsed.skills : parsed.skills.technical || []).map((skill, i) => (
                                <span
                                  key={i}
                                  className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {parsed.strengths && (
                          <div>
                            <h3 className="font-semibold text-gray-900 mb-2 flex items-center">
                              <CheckCircle className="h-5 w-5 mr-2 text-green-600" />
                              Strengths
                            </h3>
                            <ul className="space-y-2">
                              {(Array.isArray(parsed.strengths) ? parsed.strengths : []).map((strength, i) => (
                                <li key={i} className="flex items-start">
                                  <span className="text-green-600 mr-2">•</span>
                                  <span className="text-gray-700">
                                    {typeof strength === 'object' ? strength.description : strength}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {parsed.weaknesses && (
                          <div>
                            <h3 className="font-semibold text-gray-900 mb-2 flex items-center">
                              <XCircle className="h-5 w-5 mr-2 text-red-600" />
                              Areas for Improvement
                            </h3>
                            <ul className="space-y-2">
                              {(Array.isArray(parsed.weaknesses) ? parsed.weaknesses : []).map((weakness, i) => (
                                <li key={i} className="flex items-start">
                                  <span className="text-red-600 mr-2">•</span>
                                  <span className="text-gray-700">
                                    {typeof weakness === 'object' ? weakness.description : weakness}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>

                {/* AI Rewriter Section */}
                {selectedAnalysis.summary && (
                  <RewriterPanel 
                    originalText={typeof selectedAnalysis.summary === 'object' ? JSON.stringify(selectedAnalysis.summary) : selectedAnalysis.summary}
                    sectionType="summary"
                    targetRole={selectedAnalysis.career_level ? `${selectedAnalysis.career_level} Level ${selectedAnalysis.candidate_name || 'Professional'}` : 'Professional Role'}
                  />
                )}

                {/* Recommendations */}
                <div className="bg-white rounded-lg shadow-sm border p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                    <Lightbulb className="h-6 w-6 mr-2 text-yellow-600" />
                    Personalized Recommendations
                  </h2>
                  {recommendations.length === 0 ? (
                    <p className="text-gray-600">No recommendations available</p>
                  ) : (
                    <div className="space-y-4">
                      {recommendations.map((rec) => {
                        const recData = typeof rec.recommendation_text === 'string'
                          ? JSON.parse(rec.recommendation_text)
                          : rec.recommendation_text;

                        return (
                          <div
                            key={rec.id}
                            className={`p-4 rounded-lg border ${getPriorityColor(rec.priority)}`}
                          >
                            <div className="flex items-start justify-between mb-2">
                              <h3 className="font-semibold">{recData.title}</h3>
                              <span className="text-xs uppercase font-bold px-2 py-1 rounded">
                                {rec.priority}
                              </span>
                            </div>
                            <p className="text-sm mb-2">{recData.description}</p>
                            {recData.example && (
                              <div className="mt-2 p-2 bg-white bg-opacity-50 rounded text-xs">
                                <strong>Example:</strong> {recData.example}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Job Matches Section */}
                <div className="bg-white rounded-lg shadow-sm border p-6">
                  <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                    <Briefcase className="h-6 w-6 mr-2 text-blue-600" />
                    Recommended Jobs for You
                  </h2>
                  {jobMatches.length === 0 ? (
                    <div className="text-center py-8">
                      <Zap className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-600 mb-4">No job matches found yet</p>
                      <p className="text-sm text-gray-500">Job matches are automatically generated when you upload a resume</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {jobMatches.slice(0, 4).map((match, index) => (
                        <div key={index} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                          <div className="flex items-start justify-between mb-3">
                            <div className="flex-1">
                              <h3 className="font-semibold text-gray-900 text-sm">{match.title}</h3>
                              <p className="text-gray-600 text-xs">{match.company_name}</p>
                            </div>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              match.matchScore >= 80 ? 'bg-green-100 text-green-800' :
                              match.matchScore >= 60 ? 'bg-blue-100 text-blue-800' :
                              match.matchScore >= 40 ? 'bg-yellow-100 text-yellow-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                              {match.matchScore}% Match
                            </span>
                          </div>
                          
                          <div className="space-y-2 mb-3">
                            <div className="flex items-center text-xs text-gray-500">
                              <MapPin className="h-3 w-3 mr-1" />
                              {match.location || 'Remote'}
                            </div>
                            {match.salary_min && (
                              <div className="flex items-center text-xs text-gray-500">
                                <DollarSign className="h-3 w-3 mr-1" />
                                ${match.salary_min.toLocaleString()}-${match.salary_max?.toLocaleString()}
                              </div>
                            )}
                          </div>

                          <div className="mb-3">
                            <p className="text-xs font-medium text-gray-700 mb-1">Matching Skills:</p>
                            <div className="flex flex-wrap gap-1">
                              {match.matchingSkills.slice(0, 3).map((skill, idx) => (
                                <span key={idx} className="bg-green-100 text-green-800 text-xs px-2 py-0.5 rounded">
                                  {skill}
                                </span>
                              ))}
                              {match.matchingSkills.length > 3 && (
                                <span className="text-green-600 text-xs">+{match.matchingSkills.length - 3}</span>
                              )}
                            </div>
                          </div>

                          {match.missingRequiredSkills.length > 0 && (
                            <div className="mb-3">
                              <p className="text-xs font-medium text-gray-700 mb-1">Skills to Learn:</p>
                              <div className="flex flex-wrap gap-1">
                                {match.missingRequiredSkills.slice(0, 2).map((skill, idx) => (
                                  <span key={idx} className="bg-orange-100 text-orange-800 text-xs px-2 py-0.5 rounded">
                                    {skill}
                                  </span>
                                ))}
                                {match.missingRequiredSkills.length > 2 && (
                                  <span className="text-orange-600 text-xs">+{match.missingRequiredSkills.length - 2}</span>
                                )}
                              </div>
                            </div>
                          )}

                          <p className="text-xs text-gray-600 line-clamp-2">{match.recommendation}</p>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {jobMatches.length > 4 && (
                    <div className="mt-4 text-center">
                      <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                        View All {jobMatches.length} Job Matches →
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-sm border p-12 text-center">
                <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Select a Resume
                </h3>
                <p className="text-gray-600">
                  Choose a resume from the list to view detailed analysis and recommendations
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CandidateDashboard;
