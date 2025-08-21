// page.tsx
"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, Save, Key, Upload, Trash2, Camera, AlertTriangle } from "lucide-react"
import { AuthenticatedLayout } from "@/components/authenticated-layout"
import { useAuth } from "@/hooks/useAuth"
import { apiService } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"
import { UserAvatar } from "@/components/user-avatar"
import { useLanguage } from "@/hooks/useLanguage"

export default function ProfilePage() {
  const { userInfo, refreshUserInfo } = useAuth()
  const { toast } = useToast()
  const { t } = useLanguage()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [profileData, setProfileData] = useState({
    fullName: "",
    phone: "",
    address: "",
    postalCode: "",
  })

  const [passwordData, setPasswordData] = useState({
    oldPWD: "",
    newPWD: "",
    confirmationPWD: "",
  })

  const [isLoading, setIsLoading] = useState(false)
  const [isPasswordLoading, setIsPasswordLoading] = useState(false)
  const [isUploadingPicture, setIsUploadingPicture] = useState(false)
  const [isDeletingPicture, setIsDeletingPicture] = useState(false)
  const [showSuccessMessage, setShowSuccessMessage] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [confirmDeletion, setConfirmDeletion] = useState(false)
  const [isDeletingAccount, setIsDeletingAccount] = useState(false)

  const validatePassword = (password: string) => {
    const validations = {
      length: password.length >= 8 && password.length <= 32,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      digit: /\d/.test(password),
      special: /[;,:?!.]/.test(password),
    }

    const isValid = Object.values(validations).every(Boolean)
    return { validations, isValid }
  }

  const [passwordValidation, setPasswordValidation] = useState({
    validations: {
      length: false,
      uppercase: false,
      lowercase: false,
      digit: false,
      special: false,
    },
    isValid: false,
  })

  useEffect(() => {
    if (userInfo) {
      setProfileData({
        fullName: userInfo.fullName !== "NOT DEFINED" ? userInfo.fullName || "" : "",
        phone: userInfo.PHONE1 !== "NOT DEFINED" ? userInfo.PHONE1 || "" : "",
        address: userInfo.END !== "NOT DEFINED" ? userInfo.END || "" : "",
        postalCode: userInfo.ENDCP !== "NOT DEFINED" ? userInfo.ENDCP || "" : "",
      })
    }
  }, [userInfo])

  if (!userInfo) {
    return (
        <AuthenticatedLayout>
          <div className="container mx-auto py-8 px-4 max-w-4xl">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
              <p>{t("loadingProfile")}</p>
            </div>
          </div>
        </AuthenticatedLayout>
    )
  }

  const displayName = userInfo.fullName !== "NOT DEFINED" ? userInfo.fullName : userInfo.UNAME
  const displayEmail = userInfo.email !== "NOT DEFINED" ? userInfo.email : `${userInfo.UNAME}@watchtower.pt`

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const attributes: Record<string, string> = {}

      if (profileData.fullName.trim()) {
        attributes.fullName = profileData.fullName.trim()
      }
      if (profileData.phone.trim()) {
        attributes.PHONE1 = profileData.phone.trim()
      }
      if (profileData.address.trim()) {
        attributes.END = profileData.address.trim()
      }
      if (profileData.postalCode.trim()) {
        attributes.ENDCP = profileData.postalCode.trim()
      }

      const result = await apiService.updateAccount(attributes)

      if (result.success) {
        setShowSuccessMessage(true)
        setTimeout(() => setShowSuccessMessage(false), 3000)
        // Refresh user info to get updated data
        await refreshUserInfo()
        toast({
          title: t("success"),
          description: t("profileUpdateSuccess"),
        })
      } else {
        throw new Error(result.error || t("failedToUpdateProfile"))
      }
    } catch (error) {
      toast({
        title: t("error"),
        description: error instanceof Error ? error.message : t("failedToUpdateProfile"),
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!passwordValidation.isValid) {
      toast({
        title: t("error"),
        description: t("passwordDoesNotMeetRequirements"),
        variant: "destructive",
      })
      return
    }

    if (passwordData.newPWD !== passwordData.confirmationPWD) {
      toast({
        title: t("error"),
        description: t("passwordAndConfirmationDoNotMatch"),
        variant: "destructive",
      })
      return
    }

    setIsPasswordLoading(true)

    try {
      const result = await apiService.changePassword(
          passwordData.oldPWD,
          passwordData.newPWD,
          passwordData.confirmationPWD,
      )

      if (result.success) {
        setPasswordData({ oldPWD: "", newPWD: "", confirmationPWD: "" })
        toast({
          title: t("success"),
          description: t("passwordChangeSuccess"),
        })
      } else {
        throw new Error(result.error || t("failedToChangePassword"))
      }
    } catch (error) {
      toast({
        title: t("error"),
        description: error instanceof Error ? error.message : t("failedToChangePassword"),
        variant: "destructive",
      })
    } finally {
      setIsPasswordLoading(false)
    }
  }

  const handleFileUpload = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast({
        title: t("error"),
        description: t("pleaseSelectImageFile"),
        variant: "destructive",
      })
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: t("error"),
        description: t("imageMustBeSmaller"),
        variant: "destructive",
      })
      return
    }

    setIsUploadingPicture(true)

    try {
      const result = await apiService.uploadProfilePicture(file)
      if (result.success) {
        toast({
          title: t("success"),
          description: t("profilePictureUploadSuccess"),
        })
        // Refresh user info to get updated profile picture URL
        await refreshUserInfo()
      } else {
        throw new Error(result.error || t("failedToUploadPicture"))
      }
    } catch (error) {
      toast({
        title: t("error"),
        description: error instanceof Error ? error.message : t("failedToUploadPicture"),
        variant: "destructive",
      })
    } finally {
      setIsUploadingPicture(false)
    }
  }

  const handleDeletePicture = async () => {
    setIsDeletingPicture(true)

    try {
      const result = await apiService.deleteProfilePicture()
      if (result.success) {
        toast({
          title: t("success"),
          description: t("profilePictureDeleteSuccess"),
        })
        // Refresh user info to remove profile picture URL
        await refreshUserInfo()
      } else {
        throw new Error(result.error || t("failedToDeletePicture"))
      }
    } catch (error) {
      toast({
        title: t("error"),
        description: error instanceof Error ? error.message : t("failedToDeletePicture"),
        variant: "destructive",
      })
    } finally {
      setIsDeletingPicture(false)
    }
  }

  const triggerFileInput = () => {
    fileInputRef.current?.click()
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFileUpload(file)
    }
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)

    const files = Array.from(e.dataTransfer.files)
    const imageFile = files.find((file) => file.type.startsWith("image/"))

    if (imageFile) {
      handleFileUpload(imageFile)
    } else if (files.length > 0) {
      toast({
        title: t("error"),
        description: t("pleaseDropImageFile"),
        variant: "destructive",
      })
    }
  }

  const handleAccountDeletion = async () => {
    setIsDeletingAccount(true)

    try {
      const result = await apiService.requestAccountRemoval()
      if (result.success) {
        toast({
          title: t("accountDeletionRequested"),
          description: t("accountDeletionSuccess"),
        })

        // Clear all authentication data immediately
        localStorage.removeItem("authToken")
        localStorage.removeItem("userRole")
        localStorage.removeItem("username")

        // Clear any other potential auth-related data
        localStorage.clear()

        // Force a page reload after a short delay to ensure clean state
        setTimeout(() => {
          window.location.href = "/login"
        }, 2000)
      } else {
        throw new Error(result.error || t("failedToDeleteAccount"))
      }
    } catch (error) {
      toast({
        title: t("error"),
        description: error instanceof Error ? error.message : t("failedToDeleteAccount"),
        variant: "destructive",
      })
    } finally {
      setIsDeletingAccount(false)
    }
  }

  return (
      <AuthenticatedLayout>
        <div className="container mx-auto py-8 px-4 max-w-4xl">
          <div className="mb-8">
            <div className="flex items-center gap-4 mb-4">
              <UserAvatar user={userInfo} size="lg" />
              <div>
                <h1 className="text-3xl font-bold text-green-900">{t("profileSettings")}</h1>
                <p className="text-muted-foreground">{t("manageAccountSettings")}</p>
              </div>
            </div>
          </div>

          {showSuccessMessage && (
              <div className="mb-6 p-4 bg-green-100 border border-green-200 rounded-lg text-green-800">
                ✅ {t("profileUpdateSuccess")}
              </div>
          )}

          <Tabs defaultValue="profile" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="profile">{t("profileInformation")}</TabsTrigger>
              <TabsTrigger value="picture">{t("profilePicture")}</TabsTrigger>
              <TabsTrigger value="security">{t("security")}</TabsTrigger>
              <TabsTrigger value="danger" className="text-red-600">
                {t("deleteAccount")}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="profile">
              <Card>
                <CardHeader>
                  <CardTitle className="text-green-900">{t("profileInformation")}</CardTitle>
                  <CardDescription>{t("updateProfileInfo")}</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleProfileUpdate} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="username">{t("username")}</Label>
                        <Input id="username" value={userInfo.UNAME} disabled className="bg-muted" />
                        <p className="text-xs text-muted-foreground">{t("usernameCannotBeChanged")}</p>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">{t("email")}</Label>
                        <Input id="email" type="email" value={displayEmail} disabled className="bg-muted" />
                        <p className="text-xs text-muted-foreground">{t("emailCannotBeChanged")}</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="fullName">{t("fullName")}</Label>
                      <Input
                          id="fullName"
                          value={profileData.fullName}
                          onChange={(e) => setProfileData({ ...profileData, fullName: e.target.value })}
                          placeholder={t("enterFullName")}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">{t("phone")}</Label>
                      <Input
                          id="phone"
                          value={profileData.phone}
                          onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                          placeholder={t("enterPhoneNumber")}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="address">{t("address")}</Label>
                      <Textarea
                          id="address"
                          value={profileData.address}
                          onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                          placeholder={t("enterAddress")}
                          rows={2}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="postalCode">{t("postalCode")}</Label>
                      <Input
                          id="postalCode"
                          value={profileData.postalCode}
                          onChange={(e) => setProfileData({ ...profileData, postalCode: e.target.value })}
                          placeholder={t("enterPostalCode")}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>{t("role")}</Label>
                        <Input value={userInfo.role} disabled className="bg-muted" />
                      </div>
                      <div className="space-y-2">
                        <Label>{t("accountStatus")}</Label>
                        <Input value={userInfo.state} disabled className="bg-muted" />
                      </div>
                    </div>

                    <Button
                        type="submit"
                        disabled={isLoading}
                        className="w-full md:w-auto bg-green-700 hover:bg-green-800"
                    >
                      {isLoading ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            {t("updating")}...
                          </>
                      ) : (
                          <>
                            <Save className="mr-2 h-4 w-4" />
                            {t("updateProfile")}
                          </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="picture">
              <Card>
                <CardHeader>
                  <CardTitle className="text-green-900">{t("profilePicture")}</CardTitle>
                  <CardDescription>{t("uploadProfilePicture")}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Current Profile Picture */}
                  <div className="flex items-center space-x-6">
                    <UserAvatar user={userInfo} size="xl" />
                    <div className="flex-1">
                      <h3 className="text-lg font-medium">{displayName}</h3>
                      <p className="text-sm text-gray-600">{displayEmail}</p>
                      {userInfo.profilePictureURL && userInfo.profilePictureURL !== "NOT DEFINED" && (
                          <p className="text-sm text-green-600 mt-2">{t("profilePictureLoaded")}</p>
                      )}
                    </div>
                  </div>

                  {/* Enhanced Upload Actions with Drag & Drop */}
                  <div className="space-y-4">
                    {/* Drag and Drop Area */}
                    <div
                        className={`border-2 border-dashed rounded-lg p-6 text-center transition-all duration-200 ${
                            isDragging
                                ? "border-green-500 bg-green-50 scale-105"
                                : "border-gray-300 hover:border-green-400 hover:bg-green-50"
                        } ${isUploadingPicture ? "opacity-50 pointer-events-none" : "cursor-pointer"}`}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        onClick={triggerFileInput}
                    >
                      {isUploadingPicture ? (
                          <div className="flex flex-col items-center">
                            <Loader2 className="h-8 w-8 animate-spin text-green-600 mb-2" />
                            <p className="text-gray-600">{t("uploadingYourPicture")}...</p>
                          </div>
                      ) : (
                          <div className="flex flex-col items-center">
                            <div className={`transition-transform duration-200 ${isDragging ? "scale-110" : ""}`}>
                              <Upload className="h-12 w-12 text-gray-400 mb-4" />
                            </div>
                            <h3 className="text-lg font-medium text-gray-900 mb-2">
                              {isDragging ? t("dropImageHere") : t("uploadProfilePicture")}
                            </h3>
                            <p className="text-gray-600 mb-4">
                              {isDragging
                                  ? t("releaseToUpload")
                                  : t("dragAndDropOrClick")}
                            </p>
                            <div className="text-sm text-gray-500 space-y-1">
                              <p>{t("supportedFormats")}</p>
                              <p>{t("maxSize")}</p>
                              <p>{t("recommendedSize")}</p>
                            </div>
                          </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-3">
                      <Button
                          onClick={triggerFileInput}
                          disabled={isUploadingPicture}
                          variant="outline"
                          className="border-green-600 text-green-600 hover:bg-green-50"
                      >
                        {isUploadingPicture ? (
                            <>
                              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                              {t("uploading")}...
                            </>
                        ) : (
                            <>
                              <Camera className="mr-2 h-4 w-4" />
                              {t("chooseFile")}
                            </>
                        )}
                      </Button>

                      {userInfo.profilePictureURL && userInfo.profilePictureURL !== "NOT DEFINED" && (
                          <Button onClick={handleDeletePicture} disabled={isDeletingPicture} variant="destructive">
                            {isDeletingPicture ? (
                                <>
                                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                  {t("deleting")}...
                                </>
                            ) : (
                                <>
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  {t("deletePicture")}
                                </>
                            )}
                          </Button>
                      )}
                    </div>

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileInputChange}
                        className="hidden"
                    />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="security">
              <Card>
                <CardHeader>
                  <CardTitle className="text-green-900">{t("changePassword")}</CardTitle>
                  <CardDescription>{t("updatePasswordSecurity")}</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handlePasswordChange} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="oldPassword">{t("currentPassword")}</Label>
                      <Input
                          id="oldPassword"
                          type="password"
                          value={passwordData.oldPWD}
                          onChange={(e) => setPasswordData({ ...passwordData, oldPWD: e.target.value })}
                          placeholder={t("enterCurrentPassword")}
                          required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="newPassword">{t("newPassword")}</Label>
                      <Input
                          id="newPassword"
                          type="password"
                          value={passwordData.newPWD}
                          onChange={(e) => {
                            const newPassword = e.target.value
                            setPasswordData({ ...passwordData, newPWD: newPassword })
                            setPasswordValidation(validatePassword(newPassword))
                          }}
                          placeholder={t("enterNewPassword")}
                          required
                      />

                      {/* Password Requirements */}
                      <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm font-medium text-gray-700 mb-2">{t("passwordRequirements")}:</p>
                        <div className="space-y-1 text-xs">
                          <div
                              className={`flex items-center gap-2 ${passwordValidation.validations.length ? "text-green-600" : "text-red-600"}`}
                          >
                            <span>{passwordValidation.validations.length ? "✓" : "✗"}</span>
                            <span>{t("passwordTooShort")}</span>
                          </div>
                          <div
                              className={`flex items-center gap-2 ${passwordValidation.validations.uppercase ? "text-green-600" : "text-red-600"}`}
                          >
                            <span>{passwordValidation.validations.uppercase ? "✓" : "✗"}</span>
                            <span>{t("passwordMissingUppercase")}</span>
                          </div>
                          <div
                              className={`flex items-center gap-2 ${passwordValidation.validations.lowercase ? "text-green-600" : "text-red-600"}`}
                          >
                            <span>{passwordValidation.validations.lowercase ? "✓" : "✗"}</span>
                            <span>{t("passwordMissingLowercase")}</span>
                          </div>
                          <div
                              className={`flex items-center gap-2 ${passwordValidation.validations.digit ? "text-green-600" : "text-red-600"}`}
                          >
                            <span>{passwordValidation.validations.digit ? "✓" : "✗"}</span>
                            <span>{t("passwordMissingDigit")}</span>
                          </div>
                          <div
                              className={`flex items-center gap-2 ${passwordValidation.validations.special ? "text-green-600" : "text-red-600"}`}
                          >
                            <span>{passwordValidation.validations.special ? "✓" : "✗"}</span>
                            <span>{t("passwordMissingSpecial")}</span>
                          </div>
                        </div>
                        {passwordValidation.isValid && (
                            <div className="mt-2 text-green-600 text-sm font-medium">✓ {t("passwordMeetsRequirements")}</div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">{t("confirmNewPassword")}</Label>
                      <Input
                          id="confirmPassword"
                          type="password"
                          value={passwordData.confirmationPWD}
                          onChange={(e) => setPasswordData({ ...passwordData, confirmationPWD: e.target.value })}
                          placeholder={t("confirmYourNewPassword")}
                          required
                      />
                    </div>

                    <Button
                        type="submit"
                        disabled={
                            isPasswordLoading ||
                            !passwordValidation.isValid ||
                            passwordData.newPWD !== passwordData.confirmationPWD
                        }
                        className="w-full md:w-auto bg-green-700 hover:bg-green-800"
                    >
                      {isPasswordLoading ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            {t("changing")}...
                          </>
                      ) : (
                          <>
                            <Key className="mr-2 h-4 w-4" />
                            {t("changePassword")}
                          </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="danger">
              <Card className="border-red-200">
                <CardHeader>
                  <CardTitle className="text-red-900 flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5" />
                    {t("deleteAccount")}
                  </CardTitle>
                  <CardDescription>{t("deleteAccountDesc")}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-red-800 text-sm">
                      <strong>⚠️ {t("deleteAccountWarning")}</strong>
                    </p>
                  </div>

                  <div className="flex items-center space-x-2">
                    <input
                        type="checkbox"
                        id="confirmDeletion"
                        checked={confirmDeletion}
                        onChange={(e) => setConfirmDeletion(e.target.checked)}
                        className="rounded border-gray-300"
                    />
                    <Label htmlFor="confirmDeletion" className="text-sm">
                      {t("deleteAccountConfirm")}
                    </Label>
                  </div>

                  <Button
                      onClick={handleAccountDeletion}
                      disabled={!confirmDeletion || isDeletingAccount}
                      variant="destructive"
                      className="bg-red-600 hover:bg-red-700"
                  >
                    {isDeletingAccount ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          {t("loading")}...
                        </>
                    ) : (
                        <>
                          <Trash2 className="mr-2 h-4 w-4" />
                          {t("deleteAccount")}
                        </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </AuthenticatedLayout>
  )
}