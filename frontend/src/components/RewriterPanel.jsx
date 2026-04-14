import React, { useState } from 'react';
import { Sparkles, Check, Copy, RotateCcw, ThumbsUp, ChevronRight } from 'lucide-react';
import axiosInstance from '../config/axiosConfig';

/**
 * AI Resume Rewriter Panel
 * Props:
 * @param {string} originalText - The raw text to optimize
 * @param {string} sectionType - summary, experience, etc.
 * @param {string} targetRole - The job title candidate is aiming for
 */
const RewriterPanel = ({ originalText, sectionType, targetRole }) => {
  const [rewrittenText, setRewrittenText] = useState('');
  const [changes, setChanges] = useState([]);
  const [atsScore, setAtsScore] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleRewrite = async () => {
    // Safety check: Ensure originalText exists before proceeding
    if (!originalText) {
      console.error('RewriterPanel: No originalText provided.');
      return;
    }
    
    setLoading(true);
    setCopied(false);
    
    try {
      // FIX: Ensure we use the prop name 'originalText' mapped to 'sectionText' for the API
      const response = await axiosInstance.post('/api/candidate/rewrite-section', {
        sectionText: originalText,
        sectionType: sectionType || 'general',
        targetRole: targetRole || 'Professional'
      });

      if (response.data.success && response.data.data) {
        setRewrittenText(response.data.data.rewritten);
        setChanges(response.data.data.changes || []);
        setAtsScore(response.data.data.atsScore);
      } else {
        throw new Error('Invalid response format from AI service');
      }
    } catch (err) {
      console.error('❌ RewriterPanel handleRewrite Error:', err);
      alert(`Failed to rewrite section: ${err.response?.data?.message || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!rewrittenText) return;
    navigator.clipboard.writeText(rewrittenText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!originalText) return null;

  return (
    <div className="bg-white rounded-xl shadow-md border border-blue-100 overflow-hidden my-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-4 flex justify-between items-center text-white">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5" />
          <h3 className="font-bold uppercase tracking-wider text-sm">AI Resume Optimizer</h3>
        </div>
        <button 
          onClick={handleRewrite}
          disabled={loading}
          className="bg-white/20 hover:bg-white/30 backdrop-blur-sm px-4 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 disabled:opacity-50"
        >
          {loading ? (
            <RotateCcw className="h-4 w-4 animate-spin" />
          ) : (
            <RotateCcw className="h-4 w-4" />
          )}
          {rewrittenText ? 'Regenerate' : 'Optimize with AI'}
        </button>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Original View */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Current Version</span>
            <div className="bg-gray-50 border border-gray-100 p-4 rounded-lg text-sm text-gray-600 italic h-48 overflow-y-auto leading-relaxed border-l-4 border-l-slate-300">
              {originalText}
            </div>
          </div>

          {/* Rewritten View */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-xs font-bold text-blue-500 uppercase tracking-wider">AI Optimized version</span>
              {atsScore && (
                <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded text-xs font-bold">
                  ATS: {atsScore}%
                </span>
              )}
            </div>
            <div className="bg-blue-50/30 border border-blue-100 p-4 rounded-lg text-sm text-gray-800 h-48 overflow-y-auto leading-relaxed font-medium border-l-4 border-l-blue-400">
              {rewrittenText || (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 text-center px-4">
                  <Sparkles className="h-8 w-8 mb-2 opacity-20" />
                  <p className="text-xs">Click the button above to transform your {sectionType} using Gemini AI.</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Changes & Explanation */}
        {rewrittenText && (
          <div className="mt-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
            <h4 className="flex items-center gap-2 font-bold text-gray-800 mb-4 text-sm">
              <ThumbsUp className="h-4 w-4 text-green-500" /> 
              Why this is better
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              {changes.map((change, idx) => (
                <div key={idx} className="bg-slate-50 border border-slate-100 p-3 rounded-lg hover:border-blue-200 transition-colors">
                  <p className="text-xs font-bold text-blue-600 mb-1">{change.explanation}</p>
                  <div className="flex items-center gap-2 text-[10px] text-gray-500">
                    <span className="line-through truncate max-w-[100px]">{change.original}</span>
                    <ChevronRight className="h-3 w-3" />
                    <span className="font-medium text-gray-700 truncate">{change.rewritten}</span>
                  </div>
                </div>
              ))}
            </div>

            <button 
              onClick={copyToClipboard}
              className={`w-full flex items-center justify-center gap-2 py-3 rounded-xl font-bold transition-all shadow-md active:scale-[0.98] ${
                copied 
                ? 'bg-green-500 text-white shadow-green-100' 
                : 'bg-slate-900 text-white hover:bg-black hover:shadow-lg'
              }`}
            >
              {copied ? (
                <><Check className="h-5 w-5" /> Copied to Clipboard</>
              ) : (
                <><Copy className="h-5 w-5" /> Copy AI Optimized Content</>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default RewriterPanel;
