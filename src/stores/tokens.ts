import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { PersonalAccessToken, CreateTokenData, TokenUsage } from '@/types/token'
import apiService from '@/services/api'

export const useTokensStore = defineStore('tokens', () => {
  // State
  const tokens = ref<PersonalAccessToken[]>([])
  const currentToken = ref<PersonalAccessToken | null>(null)
  const tokenUsage = ref<TokenUsage | null>(null)
  const loading = ref(false)
  const error = ref<string | null>(null)

  // Getters
  const activeTokens = computed(() => 
    tokens.value.filter(token => 
      !token.expires_at || new Date(token.expires_at) > new Date()
    )
  )

  const expiredTokens = computed(() => 
    tokens.value.filter(token => 
      token.expires_at && new Date(token.expires_at) <= new Date()
    )
  )

  const totalTokens = computed(() => tokens.value.length)

  // Actions
  const fetchTokens = async () => {
    try {
      loading.value = true
      error.value = null

      const response = await apiService.get<{ data: PersonalAccessToken[] }>('/tokens')
      tokens.value = response.data

      return response.data
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch tokens'
      throw err
    } finally {
      loading.value = false
    }
  }

  const createToken = async (data: CreateTokenData) => {
    try {
      loading.value = true
      error.value = null

      const response = await apiService.post<{ data: PersonalAccessToken }>('/tokens', data)
      const newToken = response.data
      
      tokens.value.unshift(newToken)
      
      return newToken
    } catch (err: any) {
      error.value = err.message || 'Failed to create token'
      throw err
    } finally {
      loading.value = false
    }
  }

  const updateToken = async (id: number, data: Partial<CreateTokenData>) => {
    try {
      loading.value = true
      error.value = null

      const response = await apiService.put<{ data: PersonalAccessToken }>(`/tokens/${id}`, data)
      const updatedToken = response.data
      
      const index = tokens.value.findIndex(t => t.id === id)
      if (index !== -1) {
        tokens.value[index] = updatedToken
      }
      
      if (currentToken.value?.id === id) {
        currentToken.value = updatedToken
      }

      return updatedToken
    } catch (err: any) {
      error.value = err.message || 'Failed to update token'
      throw err
    } finally {
      loading.value = false
    }
  }

  const deleteToken = async (id: number) => {
    try {
      loading.value = true
      error.value = null

      await apiService.delete(`/tokens/${id}`)
      
      tokens.value = tokens.value.filter(t => t.id !== id)
      
      if (currentToken.value?.id === id) {
        currentToken.value = null
      }
    } catch (err: any) {
      error.value = err.message || 'Failed to delete token'
      throw err
    } finally {
      loading.value = false
    }
  }

  const fetchTokenUsage = async (id: number) => {
    try {
      loading.value = true
      error.value = null

      const response = await apiService.get<{ data: TokenUsage }>(`/tokens/${id}/usage`)
      tokenUsage.value = response.data

      return response.data
    } catch (err: any) {
      error.value = err.message || 'Failed to fetch token usage'
      throw err
    } finally {
      loading.value = false
    }
  }

  const regenerateToken = async (id: number) => {
    try {
      loading.value = true
      error.value = null

      const response = await apiService.post<{ data: PersonalAccessToken }>(`/tokens/${id}/regenerate`)
      const updatedToken = response.data
      
      const index = tokens.value.findIndex(t => t.id === id)
      if (index !== -1) {
        tokens.value[index] = updatedToken
      }
      
      if (currentToken.value?.id === id) {
        currentToken.value = updatedToken
      }

      return updatedToken
    } catch (err: any) {
      error.value = err.message || 'Failed to regenerate token'
      throw err
    } finally {
      loading.value = false
    }
  }

  const revokeToken = async (id: number) => {
    try {
      loading.value = true
      error.value = null

      await apiService.post(`/tokens/${id}/revoke`)
      
      // Remove from list or mark as revoked
      await fetchTokens()
    } catch (err: any) {
      error.value = err.message || 'Failed to revoke token'
      throw err
    } finally {
      loading.value = false
    }
  }

  const clearError = () => {
    error.value = null
  }

  const clearCurrentToken = () => {
    currentToken.value = null
  }

  const clearTokenUsage = () => {
    tokenUsage.value = null
  }

  return {
    // State
    tokens,
    currentToken,
    tokenUsage,
    loading,
    error,
    
    // Getters
    activeTokens,
    expiredTokens,
    totalTokens,
    
    // Actions
    fetchTokens,
    createToken,
    updateToken,
    deleteToken,
    fetchTokenUsage,
    regenerateToken,
    revokeToken,
    clearError,
    clearCurrentToken,
    clearTokenUsage
  }
})