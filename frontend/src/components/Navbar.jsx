import { Link, useNavigate } from 'react-router-dom'
import { FileText, User, LogIn, LogOut, BarChart3, Menu, X, Sparkles, ChevronDown, Users, Wand2 } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth()
  const navigate = useNavigate()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/')
    setIsMobileMenuOpen(false)
    setIsProfileDropdownOpen(false)
  }

  const handleAnalyzeClick = () => {
    navigate('/analyze')
    setIsMobileMenuOpen(false)
  }

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen)
  }

  const toggleProfileDropdown = () => {
    setIsProfileDropdownOpen(!isProfileDropdownOpen)
  }

  const closeProfileDropdown = () => {
    setIsProfileDropdownOpen(false)
  }

  return (
    <nav className="glass border-b border-white/20 sticky top-0 z-50 backdrop-blur-xl">
      <div className="container-custom">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 hover:opacity-80 transition-all group">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
              <FileText className="h-6 w-6 text-white" />
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
              Resume Analyzer
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <Link 
              to="/" 
              className="text-gray-700 hover:text-blue-600 transition-colors font-medium relative group"
            >
              Home
              <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-blue-500 to-indigo-500 group-hover:w-full transition-all duration-300"></span>
            </Link>
            
            {isAuthenticated && user?.role === 'candidate' && (
              <button
                onClick={handleAnalyzeClick}
                className="btn-primary btn-lg group"
              >
                <BarChart3 className="h-4 w-4 mr-2 group-hover:scale-110 transition-transform" />
                <span>Analyze Resume</span>
                <Sparkles className="h-4 w-4 ml-2 group-hover:rotate-12 transition-transform" />
              </button>
            )}

            {isAuthenticated && user?.role === 'candidate' && (
              <Link
                to="/resume-builder"
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-sm font-bold hover:from-purple-700 hover:to-indigo-700 transition-all shadow-md shadow-purple-200 group"
              >
                <Wand2 className="h-4 w-4 group-hover:rotate-12 transition-transform" />
                Resume Builder
              </Link>
            )}

            {!isAuthenticated && (
              <button
                onClick={handleAnalyzeClick}
                className="btn-primary btn-lg group"
              >
                <BarChart3 className="h-4 w-4 mr-2 group-hover:scale-110 transition-transform" />
                <span>Try Free Analysis</span>
                <Sparkles className="h-4 w-4 ml-2 group-hover:rotate-12 transition-transform" />
              </button>
            )}

            {/* Authentication Buttons */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={toggleProfileDropdown}
                  className="flex items-center space-x-3 text-gray-700 hover:text-blue-600 transition-colors group focus:outline-none"
                >
                  <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-sm font-bold group-hover:scale-110 transition-transform">
                    {user?.name?.[0] || user?.email?.[0] || 'U'}
                  </div>
                  <span className="font-medium">{user?.name || user?.email || 'User'}</span>
                  <ChevronDown className={`h-4 w-4 transition-transform ${isProfileDropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {/* Profile Dropdown */}
                {isProfileDropdownOpen && (
                  <>
                    {/* Backdrop to close dropdown */}
                    <div 
                      className="fixed inset-0 z-10" 
                      onClick={closeProfileDropdown}
                    ></div>
                    
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-20 animate-scale-in">
                      <Link
                        to="/profile"
                        onClick={closeProfileDropdown}
                        className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                      >
                        <User className="h-4 w-4" />
                        <span className="font-medium">Profile</span>
                      </Link>
                      
                      <Link
                        to="/dashboard"
                        onClick={closeProfileDropdown}
                        className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                      >
                        <BarChart3 className="h-4 w-4" />
                        <span className="font-medium">Dashboard</span>
                      </Link>
                      
                      {user?.role === 'candidate' && (
                        <Link
                          to="/candidate-dashboard"
                          onClick={closeProfileDropdown}
                          className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                        >
                          <FileText className="h-4 w-4" />
                          <span className="font-medium">Detailed Analytics</span>
                        </Link>
                      )}
                      
                      {user?.role === 'candidate' && (
                        <Link
                          to="/resume-builder"
                          onClick={closeProfileDropdown}
                          className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-purple-50 hover:text-purple-600 transition-colors"
                        >
                          <Wand2 className="h-4 w-4" />
                          <span className="font-medium">Resume Builder</span>
                        </Link>
                      )}
                      
                      {user?.role === 'recruiter' && (
                        <Link
                          to="/recruiter-dashboard"
                          onClick={closeProfileDropdown}
                          className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                        >
                          <Users className="h-4 w-4" />
                          <span className="font-medium">Manage Candidates</span>
                        </Link>
                      )}
                      
                      <div className="border-t border-gray-100 my-1"></div>
                      
                      <button
                        onClick={handleLogout}
                        className="flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors w-full text-left"
                      >
                        <LogOut className="h-4 w-4" />
                        <span className="font-medium">Logout</span>
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-4">
                <Link
                  to="/login"
                  className="btn-ghost flex items-center space-x-2"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Sign In</span>
                </Link>
                <Link
                  to="/signup"
                  className="btn-secondary"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            onClick={toggleMobileMenu}
            className="md:hidden p-2 rounded-xl text-gray-700 hover:text-blue-600 hover:bg-blue-50 transition-all"
          >
            {isMobileMenuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-gray-100 py-6 animate-slide-up">
            <div className="flex flex-col space-y-6">
              <Link 
                to="/" 
                className="text-gray-700 hover:text-blue-600 transition-colors font-medium text-lg"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Home
              </Link>
              
              <button
                onClick={handleAnalyzeClick}
                className="btn-primary w-full justify-center"
              >
                <BarChart3 className="h-4 w-4 mr-2" />
                <span>Analyze Resume</span>
              </button>

              {/* Mobile Authentication Buttons */}
              {isAuthenticated ? (
                <div className="flex flex-col space-y-4 pt-4 border-t border-gray-100">
                  <div className="flex items-center space-x-3 px-2 py-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                      {user?.name?.[0] || user?.email?.[0] || 'U'}
                    </div>
                    <span className="font-medium text-gray-900">{user?.name || user?.email || 'User'}</span>
                  </div>
                  
                  <Link 
                    to="/profile" 
                    className="flex items-center space-x-3 text-gray-700 hover:text-blue-600 transition-colors px-2 py-2"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <User className="h-4 w-4" />
                    <span className="font-medium">Profile</span>
                  </Link>
                  
                  <Link 
                    to="/dashboard" 
                    className="flex items-center space-x-3 text-gray-700 hover:text-blue-600 transition-colors px-2 py-2"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <BarChart3 className="h-4 w-4" />
                    <span className="font-medium">Dashboard</span>
                  </Link>
                  
                  {user?.role === 'candidate' && (
                    <Link 
                      to="/candidate-dashboard" 
                      className="flex items-center space-x-3 text-gray-700 hover:text-blue-600 transition-colors px-2 py-2"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <FileText className="h-4 w-4" />
                      <span className="font-medium">Detailed Analytics</span>
                    </Link>
                  )}
                  
                  {user?.role === 'candidate' && (
                    <Link 
                      to="/resume-builder" 
                      className="flex items-center space-x-3 text-gray-700 hover:text-purple-600 transition-colors px-2 py-2"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <Wand2 className="h-4 w-4" />
                      <span className="font-medium">Resume Builder</span>
                    </Link>
                  )}
                  
                  {user?.role === 'recruiter' && (
                    <Link 
                      to="/recruiter-dashboard" 
                      className="flex items-center space-x-3 text-gray-700 hover:text-blue-600 transition-colors px-2 py-2"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <Users className="h-4 w-4" />
                      <span className="font-medium">Manage Candidates</span>
                    </Link>
                  )}
                  
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-3 text-gray-700 hover:text-red-600 transition-colors px-2 py-2 w-full text-left"
                  >
                    <LogOut className="h-4 w-4" />
                    <span className="font-medium">Logout</span>
                  </button>
                </div>
              ) : (
                <div className="flex flex-col space-y-3 pt-4 border-t border-gray-100">
                  <Link
                    to="/login"
                    className="btn-ghost w-full justify-center"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <LogIn className="h-4 w-4 mr-2" />
                    <span>Sign In</span>
                  </Link>
                  <Link
                    to="/signup"
                    className="btn-secondary w-full justify-center"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}

export default Navbar
