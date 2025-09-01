import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User, LoginCredentials, RegisterCredentials, AuthResponse } from '@/types/auth'
import apiService from '@/services/api'

export const useAuthStore = defineStore('auth', () => {
  // State
  const user = ref<User | null>(null)
  const token = ref<string | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  // Getters
  const isAuthenticated = computed(() => !!user.value && !!token.value)
  const userName = computed(() => user.value?.name || '')

  // Actions
  const initializeAuth = () => {
    const savedToken = localStorage.getItem('auth_token')
    const savedUser = localStorage.getItem('user')
    
    if (savedToken && savedUser) {
      try {
        token.value = savedToken
        user.value = JSON.parse(savedUser)
      } catch (e) {
        clearAuth()
      }
    }
  }

  const setAuth = (authData: AuthResponse) => {
    user.value = authData.user
    token.value = authData.token
    
    localStorage.setItem('auth_token', authData.token)
    localStorage.setItem('user', JSON.stringify(authData.user))
  }

  const clearAuth = () => {
    user.value = null
    token.value = null
    localStorage.removeItem('auth_token')
    localStorage.removeItem('user')
  }

  const login = async (credentials: LoginCredentials) => {
    try {
      loading.value = true
      error.value = null

      // Get CSRF token first
      await apiService.getCsrfToken()

      const response = await apiService.post<AuthResponse>('/auth/login', credentials)
      setAuth(response)

      return response
    } catch (err: any) {
      error.value = err.message || 'Login failed'
      throw err
    } finally {
      loading.value = false
    }
  }

  const register = async (credentials: RegisterCredentials) => {
    try {
      loading.value = true
      error.value = null

      // Get CSRF token first
      await apiService.getCsrfToken()

      const response = await apiService.post<AuthResponse>('/auth/register', credentials)
      setAuth(response)

      return response
    } catch (err: any) {
      error.value = err.message || 'Registration failed'
      throw err
    } finally {
      loading.value = false
    }
  }

  const logout = async () => {
    try {
      loading.value = true
      
      if (token.value) {
        await apiService.post('/auth/logout')
      }
    } catch (err) {
      // Continue with logout even if API call fails
      console.error('Logout API error:', err)
    } finally {
      clearAuth()
      loading.value = false
    }
  }

  const fetchUser = async () => {
    try {
      const response = await apiService.get<{ user: User }>('/user')
      user.value = response.user
      localStorage.setItem('user', JSON.stringify(response.user))
    } catch (err: any) {
      if (err.status === 401) {
        clearAuth()
      }
      throw err
    }
  }

  const forgotPassword = async (email: string) => {
    try {
      loading.value = true
      error.value = null

      await apiService.post('/auth/forgot-password', { email })
    } catch (err: any) {
      error.value = err.message || 'Failed to send reset email'
      throw err
    } finally {
      loading.value = false
    }
  }

  const resetPassword = async (data: {
    token: string
    email: string
    password: string
    password_confirmation: string
  }) => {
    try {
      loading.value = true
      error.value = null

      const response = await apiService.post<AuthResponse>('/auth/reset-password', data)
      setAuth(response)

      return response
    } catch (err: any) {
      error.value = err.message || 'Password reset failed'
      throw err
    } finally {
      loading.value = false
    }
  }

  // Initialize auth on store creation
  initializeAuth()

  return {
    // State
    user,
    token,
    loading,
    error,
    
    // Getters
    isAuthenticated,
    userName,
    
    // Actions
    login,
    register,
    logout,
    fetchUser,
    forgotPassword,
    resetPassword,
    clearAuth
  }
})