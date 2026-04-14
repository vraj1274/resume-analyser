import { useState, useRef } from 'react'
import { Upload, FileText, AlertCircle, XCircle, Sparkles, Shield, Zap, Plus } from 'lucide-react'
import axiosInstance from '../config/axiosConfig'
import { useAuth } from '../contexts/AuthContext'

const FileUpload = ({ onAnalysisComplete, onError, onLoading }) => {
  const { isAuthenticated } = useAuth()
  const [dragActive, setDragActive] = useState(false)
  const [selectedFiles, setSelectedFiles] = useState([])
  const fileInputRef = useRef(null)

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(Array.from(e.dataTransfer.files))
    }
  }

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(Array.from(e.target.files))
    }
  }

  const handleFiles = (files) => {
    // Validate file types and sizes
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain'
    ]
    
    const validFiles = []
    const newErrors = []

    files.forEach(file => {
      if (!allowedTypes.includes(file.type)) {
        newErrors.push(`${file.name}: Only PDF, DOCX, or TXT files are allowed`)
      } else if (file.size > 10 * 1024 * 1024) {
        newErrors.push(`${file.name}: File size must be less than 10MB`)
      } else {
        // Prevent duplicates
        if (!selectedFiles.find(f => f.name === file.name && f.size === file.size)) {
          validFiles.push(file)
        }
      }
    })

    if (newErrors.length > 0) {
      onError(newErrors.join('\n'))
    }

    if (validFiles.length > 0) {
      setSelectedFiles(prev => [...prev, ...validFiles])
    }
  }

  const removeFile = (index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index))
  }

  const uploadFiles = async () => {
    if (!isAuthenticated) {
      onError('Please login to analyze resumes')
      return
    }

    if (selectedFiles.length === 0) {
      onError('Please select at least one file')
      return
    }

    const formData = new FormData()
    selectedFiles.forEach(file => {
      formData.append('resumes', file)
    })

    try {
      onLoading(true)
      onError(null)
      
      const response = await axiosInstance.post('/api/analysis/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
      })

      if (response.data.success) {
        onAnalysisComplete(response.data.data)
        setSelectedFiles([])
      } else {
        onError('Failed to analyze resumes')
      }
    } catch (error) {
      console.error('Upload error:', error);
      let errorMessage = 'Failed to upload and analyze resumes';
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      onError(errorMessage);
    } finally {
      onLoading(false)
    }
  }

  const resetFiles = () => {
    setSelectedFiles([])
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div
        className={`relative border-2 border-dashed rounded-3xl p-12 text-center transition-all duration-300 ${
          dragActive
            ? 'border-blue-500 bg-gradient-to-br from-blue-50 to-indigo-50 scale-105'
            : selectedFiles.length > 0
            ? 'border-green-500 bg-gradient-to-br from-green-50 to-emerald-50'
            : 'border-gray-300 hover:border-blue-400 hover:bg-gradient-to-br hover:from-blue-50/50 hover:to-indigo-50/50'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <div className="space-y-6">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            onChange={handleFileSelect}
            accept=".pdf,.docx,.txt"
          />
          
          <div className="flex items-center justify-center">
            {selectedFiles.length > 0 ? (
              <div className="relative">
                <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center animate-scale-in">
                  <FileText className="h-10 w-10 text-white" />
                </div>
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center animate-bounce">
                  <Sparkles className="h-4 w-4 text-white" />
                </div>
              </div>
            ) : (
              <div className="relative group">
                <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 group-hover:from-blue-100 group-hover:to-indigo-100 rounded-2xl flex items-center justify-center transition-all duration-300">
                  <Upload className="h-10 w-10 text-gray-400 group-hover:text-blue-500 transition-colors" />
                </div>
                <div className="absolute -top-1 -right-1 w-6 h-6 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Plus className="h-3 w-3 text-white" />
                </div>
              </div>
            )}
          </div>
          
          <div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">
              {selectedFiles.length > 0 
                ? `${selectedFiles.length} Resume${selectedFiles.length > 1 ? 's' : ''} Ready for Analysis` 
                : 'Upload Your Resume'}
            </h3>
            <p className="text-gray-600 text-lg">
              {selectedFiles.length > 0 
                ? 'Click "Analyze" to get your comprehensive AI-powered insights'
                : 'Drag and drop your resume files here, or click to browse'}
            </p>
          </div>
          
          <div className="flex items-center justify-center space-x-8 text-sm text-gray-500">
            <div className="flex items-center space-x-2">
              <FileText className="h-4 w-4" />
              <span>PDF, DOCX, TXT</span>
            </div>
            <div className="flex items-center space-x-2">
              <Zap className="h-4 w-4" />
              <span>Max 10MB per file</span>
            </div>
            <div className="flex items-center space-x-2">
              <Shield className="h-4 w-4" />
              <span>Secure & Private</span>
            </div>
          </div>
        </div>
      </div>

      {selectedFiles.length > 0 && (
        <div className="mt-8 space-y-6 animate-slide-up">
          <div className="card overflow-hidden">
            <div className="p-6 border-b border-gray-100 bg-gradient-to-r from-blue-50 to-indigo-50">
              <h4 className="font-bold text-gray-900 flex items-center">
                <FileText className="h-5 w-5 mr-2 text-blue-600" />
                Selected Files ({selectedFiles.length})
              </h4>
            </div>
            
            <div className="divide-y divide-gray-100 max-h-80 overflow-y-auto">
              {selectedFiles.map((file, index) => (
                <div key={index} className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                      <FileText className="h-5 w-5 text-white" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 truncate max-w-xs">{file.name}</p>
                      <p className="text-sm text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => removeFile(index)}
                    className="p-2 hover:bg-red-50 rounded-xl text-gray-400 hover:text-red-500 transition-all"
                  >
                    <XCircle className="h-5 w-5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
          
          <div className="flex space-x-4 justify-center">
            <button
              onClick={uploadFiles}
              className="btn-primary btn-xl group"
            >
              <Sparkles className="h-5 w-5 mr-2 group-hover:rotate-12 transition-transform" />
              Analyze {selectedFiles.length} Resume{selectedFiles.length > 1 ? 's' : ''}
            </button>
            <button
              onClick={resetFiles}
              className="btn-secondary btn-xl"
            >
              Clear All
            </button>
          </div>
        </div>
      )}

      <div className="mt-8 card p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <div className="flex items-start">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center mr-4">
            <Shield className="h-5 w-5 text-white" />
          </div>
          <div className="text-blue-800">
            <p className="font-semibold mb-2">Privacy & Security Guarantee</p>
            <p className="text-sm leading-relaxed">
              Your resume is processed using enterprise-grade encryption and analyzed by our AI for optimization purposes only. 
              We never store your personal information beyond the analysis results, and all data is automatically deleted after processing.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default FileUpload
