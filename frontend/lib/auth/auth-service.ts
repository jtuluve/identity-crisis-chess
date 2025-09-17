import Cookies from 'js-cookie'
import axios from 'axios'
import type { LoginRequest, RegisterRequest, AuthResponse, User } from './types'

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'
const ACCESS_TOKEN_KEY = 'access_token'
const REFRESH_TOKEN_KEY = 'refresh_token'
const USER_KEY = 'user'

class AuthService {
  private apiUrl = `${API_BASE_URL}/auth`

  // Token management
  getAccessToken(): string | null {
    return Cookies.get(ACCESS_TOKEN_KEY) || null
  }

  getRefreshToken(): string | null {
    return Cookies.get(REFRESH_TOKEN_KEY) || null
  }

  setTokens(accessToken: string, refreshToken: string): void {
    Cookies.set(ACCESS_TOKEN_KEY, accessToken, { 
      expires: 1 / 96, // 15 minutes (1/96 of a day)
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict'
    })
    Cookies.set(REFRESH_TOKEN_KEY, refreshToken, { 
      expires: 7, // 7 days
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict'
    })
  }

  removeTokens(): void {
    Cookies.remove(ACCESS_TOKEN_KEY)
    Cookies.remove(REFRESH_TOKEN_KEY)
    Cookies.remove(USER_KEY)
  }

  // User management
  getUser(): User | null {
    const userData = Cookies.get(USER_KEY)
    return userData ? JSON.parse(userData) : null
  }

  setUser(user: User): void {
    Cookies.set(USER_KEY, JSON.stringify(user), { 
      expires: 7,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict'
    })
  }

  // Auth API calls
  async login(credentials: LoginRequest): Promise<AuthResponse> {
    try {
      const response = await axios.post<AuthResponse>(`${this.apiUrl}/login`, credentials)
      const { user, accessToken, refreshToken } = response.data
      
      this.setTokens(accessToken, refreshToken)
      this.setUser(user)
      
      return response.data
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message)
      }
      throw new Error('Login failed. Please check your credentials.')
    }
  }

  async register(data: RegisterRequest): Promise<AuthResponse> {
    try {
      const response = await axios.post<AuthResponse>(`${this.apiUrl}/register`, data)
      const { user, accessToken, refreshToken } = response.data
      
      this.setTokens(accessToken, refreshToken)
      this.setUser(user)
      
      return response.data
    } catch (error: any) {
      if (error.response?.data?.message) {
        throw new Error(error.response.data.message)
      }
      throw new Error('Registration failed. Please try again.')
    }
  }

  async refreshAccessToken(): Promise<string> {
    const refreshToken = this.getRefreshToken()
    if (!refreshToken) {
      throw new Error('No refresh token available')
    }

    try {
      const response = await axios.post<{ accessToken: string; refreshToken: string }>(
        `${this.apiUrl}/refresh`,
        { refreshToken }
      )
      
      const { accessToken: newAccessToken, refreshToken: newRefreshToken } = response.data
      this.setTokens(newAccessToken, newRefreshToken)
      
      return newAccessToken
    } catch (error) {
      this.removeTokens()
      throw new Error('Session expired. Please log in again.')
    }
  }

  async getCurrentUser(): Promise<User> {
    const token = this.getAccessToken()
    if (!token) {
      throw new Error('No access token available')
    }

    try {
      const response = await axios.get<{ user: User }>(`${this.apiUrl}/me`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })
      
      this.setUser(response.data.user)
      return response.data.user
    } catch (error) {
      // If token is invalid, try to refresh
      try {
        await this.refreshAccessToken()
        return await this.getCurrentUser()
      } catch (refreshError) {
        this.removeTokens()
        throw new Error('Session expired. Please log in again.')
      }
    }
  }

  logout(): void {
    this.removeTokens()
  }

  isAuthenticated(): boolean {
    return !!this.getAccessToken()
  }
}

export const authService = new AuthService()
