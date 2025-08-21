"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Mail, Lock, User, Phone, Shield, Eye, EyeOff } from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { apiService } from "@/lib/api"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { LanguageSwitcher } from "@/components/language-switcher"
import { useLanguage } from "@/hooks/useLanguage"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Check, ChevronDown } from "lucide-react"

export default function LoginPage() {
  const [authMode, setAuthMode] = useState<"login" | "register">("login")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [registerType, setRegisterType] = useState<"RU" | "ADLU" | "PO">("RU")
  const [passwordConfirmation, setPasswordConfirmation] = useState("")
  const [password, setPassword] = useState("")
  const [partnerModalOpen, setPartnerModalOpen] = useState(false)
  const [selectedPartner, setSelectedPartner] = useState("")
  const [partners, setPartners] = useState<string[]>([])
  const [partnerSearchQuery, setPartnerSearchQuery] = useState("")
  const [isLoadingPartners, setIsLoadingPartners] = useState(false)

  const { isAuthenticated, login } = useAuth()
  const { t } = useLanguage()
  const router = useRouter()

  const validatePassword = (password: string) => {
    const validations = {
      length: password.length >= 8 && password.length <= 32,
      uppercase: /[A-Z]/.test(password),
      lowercase: /[a-z]/.test(password),
      digit: /\d/.test(password),
      special: /[;,:?!.$]/.test(password),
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

  // Redirect to home if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      router.push("/home")
    }
  }, [isAuthenticated, router])

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)
    setMessage(null)

    const formData = new FormData(e.currentTarget)
    const username = formData.get("username") as string
    const password = formData.get("password") as string

    const result = await login(username, password)

    if (result.success) {
      setMessage({ type: "success", text: t("loginSuccessful") })
      setTimeout(() => router.push("/home"), 1500)
    } else {
      setMessage({ type: "error", text: result.error || t("loginFailed") })
    }

    setIsSubmitting(false)
  }

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)
    setMessage(null)

    // Check password confirmation
    if (password !== passwordConfirmation) {
      setMessage({ type: "error", text: t("passwordsDoNotMatch") })
      setIsSubmitting(false)
      return
    }

    if (!passwordValidation.isValid) {
      setMessage({ type: "error", text: t("passwordRequirements") })
      setIsSubmitting(false)
      return
    }

    const formData = new FormData(e.currentTarget)
    const userData = {
      uName: formData.get("username") as string,
      email: formData.get("email") as string,
      PWD: password,
      fullName: (formData.get("fullName") as string) || undefined,
      partner: (formData.get("partner") as string) || undefined,
      phone: (formData.get("phone") as string) || undefined,
    }

    let result
    switch (registerType) {
      case "RU":
        result = await apiService.registerRU(userData)
        break
      case "ADLU":
        result = await apiService.registerADLU(userData)
        break
      case "PO":
        result = await apiService.registerPO(userData)
        break
    }

    if (result.success) {
      setMessage({ type: "success", text: t("registrationSuccessful") })
      setAuthMode("login")
      // Reset form
      setPassword("")
      setPasswordConfirmation("")
    } else {
      setMessage({ type: "error", text: result.error || t("registrationFailed") })
    }

    setIsSubmitting(false)
  }

  useEffect(() => {
    if (partnerModalOpen && registerType === "PO") {
      loadPartners()
    }
  }, [partnerModalOpen, registerType])

  const loadPartners = async (searchQuery?: string) => {
    setIsLoadingPartners(true)
    const result = await apiService.searchPartners(searchQuery)
    if (result.success && result.data) {
      setPartners(result.data)
    } else {
      console.error("Failed to load partners:", result.error)
      setPartners([])
    }
    setIsLoadingPartners(false)
  }

  const handlePartnerSearch = (query: string) => {
    setPartnerSearchQuery(query)
    if (query.trim()) {
      loadPartners(query)
    } else {
      loadPartners()
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center space-x-3 hover:opacity-80 transition-opacity">
            <ArrowLeft className="h-5 w-5 text-green-700" />
            <Image src="/logo.png" alt="Watch Tower Logo" width={32} height={32} className="rounded-lg" />
            <span className="text-xl font-bold text-green-800">Watch Tower</span>
          </Link>
          <LanguageSwitcher />
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="max-w-md mx-auto">
          {/* Logo and Title */}
          <div className="text-center mb-8">
            <div className="flex justify-center mb-6">
              <Image src="/logo.png" alt="Watch Tower Logo" width={80} height={80} className="rounded-2xl shadow-lg" />
            </div>
            <h1 className="text-3xl font-bold text-green-900 mb-2">{t("welcomeTitle")}</h1>
            <p className="text-gray-600">{authMode === "login" ? t("enterCredentials") : t("createYourAccount")}</p>
          </div>

          {/* Auth Card */}
          <Card className="shadow-xl border-0 bg-white">
            <CardHeader className="space-y-1 pb-4">
              <Tabs value={authMode} onValueChange={(value) => setAuthMode(value as "login" | "register")}>
                <TabsList className="grid w-full grid-cols-2 mb-6">
                  <TabsTrigger
                    value="login"
                    className="data-[state=active]:bg-green-600 data-[state=active]:text-white"
                  >
                    {t("signIn")}
                  </TabsTrigger>
                  <TabsTrigger
                    value="register"
                    className="data-[state=active]:bg-green-600 data-[state=active]:text-white"
                  >
                    {t("register")}
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="login" className="space-y-4">
                  <div className="text-center mb-4">
                    <CardTitle className="text-2xl text-green-900">{t("signIn")}</CardTitle>
                    <CardDescription>{t("enterCredentials")}</CardDescription>
                  </div>

                  <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="login-username">{t("username")}</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="login-username"
                          name="username"
                          placeholder={t("username")}
                          className="pl-10 h-11"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="login-password">{t("password")}</Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="login-password"
                          name="password"
                          type={showPassword ? "text" : "password"}
                          placeholder={t("password")}
                          className="pl-10 pr-10 h-11"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                        >
                          {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>

                    <Button
                      type="submit"
                      className="w-full h-11 bg-green-700 hover:bg-green-800 text-white font-medium"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <div className="flex items-center space-x-2">
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          <span>{t("signingIn")}</span>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2">
                          <Shield className="h-4 w-4" />
                          <span>{t("signIn")}</span>
                        </div>
                      )}
                    </Button>
                  </form>
                </TabsContent>

                <TabsContent value="register" className="space-y-4">
                  <div className="text-center mb-4">
                    <CardTitle className="text-2xl text-green-900">{t("createAccount")}</CardTitle>
                    <CardDescription>{t("createYourAccount")}</CardDescription>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label>{t("accountType")}</Label>
                      <Select
                        value={registerType}
                        onValueChange={(value) => setRegisterType(value as "RU" | "ADLU" | "PO")}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={t("selectAccountType")} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="RU">{t("regularUser")}</SelectItem>
                          <SelectItem value="ADLU">{t("adherentLandowner")}</SelectItem>
                          <SelectItem value="PO">{t("partnerOperator")}</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Account Type Description */}
                    {registerType === "RU" && (
                      <div className="p-3 bg-green-50 rounded-lg">
                        <h4 className="font-medium text-green-900">{t("regularUser")}</h4>
                        <p className="text-sm text-green-700">{t("regularUserDesc")}</p>
                      </div>
                    )}
                    {registerType === "ADLU" && (
                      <div className="p-3 bg-lime-50 rounded-lg">
                        <h4 className="font-medium text-lime-900">{t("adherentLandowner")}</h4>
                        <p className="text-sm text-lime-700">{t("adherentLandownerDesc")}</p>
                      </div>
                    )}
                    {registerType === "PO" && (
                      <div className="p-3 bg-orange-50 rounded-lg">
                        <h4 className="font-medium text-orange-900">{t("partnerOperator")}</h4>
                        <p className="text-sm text-orange-700">{t("partnerOperatorDesc")}</p>
                      </div>
                    )}

                    <form onSubmit={handleRegister} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="register-username">{t("username")}</Label>
                        <div className="relative">
                          <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                          <Input
                            id="register-username"
                            name="username"
                            placeholder={t("username")}
                            className="pl-10 h-11"
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="register-email">{t("email")}</Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                          <Input
                            id="register-email"
                            name="email"
                            type="email"
                            placeholder={t("email")}
                            className="pl-10 h-11"
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="register-password">{t("password")}</Label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                          <Input
                            id="register-password"
                            name="password"
                            type={showPassword ? "text" : "password"}
                            placeholder={t("password")}
                            className="pl-10 pr-10 h-11"
                            value={password}
                            onChange={(e) => {
                              const newPassword = e.target.value
                              setPassword(newPassword)
                              setPasswordValidation(validatePassword(newPassword))
                            }}
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                          >
                            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>

                        {/* Password Requirements */}
                        {password && (
                          <div className="mt-2 p-3 bg-gray-50 rounded-lg">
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
                              <div className="mt-2 text-green-600 text-sm font-medium">✓ {t("passwordValid")}</div>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="register-confirm-password">{t("confirmPassword")}</Label>
                        <div className="relative">
                          <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                          <Input
                            id="register-confirm-password"
                            name="confirmPassword"
                            type={showConfirmPassword ? "text" : "password"}
                            placeholder={t("confirmPassword")}
                            className="pl-10 pr-10 h-11"
                            value={passwordConfirmation}
                            onChange={(e) => setPasswordConfirmation(e.target.value)}
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                          >
                            {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        </div>
                        {password && passwordConfirmation && password !== passwordConfirmation && (
                          <p className="text-sm text-red-600">{t("passwordsDoNotMatch")}</p>
                        )}
                      </div>

                      {/* Conditional fields based on registration type */}
                      {registerType === "PO" && (
                        <>
                          <div className="space-y-2">
                            <Label htmlFor="register-fullName">{t("fullName")} *</Label>
                            <Input
                              id="register-fullName"
                              name="fullName"
                              placeholder={t("fullName")}
                              className="h-11"
                              required
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="register-partner">{t("partnerOrganization")} *</Label>
                            <Dialog open={partnerModalOpen} onOpenChange={setPartnerModalOpen}>
                              <DialogTrigger asChild>
                                <button
                                  type="button"
                                  className="w-full h-11 px-3 py-2 text-left border border-input bg-background hover:bg-accent hover:text-accent-foreground rounded-md flex items-center justify-between"
                                >
                                  <span className={selectedPartner ? "text-foreground" : "text-muted-foreground"}>
                                    {selectedPartner || t("partnerOrganization")}
                                  </span>
                                  <ChevronDown className="h-4 w-4 opacity-50" />
                                </button>
                              </DialogTrigger>
                              <DialogContent className="sm:max-w-[425px]">
                                <DialogHeader>
                                  <DialogTitle>
                                    {t("selectPartnerOrganization") || "Select Partner Organization"}
                                  </DialogTitle>
                                </DialogHeader>
                                <Command>
                                  <CommandInput
                                    placeholder={t("searchPartners")}
                                    value={partnerSearchQuery}
                                    onValueChange={handlePartnerSearch}
                                    className="pl-4"
                                  />
                                  <CommandList>
                                    {isLoadingPartners ? (
                                      <div className="flex items-center justify-center p-4">
                                        <div className="w-4 h-4 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
                                        <span className="ml-2 text-sm text-gray-600">Loading partners...</span>
                                      </div>
                                    ) : (
                                      <>
                                        <CommandEmpty>{t("noPartnersFound")}</CommandEmpty>
                                        <CommandGroup>
                                          {partners.map((partnerName, index) => (
                                            <CommandItem
                                              key={`${partnerName}-${index}`}
                                              value={partnerName}
                                              onSelect={() => {
                                                setSelectedPartner(partnerName)
                                                setPartnerModalOpen(false)
                                              }}
                                            >
                                              <div className="flex flex-col">
                                                <span className="font-medium">{partnerName}</span>
                                              </div>
                                              <Check
                                                className={`ml-auto h-4 w-4 ${
                                                  selectedPartner === partnerName ? "opacity-100" : "opacity-0"
                                                }`}
                                              />
                                            </CommandItem>
                                          ))}
                                        </CommandGroup>
                                      </>
                                    )}
                                  </CommandList>
                                </Command>
                              </DialogContent>
                            </Dialog>
                            <input type="hidden" name="partner" value={selectedPartner} />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="register-phone">{t("phone")} *</Label>
                            <div className="relative">
                              <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                              <Input
                                id="register-phone"
                                name="phone"
                                type="tel"
                                placeholder="+351 xxx xxx xxx"
                                className="pl-10 h-11"
                                required
                              />
                            </div>
                          </div>
                        </>
                      )}

                      <Button
                        type="submit"
                        className={`w-full h-11 font-medium ${
                          registerType === "RU"
                            ? "bg-green-700 hover:bg-green-800"
                            : registerType === "ADLU"
                              ? "bg-lime-700 hover:bg-lime-800"
                              : "bg-orange-700 hover:bg-orange-800"
                        } text-white`}
                        disabled={
                          isSubmitting ||
                          (password && passwordConfirmation && password !== passwordConfirmation) ||
                          (password && !passwordValidation.isValid)
                        }
                      >
                        {isSubmitting ? (
                          <div className="flex items-center space-x-2">
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>
                              {t("creatingAccount")} {registerType}...
                            </span>
                          </div>
                        ) : (
                          <div className="flex items-center space-x-2">
                            <User className="h-4 w-4" />
                            <span>
                              {t("createAccount")} {registerType}
                            </span>
                          </div>
                        )}
                      </Button>
                    </form>
                  </div>
                </TabsContent>
              </Tabs>

              {message && (
                <div
                  className={`mt-4 p-3 rounded-lg text-center text-sm font-medium ${
                    message.type === "success"
                      ? "bg-green-100 text-green-800 border border-green-200"
                      : "bg-red-100 text-red-800 border border-red-200"
                  }`}
                >
                  {message.text}
                </div>
              )}
            </CardHeader>
          </Card>

          {/* Additional Info */}
          <div className="mt-8 text-center">
            <p className="text-sm text-gray-600">{t("agreeToHelp")}</p>
          </div>
        </div>
      </main>
    </div>
  )
}
