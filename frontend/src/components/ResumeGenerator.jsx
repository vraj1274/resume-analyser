import React, { useState, useEffect } from 'react';
import {
  FileText, Sparkles, Download, Trash2, Loader2, CheckCircle2,
  ExternalLink, History, Briefcase, ChevronDown, Wand2,
  RefreshCw, AlertCircle, Clock, Star
} from 'lucide-react';
import axiosInstance from '../config/axiosConfig';

// Suggested roles for the dropdown
const ROLE_SUGGESTIONS = [
  'Software Engineer', 'Senior Software Engineer', 'Full Stack Developer',
  'Frontend Developer', 'Backend Developer', 'React Developer',
  'Node.js Developer', 'Python Developer', 'Data Scientist',
  'Machine Learning Engineer', 'DevOps Engineer', 'Cloud Engineer',
  'Product Manager', 'UI/UX Designer', 'Mobile Developer',
  'Android Developer', 'iOS Developer', 'QA Engineer',
  'Data Analyst', 'Business Analyst', 'Cybersecurity Engineer',
];

const PROMPT_TEMPLATES = [
  {
    label: 'ATS Optimized (Default)',
    value: 'Generate a highly ATS-optimized resume with strong action verbs, quantified achievements, and relevant keywords for the target role.',
  },
  {
    label: 'Fresher / Entry Level',
    value: 'Generate a resume for a fresher or entry-level candidate. Emphasize education, projects, internships, and transferable skills.',
  },
  {
    label: 'Career Switch',
    value: 'Generate a resume for someone switching careers. Highlight transferable skills, relevant projects, and reframe past experience for the new role.',
  },
  {
    label: 'Senior / Leadership',
    value: 'Generate a resume for a senior professional. Emphasize leadership, team management, strategic impact, and measurable business outcomes.',
  },
  {
    label: 'Startup / Startup Culture',
    value: 'Generate a resume tailored for startup environments. Highlight versatility, ownership, fast-paced delivery, and cross-functional skills.',
  },
  {
    label: 'Remote / Global Roles',
    value: 'Generate a resume optimized for remote or global roles. Highlight async communication, self-management, and distributed team experience.',
  },
];

