import { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import {
  Users,
  Filter,
  Star,
  Upload,
  Loader,
  CheckCircle,
  XCircle,
  TrendingUp,
  FileText,
  Download,
  Search,
  Trash2,
  Eye,
  Briefcase
} from "lucide-react";
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// Job Posting Modal Component
const JobPostingModal = ({ onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    company_name: '',
    location: '',
    job_type: 'full-time',
    salary_min: '',
    salary_max: '',
    currency: 'USD',
    remote_allowed: false,
    required_skills: '',
    preferred_skills: '',
    experience_level: 'mid',
    industry: '',
    department: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const token = localStorage.getItem("authToken");
      
      // Convert skills strings to arrays
      const payload = {
        ...formData,
        required_skills: formData.required_skills.split(',').map(s => s.trim()).filter(s => s),
        preferred_skills: formData.preferred_skills.split(',').map(s => s.trim()).filter(s => s),
        salary_min: formData.salary_min ? parseFloat(formData.salary_min) : null,
        salary_max: formData.salary_max ? parseFloat(formData.salary_max) : null
      };

      const response = await fetch(`${API_BASE_URL}/api/job-matching/job-postings`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create job posting');
      }

      alert('Job posting created successfully!');
      onSuccess();
    } catch (error) {
      alert('Error: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Post New Job</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <XCircle className="h-6 w-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Job Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Senior Software Engineer"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Company Name
                </label>
                <input
                  type="text"
                  name="company_name"
                  value={formData.company_name}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Tech Corp"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Job Description *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                required
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Describe the role, responsibilities, and requirements..."
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Location
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., San Francisco, CA"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Job Type
                </label>
                <select
                  name="job_type"
                  value={formData.job_type}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="full-time">Full-time</option>
                  <option value="part-time">Part-time</option>
                  <option value="contract">Contract</option>
                  <option value="internship">Internship</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Experience Level
                </label>
                <select
                  name="experience_level"
                  value={formData.experience_level}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="entry">Entry Level</option>
                  <option value="mid">Mid Level</option>
                  <option value="senior">Senior Level</option>
                  <option value="executive">Executive</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Min Salary
                </label>
                <input
                  type="number"
                  name="salary_min"
                  value={formData.salary_min}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="50000"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Max Salary
                </label>
                <input
                  type="number"
                  name="salary_max"
                  value={formData.salary_max}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="80000"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Currency
                </label>
                <select
                  name="currency"
                  value={formData.currency}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                  <option value="INR">INR</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Industry
                </label>
                <input
                  type="text"
                  name="industry"
                  value={formData.industry}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Technology"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Department
                </label>
                <input
                  type="text"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g., Engineering"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Required Skills (comma-separated)
              </label>
              <input
                type="text"
                name="required_skills"
                value={formData.required_skills}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., JavaScript, React, Node.js"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Preferred Skills (comma-separated)
              </label>
              <input
                type="text"
                name="preferred_skills"
                value={formData.preferred_skills}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="e.g., TypeScript, AWS, Docker"
              />
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                name="remote_allowed"
                checked={formData.remote_allowed}
                onChange={handleChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label className="ml-2 block text-sm text-gray-700">
                Remote work allowed
              </label>
            </div>

            <div className="flex space-x-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg disabled:opacity-50"
              >
                {loading ? 'Creating...' : 'Create Job Posting'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

const RecruiterDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState([]);
  const [shortlisted, setShortlisted] = useState([]);
  const [jobPostings, setJobPostings] = useState([]);
  const [jobMatches, setJobMatches] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [jobCandidates, setJobCandidates] = useState([]);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("all");
  const [bulkLoading, setBulkLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showJobModal, setShowJobModal] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [filters, setFilters] = useState({
    minScore: "",
    maxScore: "",
    careerLevel: "",
    skills: "",
    status: ""
  });
  const [customFilters, setCustomFilters] = useState([]);

  useEffect(() => {
    if (user && user.role !== 'recruiter') {
      navigate('/candidate-dashboard');
      return;
    }
    if (user) {
      fetchCandidates();
      fetchShortlisted();
      fetchJobPostings();
      fetchJobMatches();
    }
  }, [user]);

  const fetchCandidates = async (filterParams = {}) => {
    try {
      setLoading(true);
      const token = localStorage.getItem("authToken");

      const queryObj = {
        ...filters,
        ...filterParams,
        ...(searchTerm && { skills: searchTerm })
      };
      
      if (customFilters && customFilters.length > 0) {
        queryObj.customFilters = JSON.stringify(
          customFilters.filter(f => f.field.trim() !== '' && f.value.trim() !== '')
        );
      }

      const queryParams = new URLSearchParams(queryObj).toString();

      const response = await fetch(
        `${API_BASE_URL}/api/recruiter/candidates?${queryParams}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (!response.ok) throw new Error("Failed to fetch candidates");

      const data = await response.json();
      setCandidates(data.data || []);
    } catch (err) {
      console.error("Error fetching candidates:", err);
    } finally {
      setLoading(false);
    }
  };

  const fetchShortlisted = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(
        `${API_BASE_URL}/api/recruiter/shortlisted`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (!response.ok) throw new Error("Failed to fetch shortlisted");

      const data = await response.json();
      setShortlisted(data.data || []);
    } catch (err) {
      console.error("Error fetching shortlisted:", err);
    }
  };

  const fetchJobPostings = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(
        `${API_BASE_URL}/api/job-matching/job-postings`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (!response.ok) throw new Error("Failed to fetch job postings");

      const data = await response.json();
      setJobPostings(data.data || []);
    } catch (err) {
      console.error("Error fetching job postings:", err);
    }
  };

  const fetchJobMatches = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(
        `${API_BASE_URL}/api/job-matching/saved-matches`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (!response.ok) throw new Error("Failed to fetch job matches");

      const data = await response.json();
      setJobMatches(data.data || []);
    } catch (err) {
      console.error("Error fetching job matches:", err);
    }
  };

  const fetchCandidatesForJob = async (jobId) => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(
        `${API_BASE_URL}/api/job-matching/job/${jobId}/candidates`,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (!response.ok) {
        // If endpoint doesn't exist, get matches from existing data
        const matchesForJob = jobMatches.filter(match => match.job_posting_id === jobId);
        const candidatesWithMatches = await Promise.all(
          matchesForJob.map(async (match) => {
            const candidateResponse = await fetch(
              `${API_BASE_URL}/api/recruiter/candidates`,
              { headers: { Authorization: `Bearer ${token}` } }
            );
            const candidatesData = await candidateResponse.json();
            const candidate = candidatesData.data.find(c => c.id === match.analysis_id);
            return candidate ? { ...candidate, ...match } : null;
          })
        );
        setJobCandidates(candidatesWithMatches.filter(Boolean));
        return;
      }

      const data = await response.json();
      setJobCandidates(data.data || []);
    } catch (err) {
      console.error("Error fetching candidates for job:", err);
      // Fallback: filter existing job matches
      const matchesForJob = jobMatches.filter(match => match.job_posting_id === parseInt(jobId));
      setJobCandidates(matchesForJob);
    }
  };

  const handleShortlist = async (analysisId, rating, notes) => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(
        `${API_BASE_URL}/api/recruiter/shortlist/${analysisId}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ rating, notes })
        }
      );

      if (!response.ok) throw new Error("Failed to shortlist");

      await fetchCandidates();
      await fetchShortlisted();
      alert("Candidate shortlisted successfully!");
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  const handleRemoveShortlist = async (analysisId) => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(
        `${API_BASE_URL}/api/recruiter/shortlist/${analysisId}`,
        {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (!response.ok) throw new Error("Failed to remove from shortlist");

      await fetchCandidates();
      await fetchShortlisted();
      alert("Candidate removed from shortlist");
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  const handleDeleteAnalysis = async (id, e) => {
    if (e) e.stopPropagation();
    
    if (!window.confirm("Are you sure you want to delete this analysis? This action cannot be undone.")) {
      return;
    }

    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(
        `${API_BASE_URL}/api/recruiter/analysis/${id}`,
        { 
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` } 
        }
      );

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || "Failed to delete analysis");
      }

      // Success
      await fetchCandidates();
      if (selectedCandidate?.id === id) {
        setSelectedCandidate(null);
      }
    } catch (err) {
      alert("Error: " + err.message);
    }
  };

  const handleFileSelect = (e) => {
    const files = Array.from(e.target.files);
    
    // Filter out potential duplicates based on name and size
    const newFiles = items => {
      const seen = new Set(selectedFiles.map(f => `${f.name}-${f.size}`));
      return items.filter(file => {
        const key = `${file.name}-${file.size}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    };

    const uniqueNewFiles = newFiles(files);
    setSelectedFiles(prev => [...prev, ...uniqueNewFiles]);
    
    // Clear input value so same file can be selected again if removed
    e.target.value = '';
  };

  const handleBulkUpload = async () => {
    if (selectedFiles.length === 0) {
      alert("Please select at least one file");
      return;
    }

    setBulkLoading(true);
    setUploadProgress(0);

    try {
      const token = localStorage.getItem("authToken");
      const formData = new FormData();

      selectedFiles.forEach((file, index) => {
        formData.append("resumes", file);
      });

      const response = await fetch(`${API_BASE_URL}/api/recruiter/bulk-upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();

      if (data.success) {
        alert(`Successfully processed ${data.results.length} resumes!`);
        setSelectedFiles([]);
        setUploadProgress(100);
        await fetchCandidates();
        setShowUploadModal(false);
      } else {
        alert("Upload failed: " + (data.message || "Unknown error"));
      }
    } catch (err) {
      alert("Upload error: " + err.message);
    } finally {
      setBulkLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  const applyFilters = async () => {
    setLoading(true);
    const token = localStorage.getItem("authToken");

    const queryObj = {
      ...filters,
      ...(searchTerm && { skills: searchTerm })
    };
    if (customFilters && customFilters.length > 0) {
      queryObj.customFilters = JSON.stringify(
        customFilters.filter(f => f.field.trim() !== '' && f.value.trim() !== '')
      );
    }
    const queryParams = new URLSearchParams(queryObj).toString();

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/recruiter/candidates?${queryParams}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!response.ok) throw new Error("Failed to fetch candidates");
      const data = await response.json();
      
      const matchedCandidates = data.data || [];
      setCandidates(matchedCandidates);

      // Auto-shortlist these candidates if there are filters applied
      const hasFilters = Object.values(filters).some(val => val !== '') || (customFilters && customFilters.length > 0);
      if (hasFilters && matchedCandidates.length > 0) {
        let shortlistCount = 0;
        for (const candidate of matchedCandidates) {
          if (candidate.status !== 'shortlisted') {
            await fetch(
              `${API_BASE_URL}/api/recruiter/shortlist/${candidate.id}`,
              {
                method: "POST",
                headers: {
                  Authorization: `Bearer ${token}`,
                  "Content-Type": "application/json"
                },
                body: JSON.stringify({ rating: 5, notes: "Auto-shortlisted by AI Filter matching" })
              }
            );
            shortlistCount++;
          }
        }
        if (shortlistCount > 0) {
          await fetchShortlisted();
          alert(`Automatically shortlisted ${shortlistCount} candidate(s) that matched your complex AI filters!`);
        }
      } else if (hasFilters && matchedCandidates.length === 0) {
        alert('No candidates matched the filters to shortlist.');
      }
    } catch (err) {
      console.error(err);
      alert("Error applying filters: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const clearFilters = () => {
    setFilters({
      minScore: "",
      maxScore: "",
      careerLevel: "",
      skills: "",
      status: ""
    });
    setCustomFilters([]);
    setSearchTerm("");
    fetchCandidates({});
  };

  const parseResponse = (response) => {
    try {
      return typeof response === "string" ? JSON.parse(response) : response;
    } catch {
      return response;
    }
  };

  const getScoreColor = (score) => {
    const num = parseFloat(score?.split("/")[0] || 0);
    if (num >= 8) return "text-green-600 bg-green-50";
    if (num >= 6) return "text-yellow-600 bg-yellow-50";
    return "text-red-600 bg-red-50";
  };

  const getDisplayList = () => {
    switch(view) {
      case "all":
        return candidates;
      case "shortlisted":
        return shortlisted;
      case "job-matches":
        // Show jobs instead of candidates for job-specific matching
        return jobPostings.map(job => {
          const matchesForJob = jobMatches.filter(match => match.job_posting_id === job.id);
          const candidateCount = matchesForJob.length;
          const avgScore = candidateCount > 0 
            ? Math.round(matchesForJob.reduce((sum, match) => sum + match.match_score, 0) / candidateCount)
            : 0;
          const topScore = candidateCount > 0 
            ? Math.max(...matchesForJob.map(match => match.match_score))
            : 0;
          
          return {
            ...job,
            candidateCount,
            avgMatchScore: avgScore,
            topMatchScore: topScore,
            isJob: true // Flag to identify this as a job item
          };
        });
      default:
        return candidates;
    }
  };

  const displayList = getDisplayList();

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader className="h-12 w-12 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (loading && candidates.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader className="h-12 w-12 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow-sm border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Recruiter Dashboard</h1>
              <p className="text-gray-600 mt-1">Welcome back, {user?.name}</p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => setShowJobModal(true)}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg flex items-center space-x-2"
              >
                <Briefcase className="h-4 w-4" />
                <span>Post Job</span>
              </button>
              <button
                onClick={() => setShowUploadModal(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg flex items-center space-x-2"
              >
                <Upload className="h-4 w-4" />
                <span>Bulk Upload</span>
              </button>
              <button
                onClick={logout}
                className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded-lg"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Total Candidates</p>
                <p className="text-3xl font-bold text-gray-900">{candidates.length}</p>
              </div>
              <Users className="h-10 w-10 text-blue-600" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Shortlisted</p>
                <p className="text-3xl font-bold text-gray-900">{shortlisted.length}</p>
              </div>
              <Star className="h-10 w-10 text-yellow-600" />
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm">Avg Score</p>
                <p className="text-3xl font-bold text-gray-900">
                  {candidates.length > 0
                    ? (
                      candidates.reduce((acc, c) => {
                        const score = parseFloat(c.overall_score?.split("/")[0] || 0);
                        return acc + score;
                      }, 0) / candidates.length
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
                <p className="text-gray-600 text-sm">Top Score</p>
                <p className="text-3xl font-bold text-gray-900">
                  {candidates.length > 0
                    ? Math.max(
                      ...candidates.map((c) =>
                        parseFloat(c.overall_score?.split("/")[0] || 0)
                      )
                    ).toFixed(1)
                    : "N/A"}
                </p>
              </div>
              <CheckCircle className="h-10 w-10 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900 flex items-center">
              <Filter className="h-5 w-5 mr-2" />
              Filters
            </h2>
            <div className="flex space-x-2">
              <button
                onClick={applyFilters}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm"
              >
                Apply Filters
              </button>
              <button
                onClick={clearFilters}
                className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm"
              >
                Clear
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Min Score
              </label>
              <input
                type="number"
                name="minScore"
                value={filters.minScore}
                onChange={handleFilterChange}
                placeholder="0"
                min="0"
                max="10"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Max Score
              </label>
              <input
                type="number"
                name="maxScore"
                value={filters.maxScore}
                onChange={handleFilterChange}
                placeholder="10"
                min="0"
                max="10"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Career Level
              </label>
              <select
                name="careerLevel"
                value={filters.careerLevel}
                onChange={handleFilterChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Levels</option>
                <option value="entry">Entry</option>
                <option value="mid">Mid</option>
                <option value="senior">Senior</option>
                <option value="executive">Executive</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Skills (comma separated)
              </label>
              <input
                type="text"
                name="skills"
                value={filters.skills}
                onChange={handleFilterChange}
                placeholder="e.g., React, Python"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select
                name="status"
                value={filters.status}
                onChange={handleFilterChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Status</option>
                <option value="pending">Pending</option>
                <option value="reviewed">Reviewed</option>
                <option value="shortlisted">Shortlisted</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            {customFilters.map((filter, index) => (
              <div key={index} className="flex flex-col">
                <input
                  type="text"
                  placeholder="Filter Name..."
                  value={filter.field}
                  onChange={(e) => {
                    const newFilters = [...customFilters];
                    newFilters[index].field = e.target.value;
                    setCustomFilters(newFilters);
                  }}
                  className="block text-sm font-medium text-blue-700 mb-1 w-full bg-transparent border-none p-0 focus:ring-0 placeholder-blue-400"
                />
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Value..."
                    value={filter.value}
                    onChange={(e) => {
                      const newFilters = [...customFilters];
                      newFilters[index].value = e.target.value;
                      setCustomFilters(newFilters);
                    }}
                    className="w-full px-3 py-2 pr-8 border border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 bg-blue-50 text-blue-900"
                  />
                  <button
                    onClick={() => {
                      const newFilters = customFilters.filter((_, i) => i !== index);
                      setCustomFilters(newFilters);
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-blue-400 hover:text-red-500"
                    title="Remove Filter"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
            
            <div className="flex items-end">
               <button
                  onClick={() => setCustomFilters([...customFilters, { field: '', value: '' }])}
                  className="w-full bg-blue-50 text-blue-600 hover:bg-blue-100 px-4 py-2 rounded-lg font-medium border border-blue-200 transition-colors h-[42px] leading-none"
                >
                  + Add Filter
               </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border mb-6">
          <div className="flex border-b">
            <button
              onClick={() => setView("all")}
              className={`flex-1 px-6 py-4 font-medium ${view === "all"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-600 hover:text-gray-900"
                }`}
            >
              All Candidates ({candidates.length})
            </button>
            <button
              onClick={() => setView("shortlisted")}
              className={`flex-1 px-6 py-4 font-medium ${view === "shortlisted"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-600 hover:text-gray-900"
                }`}
            >
              Shortlisted ({shortlisted.length})
            </button>
            <button
              onClick={() => setView("job-matches")}
              className={`flex-1 px-6 py-4 font-medium ${view === "job-matches"
                ? "text-blue-600 border-b-2 border-blue-600"
                : "text-gray-600 hover:text-gray-900"
                }`}
            >
              Job Matches
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="p-4 border-b">
                <h2 className="text-xl font-bold text-gray-900">Candidates</h2>
              </div>
              <div className="divide-y max-h-[700px] overflow-y-auto">
                {displayList.length === 0 ? (
                  <div className="p-8 text-center">
                    <Users className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                    <p className="text-gray-600">No candidates found</p>
                  </div>
                ) : (
                  displayList.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => {
                        if (view === "job-matches" && item.isJob) {
                          // Job selected - show candidates for this job
                          setSelectedJob(item);
                          fetchCandidatesForJob(item.id);
                          setSelectedCandidate(null);
                        } else {
                          // Candidate selected
                          setSelectedCandidate(item);
                          setSelectedJob(null);
                        }
                      }}
                      className={`p-4 cursor-pointer hover:bg-gray-50 transition relative group ${
                        (selectedCandidate?.id === item.id || selectedJob?.id === item.id) ? "bg-blue-50" : ""
                      }`}
                    >
                      {view === "job-matches" && item.isJob ? (
                        // Render Job Item
                        <div>
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <p className="font-semibold text-gray-900">
                                {item.title}
                              </p>
                              <p className="text-sm text-gray-600">{item.company_name}</p>
                              <p className="text-xs text-gray-500">{item.location}</p>
                            </div>
                            <div className="flex flex-col items-end space-y-1">
                              <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                {item.candidateCount} Candidates
                              </span>
                              {item.topMatchScore > 0 && (
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                  item.topMatchScore >= 80 ? 'bg-green-100 text-green-800' :
                                  item.topMatchScore >= 60 ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-red-100 text-red-800'
                                }`}>
                                  Best: {item.topMatchScore}%
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center space-x-2 mt-2">
                            <span className="px-2 py-0.5 bg-gray-100 text-gray-700 text-[10px] font-bold uppercase tracking-wider rounded">
                              {item.experience_level}
                            </span>
                            {item.avgMatchScore > 0 && (
                              <span className="px-2 py-0.5 bg-blue-50 text-blue-700 text-[10px] font-bold uppercase tracking-wider rounded">
                                Avg: {item.avgMatchScore}%
                              </span>
                            )}
                          </div>
                        </div>
                      ) : (
                        // Render Candidate Item (existing logic)
                        <div>
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <p className="font-semibold text-gray-900 text-lg">
                                {item.candidate_name && !item.candidate_name.toLowerCase().includes('candidate') && !item.candidate_name.toLowerCase().includes('candident') 
                                  ? item.candidate_name 
                                  : item.file_name.replace(/\.[^/.]+$/, "")}
                              </p>
                              <p className="text-sm text-gray-600">{item.candidate_email && !item.candidate_email.toLowerCase().includes('example.com') ? item.candidate_email : ''}</p>
                            </div>
                            <div className="flex flex-col items-end space-y-2">
                              {view === "job-matches" && item.bestMatchScore ? (
                                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                                  item.bestMatchScore >= 80 ? 'bg-green-100 text-green-800' :
                                  item.bestMatchScore >= 60 ? 'bg-blue-100 text-blue-800' :
                                  item.bestMatchScore >= 40 ? 'bg-yellow-100 text-yellow-800' :
                                  'bg-red-100 text-red-800'
                                }`}>
                                  {item.bestMatchScore}% Match
                                </span>
                              ) : (
                                <span
                                  className={`px-3 py-1 rounded-full text-sm font-medium ${getScoreColor(
                                    item.overall_score
                                  )}`}
                                >
                                  {typeof item.overall_score === 'object' ? JSON.stringify(item.overall_score) : (item.overall_score || "N/A")}
                                </span>
                              )}
                              <button
                                onClick={(e) => handleDeleteAnalysis(item.id, e)}
                                className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-all duration-200"
                                title="Delete Analysis"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                          <p className="text-xs text-gray-500 truncate pr-8">{item.file_name}</p>
                          <div className="flex items-center space-x-2 mt-2">
                            {item.career_level && (
                              <span className="px-2 py-0.5 bg-gray-100 text-gray-700 text-[10px] font-bold uppercase tracking-wider rounded capitalize">
                                {item.career_level}
                              </span>
                            )}
                            {item.my_rating && (
                              <div className="flex items-center text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded text-[10px] font-bold">
                                <Star className="h-3 w-3 fill-current mr-1" />
                                <span>SHORTLISTED</span>
                              </div>
                            )}
                            {view === "job-matches" && item.jobMatches && item.jobMatches.length > 0 && (
                              <div className="flex items-center text-blue-600 bg-blue-50 px-2 py-0.5 rounded text-[10px] font-bold">
                                <Briefcase className="h-3 w-3 mr-1" />
                                <span>{item.jobMatches.length} JOB MATCHES</span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2">
            {selectedJob ? (
              // Show Job Details and Matching Candidates
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">
                      {selectedJob.title}
                    </h2>
                    <p className="text-gray-600">{selectedJob.company_name}</p>
                    <p className="text-sm text-gray-500 mt-1">{selectedJob.location} • {selectedJob.experience_level}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-4xl font-bold text-blue-600">
                      {selectedJob.candidateCount}
                    </div>
                    <p className="text-sm text-gray-600">Matching Candidates</p>
                  </div>
                </div>

                {/* Job Description */}
                <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <h3 className="font-semibold text-gray-900 mb-2">Job Description</h3>
                  <p className="text-gray-700 text-sm">
                    {selectedJob.description}
                  </p>
                </div>

                {/* Required Skills */}
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-900 mb-2">Required Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {(selectedJob.required_skills || []).map((skill, i) => (
                      <span key={i} className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Preferred Skills */}
                {selectedJob.preferred_skills && selectedJob.preferred_skills.length > 0 && (
                  <div className="mb-6">
                    <h3 className="font-semibold text-gray-900 mb-2">Preferred Skills</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedJob.preferred_skills.map((skill, i) => (
                        <span key={i} className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Matching Candidates */}
                <div className="border-t pt-6">
                  <h3 className="font-semibold text-gray-900 mb-4">
                    Candidates Perfect for This Job
                  </h3>
                  {jobCandidates.length === 0 ? (
                    <p className="text-gray-600">Loading candidates...</p>
                  ) : (
                    <div className="space-y-4">
                      {jobCandidates
                        .sort((a, b) => (b.match_score || 0) - (a.match_score || 0))
                        .slice(0, 5)
                        .map((candidate, index) => (
                        <div key={candidate.id || index} className="border border-gray-200 rounded-lg p-4">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <h4 className="font-medium text-gray-900">
                                {candidate.candidate_name || candidate.file_name}
                              </h4>
                              <p className="text-sm text-gray-600">{candidate.candidate_email}</p>
                            </div>
                            <div className="text-right">
                              <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                                (candidate.match_score || 0) >= 80 ? 'bg-green-100 text-green-800' :
                                (candidate.match_score || 0) >= 60 ? 'bg-blue-100 text-blue-800' :
                                (candidate.match_score || 0) >= 40 ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                              }`}>
                                {candidate.match_score || 0}% Perfect Match
                              </span>
                            </div>
                          </div>
                          
                          {/* Matching Skills */}
                          {candidate.matching_skills && candidate.matching_skills.length > 0 && (
                            <div className="mb-2">
                              <p className="text-xs font-medium text-gray-700 mb-1">✅ Matching Skills:</p>
                              <div className="flex flex-wrap gap-1">
                                {candidate.matching_skills.map((skill, idx) => (
                                  <span key={idx} className="bg-green-100 text-green-800 text-xs px-2 py-0.5 rounded">
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Missing Skills */}
                          {candidate.missing_skills && candidate.missing_skills.length > 0 && (
                            <div className="mb-2">
                              <p className="text-xs font-medium text-gray-700 mb-1">📚 Skills to Develop:</p>
                              <div className="flex flex-wrap gap-1">
                                {candidate.missing_skills.slice(0, 3).map((skill, idx) => (
                                  <span key={idx} className="bg-orange-100 text-orange-800 text-xs px-2 py-0.5 rounded">
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Recommendation */}
                          <div className="mt-3 p-2 bg-blue-50 rounded text-xs">
                            <strong>💡 Recommendation:</strong> {candidate.overall_recommendation || 
                              `This candidate is ${(candidate.match_score || 0) >= 80 ? 'perfectly' : 
                                (candidate.match_score || 0) >= 60 ? 'well' : 'potentially'} suited for ${selectedJob.title}.`}
                          </div>

                          {/* Action Buttons */}
                          <div className="mt-3 flex space-x-2">
                            <button
                              onClick={() => setSelectedCandidate(candidate)}
                              className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded"
                            >
                              View Full Profile
                            </button>
                            <button
                              onClick={() => {
                                const rating = prompt("Rate this candidate for this job (1-5):");
                                const notes = prompt(`Notes for ${selectedJob.title}:`);
                                if (rating) {
                                  handleShortlist(candidate.id, parseInt(rating), notes || `Perfect for ${selectedJob.title}`);
                                }
                              }}
                              className="text-xs bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded"
                            >
                              Shortlist for This Job
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : selectedCandidate ? (
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">
                      {selectedCandidate.candidate_name && !selectedCandidate.candidate_name.toLowerCase().includes('candidate') && !selectedCandidate.candidate_name.toLowerCase().includes('candident') 
                        ? selectedCandidate.candidate_name 
                        : selectedCandidate.file_name.replace(/\.[^/.]+$/, "")}
                    </h2>
                    <p className="text-gray-600">
                      {selectedCandidate.candidate_email && !selectedCandidate.candidate_email.toLowerCase().includes('example.com') ? selectedCandidate.candidate_email : ''}
                    </p>
                    <p className="text-sm text-gray-500 mt-1">{selectedCandidate.file_name}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-4xl font-bold text-blue-600">
                      {typeof selectedCandidate.overall_score === 'object' ? JSON.stringify(selectedCandidate.overall_score) : (selectedCandidate.overall_score || "N/A")}
                    </div>
                    <p className="text-sm text-gray-600">Overall Score</p>
                  </div>
                </div>

                {selectedCandidate.summary && (
                  <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <h3 className="font-semibold text-gray-900 mb-2">Summary</h3>
                    <p className="text-gray-700">
                      {typeof selectedCandidate.summary === 'object' ? JSON.stringify(selectedCandidate.summary) : (selectedCandidate.summary || "No summary available")}
                    </p>
                  </div>
                )}

                {(() => {
                  const parsed = parseResponse(selectedCandidate.gemini_response);
                  return (
                    <div className="space-y-4 mb-6">
                      {parsed.skills && (
                        <div>
                          <h3 className="font-semibold text-gray-900 mb-2">Skills</h3>
                          <div className="flex flex-wrap gap-2">
                            {(Array.isArray(parsed.skills)
                              ? parsed.skills
                              : parsed.skills.technical || []
                            ).map((skill, i) => (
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

                      {parsed.suitableRoles && (
                        <div>
                          <h3 className="font-semibold text-gray-900 mb-2">Suitable Roles</h3>
                          <div className="flex flex-wrap gap-2">
                            {parsed.suitableRoles.map((role, i) => (
                              <span
                                key={i}
                                className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm"
                              >
                                {role}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {parsed.strengths && (
                        <div>
                          <h3 className="font-semibold text-gray-900 mb-2">Strengths</h3>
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
                          <h3 className="font-semibold text-gray-900 mb-2">Areas for Improvement</h3>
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

                <div className="border-t pt-6">
                  <h3 className="font-semibold text-gray-900 mb-4">Actions</h3>
                  <div className="flex space-x-3">
                    {selectedCandidate.my_rating ? (
                      <button
                        onClick={() => handleRemoveShortlist(selectedCandidate.id)}
                        className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center justify-center space-x-2"
                      >
                        <XCircle className="h-4 w-4" />
                        <span>Remove from Shortlist</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          const rating = prompt("Rate this candidate (1-5):");
                          const notes = prompt("Add notes (optional):");
                          if (rating) {
                            handleShortlist(selectedCandidate.id, parseInt(rating), notes || "");
                          }
                        }}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center justify-center space-x-2"
                      >
                        <CheckCircle className="h-4 w-4" />
                        <span>Shortlist Candidate</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-lg shadow-sm border p-12 text-center">
                <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Select a Candidate
                </h3>
                <p className="text-gray-600">
                  Choose a candidate from the list to view their details
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bulk Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h2 className="text-2xl font-bold mb-4">Bulk Upload Resumes</h2>
            <p className="text-gray-600 mb-4">
              Upload multiple resume files at once (up to 100). Supported formats: PDF, DOCX, TXT
            </p>

            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center mb-4">
              <input
                type="file"
                multiple
                accept=".pdf,.docx,.txt"
                onChange={handleFileSelect}
                className="hidden"
                id="bulk-upload"
              />
              <label
                htmlFor="bulk-upload"
                className="cursor-pointer flex flex-col items-center"
              >
                <Upload className="h-12 w-12 text-blue-600 mb-2" />
                <span className="text-blue-600 font-medium">
                  Click to select files
                </span>
                <span className="text-sm text-gray-500 mt-1">
                  {selectedFiles.length} file(s) selected
                </span>
              </label>
            </div>

            {selectedFiles.length > 0 && (
              <div className="mb-4">
                <h3 className="font-semibold mb-2">Selected Files:</h3>
                <ul className="max-h-40 overflow-y-auto">
                  {selectedFiles.map((file, index) => (
                    <li key={index} className="flex items-center justify-between text-sm py-1 border-b">
                      <span className="flex items-center">
                        <FileText className="h-4 w-4 mr-2 text-gray-500" />
                        {file.name}
                      </span>
                      <button
                        onClick={() => {
                          const newFiles = selectedFiles.filter((_, i) => i !== index);
                          setSelectedFiles(newFiles);
                        }}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {bulkLoading && (
              <div className="mb-4">
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  ></div>
                </div>
                <p className="text-center text-sm text-gray-600 mt-2">
                  Processing {selectedFiles.length} files...
                </p>
              </div>
            )}

            <div className="flex space-x-3">
              <button
                onClick={() => setShowUploadModal(false)}
                className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={handleBulkUpload}
                disabled={selectedFiles.length === 0 || bulkLoading}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Upload & Analyze
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Job Posting Modal */}
      {showJobModal && (
        <JobPostingModal
          onClose={() => setShowJobModal(false)}
          onSuccess={() => {
            setShowJobModal(false);
            fetchJobPostings();
          }}
        />
      )}
    </div>
  );
};

export default RecruiterDashboard;
