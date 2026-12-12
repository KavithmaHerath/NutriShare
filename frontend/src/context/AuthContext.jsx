import {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react'

import api from '../services/api'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Restore the signed-in user from the existing secure session cookie.
  useEffect(() => {
    const loadUser = async () => {
      try {
        const response = await api.get('/auth/me')
        setUser(response.data.user)
      } catch {
        setUser(null)
      } finally {
        setLoading(false)
      }
    }

    loadUser()
  }, [])

  const login = async (credentials) => {
    const response = await api.post('/auth/login', credentials)
    setUser(response.data.user)
    return response.data.user
  }

  const register = async (details) => {
    const response = await api.post('/auth/register', details)
    setUser(response.data.user)
    return response.data.user
  }

  // Save editable profile fields and keep the shared user state in sync.
  const updateProfile = async (profileDetails) => {
    const response = await api.patch('/auth/profile', profileDetails)
    setUser(response.data.user)
    return response.data.user
  }

  const logout = async () => {
    try {
      await api.post('/auth/logout')
    } finally {
      setUser(null)
    }
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        updateProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }

  return context
}

