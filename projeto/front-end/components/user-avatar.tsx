"use client"

import { useState } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn } from "@/lib/utils"
import type { UserInfo } from "@/lib/api"

interface UserAvatarProps {
  user: UserInfo | { name?: string | number } | null | undefined
  size?: "xs" | "sm" | "md" | "lg" | "xl"
  className?: string
  showDownloadIndicator?: boolean
}

const sizeClasses = {
  xs: "h-6 w-6",
  sm: "h-8 w-8",
  md: "h-12 w-12",
  lg: "h-16 w-16",
  xl: "h-24 w-24",
}

const fallbackTextSizes = {
  xs: "text-xs",
  sm: "text-sm",
  md: "text-base",
  lg: "text-lg",
  xl: "text-2xl",
}

export function UserAvatar({ user, size = "md", className, showDownloadIndicator = false }: UserAvatarProps) {
  const [imageError, setImageError] = useState(false)

  // Handle null/undefined user
  if (!user) {
    return (
      <Avatar className={cn(sizeClasses[size], className)}>
        <AvatarFallback className={fallbackTextSizes[size]}>?</AvatarFallback>
      </Avatar>
    )
  }

  // Handle different user object structures
  let displayName: string
  let profilePictureUrl: string | null = null

  if ("UNAME" in user && "fullName" in user) {
    // Full UserInfo object
    const userInfo = user as UserInfo
    displayName = userInfo.fullName !== "NOT DEFINED" ? userInfo.fullName : userInfo.UNAME
    profilePictureUrl = getProfilePictureUrl(userInfo.profilePictureURL)
  } else if ("name" in user && user.name) {
    // Simple user object with just name
    displayName = String(user.name)
  } else {
    // Fallback for unknown structure
    displayName = "Unknown"
  }

  // Enhanced profile picture URL handling
  function getProfilePictureUrl(url?: string): string | null {
    if (!url || url === "NOT DEFINED") return null

    // Check if it's a blob URL or data URL
    if (url.startsWith("blob:") || url.startsWith("data:")) {
      return url
    }

    // Check if it's a direct image URL
    if (url.match(/\.(jpg|jpeg|png|gif|webp)(\?.*)?$/i)) {
      return url
    }

    // Check if it's a Google Cloud Storage or similar URL
    if (url.includes("googleapis.com") || url.includes("storage.cloud.google.com")) {
      return url
    }

    // If it's an HTTP/HTTPS URL, try to use it
    if (url.startsWith("http://") || url.startsWith("https://")) {
      return url
    }

    return null
  }

  const handleImageError = () => {
    console.log("Failed to load profile image:", profilePictureUrl)
    setImageError(true)
  }

  // Ensure displayName is a string and has at least one character
  const fallbackText =
    displayName && typeof displayName === "string" && displayName.length > 0 ? displayName.charAt(0).toUpperCase() : "?"

  return (
    <Avatar className={cn(sizeClasses[size], className)}>
      {profilePictureUrl && !imageError ? (
        <AvatarImage
          src={profilePictureUrl || "/placeholder.svg"}
          alt={displayName || "User"}
          onError={handleImageError}
          className="object-cover"
        />
      ) : null}
      <AvatarFallback className={fallbackTextSizes[size]}>{fallbackText}</AvatarFallback>
    </Avatar>
  )
}
