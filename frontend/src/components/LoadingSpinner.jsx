import { Brain, Sparkles, BarChart3, Target } from 'lucide-react'

const LoadingSpinner = () => {
  return (
    <div className="flex flex-col items-center justify-center py-16 animate-fade-in">
      <div className="relative mb-8">
        {/* Main spinning circle */}
        <div className="w-20 h-20 border-4 border-blue-100 rounded-full animate-spin">
          <div className="w-full h-full border-4 border-transparent border-t-blue-600 rounded-full"></div>
        </div>
        
        {/* Center icon */}
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center animate-pulse">
            <Brain className="h-6 w-6 text-white" />
          </div>
        </div>
        
        {/* Floating icons */}
        <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center animate-bounce">
          <Sparkles className="h-3 w-3 text-white" />
        </div>
        <div className="absolute -bottom-2 -left-2 w-6 h-6 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center animate-bounce animation-delay-500">
          <BarChart3 className="h-3 w-3 text-white" />
        </div>
        <div className="absolute top-1/2 -left-4 w-6 h-6 bg-gradient-to-br from-yellow-500 to-orange-600 rounded-full flex items-center justify-center animate-bounce animation-delay-1000">
          <Target className="h-3 w-3 text-white" />
        </div>
      </div>
      
      <div className="text-center max-w-lg">
        <h2 className="heading-sm text-gray-900 mb-4">
          AI Analysis in Progress
        </h2>
        <p className="text-gray-600 leading-relaxed mb-6">
          Our advanced AI algorithms are analyzing your resume content, checking ATS compatibility, 
          and generating personalized recommendations to boost your career success.
        </p>
        
        {/* Progress steps */}
        <div className="space-y-3">
          <div className="flex items-center justify-center space-x-3 text-sm">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-gray-700 font-medium">Parsing document structure</span>
          </div>
          <div className="flex items-center justify-center space-x-3 text-sm">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse animation-delay-300"></div>
            <span className="text-gray-700 font-medium">Analyzing content and keywords</span>
          </div>
          <div className="flex items-center justify-center space-x-3 text-sm">
            <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse animation-delay-500"></div>
            <span className="text-gray-700 font-medium">Generating recommendations</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoadingSpinner
