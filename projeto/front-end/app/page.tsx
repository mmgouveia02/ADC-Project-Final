"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Shield, Eye, AlertTriangle, MapPin, Clock, Mail, Lock, User, Phone, GraduationCap, EyeOff, Check, ChevronDown } from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import Link from "next/link"
import { UserDropdown } from "@/components/user-dropdown"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { UserAvatar } from "@/components/user-avatar"
import { LanguageSwitcher } from "@/components/language-switcher"
import { useLanguage } from "@/hooks/useLanguage"
import { useRouter } from "next/navigation"
import { apiService } from "@/lib/api"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"

export default function WatchTowerLanding() {
  const [authMode, setAuthMode] = useState<"login" | "register">("login")
  const [registerType, setRegisterType] = useState<"RU" | "ADLU" | "PO">("RU")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [partners, setPartners] = useState<string[]>([])
  const [isPartnerDropdownOpen, setIsPartnerDropdownOpen] = useState(false)
  const [selectedPartner, setSelectedPartner] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

  const { isAuthenticated, userInfo, login, logout } = useAuth()
  const { t } = useLanguage()
  const router = useRouter()

  // Password requirements check
  const requirements = [
    { text: t("atLeast8Chars"), met: password.length >= 8 },
    { text: t("oneUppercase"), met: /[A-Z]/.test(password) },
    { text: t("oneLowercase"), met: /[a-z]/.test(password) },
    { text: t("oneNumber"), met: /[0-9]/.test(password) },
    { text: t("oneSpecialChar"), met: /[^A-Za-z0-9]/.test(password) },
    { text: t("passwordsMatch"), met: password && password === confirmPassword },
  ]

  // Redirect authenticated users to the new home page
  useEffect(() => {
    if (isAuthenticated && userInfo) {
      router.push("/home")
    }
  }, [isAuthenticated, userInfo, router])

  // Fetch partners for PO registration
  useEffect(() => {
    const fetchPartners = async () => {
      const response = await apiService.searchPartners()
      if (response.success && response.data) {
        setPartners(response.data)
      }
    }
    fetchPartners()
  }, [])

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)
    setMessage(null)
    const formData = new FormData(e.currentTarget)
    const uName = formData.get("uName") as string
    const password = formData.get("password") as string

    const result = await login(uName, password)

    if (result.success) {
      setMessage({ type: "success", text: t("loginSuccessfulRedirecting") })
      router.push("/home")
    } else {
      setMessage({ type: "error", text: result.error || t("loginFailed") })
    }
    setIsSubmitting(false)
  }

  const handleRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)
    setMessage(null)

    if (password !== confirmPassword) {
      setMessage({ type: "error", text: t("passwordsDoNotMatch") })
      setIsSubmitting(false)
      return
    }

    const allRequirementsMet = requirements.every(req => req.met);
    if (!allRequirementsMet) {
      setMessage({ type: "error", text: t("pleaseMeetAllPasswordRequirements") });
      setIsSubmitting(false);
      return;
    }

    const formData = new FormData(e.currentTarget)
    const uName = formData.get("uName") as string
    const email = formData.get("email") as string
    const PWD = password

    let result
    if (registerType === "PO") {
      const fullName = formData.get("fullName") as string
      const phone = formData.get("phone") as string
      const partner = selectedPartner
      if (!partner) {
        setMessage({ type: "error", text: "Please select a partner organization." });
        setIsSubmitting(false);
        return;
      }
      result = await apiService.registerPO({ uName, email, PWD, fullName, partner, phone })
    } else if (registerType === "ADLU") {
      result = await apiService.registerADLU({ uName, email, PWD })
    } else {
      result = await apiService.registerRU({ uName, email, PWD })
    }

    if (result.success) {
      setMessage({ type: "success", text: t("registrationSuccessful") })
      setAuthMode("login")
    } else {
      setMessage({ type: "error", text: result.error || t("registrationFailed") })
    }
    setIsSubmitting(false)
  }

  const handleLogout = async () => {
    await logout()
    setMessage({ type: "success", text: t("loggedOutSuccessfully") })
  }

  const scrollToAuth = () => {
    document.getElementById("auth")?.scrollIntoView({ behavior: "smooth" })
  }

  const scrollToAbout = () => {
    document.getElementById("about")?.scrollIntoView({ behavior: "smooth" })
  }

  // Show loading while checking authentication
  if (isAuthenticated && userInfo) {
    return (
        <div className="min-h-screen bg-gradient-to-b from-green-50 to-white flex items-center justify-center">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p>{t("redirectingToDashboard")}</p>
          </div>
        </div>
    )
  }

  return (
      <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
        {/* Header */}
        <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Image src="/logo.png" alt="Watch Tower Logo" width={40} height={40} className="rounded-lg" />
              <h1 className="text-2xl font-bold text-green-800">Watch Tower</h1>
            </div>
            <div className="flex items-center space-x-4">
              <LanguageSwitcher />
              <nav className="hidden md:flex space-x-6 items-center">
                <a href="#about" className="text-green-700 hover:text-green-900 transition-colors">
                  {t("about")}
                </a>
                <a href="#team" className="text-green-700 hover:text-green-900 transition-colors">
                  {t("team")}
                </a>
                {isAuthenticated && userInfo ? (
                    <UserDropdown userInfo={userInfo} onLogout={handleLogout} />
                ) : (
                    <Link href="/login" className="text-green-700 hover:text-green-900 transition-colors">
                      {t("login")}
                    </Link>
                )}
              </nav>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section className="py-20 px-4">
          <div className="container mx-auto text-center">
            <div className="flex justify-center mb-8">
              <Image src="/logo.png" alt="Watch Tower Logo" width={120} height={120} className="rounded-2xl shadow-lg" />
            </div>
            <h2 className="text-5xl font-bold text-green-900 mb-6">{t("heroTitle")}</h2>
            <p className="text-xl text-green-700 mb-8 max-w-3xl mx-auto">{t("heroSubtitle")}</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="bg-green-700 hover:bg-green-800" onClick={scrollToAuth}>
                <Shield className="mr-2 h-5 w-5" />
                {t("getStarted")}
              </Button>
              <Button
                  size="lg"
                  variant="outline"
                  className="border-green-700 text-green-700 hover:bg-green-50 bg-transparent"
                  onClick={scrollToAbout}
              >
                {t("learnMore")}
              </Button>
            </div>
          </div>
        </section>

        {/* Portuguese Wildfires Section */}
        <section id="about" className="py-16 px-4 bg-white">
          <div className="container mx-auto">
            <div className="text-center mb-12">
              <h3 className="text-3xl font-bold text-green-900 mb-4">{t("challengeTitle")}</h3>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">{t("challengeSubtitle")}</p>
            </div>

            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div>
                <Image
                    src="/placeholder.svg?height=400&width=600"
                    alt="Portuguese wildfire landscape"
                    width={600}
                    height={400}
                    className="rounded-lg shadow-lg"
                />
              </div>
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <AlertTriangle className="h-8 w-8 text-red-500 mt-1" />
                  <div>
                    <h4 className="text-xl font-semibold text-green-900 mb-2">{t("criticalStats")}</h4>
                    <p className="text-gray-600">{t("criticalStatsDesc")}</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <Eye className="h-8 w-8 text-green-600 mt-1" />
                  <div>
                    <h4 className="text-xl font-semibold text-green-900 mb-2">{t("earlyDetection")}</h4>
                    <p className="text-gray-600">{t("earlyDetectionDesc")}</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <Shield className="h-8 w-8 text-blue-600 mt-1" />
                  <div>
                    <h4 className="text-xl font-semibold text-green-900 mb-2">{t("preventionFocus")}</h4>
                    <p className="text-gray-600">{t("preventionFocusDesc")}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="py-16 px-4 bg-green-50">
          <div className="container mx-auto">
            <div className="text-center mb-12">
              <h3 className="text-3xl font-bold text-green-900 mb-4">{t("howItWorksTitle")}</h3>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">{t("howItWorksSubtitle")}</p>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <Card className="text-center bg-white border-green-100 shadow-md">
                <CardHeader>
                  <MapPin className="h-12 w-12 text-green-600 mx-auto mb-4" />
                  <CardTitle className="text-green-900">{t("realTimeMonitoring")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">{t("realTimeMonitoringDesc")}</p>
                </CardContent>
              </Card>

              <Card className="text-center bg-white border-green-100 shadow-md">
                <CardHeader>
                  <AlertTriangle className="h-12 w-12 text-orange-500 mx-auto mb-4" />
                  <CardTitle className="text-green-900">{t("riskAssessment")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">{t("riskAssessmentDesc")}</p>
                </CardContent>
              </Card>

              <Card className="text-center bg-white border-green-100 shadow-md">
                <CardHeader>
                  <Clock className="h-12 w-12 text-blue-500 mx-auto mb-4" />
                  <CardTitle className="text-green-900">{t("earlyAlerts")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">{t("earlyAlertsDesc")}</p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        {/* Team Section */}
        <section id="team" className="py-16 px-4 bg-white">
          <div className="container mx-auto">
            <div className="text-center mb-12">
              <h3 className="text-3xl font-bold text-green-900 mb-4">{t("teamTitle")}</h3>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">{t("teamSubtitle")}</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              <Card className="text-center bg-white border-green-100 shadow-md">
                <CardHeader>
                  <div className="w-24 h-24 bg-green-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <User className="h-12 w-12 text-green-600" />
                  </div>
                  <CardTitle className="text-green-900">Vicente Simões</CardTitle>
                  <CardDescription>{t("userAccountsFrontEnd")}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">{t("vicenteDescription")}</p>
                  <div className="flex justify-center gap-2">
                    <Badge variant="secondary" className="flex items-center gap-1">
                      <GraduationCap className="h-3 w-3" />
                      {t("computerScience")}
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              <Card className="text-center bg-white border-green-100 shadow-md">
                <CardHeader>
                  <div className="w-24 h-24 bg-blue-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <User className="h-12 w-12 text-blue-600" />
                  </div>
                  <CardTitle className="text-green-900">João Monteiro</CardTitle>
                  <CardDescription>{t("userAccountsFrontEnd")}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">{t("joaoMonteiroDescription")}</p>
                  <div className="flex justify-center gap-2">
                    <Badge variant="secondary" className="flex items-center gap-1">
                      <GraduationCap className="h-3 w-3" />
                      {t("computerScience")}
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              <Card className="text-center bg-white border-green-100 shadow-md">
                <CardHeader>
                  <div className="w-24 h-24 bg-orange-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <User className="h-12 w-12 text-orange-600" />
                  </div>
                  <CardTitle className="text-green-900">João Rivera</CardTitle>
                  <CardDescription>{t("worksheetDevelopment")}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">{t("joaoRiveraDescription")}</p>
                  <div className="flex justify-center gap-2">
                    <Badge variant="secondary" className="flex items-center gap-1">
                      <GraduationCap className="h-3 w-3" />
                      {t("computerScience")}
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              <Card className="text-center bg-white border-green-100 shadow-md">
                <CardHeader>
                  <div className="w-24 h-24 bg-purple-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <User className="h-12 w-12 text-purple-600" />
                  </div>
                  <CardTitle className="text-green-900">Rodrigo Gonçalves</CardTitle>
                  <CardDescription>{t("worksheetDevelopment")}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">{t("rodrigoDescription")}</p>
                  <div className="flex justify-center gap-2">
                    <Badge variant="secondary" className="flex items-center gap-1">
                      <GraduationCap className="h-3 w-3" />
                      {t("computerScience")}
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              <Card className="text-center bg-white border-green-100 shadow-md">
                <CardHeader>
                  <div className="w-24 h-24 bg-teal-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                    <User className="h-12 w-12 text-teal-600" />
                  </div>
                  <CardTitle className="text-green-900">Manuel Gouveia</CardTitle>
                  <CardDescription>{t("worksheetDevelopment")}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 mb-4">{t("manuelDescription")}</p>
                  <div className="flex justify-center gap-2">
                    <Badge variant="secondary" className="flex items-center gap-1">
                      <GraduationCap className="h-3 w-3" />
                      {t("computerScience")}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>

            <div className="text-center mt-8">
              <p className="text-gray-600">
                {t("universityText")} <span className="font-semibold text-green-800">{t("universityName")}</span>
              </p>
            </div>
          </div>
        </section>

        {/* Authentication Section */}
        <section id="auth" className="py-16 px-4 bg-green-50">
          <div className="container mx-auto max-w-md">
            <div className="text-center mb-8">
              <h3 className="text-3xl font-bold text-green-900 mb-4">{t("joinTitle")}</h3>
              <p className="text-lg text-gray-600">{t("joinSubtitle")}</p>
            </div>
            <Card>
              <CardHeader>
                <Tabs value={authMode} onValueChange={(value) => setAuthMode(value as "login" | "register")}>
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="login">{t("login")}</TabsTrigger>
                    <TabsTrigger value="register">{t("register")}</TabsTrigger>
                  </TabsList>

                  <TabsContent value="login" className="space-y-4 mt-6">
                    <form onSubmit={handleLogin} className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="login-uName">{t("username")}</Label>
                        <div className="relative">
                          <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                          <Input id="login-uName" name="uName" placeholder={t("username")} className="pl-10" required />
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
                              placeholder="••••••••"
                              className="pl-10"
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
                      <Button type="submit" className="w-full bg-green-700 hover:bg-green-800" disabled={isSubmitting}>
                        {isSubmitting ? t("signingIn") : t("signIn")}
                      </Button>
                    </form>
                  </TabsContent>

                  <TabsContent value="register" className="space-y-4 mt-6">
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

                      {registerType === "RU" && (
                          <div className="p-3 bg-green-50 rounded-lg">
                            <h4 className="font-medium text-green-900">{t("regularUser")} (RU)</h4>
                            <p className="text-sm text-green-700">{t("regularUserDesc")}</p>
                          </div>
                      )}
                      {registerType === "ADLU" && (
                          <div className="p-3 bg-lime-50 rounded-lg">
                            <h4 className="font-medium text-lime-900">{t("adherentLandowner")} (ADLU)</h4>
                            <p className="text-sm text-lime-700">{t("adherentLandownerDesc")}</p>
                          </div>
                      )}
                      {registerType === "PO" && (
                          <div className="p-3 bg-orange-50 rounded-lg">
                            <h4 className="font-medium text-orange-900">{t("partnerOperator")} (PO)</h4>
                            <p className="text-sm text-orange-700">{t("partnerOperatorDesc")}</p>
                          </div>
                      )}

                      <form onSubmit={handleRegister} className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="register-uName">{t("username")}</Label>
                          <div className="relative">
                            <User className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                            <Input id="register-uName" name="uName" placeholder={t("username")} className="pl-10" required />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="register-email">{t("email")}</Label>
                          <div className="relative">
                            <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                            <Input id="register-email" name="email" type="email" placeholder={t("email")} className="pl-10" required />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="register-PWD">{t("password")}</Label>
                          <div className="relative">
                            <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                            <Input id="register-PWD" name="PWD" type={showPassword ? "text" : "password"} placeholder="••••••••" className="pl-10" required onChange={(e) => setPassword(e.target.value)} />
                            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-3 text-gray-400 hover:text-gray-600">
                              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="register-confirmPWD">{t("confirmPassword")}</Label>
                          <div className="relative">
                            <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                            <Input id="register-confirmPWD" name="confirmPWD" type={showConfirmPassword ? "text" : "password"} placeholder="••••••••" className="pl-10" required onChange={(e) => setConfirmPassword(e.target.value)} />
                            <button type="button" onClick={() => setShowConfirmPassword(!showConfirmPassword)} className="absolute right-3 top-3 text-gray-400 hover:text-gray-600">
                              {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                          </div>
                        </div>

                        <div className="space-y-1 text-sm mt-2">
                          {requirements.map((req) => (
                              <div key={req.text} className={`flex items-center transition-colors ${req.met ? "text-green-600" : "text-gray-500"}`}>
                                <div className="w-5 h-5 flex items-center justify-center">
                                  {req.met ? <Check className="h-4 w-4" /> : <div className="h-1.5 w-1.5 rounded-full bg-gray-400" />}
                                </div>
                                <span>{req.text}</span>
                              </div>
                          ))}
                        </div>

                        {registerType === "PO" && (
                            <>
                              <div className="space-y-2">
                                <Label htmlFor="register-fullName">{t("fullName")} *</Label>
                                <Input id="register-fullName" name="fullName" placeholder={t("fullName")} required />
                              </div>
                              <div className="space-y-2">
                                <Label>{t("partnerOrganization")} *</Label>
                                <Dialog open={isPartnerDropdownOpen} onOpenChange={setIsPartnerDropdownOpen}>
                                  <DialogTrigger asChild>
                                    <Button variant="outline" className="w-full justify-between">
                                      {selectedPartner || t("selectPartner")}
                                      <ChevronDown className="h-4 w-4 opacity-50" />
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent>
                                    <DialogHeader>
                                      <DialogTitle>{t("selectPartner")}</DialogTitle>
                                    </DialogHeader>
                                    <Command>
                                      <CommandInput placeholder={t("searchPartner")} />
                                      <CommandList>
                                        <CommandEmpty>{t("noPartnerFound")}</CommandEmpty>
                                        <CommandGroup>
                                          {partners.map((partner) => (
                                              <CommandItem
                                                  key={partner}
                                                  value={partner}
                                                  onSelect={(currentValue) => {
                                                    setSelectedPartner(currentValue === selectedPartner ? "" : currentValue)
                                                    setIsPartnerDropdownOpen(false)
                                                  }}
                                              >
                                                <Check className={`mr-2 h-4 w-4 ${selectedPartner === partner ? "opacity-100" : "opacity-0"}`} />
                                                {partner}
                                              </CommandItem>
                                          ))}
                                        </CommandGroup>
                                      </CommandList>
                                    </Command>
                                  </DialogContent>
                                </Dialog>
                              </div>
                              <div className="space-y-2">
                                <Label htmlFor="register-phone">{t("phone")} *</Label>
                                <div className="relative">
                                  <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                  <Input id="register-phone" name="phone" type="tel" placeholder="+351 xxx xxx xxx" className="pl-10" required />
                                </div>
                              </div>
                            </>
                        )}

                        <Button type="submit" className={`w-full ${registerType === "RU" ? "bg-green-700 hover:bg-green-800" : registerType === "ADLU" ? "bg-lime-700 hover:bg-lime-800" : "bg-orange-700 hover:bg-orange-800"}`} disabled={isSubmitting}>
                          {isSubmitting ? `${t("creatingAccount")}...` : `${t("createAccount")}`}
                        </Button>
                      </form>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardHeader>
            </Card>
            {message && (
                <div className={`mt-4 p-3 rounded-md text-center ${message.type === "success" ? "bg-green-100 text-green-800 border border-green-200" : "bg-red-100 text-red-800 border border-red-200"}`}>
                  {message.text}
                </div>
            )}
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-green-900 text-white py-12 px-4">
          <div className="container mx-auto">
            <div className="grid md:grid-cols-3 gap-8">
              <div>
                <div className="flex items-center space-x-3 mb-4">
                  <Image src="/logo.png" alt="Watch Tower Logo" width={32} height={32} className="rounded" />
                  <h4 className="text-xl font-bold">Watch Tower</h4>
                </div>
                <p className="text-green-100">{t("heroSubtitle")}</p>
              </div>
              <div>
                <h5 className="font-semibold mb-4">{t("quickLinks")}</h5>
                <ul className="space-y-2 text-green-100">
                  <li>
                    <a href="#about" className="hover:text-white transition-colors">
                      {t("about")}
                    </a>
                  </li>
                  <li>
                    <a href="#team" className="hover:text-white transition-colors">
                      {t("team")}
                    </a>
                  </li>
                  <li>
                    <a href="#auth" className="hover:text-white transition-colors">
                      {t("login")}
                    </a>
                  </li>
                </ul>
              </div>
              <div>
                <h5 className="font-semibold mb-4">{t("contact")}</h5>
                <p className="text-green-100">
                  Email: info@watchtower.pt
                  <br />
                  Phone: +351 xxx xxx xxx
                </p>
              </div>
            </div>
            <div className="border-t border-green-800 mt-8 pt-8 text-center text-green-100">
              <p>&copy; 2024 Watch Tower. {t("allRightsReserved")}.</p>
            </div>
          </div>
        </footer>
      </div>
  )
}
