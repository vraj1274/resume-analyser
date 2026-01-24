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

const Profile = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloadingId, setDownloadingId] = useState(null);
  const [expandedAnalysis, setExpandedAnalysis] = useState(null);

  useEffect(() => {
    console.log("Profile component mounted, user:", user);
    fetchUserAnalyses();
  }, []);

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

      setAnalyses(data.analyses || []);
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

  const parseAnalysisResponse = (responseText) => {
    try {
      if (typeof responseText === "string") {
        return JSON.parse(responseText);
      }
      return responseText;
    } catch (e) {
      console.error("Error parsing response:", e);
      return responseText;
    }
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
                {user?.email?.charAt(0).toUpperCase()}
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {user?.email}
                </h1>
                <p className="text-gray-600 mt-1">Resume Analysis Dashboard</p>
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
        <div className="bg-white rounded-lg shadow-lg">
          <div className="border-b border-gray-200 px-6 py-4">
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
                  Upload a resume to get started with your analysis
                </p>
                <button
                  onClick={() => navigate("/analyze")}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors duration-200"
                >
                  Go to Analyze
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {analyses.map((analysis) => {
                  const parsedResponse = parseAnalysisResponse(
                    analysis.gemini_response
                  );
                  const isExpanded = expandedAnalysis === analysis.id;

                  return (
                    <div
                      key={analysis.id}
                      className="border border-gray-200 rounded-lg overflow-hidden hover:border-blue-300 transition-colors duration-200"
                    >
                      {/* Card Header - Input Section */}
                      <div
                        onClick={() => toggleExpand(analysis.id)}
                        className="bg-gray-50 px-6 py-4 cursor-pointer hover:bg-gray-100 transition-colors duration-200"
                      >
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3 mb-3">
                              <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
                                📥 INPUT
                              </span>
                              {isExpanded ? (
                                <ChevronDown className="h-5 w-5 text-gray-600" />
                              ) : (
                                <ChevronRight className="h-5 w-5 text-gray-600" />
                              )}
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              <div>
                                <p className="text-xs text-gray-600 font-semibold uppercase">
                                  File Name
                                </p>
                                <p className="text-gray-900 font-medium mt-1">
                                  {analysis.filename}
                                </p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-600 font-semibold uppercase">
                                  File Type
                                </p>
                                <p className="text-gray-900 font-medium mt-1">
                                  {analysis.file_type?.toUpperCase()}
                                </p>
                              </div>
                              <div>
                                <p className="text-xs text-gray-600 font-semibold uppercase">
                                  Uploaded
                                </p>
                                <p className="text-gray-900 font-medium mt-1">
                                  {new Date(
                                    analysis.created_at
                                  ).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          </div>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDownload(analysis.id, analysis.filename);
                            }}
                            disabled={downloadingId === analysis.id}
                            className="ml-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200 flex items-center space-x-2 flex-shrink-0"
                          >
                            {downloadingId === analysis.id ? (
                              <>
                                <Loader className="h-4 w-4 animate-spin" />
                                <span>Downloading...</span>
                              </>
                            ) : (
                              <>
                                <Download className="h-4 w-4" />
                                <span>Download</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Card Body - Output Section (Expandable) */}
                      {isExpanded && (
                        <div className="bg-white px-6 py-6 border-t border-gray-200">
                          <div className="mb-4">
                            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
                              📤 ANALYSIS OUTPUT
                            </span>
                          </div>

                          {typeof parsedResponse === "object" ? (
                            <div className="space-y-4">
                              {/* Skills */}
                              {parsedResponse.skills && (
                                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                  <h4 className="text-lg font-bold text-gray-900 mb-3">
                                    🎯 Skills
                                  </h4>
                                  <div className="flex flex-wrap gap-2">
                                    {Array.isArray(parsedResponse.skills) ? (
                                      parsedResponse.skills.map((skill, i) => (
                                        <span
                                          key={i}
                                          className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium"
                                        >
                                          {skill}
                                        </span>
                                      ))
                                    ) : (
                                      <p className="text-gray-700">
                                        {parsedResponse.skills}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              )}

                              {/* Experience */}
                              {parsedResponse.experience && (
                                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                  <h4 className="text-lg font-bold text-gray-900 mb-2">
                                    💼 Experience
                                  </h4>
                                  <p className="text-gray-700 leading-relaxed">
                                    {parsedResponse.experience}
                                  </p>
                                </div>
                              )}

                              {/* Education */}
                              {parsedResponse.education && (
                                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                  <h4 className="text-lg font-bold text-gray-900 mb-2">
                                    🎓 Education
                                  </h4>
                                  <p className="text-gray-700 leading-relaxed">
                                    {parsedResponse.education}
                                  </p>
                                </div>
                              )}

                              {/* Key Highlights */}
                              {parsedResponse.key_highlights && (
                                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                  <h4 className="text-lg font-bold text-gray-900 mb-2">
                                    ⭐ Key Highlights
                                  </h4>
                                  <p className="text-gray-700 leading-relaxed">
                                    {parsedResponse.key_highlights}
                                  </p>
                                </div>
                              )}

                              {/* Strengths */}
                              {parsedResponse.strengths && (
                                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                  <h4 className="text-lg font-bold text-gray-900 mb-2">
                                    💪 Strengths
                                  </h4>
                                  <p className="text-gray-700 leading-relaxed">
                                    {parsedResponse.strengths}
                                  </p>
                                </div>
                              )}

                              {/* Areas for Improvement */}
                              {parsedResponse.areas_for_improvement && (
                                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                  <h4 className="text-lg font-bold text-gray-900 mb-2">
                                    📈 Areas for Improvement
                                  </h4>
                                  <p className="text-gray-700 leading-relaxed">
                                    {parsedResponse.areas_for_improvement}
                                  </p>
                                </div>
                              )}

                              {/* Recommendations */}
                              {parsedResponse.recommendations && (
                                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                  <h4 className="text-lg font-bold text-gray-900 mb-2">
                                    💡 Recommendations
                                  </h4>
                                  <p className="text-gray-700 leading-relaxed">
                                    {parsedResponse.recommendations}
                                  </p>
                                </div>
                              )}

                              {/* Overall Score */}
                              {parsedResponse.overall_score && (
                                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4 rounded-lg border border-blue-200">
                                  <h4 className="text-lg font-bold text-gray-900 mb-3">
                                    📊 Overall Score
                                  </h4>
                                  <div className="text-4xl font-bold text-blue-600">
                                    {parsedResponse.overall_score}
                                  </div>
                                </div>
                              )}

                              {/* Career Level */}
                              {parsedResponse.career_level && (
                                <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                  <h4 className="text-lg font-bold text-gray-900 mb-2">
                                    🚀 Career Level
                                  </h4>
                                  <p className="text-gray-700 leading-relaxed">
                                    {parsedResponse.career_level}
                                  </p>
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                              <p className="text-gray-700 whitespace-pre-wrap">
                                {parsedResponse}
                              </p>
                            </div>
                          )}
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
