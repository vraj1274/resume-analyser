import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import {
  Download,
  ChevronDown,
  ChevronRight,
  AlertCircle,
  Loader,
} from "lucide-react";
import ResumePersonalityMeter from "../components/ResumePersonalityMeter";
import ResumeSectionStrength from "../components/ResumeSectionStrength";

const parseAnalysisResponse = (response) => {
  try {
    if (typeof response === "string") {
      return JSON.parse(response);
    }
    return response || {};
  } catch (e) {
    console.error("Error parsing analysis response:", e);
    return {};
  }
};

const Profile = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloadingId, setDownloadingId] = useState(null);
  const [expandedAnalysis, setExpandedAnalysis] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    console.log("Profile component mounted, user:", user);
    fetchUserAnalyses();
  }, [isAuthenticated, navigate]);

  const fetchUserAnalyses = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("authToken");

      console.log("Auth token:", token ? "exists" : "missing");
      console.log("Fetching from:", "http://localhost:5000/api/analysis/user");

      const response = await fetch("http://localhost:5000/api/analysis/user", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      console.log("Response status:", response.status);

      if (!response.ok) {
        const errorData = await response.json();
        console.error("Error response:", errorData);
        throw new Error(errorData.error || "Failed to fetch analyses");
      }

      const data = await response.json();
      console.log("Analyses data received:", data);

      setAnalyses(data.data || []);
      setError("");
    } catch (err) {
      console.error("Error fetching analyses:", err);
      setError(err.message || "Failed to load analyses");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (analysisId, filename) => {
    try {
      setDownloadingId(analysisId);
      const token = localStorage.getItem("authToken");
      const response = await fetch(
        `http://localhost:5000/api/analysis/download/${analysisId}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to download resume");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename || "resume";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert("Failed to download resume: " + err.message);
      console.error("Download error:", err);
    } finally {
      setDownloadingId(null);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const toggleExpand = (id) => {
    setExpandedAnalysis(expandedAnalysis === id ? null : id);
  };

  const renderValue = (value) => {
    if (value === null || value === undefined) return <span className="text-gray-400 italic">N/A</span>;

    // Simple strings or numbers
    if (typeof value !== "object") {
      return <span className="text-gray-800 break-words">{String(value)}</span>;
    }

    // Arrays
    if (Array.isArray(value)) {
      if (value.length === 0) return <span className="text-gray-400 italic">No items listed</span>;
      return (
        <div className="flex flex-wrap gap-2 w-full">
          {value.map((item, i) => (
            <div key={i} className="w-full">
              {typeof item === 'object' ? (
                <div className="bg-white p-3 rounded-lg border border-gray-100 shadow-sm hover:border-blue-200 transition-colors mb-2">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                    <span className="font-bold text-sm text-gray-900 capitalize">
                      {item.title || item.area || item.type || item.role || item.title || "Section Details"}
                    </span>
                    {item.priority && (
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${item.priority === 'high' ? 'bg-red-50 text-red-600' :
                        item.priority === 'medium' ? 'bg-yellow-50 text-yellow-600' :
                          'bg-green-50 text-green-600'
                        }`}>
                        {item.priority}
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-gray-600 leading-relaxed pl-3.5 space-y-1">
                    {item.description && <p>{item.description}</p>}
                    {item.impact && <p><span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Impact:</span> {item.impact}</p>}
                    {item.company && <p><span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Company:</span> {item.company}</p>}
                    {item.duration && <p><span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Duration:</span> {item.duration}</p>}
                    {!item.description && !item.impact && !item.company && <p>{JSON.stringify(item)}</p>}
                  </div>
                  {item.example && (
                    <div className="mt-2 ml-3.5 p-2 bg-blue-50 rounded text-[11px] text-blue-700 border-l-2 border-blue-200">
                      <strong>💡 TIP:</strong> {item.example}
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-start space-x-2 mb-1">
                  <span className="text-blue-500 mt-1 flex-shrink-0">•</span>
                  <span className="text-gray-700 text-sm leading-relaxed">{String(item)}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      );
    }

    // Objects
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
        {Object.entries(value).map(([key, val]) => {
          if (['id', '_id'].includes(key.toLowerCase())) return null;

          return (
            <div key={key} className="bg-white p-3 rounded-xl border border-gray-100 shadow-sm group">
              <span className="block text-[10px] font-black text-blue-500 uppercase tracking-widest mb-1.5 opacity-70 group-hover:opacity-100 transition-opacity">
                {key.replace(/([A-Z])/g, " $1").replace(/_/g, " ")}
              </span>
              <div className="text-gray-800 text-sm font-medium">
                {typeof val === "object" ? (
                  Array.isArray(val) ? (
                    <div className="flex flex-wrap gap-1.5 mt-1">
                      {val.map((v, i) => (
                        <span key={i} className="px-2 py-0.5 bg-gray-50 text-gray-700 rounded text-[11px] border border-gray-100 font-semibold hover:bg-blue-50 hover:text-blue-700 transition-colors">
                          {typeof v === 'object' ? (v.title || v.name || JSON.stringify(v)) : String(v)}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <div className="text-[11px] text-gray-500 italic p-1.5 bg-gray-50 rounded border border-gray-100">
                      {Object.entries(val).map(([k, v]) => (
                        <div key={k} className="mb-1 last:mb-0">
                          <span className="font-bold capitalize">{k}:</span> {String(v)}
                        </div>
                      ))}
                    </div>
                  )
                ) : (
                  String(val)
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <Loader className="h-12 w-12 text-blue-600 animate-spin" />
          <p className="text-gray-600 text-lg font-medium">
            Loading your profile...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Profile Header */}
      <div className="bg-white shadow-lg border-b border-gray-200">
        <div className="container mx-auto px-4 py-8">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="h-16 w-16 bg-gradient-to-br from-blue-600 to-blue-700 rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                {user?.email?.charAt(0).toUpperCase() || "U"}
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {user?.name || user?.email}
                </h1>
                <p className="text-gray-600 mt-1">{user?.role === 'recruiter' ? 'Recruiter' : 'Candidate'} Dashboard</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg font-medium transition-colors duration-200 flex items-center space-x-2"
            >
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start space-x-3">
            <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-red-800 font-medium">{error}</p>
              <button
                onClick={fetchUserAnalyses}
                className="text-red-700 hover:text-red-900 mt-2 text-sm font-medium underline"
              >
                Retry
              </button>
            </div>
          </div>
        )}

        {/* Analyses Section */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="border-b border-gray-200 px-6 py-4 bg-gray-50">
            <h2 className="text-2xl font-bold text-gray-900">
              Your Resume Analyses
            </h2>
            <p className="text-gray-600 text-sm mt-1">
              {analyses.length} resume{analyses.length !== 1 ? "s" : ""}{" "}
              analyzed
            </p>
          </div>

          <div className="p-6">
            {analyses.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📄</div>
                <p className="text-gray-600 text-lg font-medium mb-4">
                  No resumes analyzed yet
                </p>
                <p className="text-gray-500 mb-6">
                  {user?.role === 'recruiter'
                    ? "Go to the recruiter dashboard to upload resumes in bulk."
                    : "Upload a resume to get started with your analysis"}
                </p>
                <button
                  onClick={() => navigate(user?.role === 'recruiter' ? '/recruiter-dashboard' : '/analyze')}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors duration-200"
                >
                  {user?.role === 'recruiter' ? "Go to Dashboard" : "Go to Analyze"}
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {analyses.map((analysis) => {
                  const parsedResponse = parseAnalysisResponse(
                    analysis.gemini_response
                  );
                  const isExpanded = expandedAnalysis === analysis.id;

                  // Normalize keys to support both formats
                  const data = {
                    skills: parsedResponse.skills || parsedResponse.Skills,
                    experience: parsedResponse.experience || parsedResponse.Experience,
                    education: parsedResponse.education || parsedResponse.Education,
                    overallScore: parsedResponse.overall_score || parsedResponse.overallScore || parsedResponse.Score,
                    summary: parsedResponse.summary || parsedResponse.Summary,
                    careerLevel: parsedResponse.career_level || parsedResponse.careerLevel,
                    strengths: parsedResponse.strengths || parsedResponse.Strengths,
                    weaknesses: parsedResponse.areas_for_improvement || parsedResponse.weaknesses || parsedResponse.Weaknesses,
                    recommendations: parsedResponse.recommendations || parsedResponse.Recommendations
                  };

                  return (
                    <div
                      key={analysis.id}
                      className="border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow duration-200"
                    >
                      {/* Card Header */}
                      <div
                        onClick={() => toggleExpand(analysis.id)}
                        className="bg-white px-6 py-5 cursor-pointer hover:bg-gray-50 transition-colors duration-200 flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2 mb-1">
                            <div className={`w-2 h-2 rounded-full ${isExpanded ? 'bg-blue-600' : 'bg-gray-300'}`}></div>
                            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">RESUME</span>
                          </div>
                          <h3 className="text-lg font-bold text-gray-900 truncate">{analysis.file_name}</h3>
                          <div className="flex items-center text-sm text-gray-500 space-x-4 mt-2">
                            <span>{analysis.file_type?.toUpperCase()}</span>
                            <span>•</span>
                            <span>{new Date(analysis.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>

                        <div className="flex items-center space-x-4">
                          <div className="text-center px-4 py-1 bg-blue-50 rounded-lg border border-blue-100">
                            <div className="text-xl font-bold text-blue-700">
                              {typeof data.overallScore === 'object' ? JSON.stringify(data.overallScore) : (data.overallScore || "N/A")}
                            </div>
                            <div className="text-[10px] font-bold text-blue-500 uppercase">Score</div>
                          </div>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDownload(analysis.id, analysis.file_name);
                            }}
                            disabled={downloadingId === analysis.id}
                            className="bg-white hover:bg-gray-50 border border-gray-300 text-gray-700 p-2 rounded-lg transition-colors duration-200"
                            title="Download Resume"
                          >
                            {downloadingId === analysis.id ? (
                              <Loader className="h-5 w-5 animate-spin text-blue-600" />
                            ) : (
                              <Download className="h-5 w-5" />
                            )}
                          </button>

                          {isExpanded ? (
                            <ChevronDown className="h-6 w-6 text-gray-400" />
                          ) : (
                            <ChevronRight className="h-6 w-6 text-gray-400" />
                          )}
                        </div>
                      </div>

                      {/* Card Body (Expandable) */}
                      {isExpanded && (
                        <div className="bg-gray-50 px-6 py-8 border-t border-gray-200 space-y-8 animate-fadeIn">
                          {/* Summary */}
                          {data.summary && (
                            <section>
                              <h4 className="text-sm font-bold text-blue-600 uppercase tracking-widest mb-3">Professional Summary</h4>
                              <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                                <div className="text-gray-700 leading-relaxed italic">
                                  {renderValue(data.summary)}
                                </div>
                              </div>
                            </section>
                          )}

                          {/* New Analytics Section */}
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <ResumePersonalityMeter personalityData={parsedResponse.personalityAnalysis} />
                            <ResumeSectionStrength sectionData={parsedResponse.sectionStrength} />
                          </div>

                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            {/* Left Column */}
                            <div className="space-y-8">
                              {/* Skills */}
                              {data.skills && (
                                <section>
                                  <h4 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-3 flex items-center">
                                    <span className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center mr-3 text-lg">🎯</span>
                                    Core Skills
                                  </h4>
                                  <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                                    {renderValue(data.skills)}
                                  </div>
                                </section>
                              )}

                              {/* Experience */}
                              {data.experience && (
                                <section>
                                  <h4 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-3 flex items-center">
                                    <span className="w-8 h-8 rounded-lg bg-green-100 text-green-600 flex items-center justify-center mr-3 text-lg">💼</span>
                                    Experience
                                  </h4>
                                  <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                                    {renderValue(data.experience)}
                                  </div>
                                </section>
                              )}
                            </div>

                            {/* Right Column */}
                            <div className="space-y-8">
                              {/* Education */}
                              {data.education && (
                                <section>
                                  <h4 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-3 flex items-center">
                                    <span className="w-8 h-8 rounded-lg bg-purple-100 text-purple-600 flex items-center justify-center mr-3 text-lg">🎓</span>
                                    Education
                                  </h4>
                                  <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                                    {renderValue(data.education)}
                                  </div>
                                </section>
                              )}

                              {/* Strengths */}
                              {data.strengths && (
                                <section>
                                  <h4 className="text-sm font-bold text-gray-900 uppercase tracking-widest mb-3 flex items-center">
                                    <span className="w-8 h-8 rounded-lg bg-yellow-100 text-yellow-600 flex items-center justify-center mr-3 text-lg">💪</span>
                                    Strengths
                                  </h4>
                                  <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                                    {renderValue(data.strengths)}
                                  </div>
                                </section>
                              )}
                            </div>
                          </div>

                          {/* Improvements & Recommendations */}
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            {data.weaknesses && (
                              <section>
                                <h4 className="text-sm font-bold text-red-600 uppercase tracking-widest mb-3 flex items-center">
                                  <span className="w-8 h-8 rounded-lg bg-red-100 text-red-600 flex items-center justify-center mr-3 text-lg">📈</span>
                                  Areas for Improvement
                                </h4>
                                <div className="bg-white p-5 rounded-xl border border-red-100 shadow-sm">
                                  {renderValue(data.weaknesses)}
                                </div>
                              </section>
                            )}

                            {data.recommendations && (
                              <section>
                                <h4 className="text-sm font-bold text-indigo-600 uppercase tracking-widest mb-3 flex items-center">
                                  <span className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center mr-3 text-lg">💡</span>
                                  Recommendations
                                </h4>
                                <div className="bg-white p-5 rounded-xl border border-indigo-100 shadow-sm">
                                  {renderValue(data.recommendations)}
                                </div>
                              </section>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
