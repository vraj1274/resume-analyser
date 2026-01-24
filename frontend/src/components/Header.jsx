import { FileText } from 'lucide-react'

const Header = () => {
  return (
    <header className="bg-white shadow-sm border-b">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <FileText className="h-8 w-8 text-primary-600" />
            <h1 className="text-2xl font-bold text-gray-900">
              Resume Analyzer
            </h1>
          </div>
          <div className="text-sm text-gray-500">
            Powered by AI
          </div>
        </div>
      </div>
    </header>
  )
}

export default Header