const ResumeGenerator = ({ analysisId, analysisData, allAnalyses = [] }) => {
  const [targetRole, setTargetRole] = useState('');
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [roleFilter, setRoleFilter] = useState('');
  const [selectedPromptTemplate, setSelectedPromptTemplate] = useState(PROMPT_TEMPLATES[0]);
  const [promptDropdownOpen, setPromptDropdownOpen] = useState(false);
  const [customPrompt, setCustomPrompt] = useState(PROMPT_TEMPLATES[0].value);
  const [isCustomPrompt, setIsCustomPrompt] = useState(false);

  const [userProfile, setUserProfile] = useState({
    name: analysisData?.candidateName || '',
    email: analysisData?.candidateEmail || '',
    phone: '',
    location: '',
    linkedin: '',
    github: '',
  });

  const [selectedAnalysisId, setSelectedAnalysisId] = useState(analysisId || null);
  const [step, setStep] = useState(1); // 1: form, 2: generating, 3: done
  const [generatedResume, setGeneratedResume] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState(null);
  const [generatingStep, setGeneratingStep] = useState(0);

  // Suggested roles from analysis + static list
  const suitableRoles = analysisData?.suitableRoles || [];
  const allRoles = [...new Set([...suitableRoles, ...ROLE_SUGGESTIONS])];
  const filteredRoles = allRoles.filter(r =>
    r.toLowerCase().includes(roleFilter.toLowerCase())
  );

  const generatingSteps = [
    'Analyzing your resume data...',
    'Crafting professional summary...',
    'Optimizing work experience...',
    'Tailoring skills for the role...',
    'Generating PDF...',
    'Uploading to cloud...',
  ];

  useEffect(() => {
    fetchHistory();
  }, []);

  // Cycle through generating steps for UX
  useEffect(() => {
    if (step !== 2) return;
    const interval = setInterval(() => {
      setGeneratingStep(prev => (prev < generatingSteps.length - 1 ? prev + 1 : prev));
    }, 2500);
    return () => clearInterval(interval);
  }, [step]);

  // Sync profile when analysisData changes
  useEffect(() => {
    if (analysisData) {
      setUserProfile(prev => ({
        ...prev,
        name: prev.name || analysisData.candidateName || '',
        email: prev.email || analysisData.candidateEmail || '',
      }));
      if (analysisData.suitableRoles?.[0] && !targetRole) {
        setTargetRole(analysisData.suitableRoles[0]);
      }
    }
  }, [analysisData]);

  const fetchHistory = async () => {
    try {
      const res = await axiosInstance.get('/api/candidate/generated-resumes');
      if (res.data.success) setHistory(res.data.data);
    } catch (err) {
      console.error('History fetch error:', err);
    }
  };

  const handleSelectPromptTemplate = (template) => {
    setSelectedPromptTemplate(template);
    setCustomPrompt(template.value);
    setIsCustomPrompt(false);
    setPromptDropdownOpen(false);
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!targetRole.trim()) {
      setError('Please select or enter a target role.');
      return;
    }
    setStep(2);
    setGeneratingStep(0);
    setError(null);

    try {
      const res = await axiosInstance.post('/api/candidate/generate-resume', {
        analysisId: selectedAnalysisId,
        targetRole: targetRole.trim(),
        userProfile,
        customPrompt,
      });

      if (res.data.success) {
        setGeneratedResume(res.data.data);
        setStep(3);
        fetchHistory();
      } else {
        throw new Error(res.data.message || 'Generation failed');
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to generate resume');
      setStep(1);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this generated resume?')) return;
    try {
      await axiosInstance.delete(`/api/candidate/generated-resume/${id}`);
      setHistory(h => h.filter(item => item.id !== id));
      if (generatedResume?.id === id) {
        setGeneratedResume(null);
        setStep(1);
      }
    } catch {
      alert('Failed to delete resume');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-900 rounded-2xl p-8 text-white relative overflow-hidden shadow-xl">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 bg-blue-500/20 px-3 py-1 rounded-full text-blue-300 text-xs font-bold mb-3 border border-blue-500/30 uppercase tracking-wider">
            <Sparkles className="h-3.5 w-3.5" />
            AI Resume Generator
          </div>
          <h2 className="text-2xl font-bold mb-2">Generate Your Perfect Resume</h2>
          <p className="text-blue-100/70 text-sm max-w-xl">
            Powered by Gemini AI — creates an ATS-optimized, professionally formatted PDF tailored to your target role using your analysis data.
          </p>
        </div>
        <FileText className="absolute right-4 bottom-[-10px] h-40 w-40 text-white/5 rotate-12" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Form / Steps */}
        <div className="lg:col-span-2 space-y-4">

          {/* Step 1: Form */}
          {step === 1 && (
            <form onSubmit={handleGenerate} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="p-6 border-b border-slate-100">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  <Briefcase className="h-5 w-5 text-blue-600" />
                  Configure Your Resume
                </h3>
              </div>

              <div className="p-6 space-y-5">
                {/* Source Analysis Selector */}
                {allAnalyses.length > 1 && (
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Generate From Analysis
                    </label>
                    <select
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                      value={selectedAnalysisId || ''}
                      onChange={e => setSelectedAnalysisId(e.target.value || null)}
                    >
                      <option value="">— No specific analysis (use profile only) —</option>
                      {allAnalyses.map(a => (
                        <option key={a.id} value={a.id}>
                          {a.file_name} · Score: {a.overall_score} · {new Date(a.created_at).toLocaleDateString()}
                        </option>
                      ))}
                    </select>
                    <p className="text-xs text-slate-400 mt-1">AI will use this resume's data to generate a better result</p>
                  </div>
                )}

                {/* Target Role with Dropdown */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Target Role <span className="text-red-400">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={targetRole}
                      onChange={e => { setTargetRole(e.target.value); setRoleFilter(e.target.value); setRoleDropdownOpen(true); }}
                      onFocus={() => { setRoleFilter(targetRole); setRoleDropdownOpen(true); }}
                      onBlur={() => setTimeout(() => setRoleDropdownOpen(false), 150)}
                      placeholder="e.g. Senior Full Stack Engineer"
                      className="w-full px-4 py-3 pr-10 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm"
                    />
                    <ChevronDown className="absolute right-3 top-3.5 h-4 w-4 text-slate-400 pointer-events-none" />

                    {roleDropdownOpen && filteredRoles.length > 0 && (
                      <div className="absolute z-20 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-52 overflow-y-auto">
                        {suitableRoles.length > 0 && (
                          <div className="px-3 py-1.5 text-[10px] font-bold text-blue-500 uppercase tracking-wider bg-blue-50 border-b border-slate-100">
                            ✨ Recommended from your analysis
                          </div>
                        )}
                        {filteredRoles.map((role, i) => (
                          <button
                            key={i}
                            type="button"
                            onMouseDown={() => { setTargetRole(role); setRoleDropdownOpen(false); }}
                            className={`w-full text-left px-4 py-2.5 text-sm hover:bg-blue-50 transition-colors flex items-center gap-2 ${
                              suitableRoles.includes(role) ? 'text-blue-700 font-medium' : 'text-slate-700'
                            }`}
                          >
                            {suitableRoles.includes(role) && <Star className="h-3 w-3 text-blue-400 flex-shrink-0" />}
                            {role}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* AI Prompt Template Dropdown */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                    Generation Style
                  </label>
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setPromptDropdownOpen(!promptDropdownOpen)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-left flex items-center justify-between hover:border-blue-300 transition-colors"
                    >
                      <span className="flex items-center gap-2">
                        <Wand2 className="h-4 w-4 text-indigo-500" />
                        {isCustomPrompt ? 'Custom Prompt' : selectedPromptTemplate.label}
                      </span>
                      <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${promptDropdownOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {promptDropdownOpen && (
                      <div className="absolute z-20 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden">
                        {PROMPT_TEMPLATES.map((t, i) => (
                          <button
                            key={i}
                            type="button"
                            onClick={() => handleSelectPromptTemplate(t)}
                            className={`w-full text-left px-4 py-3 text-sm hover:bg-blue-50 transition-colors border-b border-slate-50 last:border-0 ${
                              selectedPromptTemplate.label === t.label && !isCustomPrompt ? 'bg-blue-50 text-blue-700 font-medium' : 'text-slate-700'
                            }`}
                          >
                            <div className="font-medium">{t.label}</div>
                            <div className="text-xs text-slate-400 mt-0.5 line-clamp-1">{t.value}</div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Custom Prompt Textarea */}
                  <div className="mt-2">
                    <textarea
                      rows={3}
                      value={customPrompt}
                      onChange={e => { setCustomPrompt(e.target.value); setIsCustomPrompt(true); }}
                      placeholder="Customize the AI instructions for your resume..."
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                    />
                  </div>
                </div>

                {/* Profile Details */}
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">
                    Contact Details
                  </label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {[
                      { key: 'name', placeholder: 'Full Name', label: 'Name' },
                      { key: 'email', placeholder: 'email@example.com', label: 'Email' },
                      { key: 'phone', placeholder: '+91 98765 43210', label: 'Phone' },
                      { key: 'location', placeholder: 'Mumbai, India', label: 'Location' },
                      { key: 'linkedin', placeholder: 'linkedin.com/in/username', label: 'LinkedIn' },
                      { key: 'github', placeholder: 'github.com/username', label: 'GitHub' },
                    ].map(field => (
                      <div key={field.key}>
                        <label className="block text-xs text-slate-500 mb-1">{field.label}</label>
                        <input
                          type="text"
                          value={userProfile[field.key]}
                          onChange={e => setUserProfile({ ...userProfile, [field.key]: e.target.value })}
                          placeholder={field.placeholder}
                          className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-white text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {error && (
                  <div className="flex items-start gap-3 p-4 bg-red-50 text-red-700 rounded-xl border border-red-100 text-sm">
                    <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg shadow-blue-200 transition-all active:scale-[0.98]"
                >
                  <Sparkles className="h-5 w-5" />
                  Generate AI Resume
                </button>
              </div>
            </form>
          )}

          {/* Step 2: Generating */}
          {step === 2 && (
            <div className="bg-white rounded-2xl p-12 shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center min-h-[400px]">
              <div className="relative mb-8">
                <div className="h-20 w-20 rounded-full bg-blue-50 flex items-center justify-center">
                  <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
                </div>
                <Sparkles className="h-5 w-5 text-indigo-500 absolute -top-1 -right-1 animate-bounce" />
              </div>
              <h3 className="text-xl font-bold text-slate-800 mb-2">Crafting Your Resume...</h3>
              <p className="text-slate-500 text-sm mb-8 max-w-xs">
                Gemini AI is building a tailored resume for <span className="font-semibold text-blue-600">{targetRole}</span>
              </p>

              <div className="w-full max-w-sm space-y-3">
                {generatingSteps.map((s, i) => (
                  <div key={i} className={`flex items-center gap-3 text-sm transition-all duration-500 ${
                    i < generatingStep ? 'text-green-600' :
                    i === generatingStep ? 'text-blue-600 font-medium' :
                    'text-slate-300'
                  }`}>
                    {i < generatingStep ? (
                      <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
                    ) : i === generatingStep ? (
                      <Loader2 className="h-4 w-4 flex-shrink-0 animate-spin" />
                    ) : (
                      <div className="h-4 w-4 rounded-full border-2 border-current flex-shrink-0" />
                    )}
                    {s}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 3: Done */}
          {step === 3 && generatedResume && (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl shadow-sm border border-green-100 overflow-hidden">
                <div className="p-4 bg-green-50 border-b border-green-100 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-green-100 p-2 rounded-lg">
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800">Resume Ready</h4>
                      <p className="text-xs text-slate-500">Optimized for: {generatedResume.target_role}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <a
                      href={generatedResume.cloudinary_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-blue-700 transition-colors"
                    >
                      <Download className="h-4 w-4" />
                      Download PDF
                    </a>
                    <button
                      onClick={() => { setStep(1); setGeneratedResume(null); }}
                      className="bg-slate-100 text-slate-700 px-4 py-2 rounded-lg text-sm font-bold hover:bg-slate-200 transition-colors flex items-center gap-2"
                    >
                      <RefreshCw className="h-4 w-4" />
                      New Resume
                    </button>
                  </div>
                </div>

                {/* ATS Score Badge */}
                <div className="px-6 py-3 bg-white border-b border-slate-100 flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
                      <span className="text-xs font-bold text-green-700">{generatedResume.ats_score}</span>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-700">ATS Score</p>
                      <p className="text-[10px] text-slate-400">Applicant Tracking System</p>
                    </div>
                  </div>
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-green-400 to-green-600 rounded-full transition-all duration-1000"
                      style={{ width: `${generatedResume.ats_score}%` }}
                    />
                  </div>
                </div>

                {/* PDF Preview */}
                <div className="p-4">
                  <div className="aspect-[1/1.41] w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-50">
                    <iframe
                      src={`${generatedResume.cloudinary_url}#toolbar=0&navpanes=0`}
                      className="w-full h-full border-none"
                      title="Resume Preview"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* History Sidebar */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 sticky top-4">
            <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2 text-sm">
              <History className="h-4 w-4 text-slate-400" />
              Generated Resumes
              {history.length > 0 && (
                <span className="ml-auto bg-slate-100 text-slate-600 text-xs px-2 py-0.5 rounded-full font-bold">
                  {history.length}
                </span>
              )}
            </h3>

            {history.length === 0 ? (
              <div className="text-center py-10 px-4">
                <div className="h-12 w-12 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-3">
                  <FileText className="h-6 w-6 text-slate-300" />
                </div>
                <p className="text-xs text-slate-400">No resumes generated yet</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                {history.map(item => (
                  <div
                    key={item.id}
                    className="p-3 rounded-xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50/30 transition-all group"
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <p className="font-semibold text-slate-800 text-xs leading-tight truncate flex-1">
                        {item.target_role}
                      </p>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                        <a
                          href={item.cloudinary_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1 hover:bg-blue-100 rounded-lg text-blue-600 transition-colors"
                          title="Open PDF"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="p-1 hover:bg-red-100 rounded-lg text-red-500 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] text-slate-400">
                      <Clock className="h-3 w-3" />
                      {new Date(item.created_at).toLocaleDateString()}
                      <span className="ml-auto bg-green-100 text-green-700 px-1.5 py-0.5 rounded font-bold">
                        {item.ats_score}% ATS
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeGenerator;
