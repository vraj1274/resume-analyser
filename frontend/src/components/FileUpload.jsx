import { useState, useRef } from 'react'
import { Upload, FileText, AlertCircle } from 'lucide-react'
import axiosInstance from '../config/axiosConfig'
import { useAuth } from '../contexts/AuthContext'

const FileUpload = ({ onAnalysisComplete, onError, onLoading }) => {
  const { isAuthenticated } = useAuth()
  const [dragActive, setDragActive] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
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
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0])
    }
  }

  const handleFile = (file) => {
    // Validate file type
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/plain'
    ]
    
    if (!allowedTypes.includes(file.type)) {
      onError('Please upload a PDF, DOCX, or TXT file')
      return
    }

    // Validate file size (10MB)
    if (file.size > 10 * 1024 * 1024) {
      onError('File size must be less than 10MB')
      return
    }

    setSelectedFile(file)
  }

  const uploadFile = async () => {
    if (!isAuthenticated) {
      onError('Please login to analyze resumes')
      return
    }

    if (!selectedFile) {
      onError('Please select a file first')
      return
    }

    const formData = new FormData()
    formData.append('resume', selectedFile)

    try {
      onLoading(true)
      onError(null)
      
      // Get token from localStorage
      const token = localStorage.getItem('authToken');
      
      if (!token) {
        throw new Error('Authentication required. Please login first.');
      }

      const response = await axiosInstance.post('/api/analysis/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
      })

      if (response.data.success) {
        onAnalysisComplete(response.data.data)
      } else {
        onError('Failed to analyze resume')
      }
    } catch (error) {
      console.error('Upload error:', error);
      let errorMessage = 'Failed to upload and analyze resume';
      
      if (error.message === 'Authentication required. Please login first.') {
        errorMessage = 'Please login to analyze resumes';
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      onError(errorMessage);
    } finally {
      onLoading(false)
    }
  }

  const resetFile = () => {
    setSelectedFile(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div
        className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
          dragActive
            ? 'border-primary-500 bg-primary-50'
            : selectedFile
            ? 'border-green-500 bg-green-50'
            : 'border-gray-300 hover:border-gray-400'
        }`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        {selectedFile ? (
          <div className="space-y-4">
            <div className="flex items-center justify-center">
              <FileText className="h-12 w-12 text-green-600" />
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-900">
                {selectedFile.name}
              </h3>
              <p className="text-sm text-gray-500">
                {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
              </p>
            </div>
            <div className="flex space-x-3 justify-center">
              <button
                onClick={uploadFile}
                className="btn-primary"
              >
                Analyze Resume
              </button>
              <button
                onClick={resetFile}
                className="btn-secondary"
              >
                Choose Different File
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <input
              ref={fileInputRef}
              type="file"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              onChange={handleFileSelect}
              accept=".pdf,.docx,.txt"
            />
            <div className="flex items-center justify-center">
              <Upload className="h-12 w-12 text-gray-400" />
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-900">
                Upload your resume
              </h3>
              <p className="text-sm text-gray-500">
                Drag and drop your resume here, or click to browse
              </p>
            </div>
            <div className="text-xs text-gray-400">
              Supported formats: PDF, DOCX, TXT (max 10MB)
            </div>
          </div>
        )}
      </div>

      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <div className="flex">
          <AlertCircle className="h-5 w-5 text-blue-400 mt-0.5 mr-3 flex-shrink-0" />
          <div className="text-sm text-blue-700">
            <p className="font-medium mb-1">Privacy Notice:</p>
            <p>Your resume will be processed by our AI for analysis purposes. We do not store your personal information beyond the analysis results.</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default FileUpload
