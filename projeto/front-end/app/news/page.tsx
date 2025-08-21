"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { AuthenticatedLayout } from "@/components/authenticated-layout"
import { useLanguage } from "@/hooks/useLanguage"
import { LanguageSwitcher } from "@/components/language-switcher"
import {
  ArrowLeft,
  Search,
  Newspaper,
  Calendar,
  Clock,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Users,
  Zap,
  Eye,
  ExternalLink,
} from "lucide-react"
import Link from "next/link"

// Mock data for news articles
const newsArticles = [
  {
    id: 1,
    title: "Watch Tower Prevents Major Forest Fire in Serra da Estrela",
    titlePortuguese: "Watch Tower Previne Grande Incêndio Florestal na Serra da Estrela",
    summary:
      "Early detection system successfully identified and alerted authorities to a potential fire threat, preventing what could have been a devastating wildfire.",
    summaryPortuguese:
      "Sistema de deteção precoce identificou com sucesso e alertou as autoridades para uma ameaça potencial de incêndio, prevenindo o que poderia ter sido um incêndio florestal devastador.",
    content:
      "The Watch Tower monitoring system detected unusual heat signatures and smoke patterns in the Serra da Estrela region at 3:47 AM on March 15th. Within 4 minutes, automated alerts were sent to local fire departments and emergency services. The rapid response team arrived on scene within 12 minutes, containing what was determined to be an illegal campfire that had begun to spread to nearby vegetation. This incident demonstrates the critical importance of 24/7 monitoring in forest fire prevention.",
    contentPortuguese:
      "O sistema de monitorização Watch Tower detetou assinaturas de calor e padrões de fumo incomuns na região da Serra da Estrela às 3:47 da manhã de 15 de março. Em 4 minutos, alertas automáticos foram enviados aos bombeiros locais e serviços de emergência. A equipa de resposta rápida chegou ao local em 12 minutos, contendo o que foi determinado ser uma fogueira ilegal que havia começado a espalhar-se para a vegetação próxima. Este incidente demonstra a importância crítica da monitorização 24/7 na prevenção de incêndios florestais.",
    publishDate: "2024-03-16",
    category: "success-story",
    author: "Watch Tower Team",
    readTime: 3,
    featured: true,
    tags: ["Prevention", "Technology", "Success"],
  },
  {
    id: 2,
    title: "New AI Algorithm Improves Fire Detection Accuracy by 40%",
    titlePortuguese: "Novo Algoritmo de IA Melhora Precisão de Deteção de Incêndios em 40%",
    summary:
      "Latest machine learning updates to the Watch Tower system show significant improvements in distinguishing between actual fire threats and false positives.",
    summaryPortuguese:
      "As mais recentes atualizações de aprendizagem automática do sistema Watch Tower mostram melhorias significativas na distinção entre ameaças reais de incêndio e falsos positivos.",
    content:
      "Novaminds engineering team has successfully deployed a new AI algorithm that reduces false fire alerts by 40% while maintaining 99.7% accuracy in detecting actual fire threats. The algorithm uses advanced computer vision and environmental data analysis to better distinguish between legitimate fire signatures and common false triggers such as dust clouds, vehicle exhaust, and controlled burns.",
    contentPortuguese:
      "A equipa de engenharia da Novaminds implementou com sucesso um novo algoritmo de IA que reduz os alertas falsos de incêndio em 40% mantendo 99,7% de precisão na deteção de ameaças reais de incêndio. O algoritmo usa visão computacional avançada e análise de dados ambientais para melhor distinguir entre assinaturas legítimas de incêndio e gatilhos falsos comuns como nuvens de poeira, escape de veículos e queimadas controladas.",
    publishDate: "2024-03-10",
    category: "technology",
    author: "Novaminds Engineering",
    readTime: 5,
    featured: true,
    tags: ["AI", "Technology", "Innovation"],
  },
  {
    id: 3,
    title: "Community Training Program Launches in 50 Portuguese Municipalities",
    titlePortuguese: "Programa de Formação Comunitária Lança em 50 Municípios Portugueses",
    summary:
      "Watch Tower expands its community engagement initiative to educate local residents about fire prevention and early detection techniques.",
    summaryPortuguese:
      "Watch Tower expande a sua iniciativa de envolvimento comunitário para educar os residentes locais sobre técnicas de prevenção e deteção precoce de incêndios.",
    content:
      "The Watch Tower Community Education Program has officially launched in 50 municipalities across Portugal. The program includes workshops on fire prevention, emergency response procedures, and how to use the Watch Tower mobile app for reporting potential threats. Over 2,000 residents have already participated in the first month of the program.",
    contentPortuguese:
      "O Programa de Educação Comunitária Watch Tower foi oficialmente lançado em 50 municípios em todo Portugal. O programa inclui workshops sobre prevenção de incêndios, procedimentos de resposta de emergência e como usar a aplicação móvel Watch Tower para reportar ameaças potenciais. Mais de 2.000 residentes já participaram no primeiro mês do programa.",
    publishDate: "2024-03-05",
    category: "community",
    author: "Community Outreach Team",
    readTime: 4,
    featured: false,
    tags: ["Community", "Education", "Training"],
  },
  {
    id: 4,
    title: "Weather Alert: High Fire Risk Conditions Expected This Weekend",
    titlePortuguese: "Alerta Meteorológico: Condições de Alto Risco de Incêndio Esperadas Este Fim de Semana",
    summary:
      "Meteorological data indicates elevated fire risk due to high temperatures, low humidity, and strong winds across central Portugal.",
    summaryPortuguese:
      "Dados meteorológicos indicam risco elevado de incêndio devido a altas temperaturas, baixa humidade e ventos fortes no centro de Portugal.",
    content:
      "The Watch Tower meteorological monitoring system has identified concerning weather patterns for the upcoming weekend. Temperatures are expected to reach 38°C with humidity dropping below 20% and wind speeds up to 45 km/h. All monitoring stations have been placed on high alert, and additional response teams have been deployed to high-risk areas.",
    contentPortuguese:
      "O sistema de monitorização meteorológica Watch Tower identificou padrões meteorológicos preocupantes para o próximo fim de semana. As temperaturas devem atingir 38°C com humidade a descer abaixo de 20% e velocidades do vento até 45 km/h. Todas as estações de monitorização foram colocadas em alerta máximo e equipas de resposta adicionais foram destacadas para áreas de alto risco.",
    publishDate: "2024-03-01",
    category: "alert",
    author: "Meteorological Team",
    readTime: 2,
    featured: false,
    tags: ["Weather", "Alert", "Safety"],
  },
  {
    id: 5,
    title: "Partnership with European Space Agency Enhances Satellite Monitoring",
    titlePortuguese: "Parceria com Agência Espacial Europeia Melhora Monitorização por Satélite",
    summary:
      "New collaboration provides access to advanced satellite imagery for improved forest monitoring capabilities.",
    summaryPortuguese:
      "Nova colaboração fornece acesso a imagens de satélite avançadas para capacidades melhoradas de monitorização florestal.",
    content:
      "Watch Tower has entered into a strategic partnership with the European Space Agency (ESA) to integrate Copernicus satellite data into our monitoring systems. This collaboration will provide real-time satellite imagery with 10-meter resolution, enabling better detection of forest changes and potential fire risks across Portugal's 3.2 million hectares of forest land.",
    contentPortuguese:
      "A Watch Tower estabeleceu uma parceria estratégica com a Agência Espacial Europeia (ESA) para integrar dados de satélite Copernicus nos nossos sistemas de monitorização. Esta colaboração fornecerá imagens de satélite em tempo real com resolução de 10 metros, permitindo melhor deteção de mudanças florestais e riscos potenciais de incêndio nos 3,2 milhões de hectares de terra florestal de Portugal.",
    publishDate: "2024-02-28",
    category: "partnership",
    author: "Strategic Partnerships",
    readTime: 4,
    featured: false,
    tags: ["Partnership", "Satellite", "Technology"],
  },
  {
    id: 6,
    title: "Monthly Statistics: February 2024 Fire Prevention Report",
    titlePortuguese: "Estatísticas Mensais: Relatório de Prevenção de Incêndios de Fevereiro 2024",
    summary:
      "Comprehensive overview of fire prevention activities, system performance, and environmental conditions for February 2024.",
    summaryPortuguese:
      "Visão abrangente das atividades de prevenção de incêndios, desempenho do sistema e condições ambientais para fevereiro de 2024.",
    content:
      "February 2024 saw exceptional performance from the Watch Tower system with 99.8% uptime across all monitoring stations. The system processed 2.3 million environmental data points, issued 47 weather alerts, and successfully prevented 3 potential fire incidents through early detection. Zero false alarms were recorded, marking the best monthly performance to date.",
    contentPortuguese:
      "Fevereiro de 2024 viu um desempenho excecional do sistema Watch Tower com 99,8% de tempo de atividade em todas as estações de monitorização. O sistema processou 2,3 milhões de pontos de dados ambientais, emitiu 47 alertas meteorológicos e preveniu com sucesso 3 incidentes potenciais de incêndio através de deteção precoce. Zero alarmes falsos foram registados, marcando o melhor desempenho mensal até à data.",
    publishDate: "2024-02-25",
    category: "statistics",
    author: "Analytics Team",
    readTime: 6,
    featured: false,
    tags: ["Statistics", "Performance", "Monthly Report"],
  },
]

