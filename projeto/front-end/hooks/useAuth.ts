"use client"

import { useState, useEffect } from "react"
import { apiService, type UserInfo } from "@/lib/api"

export function useAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [userRole, setUserRole] = useState<string | null>(null)
  const [username, setUsername] = useState<string | null>(null)
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check authentication status on mount
    const checkAuth = async () => {
      // apiService.isAuthenticated() now internally checks for token expiration
      const authenticated = apiService.isAuthenticated()
      const role = apiService.getUserRole()
      const user = apiService.getUsername()

      setIsAuthenticated(authenticated)
      setUserRole(role)
      setUsername(user)

      // If authenticated, fetch user info
      if (authenticated) {
        const result = await apiService.getUserInfo()
        if (result.success && result.data) {
          setUserInfo(result.data)
        } else {
          // If fetching user info fails (e.g., due to server-side token invalidation),
          // treat as unauthenticated.
          setIsAuthenticated(false)
          setUserRole(null)
          setUsername(null)
          setUserInfo(null)
          // Optionally, clear token from local storage if not already done by apiService
          localStorage.removeItem("authToken")
          localStorage.removeItem("userRole")
          localStorage.removeItem("username")
        }
      }

      setIsLoading(false)
    }

    checkAuth()
  }, [])

  const login = async (uName: string, password: string) => {
    setIsLoading(true)
    const result = await apiService.login({ uName, password })

    if (result.success && result.data) {
      setIsAuthenticated(true)
      // User role and username will be set after fetching userInfo
      // For immediate display, you might decode the token here if needed
      // For now, rely on userInfo fetch
      const userInfoResult = await apiService.getUserInfo()
      if (userInfoResult.success && userInfoResult.data) {
        setUserInfo(userInfoResult.data)
        setUserRole(userInfoResult.data.role)
        setUsername(userInfoResult.data.UNAME)
      } else {
        // If user info fetch fails after login, something is wrong.
        // Treat as unauthenticated.
        setIsAuthenticated(false)
        setUserRole(null)
        setUsername(null)
        setUserInfo(null)
        localStorage.removeItem("authToken")
        localStorage.removeItem("userRole")
        localStorage.removeItem("username")
      }
    }

    setIsLoading(false)
    return result
  }

  const logout = async () => {
    setIsLoading(true)
    const result = await apiService.logout()

    if (result.success) {
      setIsAuthenticated(false)
      setUserRole(null)
      setUsername(null)
      setUserInfo(null)
    }

    setIsLoading(false)
    return result
  }

  const refreshUserInfo = async () => {
    if (isAuthenticated) {
      const result = await apiService.getUserInfo()
      if (result.success && result.data) {
        setUserInfo(result.data)
        setUserRole(result.data.role)
        setUsername(result.data.UNAME)
      } else {
        // If refresh fails, token might be invalid or expired on server
        setIsAuthenticated(false)
        setUserRole(null)
        setUsername(null)
        setUserInfo(null)
        localStorage.removeItem("authToken")
        localStorage.removeItem("userRole")
        localStorage.removeItem("username")
      }
      return result
    }
    return { success: false, error: "Not authenticated" }
  }

  return {
    isAuthenticated,
    userRole,
    username,
    userInfo,
    isLoading,
    login,
    logout,
    refreshUserInfo,
  }
}
