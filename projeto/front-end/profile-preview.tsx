"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, Save, Key, ArrowLeft, User, ChevronDown, Settings, LogOut } from "lucide-react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import Image from "next/image"
import Link from "next/link"

interface UserProfile {
  username: string
  email: string
  fullName: string
  phone?: string
  address?: string
  bio?: string
  website?: string
}

// Mock user data for preview
const mockUser = {
  username: "joao_silva",
  email: "joao_silva@watchtower.pt",
  fullName: "João Silva",
  avatar: "/placeholder.svg?height=32&width=32",
}

function UserDropdown() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="flex items-center gap-2 px-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={mockUser.avatar || "/placeholder.svg"} alt={mockUser.fullName} />
            <AvatarFallback>{mockUser.fullName.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          <span className="hidden md:inline-block">{mockUser.fullName}</span>
          <ChevronDown className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <div className="flex items-center justify-start gap-2 p-2">
          <Avatar className="h-8 w-8">
            <AvatarImage src={mockUser.avatar || "/placeholder.svg"} alt={mockUser.fullName} />
            <AvatarFallback>{mockUser.fullName.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col space-y-1 leading-none">
            <p className="font-medium">{mockUser.fullName}</p>
            <p className="text-xs text-muted-foreground">{mockUser.email}</p>
          </div>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="bg-green-50">
          <User className="mr-2 h-4 w-4" />
          Profile (Current Page)
        </DropdownMenuItem>
        <DropdownMenuItem>
          <Settings className="mr-2 h-4 w-4" />
          Dashboard
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="text-red-600">
          <LogOut className="mr-2 h-4 w-4" />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function AppHeader() {
  return (
    <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center space-x-3">
          <Image
            src="/placeholder.svg?height=40&width=40"
            alt="Watch Tower Logo"
            width={40}
            height={40}
            className="rounded-lg bg-green-100"
          />
          <h1 className="text-2xl font-bold text-green-800">Watch Tower</h1>
        </Link>

        <div className="flex items-center space-x-4">
          <UserDropdown />
        </div>
      </div>
    </header>
  )
}

export default function ProfilePreview() {
  const [profile, setProfile] = useState<UserProfile>({
    username: "joao_silva",
    email: "joao_silva@watchtower.pt",
    fullName: "João Silva",
    phone: "+351 912 345 678",
    address: "Rua das Flores, 123\n1200-001 Lisboa, Portugal",
    bio: "Regular user focused on forest fire prevention and monitoring. Passionate about protecting Portugal's natural heritage and contributing to early wildfire detection efforts in the Lisbon region.",
    website: "https://joaosilva.pt",
  })

  const [passwordData, setPasswordData] = useState({
    oldPWD: "",
    newPWD: "",
    confirmationPWD: "",
  })

  const [isLoading, setIsLoading] = useState(false)
  const [isPasswordLoading, setIsPasswordLoading] = useState(false)
  const [showSuccessMessage, setShowSuccessMessage] = useState(false)

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    // Simulate API call
    setTimeout(() => {
      setIsLoading(false)
      setShowSuccessMessage(true)
      setTimeout(() => setShowSuccessMessage(false), 3000)
    }, 1500)
  }

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()

    if (passwordData.newPWD !== passwordData.confirmationPWD) {
      alert("New password and confirmation don't match.")
      return
    }

    setIsPasswordLoading(true)

    // Simulate API call
    setTimeout(() => {
      setIsPasswordLoading(false)
      setPasswordData({ oldPWD: "", newPWD: "", confirmationPWD: "" })
      alert("Password changed successfully!")
    }, 1500)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50">
      <AppHeader />

      <div className="container mx-auto py-8 px-4 max-w-4xl">
        <div className="mb-8 flex items-center space-x-4">
          <Link href="/" className="flex items-center text-green-700 hover:text-green-900 transition-colors">
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to Home
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-green-900">Profile Settings</h1>
          <p className="text-muted-foreground">Manage your Watch Tower account settings and preferences.</p>
        </div>

        {showSuccessMessage && (
          <div className="mb-6 p-4 bg-green-100 border border-green-200 rounded-lg text-green-800">
            ✅ Profile updated successfully!
          </div>
        )}

        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="profile">Profile Information</TabsTrigger>
            <TabsTrigger value="security">Security</TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <Card>
              <CardHeader>
                <CardTitle className="text-green-900">Profile Information</CardTitle>
                <CardDescription>Update your personal information and preferences for Watch Tower.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleProfileUpdate} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="username">Username</Label>
                      <Input id="username" value={profile.username} disabled className="bg-muted" />
                      <p className="text-xs text-muted-foreground">Username cannot be changed</p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input id="email" type="email" value={profile.email} disabled className="bg-muted" />
                      <p className="text-xs text-muted-foreground">Email cannot be changed</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input
                      id="fullName"
                      value={profile.fullName}
                      onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                      placeholder="Enter your full name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      value={profile.phone}
                      onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                      placeholder="Enter your phone number (e.g., +351 xxx xxx xxx)"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="website">Website</Label>
                    <Input
                      id="website"
                      type="url"
                      value={profile.website}
                      onChange={(e) => setProfile({ ...profile, website: e.target.value })}
                      placeholder="https://your-website.com"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Textarea
                      id="address"
                      value={profile.address}
                      onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                      placeholder="Enter your address in Portugal"
                      rows={2}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bio">Bio</Label>
                    <Textarea
                      id="bio"
                      value={profile.bio}
                      onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                      placeholder="Tell us about your role in forest fire prevention"
                      rows={4}
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full md:w-auto bg-green-700 hover:bg-green-800"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Updating...
                      </>
                    ) : (
                      <>
                        <Save className="mr-2 h-4 w-4" />
                        Update Profile
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="security">
            <Card>
              <CardHeader>
                <CardTitle className="text-green-900">Change Password</CardTitle>
                <CardDescription>Update your password to keep your Watch Tower account secure.</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handlePasswordChange} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="oldPassword">Current Password</Label>
                    <Input
                      id="oldPassword"
                      type="password"
                      value={passwordData.oldPWD}
                      onChange={(e) => setPasswordData({ ...passwordData, oldPWD: e.target.value })}
                      placeholder="Enter your current password"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="newPassword">New Password</Label>
                    <Input
                      id="newPassword"
                      type="password"
                      value={passwordData.newPWD}
                      onChange={(e) => setPasswordData({ ...passwordData, newPWD: e.target.value })}
                      placeholder="Enter your new password"
                      required
                    />
                    <p className="text-xs text-muted-foreground">
                      Password must be 8-32 characters with uppercase, lowercase, number, and special character.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Confirm New Password</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      value={passwordData.confirmationPWD}
                      onChange={(e) => setPasswordData({ ...passwordData, confirmationPWD: e.target.value })}
                      placeholder="Confirm your new password"
                      required
                    />
                  </div>

                  <Button
                    type="submit"
                    disabled={isPasswordLoading}
                    className="w-full md:w-auto bg-green-700 hover:bg-green-800"
                  >
                    {isPasswordLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Changing...
                      </>
                    ) : (
                      <>
                        <Key className="mr-2 h-4 w-4" />
                        Change Password
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
