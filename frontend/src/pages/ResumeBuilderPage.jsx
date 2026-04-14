import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { FileText, Sparkles, Wand2, ChevronDown, Download, Trash2,
  ExternalLink, History, Briefcase, RefreshCw, AlertCircle,
  CheckCircle2, Loader2, Clock, Star, MessageSquare } from 'lucide-react';
import axiosInstance from '../config/axiosConfig';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const ROLE_SUGGESTIONS = [
  'Software Engineer','Senior Software Engineer','Full Stack Developer',
  'Frontend Developer','Backend Developer','React Developer',
  'Node.js Developer','Python Developer','Data Scientist',
  'Machine Learning Engineer','DevOps Engineer','Cloud Engineer',
  'Product Manager','UI/UX Designer','Mobile Developer',
  'Android Developer','iOS Developer','QA Engineer',
  'Data Analyst','Business Analyst','Cybersecurity Engineer',
];

const PROMPT_TEMPLATES = [
  { label: 'ATS Optimized (Default)', value: 'Generate a highly ATS-optimized resume with strong action verbs, quantified achievements, and relevant keywords for the target role.' },
  { label: 'Fresher / Entry Level', value: 'Generate a resume for a fresher or entry-level candidate. Emphasize education, projects, internships, and transferable skills.' },
  { label: 'Career Switch', value: 'Generate a resume for someone switching careers. Highlight transferable skills, relevant projects, and reframe past experience for the new role.' },
  { label: 'Senior / Leadership', value: 'Generate a resume for a senior professional. Emphasize leadership, team management, strategic impact, and measurable business outcomes.' },
  { label: 'Startup Culture', value: 'Generate a resume tailored for startup environments. Highlight versatility, ownership, fast-paced delivery, and cross-functional skills.' },
  { label: 'Remote / Global Roles', value: 'Generate a resume optimized for remote or global roles. Highlight async communication, self-management, and distributed team experience.' },
];

const GENERATING_STEPS = [
  'Analyzing your data...','Crafting professional summary...',
  'Optimizing work experience...','Tailoring skills for the role...',
  'Generating PDF...','Uploading to cloud...',
];

