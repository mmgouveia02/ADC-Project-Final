"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { UserDropdown } from "./user-dropdown"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { apiService, type UserInfo, type Notification } from "@/lib/api"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Bell, Loader2, Inbox } from "lucide-react"
import { Badge } from "@/components/ui/badge"

// --- Helper function to format timestamps ---
function timeAgo(timestamp: number): string {
  const now = Date.now()
  const seconds = Math.floor((now - timestamp) / 1000)

  let interval = seconds / 31536000
  if (interval > 1) return Math.floor(interval) + " years ago"
  interval = seconds / 2592000
  if (interval > 1) return Math.floor(interval) + " months ago"
  interval = seconds / 86400
  if (interval > 1) return Math.floor(interval) + " days ago"
  interval = seconds / 3600
  if (interval > 1) return Math.floor(interval) + " hours ago"
  interval = seconds / 60
  if (interval > 1) return Math.floor(interval) + " minutes ago"
  return Math.floor(seconds) + " seconds ago"
}

// --- NEW: NotificationBell Component ---
function NotificationBell({ userInfo }: { userInfo: UserInfo }) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isLoading, setIsLoading] = useState(true)

  const unreadCount = notifications.filter((n) => !n.read).length

  useEffect(() => {
    const fetchNotifications = async () => {
      setIsLoading(true)
      const response = await apiService.getNotifications()
      if (response.success && response.data) {
        setNotifications(response.data)
      } else {
        console.error("Failed to fetch notifications:", response.error)
      }
      setIsLoading(false)
    }

    // Fetch initially
    fetchNotifications()
    // And then poll every 60 seconds
    const intervalId = setInterval(fetchNotifications, 60000)

    return () => clearInterval(intervalId)
  }, [])

  const handleMarkAsRead = async (notificationId: number) => {
    // Mark as read locally for immediate UI update
    setNotifications((prev) =>
        prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n)),
    )
    // Send request to the server
    await apiService.markNotificationAsRead(notificationId)
  }

  return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="relative">
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
                <Badge
                    variant="destructive"
                    className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-1 text-xs"
                >
                  {unreadCount}
                </Badge>
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-80">
          <DropdownMenuLabel>Notifications</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {isLoading ? (
              <div className="flex items-center justify-center p-4">
                <Loader2 className="h-5 w-5 animate-spin" />
              </div>
          ) : notifications.length > 0 ? (
              <div className="max-h-96 overflow-y-auto">
                {notifications.map((notification) => (
                    <DropdownMenuItem
                        key={notification.id}
                        className={`flex items-start gap-3 p-3 ${!notification.read ? "bg-blue-50" : ""}`}
                        onClick={() => !notification.read && handleMarkAsRead(notification.id)}
                    >
                      {!notification.read && <div className="h-2 w-2 rounded-full bg-blue-500 mt-1.5 flex-shrink-0" />}
                      <div className={`flex-1 ${notification.read ? "ml-5" : ""}`}>
                        <p className="font-semibold text-sm">{notification.title}</p>
                        <p className="text-sm text-gray-600">{notification.message}</p>
                        <p className="text-xs text-gray-400 mt-1">{timeAgo(notification.timestamp)}</p>
                      </div>
                    </DropdownMenuItem>
                ))}
              </div>
          ) : (
              <div className="flex flex-col items-center justify-center text-center text-gray-500 p-6">
                <Inbox className="h-10 w-10 mb-2" />
                <p className="font-medium">No new notifications</p>
                <p className="text-sm">You're all caught up!</p>
              </div>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
  )
}

// --- Updated AppHeader Component ---
export function AppHeader({ userInfo, showUserDropdown = true, additionalHeaderContent }: AppHeaderProps) {
  const router = useRouter()

  const handleLogout = () => {
    // Clear authentication token
    localStorage.removeItem("authToken")
    localStorage.removeItem("userRole")
    localStorage.removeItem("username")
    // Redirect to login page
    router.push("/login")
  }

  return (
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-3">
            <Image src="/logo.png" alt="Watch Tower Logo" width={40} height={40} className="rounded-lg" />
            <h1 className="text-2xl font-bold text-green-800">Watch Tower</h1>
          </Link>

          <div className="flex items-center space-x-2">
            {additionalHeaderContent}
            {showUserDropdown && userInfo && (
                <>
                  <NotificationBell userInfo={userInfo} />
                  <UserDropdown userInfo={userInfo} onLogout={handleLogout} />
                </>
            )}
          </div>
        </div>
      </header>
  )
}