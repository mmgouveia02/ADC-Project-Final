"use client"

import { useState, useEffect, useCallback } from "react"
import { apiService, type DevelopmentProject } from "@/lib/api" // Import the new interface
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Progress } from "@/components/ui/progress"
import { AuthenticatedLayout } from "@/components/authenticated-layout"
import { useLanguage } from "@/hooks/useLanguage"
import { LanguageSwitcher } from "@/components/language-switcher"
import { Skeleton } from "@/components/ui/skeleton"
import {
  ArrowLeft,
  Search,
  Clock,
  Calendar,
  MapPin,
  Users,
  AlertTriangle,
  TrendingUp,
  Eye,
  CheckCircle2,
} from "lucide-react"
import Link from "next/link"


export default function DevelopmentProjectsPage() {
  const { t } = useLanguage()
  const [projects, setProjects] = useState<DevelopmentProject[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [selectedStatus, setSelectedStatus] = useState("all")
  const [filteredProjects, setFilteredProjects] = useState<DevelopmentProject[]>([])

  const fetchProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiService.getDevelopmentProjects();
      if (response.success && response.data) {
        setProjects(response.data.filter(p => p.status !== 'completed'));
      } else {
        setError(response.error || "Failed to load projects.");
      }
    } catch (e: any) {
      setError(e.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  useEffect(() => {
    let filtered = projects

    if (searchTerm) {
      filtered = filtered.filter(
          (project) =>
              project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
              project.namePortuguese.toLowerCase().includes(searchTerm.toLowerCase()) ||
              project.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
              project.locationPortuguese.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (selectedCategory !== "all") {
      filtered = filtered.filter((project) => project.category === selectedCategory)
    }

    if (selectedStatus !== "all") {
      filtered = filtered.filter((project) => project.status === selectedStatus)
    }

    setFilteredProjects(filtered)
  }, [searchTerm, selectedCategory, selectedStatus, projects])

  const getStatusColor = (status: string) => {
    switch (status) {
      case "on-track":
        return "bg-green-100 text-green-800"
      case "delayed":
        return "bg-red-100 text-red-800"
      case "at-risk":
        return "bg-yellow-100 text-yellow-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusName = (status: string) => {
    const isPortuguese = t("language") === "pt"
    switch (status) {
      case "on-track":
        return isPortuguese ? "No Prazo" : "On Track"
      case "delayed":
        return isPortuguese ? "Atrasado" : "Delayed"
      case "at-risk":
        return isPortuguese ? "Em Risco" : "At Risk"
      default:
        return status
    }
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "prevention":
        return "bg-green-100 text-green-800"
      case "technology":
        return "bg-blue-100 text-blue-800"
      case "restoration":
        return "bg-orange-100 text-orange-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getCategoryName = (category: string) => {
    const isPortuguese = t("language") === "pt"
    switch (category) {
      case "prevention":
        return isPortuguese ? "Prevenção" : "Prevention"
      case "technology":
        return isPortuguese ? "Tecnologia" : "Technology"
      case "restoration":
        return isPortuguese ? "Restauração" : "Restoration"
      default:
        return category
    }
  }

  const getPhaseName = (phase: string) => {
    const isPortuguese = t("language") === "pt"
    switch (phase) {
      case "planning":
        return isPortuguese ? "Planeamento" : "Planning"
      case "implementation":
        return isPortuguese ? "Implementação" : "Implementation"
      case "planting":
        return isPortuguese ? "Plantação" : "Planting"
      case "testing":
        return isPortuguese ? "Testes" : "Testing"
      case "completed":
        return isPortuguese ? "Concluído" : "Completed"
      default:
        return phase
    }
  }

  const renderLoadingSkeleton = () => (
      <div className="space-y-8">
        {[1, 2].map(i => (
            <Card key={i} className="bg-white border-blue-100">
              <CardHeader>
                <Skeleton className="h-6 w-3/4 mb-4" />
                <Skeleton className="h-4 w-1/2" />
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <Skeleton className="h-8 w-full" />
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                  </div>
                </div>
              </CardContent>
            </Card>
        ))}
      </div>
  );

  return (
      <AuthenticatedLayout>
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50">
          <div className="container mx-auto py-8 px-4 max-w-7xl">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-center gap-4">
                <Link href="/home">
                  <Button
                      variant="outline"
                      className="flex items-center gap-2 bg-white hover:bg-gray-50 border-blue-200 hover:border-blue-300"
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
              <h1 className="text-4xl font-bold text-blue-900 mb-4">
                {t("language") === "pt" ? "Projetos em Desenvolvimento" : "Projects in Development"}
              </h1>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                {t("language") === "pt"
                    ? "Acompanhe o progresso dos projetos ativos de gestão florestal e prevenção de incêndios."
                    : "Track the progress of active forest management and fire prevention projects."}
              </p>
            </div>

            {/* Search and Filter */}
            <div className="flex flex-col lg:flex-row gap-4 mb-8">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                    placeholder={t("language") === "pt" ? "Pesquisar projetos..." : "Search projects..."}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                />
              </div>
            </div>

            {/* Projects Grid */}
            <div className="space-y-8 mb-12">
              {loading ? renderLoadingSkeleton() : error ? (
                  <div className="text-center text-red-500 bg-red-50 p-6 rounded-lg">
                    <h3 className="font-bold text-lg mb-2">Error Loading Projects</h3>
                    <p className="text-sm">{error}</p>
                  </div>
              ) : filteredProjects.length === 0 ? (
                  <div className="text-center text-gray-500 py-12">
                    <h3 className="text-xl font-medium">No Projects Found</h3>
                    <p>There are no active projects in development at the moment.</p>
                  </div>
              ) : (
                  filteredProjects.map((project) => (
                      <Card key={project.id} className="bg-white border-blue-100 hover:shadow-xl transition-shadow">
                        <CardHeader>
                          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-4">
                            <div className="flex flex-wrap items-center gap-2">
                              <Clock className="h-6 w-6 text-blue-600" />
                              <Badge className={getCategoryColor(project.category)}>{getCategoryName(project.category)}</Badge>
                              <Badge className={getStatusColor(project.status)}>{getStatusName(project.status)}</Badge>
                              <Badge variant="outline" className="text-blue-700 border-blue-300">
                                {getPhaseName(project.phase)}
                              </Badge>
                            </div>
                          </div>
                          <CardTitle className="text-2xl text-blue-900">
                            {t("language") === "pt" ? project.namePortuguese : project.name}
                          </CardTitle>
                          <p className="text-gray-600">
                            {t("language") === "pt" ? project.descriptionPortuguese : project.description}
                          </p>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-6">
                            <div>
                              <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium text-gray-700">
                          {t("language") === "pt" ? "Progresso Geral" : "Overall Progress"}
                        </span>
                                <span className="text-sm font-bold text-blue-600">{project.progress}%</span>
                              </div>
                              <Progress value={project.progress} className="h-3" />
                            </div>

                            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                              <div className="flex items-center gap-2">
                                <Calendar className="h-4 w-4 text-gray-500" />
                                <div>
                                  <div className="text-gray-500">{t("language") === "pt" ? "Início" : "Started"}</div>
                                  <div className="font-medium">
                                    {new Date(project.startDate).toLocaleDateString(t("language") === "pt" ? "pt-PT" : "en-US")}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4 text-gray-500" />
                                <div>
                                  <div className="text-gray-500">{t("language") === "pt" ? "Conclusão" : "Expected"}</div>
                                  <div className="font-medium">
                                    {new Date(project.expectedCompletion).toLocaleDateString(
                                        t("language") === "pt" ? "pt-PT" : "en-US",
                                    )}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <MapPin className="h-4 w-4 text-gray-500" />
                                <div>
                                  <div className="text-gray-500">{t("language") === "pt" ? "Localização" : "Location"}</div>
                                  <div className="font-medium">
                                    {t("language") === "pt" ? project.locationPortuguese : project.location}
                                  </div>
                                </div>
                              </div>
                              <div className="flex items-center gap-2">
                                <Users className="h-4 w-4 text-gray-500" />
                                <div>
                                  <div className="text-gray-500">{t("language") === "pt" ? "Equipa" : "Team"}</div>
                                  <div className="font-medium">
                                    {project.teamSize} {t("language") === "pt" ? "membros" : "members"}
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div>
                              <h4 className="font-semibold text-gray-900 mb-3">
                                {t("language") === "pt" ? "Marcos do Projeto" : "Project Milestones"}
                              </h4>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {project.milestones.map((milestone, index) => (
                                    <div key={index} className="flex items-center gap-3">
                                      {milestone.completed ? (
                                          <CheckCircle2 className="h-5 w-5 text-green-500" />
                                      ) : (
                                          <div className="h-5 w-5 border-2 border-gray-300 rounded-full" />
                                      )}
                                      <span
                                          className={`text-sm ${milestone.completed ? "text-green-700 font-medium" : "text-gray-600"}`}
                                      >
                              {t("language") === "pt" ? milestone.namePortuguese : milestone.name}
                            </span>
                                    </div>
                                ))}
                              </div>
                            </div>

                            <div>
                              <h4 className="font-semibold text-gray-900 mb-3">
                                {t("language") === "pt" ? "Equipa Responsável" : "Responsible Team"}
                              </h4>
                              <div className="text-sm">
                                <p><strong>PRBO(s):</strong> {project.team.prbo.join(", ")}</p>
                                <p><strong>PO(s):</strong> {project.team.pos.join(", ")}</p>
                              </div>
                            </div>

                            <div className="flex gap-2 pt-4 border-t border-gray-100">
                              <Button size="sm" className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700">
                                <Eye className="h-4 w-4" />
                                {t("language") === "pt" ? "Ver Detalhes" : "View Details"}
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                  )))}
            </div>
          </div>
        </div>
      </AuthenticatedLayout>
  )
}