import { createContext, useContext, useState, useEffect } from 'react'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Check for existing authentication on mount
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = localStorage.getItem('authToken')
        const userData = localStorage.getItem('userData')
        
        if (token && userData) {
          // Verify token with backend
          try {
            const response = await fetch('http://localhost:5000/api/auth/verify', {
              method: 'GET',
              headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json',
              }
            })

            if (response.ok) {
              const data = await response.json()
              if (data.success) {
                setIsAuthenticated(true)
                setUser(JSON.parse(userData))
              } else {
                // Token is invalid, clear local storage
                localStorage.removeItem('authToken')
                localStorage.removeItem('userData')
              }
            } else {
              // Token verification failed, clear local storage
              localStorage.removeItem('authToken')
              localStorage.removeItem('userData')
            }
          } catch (verifyError) {
            console.error('Token verification error:', verifyError)
            // Network error or invalid token, clear local storage
            localStorage.removeItem('authToken')
            localStorage.removeItem('userData')
          }
        }
      } catch (error) {
        console.error('Error checking authentication:', error)
        // Clear invalid data
        localStorage.removeItem('authToken')
        localStorage.removeItem('userData')
      } finally {
        setLoading(false)
      }
    }

    checkAuth()
  }, [])

  const login = (token, userData) => {
    try {
      localStorage.setItem('authToken', token)
      localStorage.setItem('userData', JSON.stringify(userData))
      setIsAuthenticated(true)
      setUser(userData)
    } catch (error) {
      console.error('Error saving authentication data:', error)
    }
  }

  const logout = () => {
    localStorage.removeItem('authToken')
    localStorage.removeItem('userData')
    setIsAuthenticated(false)
    setUser(null)
  }

  const value = {
    isAuthenticated,
    user,
    loading,
    login,
    logout
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
