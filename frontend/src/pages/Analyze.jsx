import { useState } from 'react'
import FileUpload from '../components/FileUpload'
import AnalysisResults from '../components/AnalysisResults'
import LoadingSpinner from '../components/LoadingSpinner'
import { Sparkles, FileText, BarChart3, Target, ArrowLeft } from 'lucide-react'

const Analyze = () => {
  const [analyses, setAnalyses] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleAnalysisComplete = (data) => {
    // data is now an array
    setAnalyses(data)
    setCurrentIndex(0)
    setError(null)
  }

  const handleError = (errorMessage) => {
    setError(errorMessage)
    setAnalyses([])
  }

  const handleLoading = (loading) => {
    setIsLoading(loading)
  }

  const resetAnalysis = () => {
    setAnalyses([])
    setCurrentIndex(0)
    setError(null)
    setIsLoading(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50">
      <main className="container-custom py-8">
        <div className="max-w-7xl mx-auto">
          {analyses.length === 0 && !isLoading && (
            <div className="text-center mb-12 max-w-4xl mx-auto animate-slide-up">
              <div className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-full mb-8">
                <Sparkles className="h-4 w-4 text-blue-600 mr-2" />
                <span className="text-sm font-semibold text-blue-700">AI-Powered Analysis</span>
              </div>
              
              <h1 className="heading-xl text-gray-900 mb-6">
                Intelligent Resume
                <span className="text-gradient block mt-2">Analysis Platform</span>
              </h1>
              
              <p className="text-xl text-gray-600 mb-8 leading-relaxed max-w-3xl mx-auto">
                Upload your resume and get comprehensive AI-powered analysis with ATS optimization, 
                keyword suggestions, and personalized recommendations to boost your career success.
              </p>
              
              <div className="grid md:grid-cols-3 gap-6 mb-12">
                <div className="card p-6 text-center animate-scale-in">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <FileText className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">Upload Resume</h3>
                  <p className="text-gray-600 text-sm">Support for PDF, DOCX, and TXT formats</p>
                </div>
                
                <div className="card p-6 text-center animate-scale-in animation-delay-200">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <BarChart3 className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">AI Analysis</h3>
                  <p className="text-gray-600 text-sm">Advanced algorithms analyze your content</p>
                </div>
                
                <div className="card p-6 text-center animate-scale-in animation-delay-300">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <Target className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">Get Results</h3>
                  <p className="text-gray-600 text-sm">Detailed insights and recommendations</p>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="bg-gradient-to-r from-red-50 to-rose-50 border border-red-200 rounded-2xl p-6 mb-8 max-w-4xl mx-auto animate-slide-up">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                    <svg className="h-5 w-5 text-red-600" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-semibold text-red-800 mb-2">
                    Analysis Error
                  </h3>
                  <div className="text-red-700 whitespace-pre-line leading-relaxed">
                    {error}
                  </div>
                </div>
              </div>
            </div>
          )}

          {isLoading && <LoadingSpinner />}

          {analyses.length === 0 && !isLoading && (
            <div className="animate-fade-in animation-delay-500">
              <FileUpload 
                onAnalysisComplete={handleAnalysisComplete}
                onError={handleError}
                onLoading={handleLoading}
              />
            </div>
          )}

          {analyses.length > 0 && !isLoading && (
            <div className="flex flex-col lg:flex-row gap-8 animate-slide-up">
              {analyses.length > 1 && (
                <div className="lg:w-1/4 h-fit sticky top-8">
                  <div className="card overflow-hidden">
                    <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
                      <div className="flex justify-between items-center">
                        <h3 className="font-bold text-gray-900 flex items-center">
                          <FileText className="h-5 w-5 mr-2 text-blue-600" />
                          Resumes ({analyses.length})
                        </h3>
                        <button 
                          onClick={resetAnalysis}
                          className="btn-ghost text-xs px-3 py-1"
                        >
                          <ArrowLeft className="h-3 w-3 mr-1" />
                          New Analysis
                        </button>
                      </div>
                    </div>
                    
                    <div className="divide-y divide-gray-100 max-h-[calc(100vh-250px)] overflow-y-auto">
                      {analyses.map((analysis, index) => (
                        <button
                          key={index}
                          onClick={() => setCurrentIndex(index)}
                          className={`w-full text-left p-4 transition-all hover:bg-gray-50 ${
                            currentIndex === index 
                              ? 'bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-500' 
                              : 'border-l-4 border-transparent'
                          }`}
                        >
                          <div className="flex items-center space-x-3">
                            <div className={`p-2 rounded-xl ${
                              currentIndex === index 
                                ? 'bg-blue-100 text-blue-600' 
                                : 'bg-gray-100 text-gray-400'
                            }`}>
                              <FileText className="w-4 h-4" />
                            </div>
                            <div className="overflow-hidden flex-1">
                              <p className={`text-sm font-bold truncate ${
                                currentIndex === index ? 'text-blue-700' : 'text-gray-700'
                              }`}>
                                {analysis.fileName}
                              </p>
                              <div className="flex items-center mt-1">
                                <span className="text-xs text-gray-500 font-medium">
                                  Score: {analysis.overallScore}
                                </span>
                                <div className={`ml-2 w-2 h-2 rounded-full ${
                                  parseFloat(analysis.overallScore?.split('/')[0] || 0) >= 8 
                                    ? 'bg-green-500' 
                                    : parseFloat(analysis.overallScore?.split('/')[0] || 0) >= 6 
                                    ? 'bg-yellow-500' 
                                    : 'bg-red-500'
                                }`}></div>
                              </div>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              
              <div className={`${analyses.length > 1 ? 'lg:w-3/4' : 'w-full'}`}>
                <AnalysisResults 
                  data={analyses[currentIndex]} 
                  onReset={resetAnalysis}
                />
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default Analyze
