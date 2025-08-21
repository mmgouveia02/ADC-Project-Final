"use client"

import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Shield, Eye, AlertTriangle, MapPin, Clock, User, GraduationCap, ArrowLeft } from "lucide-react"
import { useLanguage } from "@/hooks/useLanguage"
import { LanguageSwitcher } from "@/components/language-switcher"
import Link from "next/link"

export default function AboutPage() {
  const { language, t } = useLanguage()

  const scrollToAbout = () => {
    document.getElementById("about")?.scrollIntoView({ behavior: "smooth" })
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-green-50 to-white">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/home">
              <Button variant="outline" size="sm" className="flex items-center gap-2 bg-transparent">
                <ArrowLeft className="h-4 w-4" />
                {language === "pt" ? "Voltar" : "Back"}
              </Button>
            </Link>
            <div className="flex items-center space-x-3">
              <Image src="/logo.png" alt="Watch Tower Logo" width={40} height={40} className="rounded-lg" />
              <h1 className="text-2xl font-bold text-green-800">Watch Tower</h1>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <LanguageSwitcher />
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
            <Button size="lg" className="bg-green-700 hover:bg-green-800" onClick={scrollToAbout}>
              <Shield className="mr-2 h-5 w-5" />
              {t("learnMore")}
            </Button>
            <Link href="/home">
              <Button
                size="lg"
                variant="outline"
                className="border-green-700 text-green-700 hover:bg-green-50 bg-transparent"
              >
                {t("backToDashboard")}
              </Button>
            </Link>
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
                <CardDescription>
                  {language === "pt" ? "Contas de Utilizador & Front End" : "User Accounts & Front End"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  {language === "pt"
                    ? "Especializa-se em sistemas de autenticação de utilizadores e desenvolvimento frontend, garantindo experiências de utilizador seguras e intuitivas."
                    : "Specializes in user authentication systems and frontend development, ensuring secure and intuitive user experiences."}
                </p>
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
                <CardDescription>
                  {language === "pt" ? "Contas de Utilizador & Front End" : "User Accounts & Front End"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  {language === "pt"
                    ? "Especialista em design de interface de utilizador e sistemas de gestão de contas, criando interações de utilizador perfeitas."
                    : "Expert in user interface design and account management systems, creating seamless user interactions."}
                </p>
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
                <CardDescription>
                  {language === "pt" ? "Desenvolvimento de Fichas" : "Worksheet Development"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  {language === "pt"
                    ? "Foca-se no desenvolvimento de sistemas abrangentes de fichas para recolha e análise de dados na prevenção de incêndios."
                    : "Focuses on developing comprehensive worksheet systems for data collection and analysis in fire prevention."}
                </p>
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
                <CardDescription>
                  {language === "pt" ? "Desenvolvimento de Fichas" : "Worksheet Development"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  {language === "pt"
                    ? "Especializa-se na criação de funcionalidades avançadas de fichas e sistemas de gestão de dados para monitorização ambiental."
                    : "Specializes in creating advanced worksheet functionalities and data management systems for environmental monitoring."}
                </p>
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
                <CardDescription>
                  {language === "pt" ? "Desenvolvimento de Fichas" : "Worksheet Development"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">
                  {language === "pt"
                    ? "Especialista em arquitetura de fichas e integração de bases de dados, garantindo capacidades robustas de manuseamento de dados."
                    : "Expert in worksheet architecture and database integration, ensuring robust data handling capabilities."}
                </p>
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
              {language === "pt"
                ? "Todos os membros da equipa estão a cursar a licenciatura em "
                : "All team members are pursuing their Bachelor's degree in "}
              <span className="font-semibold text-green-800">
                Faculdade de Ciências e Tecnologia da Universidade Nova de Lisboa
              </span>
            </p>
          </div>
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
              <p className="text-green-100">
                {language === "pt"
                  ? "Protegendo as florestas de Portugal através de tecnologia avançada de deteção e prevenção de incêndios florestais."
                  : "Protecting Portugal's forests through advanced wildfire detection and prevention technology."}
              </p>
            </div>
            <div>
              <h5 className="font-semibold mb-4">{language === "pt" ? "Links Rápidos" : "Quick Links"}</h5>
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
                  <Link href="/home" className="hover:text-white transition-colors">
                    {t("dashboard")}
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h5 className="font-semibold mb-4">{language === "pt" ? "Contacto" : "Contact"}</h5>
              <p className="text-green-100">
                Email: info@watchtower.pt
                <br />
                Phone: +351 xxx xxx xxx
              </p>
            </div>
          </div>
          <div className="border-t border-green-800 mt-8 pt-8 text-center text-green-100">
            <p>&copy; 2024 Watch Tower. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