export default function ResumeBuilderPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('analysis'); // 'analysis' | 'prompt'
  const [analyses, setAnalyses] = useState([]);
  const [history, setHistory] = useState([]);
  const [step, setStep] = useState(1); // 1:form 2:generating 3:done
  const [generatedResume, setGeneratedResume] = useState(null);
  const [previewBlobUrl, setPreviewBlobUrl] = useState(null);
  const [error, setError] = useState(null);
  const [generatingStep, setGeneratingStep] = useState(0);

  // Shared fields
  const [targetRole, setTargetRole] = useState('');
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [roleFilter, setRoleFilter] = useState('');
  const [userProfile, setUserProfile] = useState({ name:'', email:'', phone:'', location:'', linkedin:'', github:'' });

  // Analysis tab
  const [selectedAnalysisId, setSelectedAnalysisId] = useState('');
  const [selectedAnalysisData, setSelectedAnalysisData] = useState(null);
  const [selectedPromptTemplate, setSelectedPromptTemplate] = useState(PROMPT_TEMPLATES[0]);
  const [promptDropdownOpen, setPromptDropdownOpen] = useState(false);
  const [customPrompt, setCustomPrompt] = useState(PROMPT_TEMPLATES[0].value);

  // Prompt tab
  const [freeformPrompt, setFreeformPrompt] = useState('');

  useEffect(() => { fetchAnalyses(); fetchHistory(); }, []);

  useEffect(() => {
    if (step !== 2) return;
    const iv = setInterval(() => setGeneratingStep(p => p < GENERATING_STEPS.length - 1 ? p + 1 : p), 2500);
    return () => clearInterval(iv);
  }, [step]);

  // When a resume is generated, fetch its HTML and create a local blob URL for preview
  useEffect(() => {
    if (!generatedResume?.id) return;
    let objectUrl = null;
    const token = localStorage.getItem('authToken');
    fetch(`${API_BASE}/api/candidate/resume-preview/${generatedResume.id}?token=${token}`)
      .then(r => r.text())
      .then(html => {
        const blob = new Blob([html], { type: 'text/html' });
        objectUrl = URL.createObjectURL(blob);
        setPreviewBlobUrl(objectUrl);
      })
      .catch(() => setPreviewBlobUrl(null));
    return () => { if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [generatedResume?.id]);

  const fetchAnalyses = async () => {
    try {
      const res = await axiosInstance.get('/api/analysis/user');
      if (res.data.success) setAnalyses(res.data.data || []);
    } catch {}
  };

  const fetchHistory = async () => {
    try {
      const res = await axiosInstance.get('/api/candidate/generated-resumes');
      if (res.data.success) setHistory(res.data.data);
    } catch {}
  };

  const handleAnalysisSelect = (e) => {
    const id = e.target.value;
    setSelectedAnalysisId(id);
    if (id) {
      const found = analyses.find(a => String(a.id) === id);
      if (found) {
        const parsed = typeof found.gemini_response === 'string' ? JSON.parse(found.gemini_response) : found.gemini_response;
        setSelectedAnalysisData(parsed);
        if (!userProfile.name && parsed?.candidateName) setUserProfile(p => ({ ...p, name: parsed.candidateName }));
        if (!userProfile.email && parsed?.candidateEmail) setUserProfile(p => ({ ...p, email: parsed.candidateEmail }));
        if (!targetRole && parsed?.suitableRoles?.[0]) setTargetRole(parsed.suitableRoles[0]);
      }
    } else {
      setSelectedAnalysisData(null);
    }
  };

  const suitableRoles = selectedAnalysisData?.suitableRoles || [];
  const allRoles = [...new Set([...suitableRoles, ...ROLE_SUGGESTIONS])];
  const filteredRoles = allRoles.filter(r => r.toLowerCase().includes(roleFilter.toLowerCase()));

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!targetRole.trim()) { setError('Please enter a target role.'); return; }
    if (activeTab === 'prompt' && !freeformPrompt.trim()) { setError('Please describe yourself in the prompt.'); return; }

    setStep(2); setGeneratingStep(0); setError(null);

    try {
      const payload = {
        targetRole: targetRole.trim(),
        userProfile,
        analysisId: activeTab === 'analysis' ? (selectedAnalysisId || null) : null,
        customPrompt: activeTab === 'analysis'
          ? customPrompt
          : `Generate a complete professional resume based on this candidate description:\n\n${freeformPrompt}\n\nMake it ATS-optimized with strong action verbs and quantified achievements.`,
      };

      const res = await axiosInstance.post('/api/candidate/generate-resume', payload);
      if (res.data.success) {
        setGeneratedResume({ ...res.data.data, isMock: res.data.isMock, mockReason: res.data.mockReason });
        setStep(3);
        fetchHistory();
      } else throw new Error(res.data.message);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Generation failed');
      setStep(1);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this resume?')) return;
    try {
      await axiosInstance.delete(`/api/candidate/generated-resume/${id}`);
      setHistory(h => h.filter(i => i.id !== id));
      if (generatedResume?.id === id) { setGeneratedResume(null); setStep(1); }
    } catch { alert('Failed to delete'); }
  };

  const handleDownload = async (id, targetRole) => {
    try {
      const token = localStorage.getItem('authToken');
      const res = await fetch(`${API_BASE}/api/candidate/resume-download/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) throw new Error('Download failed');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `resume_${(targetRole || 'resume').replace(/\s+/g, '_')}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (e) {
      alert('Download failed: ' + e.message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      <div className="container mx-auto px-4 py-8 max-w-6xl">

        {/* Page Header */}
        <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-900 rounded-2xl p-8 text-white relative overflow-hidden shadow-xl mb-8">
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 bg-blue-500/20 px-3 py-1 rounded-full text-blue-300 text-xs font-bold mb-3 border border-blue-500/30 uppercase tracking-wider">
              <Sparkles className="h-3.5 w-3.5" /> AI Resume Builder
            </div>
            <h1 className="text-3xl font-bold mb-2">Build Your Perfect Resume</h1>
            <p className="text-blue-100/70 text-sm max-w-xl">
              Powered by Gemini AI — generate an ATS-optimized, professionally formatted PDF. Use your past analysis or describe yourself from scratch.
            </p>
          </div>
          <FileText className="absolute right-6 bottom-[-10px] h-44 w-44 text-white/5 rotate-12" />
        </div>

        {/* Tab Switcher */}
        <div className="flex gap-2 mb-6 bg-white rounded-2xl p-1.5 shadow-sm border border-slate-100 w-fit">
          <button
            onClick={() => setActiveTab('analysis')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'analysis'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <FileText className="h-4 w-4" />
            From Analysis
          </button>
          <button
            onClick={() => setActiveTab('prompt')}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all ${
              activeTab === 'prompt'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-md'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <MessageSquare className="h-4 w-4" />
            From Prompt
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Panel */}
          <div className="lg:col-span-2">

            {/* STEP 1: FORM */}
            {step === 1 && (
              <form onSubmit={handleGenerate} className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="p-5 border-b border-slate-100 flex items-center gap-3">
                  {activeTab === 'analysis'
                    ? <><Briefcase className="h-5 w-5 text-blue-600" /><h3 className="font-bold text-slate-800">Generate from Resume Analysis</h3></>
                    : <><MessageSquare className="h-5 w-5 text-purple-600" /><h3 className="font-bold text-slate-800">Generate from Prompt</h3></>
                  }
                </div>

                <div className="p-6 space-y-5">

                  {/* ── ANALYSIS TAB ── */}
                  {activeTab === 'analysis' && (
                    <>
                      {/* Pick analysis */}
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Source Analysis</label>
                        <select
                          className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                          value={selectedAnalysisId}
                          onChange={handleAnalysisSelect}
                        >
                          <option value="">— No analysis (use profile only) —</option>
                          {analyses.map(a => (
                            <option key={a.id} value={a.id}>
                              {a.file_name} · {a.overall_score} · {new Date(a.created_at).toLocaleDateString()}
                            </option>
                          ))}
                        </select>
                        <p className="text-xs text-slate-400 mt-1">AI uses this resume's skills, experience and recommendations</p>
                      </div>

                      {/* Generation style */}
                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Generation Style</label>
                        <div className="relative">
                          <button type="button" onClick={() => setPromptDropdownOpen(!promptDropdownOpen)}
                            className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm text-left flex items-center justify-between hover:border-blue-300 transition-colors">
                            <span className="flex items-center gap-2">
                              <Wand2 className="h-4 w-4 text-indigo-500" />
                              {selectedPromptTemplate.label}
                            </span>
                            <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${promptDropdownOpen ? 'rotate-180' : ''}`} />
                          </button>
                          {promptDropdownOpen && (
                            <div className="absolute z-20 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden">
                              {PROMPT_TEMPLATES.map((t, i) => (
                                <button key={i} type="button"
                                  onClick={() => { setSelectedPromptTemplate(t); setCustomPrompt(t.value); setPromptDropdownOpen(false); }}
                                  className={`w-full text-left px-4 py-3 text-sm hover:bg-blue-50 transition-colors border-b border-slate-50 last:border-0 ${selectedPromptTemplate.label === t.label ? 'bg-blue-50 text-blue-700 font-medium' : 'text-slate-700'}`}>
                                  <div className="font-medium">{t.label}</div>
                                  <div className="text-xs text-slate-400 mt-0.5 line-clamp-1">{t.value}</div>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                        <textarea rows={2} value={customPrompt}
                          onChange={e => setCustomPrompt(e.target.value)}
                          className="mt-2 w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-blue-500 outline-none resize-none"
                          placeholder="Customize AI instructions..." />
                      </div>
                    </>
                  )}

                  {/* ── PROMPT TAB ── */}
                  {activeTab === 'prompt' && (
                    <div>
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                        Describe Yourself <span className="text-red-400">*</span>
                      </label>
                      <textarea
                        rows={8}
                        required={activeTab === 'prompt'}
                        value={freeformPrompt}
                        onChange={e => setFreeformPrompt(e.target.value)}
                        placeholder={`Tell the AI about yourself. For example:\n\nI'm a 3-year experienced React developer. I've worked at a fintech startup building dashboards with React, TypeScript, and Node.js. I led a team of 2 junior devs. I have a B.Tech in Computer Science from VIT. I want to apply for senior frontend roles at product companies. Include my skills: React, Redux, GraphQL, AWS, Docker.`}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:ring-2 focus:ring-purple-500 outline-none resize-none leading-relaxed"
                      />
                      <p className="text-xs text-slate-400 mt-1.5">The more detail you provide, the better the resume. Include experience, skills, education, and achievements.</p>
                    </div>
                  )}

                  {/* Target Role — shared */}
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                      Target Role <span className="text-red-400">*</span>
                    </label>
                    <div className="relative">
                      <input type="text" required value={targetRole}
                        onChange={e => { setTargetRole(e.target.value); setRoleFilter(e.target.value); setRoleDropdownOpen(true); }}
                        onFocus={() => { setRoleFilter(targetRole); setRoleDropdownOpen(true); }}
                        onBlur={() => setTimeout(() => setRoleDropdownOpen(false), 150)}
                        placeholder="e.g. Senior Full Stack Engineer"
                        className="w-full px-4 py-3 pr-10 rounded-xl border border-slate-200 bg-slate-50 focus:ring-2 focus:ring-blue-500 outline-none text-sm" />
                      <ChevronDown className="absolute right-3 top-3.5 h-4 w-4 text-slate-400 pointer-events-none" />
                      {roleDropdownOpen && filteredRoles.length > 0 && (
                        <div className="absolute z-20 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-52 overflow-y-auto">
                          {suitableRoles.length > 0 && (
                            <div className="px-3 py-1.5 text-[10px] font-bold text-blue-500 uppercase tracking-wider bg-blue-50 border-b border-slate-100">
                              ✨ Recommended from your analysis
                            </div>
                          )}
                          {filteredRoles.map((role, i) => (
                            <button key={i} type="button"
                              onMouseDown={() => { setTargetRole(role); setRoleDropdownOpen(false); }}
                              className={`w-full text-left px-4 py-2.5 text-sm hover:bg-blue-50 transition-colors flex items-center gap-2 ${suitableRoles.includes(role) ? 'text-blue-700 font-medium' : 'text-slate-700'}`}>
                              {suitableRoles.includes(role) && <Star className="h-3 w-3 text-blue-400 flex-shrink-0" />}
                              {role}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Contact Details — shared */}
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Contact Details</label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {[
                        { key:'name', label:'Full Name', placeholder:'John Doe' },
                        { key:'email', label:'Email', placeholder:'john@example.com' },
                        { key:'phone', label:'Phone', placeholder:'+91 98765 43210' },
                        { key:'location', label:'Location', placeholder:'Mumbai, India' },
                        { key:'linkedin', label:'LinkedIn', placeholder:'linkedin.com/in/username' },
                        { key:'github', label:'GitHub', placeholder:'github.com/username' },
                      ].map(f => (
                        <div key={f.key}>
                          <label className="block text-xs text-slate-500 mb-1">{f.label}</label>
                          <input type="text" value={userProfile[f.key]}
                            onChange={e => setUserProfile({ ...userProfile, [f.key]: e.target.value })}
                            placeholder={f.placeholder}
                            className="w-full px-3 py-2.5 rounded-lg border border-slate-200 bg-white text-sm focus:ring-2 focus:ring-blue-500 outline-none" />
                        </div>
                      ))}
                    </div>
                  </div>

                  {error && (
                    <div className="flex items-start gap-3 p-4 bg-red-50 text-red-700 rounded-xl border border-red-100 text-sm">
                      <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />{error}
                    </div>
                  )}

                  <button type="submit"
                    className={`w-full text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg transition-all active:scale-[0.98] ${
                      activeTab === 'prompt'
                        ? 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-purple-200'
                        : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-blue-200'
                    }`}>
                    <Sparkles className="h-5 w-5" />
                    Generate AI Resume
                  </button>
                </div>
              </form>
            )}

            {/* STEP 2: GENERATING */}
            {step === 2 && (
              <div className="bg-white rounded-2xl p-12 shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center min-h-[420px]">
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
                  {GENERATING_STEPS.map((s, i) => (
                    <div key={i} className={`flex items-center gap-3 text-sm transition-all duration-500 ${
                      i < generatingStep ? 'text-green-600' : i === generatingStep ? 'text-blue-600 font-medium' : 'text-slate-300'
                    }`}>
                      {i < generatingStep ? <CheckCircle2 className="h-4 w-4 flex-shrink-0" />
                        : i === generatingStep ? <Loader2 className="h-4 w-4 flex-shrink-0 animate-spin" />
                        : <div className="h-4 w-4 rounded-full border-2 border-current flex-shrink-0" />}
                      {s}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* STEP 3: DONE */}
            {step === 3 && generatedResume && (
              <div className="bg-white rounded-2xl shadow-sm border border-green-100 overflow-hidden">
                {/* Header bar */}
                <div className="p-4 bg-green-50 border-b border-green-100 flex items-center justify-between flex-wrap gap-3">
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
                    <button
                      onClick={() => handleDownload(generatedResume.id, generatedResume.target_role)}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 hover:bg-blue-700 transition-colors">
                      <Download className="h-4 w-4" /> Download PDF
                    </button>
                    <button onClick={() => { setStep(1); setGeneratedResume(null); setPreviewBlobUrl(null); }}
                      className="bg-slate-100 text-slate-700 px-4 py-2 rounded-lg text-sm font-bold hover:bg-slate-200 transition-colors flex items-center gap-2">
                      <RefreshCw className="h-4 w-4" /> New Resume
                    </button>
                  </div>
                </div>

                {/* Mock warning */}
                {generatedResume.isMock && (
                  <div className="mx-4 mt-3 px-4 py-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5 text-amber-500" />
                    <span><strong>Demo mode:</strong> Gemini quota exhausted. Get a new key at <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="underline font-bold">aistudio.google.com</a> and update <code className="bg-amber-100 px-1 rounded">GEMINI_API_KEY</code> in <code className="bg-amber-100 px-1 rounded">backend/.env</code></span>
                  </div>
                )}

                {/* ATS score bar */}
                <div className="px-6 py-3 border-b border-slate-100 flex items-center gap-4 mt-2">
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
                    <div className="h-full bg-gradient-to-r from-green-400 to-green-600 rounded-full"
                      style={{ width: `${generatedResume.ats_score}%` }} />
                  </div>
                </div>

                {/* Resume preview — HTML blob rendered inline */}
                <div className="p-4">
                  {previewBlobUrl ? (
                    <div className="w-full rounded-xl overflow-hidden border border-slate-200 shadow-inner" style={{ height: '900px' }}>
                      <iframe
                        src={previewBlobUrl}
                        className="w-full h-full border-none bg-white"
                        title="Resume Preview"
                      />
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-40 text-slate-400 text-sm">
                      <Loader2 className="h-5 w-5 animate-spin mr-2" /> Loading preview...
                    </div>
                  )}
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
                  <span className="ml-auto bg-slate-100 text-slate-600 text-xs px-2 py-0.5 rounded-full font-bold">{history.length}</span>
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
                <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
                  {history.map(item => (
                    <div key={item.id} className="p-3 rounded-xl border border-slate-100 hover:border-blue-200 hover:bg-blue-50/30 transition-all group">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <p className="font-semibold text-slate-800 text-xs leading-tight truncate flex-1">{item.target_role}</p>
                        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                          <button
                            onClick={() => handleDownload(item.id, item.target_role)}
                            className="p-1 hover:bg-blue-100 rounded-lg text-blue-600 transition-colors" title="Download PDF">
                            <Download className="h-3.5 w-3.5" />
                          </button>
                          <button onClick={() => handleDelete(item.id)}
                            className="p-1 hover:bg-red-100 rounded-lg text-red-500 transition-colors" title="Delete">
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400">
                        <Clock className="h-3 w-3" />
                        {new Date(item.created_at).toLocaleDateString()}
                        <span className="ml-auto bg-green-100 text-green-700 px-1.5 py-0.5 rounded font-bold">{item.ats_score}% ATS</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
