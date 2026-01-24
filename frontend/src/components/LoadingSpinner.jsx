import { Loader2 } from 'lucide-react'

const LoadingSpinner = () => {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <Loader2 className="h-12 w-12 text-primary-600 animate-spin mb-4" />
      <h2 className="text-xl font-semibold text-gray-900 mb-2">
        Analyzing your resume...
      </h2>
      <p className="text-gray-600 text-center max-w-md">
        Our AI is processing your resume content and generating a comprehensive analysis. 
        This may take a few moments.
      </p>
    </div>
  )
}

export default LoadingSpinner
