import apiService from './api'
import type { LoginCredentials, RegisterCredentials, AuthResponse, OAuthProvider } from '@/types/auth'

export class AuthService {
  private oauthProviders: OAuthProvider[] = [
    {
      name: 'Google',
      url: `${import.meta.env.VITE_API_URL}/auth/google`,
      icon: 'google'
    },
    {
      name: 'GitHub',
      url: `${import.meta.env.VITE_API_URL}/auth/github`, 
      icon: 'github'
    }
  ]

  async login(credentials: LoginCredentials): Promise<AuthResponse> {
    // Get CSRF token first for Laravel Sanctum
    await apiService.getCsrfToken()
    
    const response = await apiService.post<AuthResponse>('/auth/login', credentials)
    return response
  }

  async register(credentials: RegisterCredentials): Promise<AuthResponse> {
    // Get CSRF token first for Laravel Sanctum
    await apiService.getCsrfToken()
    
    const response = await apiService.post<AuthResponse>('/auth/register', credentials)
    return response
  }

  async logout(): Promise<void> {
    await apiService.post('/auth/logout')
  }

  async getCurrentUser() {
    const response = await apiService.get<{ user: any }>('/user')
    return response.user
  }

  async forgotPassword(email: string): Promise<void> {
    await apiService.post('/auth/forgot-password', { email })
  }

  async resetPassword(data: {
    token: string
    email: string
    password: string
    password_confirmation: string
  }): Promise<AuthResponse> {
    const response = await apiService.post<AuthResponse>('/auth/reset-password', data)
    return response
  }

  async verifyEmail(token: string): Promise<void> {
    await apiService.post('/auth/verify-email', { token })
  }

  async resendVerification(): Promise<void> {
    await apiService.post('/auth/resend-verification')
  }

  getOAuthProviders(): OAuthProvider[] {
    return this.oauthProviders
  }

  getOAuthUrl(provider: string): string {
    const providerConfig = this.oauthProviders.find(p => 
      p.name.toLowerCase() === provider.toLowerCase()
    )
    
    if (!providerConfig) {
      throw new Error(`OAuth provider "${provider}" not found`)
    }

    // Add redirect parameter
    const redirectUrl = `${window.location.origin}/auth/callback`
    return `${providerConfig.url}?redirect=${encodeURIComponent(redirectUrl)}`
  }

  async handleOAuthCallback(provider: string, code: string, state?: string): Promise<AuthResponse> {
    const response = await apiService.post<AuthResponse>(`/auth/${provider}/callback`, {
      code,
      state
    })
    return response
  }

  // Utility method to initiate OAuth flow
  initiateOAuth(provider: string): void {
    const oauthUrl = this.getOAuthUrl(provider)
    window.location.href = oauthUrl
  }
}

export const authService = new AuthService()
export default authService