export default function NewsPage() {
  const { t } = useLanguage()
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [filteredArticles, setFilteredArticles] = useState(newsArticles)

  useEffect(() => {
    let filtered = newsArticles

    if (searchTerm) {
      filtered = filtered.filter(
        (article) =>
          article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          article.titlePortuguese.toLowerCase().includes(searchTerm.toLowerCase()) ||
          article.summary.toLowerCase().includes(searchTerm.toLowerCase()) ||
          article.summaryPortuguese.toLowerCase().includes(searchTerm.toLowerCase()) ||
          article.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase())),
      )
    }

    if (selectedCategory !== "all") {
      filtered = filtered.filter((article) => article.category === selectedCategory)
    }

    setFilteredArticles(filtered)
  }, [searchTerm, selectedCategory])

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "success-story":
        return "bg-green-100 text-green-800"
      case "technology":
        return "bg-blue-100 text-blue-800"
      case "alert":
        return "bg-red-100 text-red-800"
      case "community":
        return "bg-purple-100 text-purple-800"
      case "partnership":
        return "bg-orange-100 text-orange-800"
      case "statistics":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getCategoryName = (category: string) => {
    const isPortuguese = t("language") === "pt"
    switch (category) {
      case "success-story":
        return isPortuguese ? "História de Sucesso" : "Success Story"
      case "technology":
        return isPortuguese ? "Tecnologia" : "Technology"
      case "alert":
        return isPortuguese ? "Alerta" : "Alert"
      case "community":
        return isPortuguese ? "Comunidade" : "Community"
      case "partnership":
        return isPortuguese ? "Parceria" : "Partnership"
      case "statistics":
        return isPortuguese ? "Estatísticas" : "Statistics"
      default:
        return category
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "success-story":
        return <CheckCircle className="h-4 w-4" />
      case "technology":
        return <Zap className="h-4 w-4" />
      case "alert":
        return <AlertTriangle className="h-4 w-4" />
      case "community":
        return <Users className="h-4 w-4" />
      case "partnership":
        return <ExternalLink className="h-4 w-4" />
      case "statistics":
        return <TrendingUp className="h-4 w-4" />
      default:
        return <Newspaper className="h-4 w-4" />
    }
  }

  const featuredArticles = filteredArticles.filter((article) => article.featured)
  const regularArticles = filteredArticles.filter((article) => !article.featured)

  return (
    <AuthenticatedLayout>
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-purple-50">
        <div className="container mx-auto py-8 px-4 max-w-7xl">
          {/* Header */}
          <div className="flex justify-between items-center mb-8">
            <div className="flex items-center gap-4">
              <Link href="/home">
                <Button
                  variant="outline"
                  className="flex items-center gap-2 bg-white hover:bg-gray-50 border-purple-200 hover:border-purple-300"
                >
                  <ArrowLeft className="h-4 w-4" />
                  {t("language") === "pt" ? "Voltar" : "Back"}
                </Button>
              </Link>
            </div>
            <LanguageSwitcher />
          </div>

          {/* Page Title */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-purple-900 mb-4">
              {t("language") === "pt" ? "Notícias e Atualizações" : "News & Updates"}
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              {t("language") === "pt"
                ? "Mantenha-se informado com as últimas notícias, atualizações e desenvolvimentos da plataforma Watch Tower."
                : "Stay informed with the latest news, updates, and developments from the Watch Tower platform."}
            </p>
          </div>

          {/* Search and Filter */}
          <div className="flex flex-col lg:flex-row gap-4 mb-8">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder={t("language") === "pt" ? "Pesquisar notícias..." : "Search news..."}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant={selectedCategory === "all" ? "default" : "outline"}
                onClick={() => setSelectedCategory("all")}
                size="sm"
              >
                {t("language") === "pt" ? "Todas" : "All"}
              </Button>
              <Button
                variant={selectedCategory === "success-story" ? "default" : "outline"}
                onClick={() => setSelectedCategory("success-story")}
                size="sm"
                className="flex items-center gap-1"
              >
                <CheckCircle className="h-3 w-3" />
                {t("language") === "pt" ? "Sucessos" : "Success"}
              </Button>
              <Button
                variant={selectedCategory === "technology" ? "default" : "outline"}
                onClick={() => setSelectedCategory("technology")}
                size="sm"
                className="flex items-center gap-1"
              >
                <Zap className="h-3 w-3" />
                {t("language") === "pt" ? "Tecnologia" : "Technology"}
              </Button>
              <Button
                variant={selectedCategory === "alert" ? "default" : "outline"}
                onClick={() => setSelectedCategory("alert")}
                size="sm"
                className="flex items-center gap-1"
              >
                <AlertTriangle className="h-3 w-3" />
                {t("language") === "pt" ? "Alertas" : "Alerts"}
              </Button>
              <Button
                variant={selectedCategory === "community" ? "default" : "outline"}
                onClick={() => setSelectedCategory("community")}
                size="sm"
                className="flex items-center gap-1"
              >
                <Users className="h-3 w-3" />
                {t("language") === "pt" ? "Comunidade" : "Community"}
              </Button>
            </div>
          </div>

          {/* Featured Articles */}
          {featuredArticles.length > 0 && (
            <section className="mb-12">
              <h2 className="text-2xl font-bold text-purple-900 mb-6 flex items-center gap-2">
                <TrendingUp className="h-6 w-6" />
                {t("language") === "pt" ? "Artigos em Destaque" : "Featured Articles"}
              </h2>
              <div className="grid lg:grid-cols-2 gap-8">
                {featuredArticles.map((article) => (
                  <Card
                    key={article.id}
                    className="bg-white border-purple-100 hover:shadow-xl transition-shadow overflow-hidden"
                  >
                    <div className="bg-gradient-to-r from-purple-500 to-blue-500 h-2"></div>
                    <CardHeader>
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          {getCategoryIcon(article.category)}
                          <Badge className={getCategoryColor(article.category)}>
                            {getCategoryName(article.category)}
                          </Badge>
                        </div>
                        <Badge variant="outline" className="text-purple-700 border-purple-300">
                          {t("language") === "pt" ? "Destaque" : "Featured"}
                        </Badge>
                      </div>
                      <CardTitle className="text-xl text-purple-900 leading-tight">
                        {t("language") === "pt" ? article.titlePortuguese : article.title}
                      </CardTitle>
                      <p className="text-gray-600 leading-relaxed">
                        {t("language") === "pt" ? article.summaryPortuguese : article.summary}
                      </p>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between text-sm text-gray-500">
                          <div className="flex items-center gap-4">
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              {new Date(article.publishDate).toLocaleDateString(
                                t("language") === "pt" ? "pt-PT" : "en-US",
                              )}
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4" />
                              {article.readTime} {t("language") === "pt" ? "min" : "min"}
                            </div>
                          </div>
                          <div className="text-gray-600">{article.author}</div>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {article.tags.map((tag, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>

                        <Button className="w-full bg-purple-600 hover:bg-purple-700 flex items-center gap-2">
                          <Eye className="h-4 w-4" />
                          {t("language") === "pt" ? "Ler Artigo Completo" : "Read Full Article"}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          )}

          {/* Regular Articles */}
          <section>
            <h2 className="text-2xl font-bold text-purple-900 mb-6 flex items-center gap-2">
              <Newspaper className="h-6 w-6" />
              {t("language") === "pt" ? "Todas as Notícias" : "All News"}
            </h2>
            <div className="grid lg:grid-cols-3 gap-6">
              {regularArticles.map((article) => (
                <Card key={article.id} className="bg-white border-purple-100 hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center gap-2 mb-3">
                      {getCategoryIcon(article.category)}
                      <Badge className={getCategoryColor(article.category)}>{getCategoryName(article.category)}</Badge>
                    </div>
                    <CardTitle className="text-lg text-purple-900 leading-tight">
                      {t("language") === "pt" ? article.titlePortuguese : article.title}
                    </CardTitle>
                    <p className="text-gray-600 text-sm leading-relaxed">
                      {t("language") === "pt" ? article.summaryPortuguese : article.summary}
                    </p>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {new Date(article.publishDate).toLocaleDateString(
                              t("language") === "pt" ? "pt-PT" : "en-US",
                            )}
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {article.readTime} {t("language") === "pt" ? "min" : "min"}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {article.tags.slice(0, 2).map((tag, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {article.tags.length > 2 && (
                          <Badge variant="secondary" className="text-xs">
                            +{article.tags.length - 2}
                          </Badge>
                        )}
                      </div>

                      <Button size="sm" variant="outline" className="w-full flex items-center gap-2 bg-transparent">
                        <Eye className="h-3 w-3" />
                        {t("language") === "pt" ? "Ler Mais" : "Read More"}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>

          {/* Newsletter Signup */}
          <section className="mt-16">
            <Card className="bg-gradient-to-r from-purple-600 to-blue-600 text-white">
              <CardContent className="p-8 text-center">
                <h2 className="text-3xl font-bold mb-4">
                  {t("language") === "pt" ? "Mantenha-se Informado" : "Stay Informed"}
                </h2>
                <p className="text-purple-100 mb-6 max-w-2xl mx-auto">
                  {t("language") === "pt"
                    ? "Receba as últimas notícias e atualizações da Watch Tower diretamente no seu email."
                    : "Get the latest Watch Tower news and updates delivered directly to your email."}
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
                  <Input
                    placeholder={t("language") === "pt" ? "Seu email" : "Your email"}
                    className="bg-white text-gray-900"
                  />
                  <Button className="bg-white text-purple-600 hover:bg-gray-100">
                    {t("language") === "pt" ? "Subscrever" : "Subscribe"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </section>
        </div>
      </div>
    </AuthenticatedLayout>
  )
}
