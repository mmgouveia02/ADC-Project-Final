"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { AuthenticatedLayout } from "@/components/authenticated-layout"
import { useLanguage } from "@/hooks/useLanguage"
import { LanguageSwitcher } from "@/components/language-switcher"
import { Skeleton } from "@/components/ui/skeleton"
import { apiService, type FinishedProject } from "@/lib/api"
import {
  ArrowLeft,
  Search,
  CheckCircle,
  Calendar,
  MapPin,
  Users,
  TreePine,
  Shield,
  Download,
  Eye,
  Filter,
} from "lucide-react"
import Link from "next/link"

export default function FinishedProjectsPage() {
  const { t } = useLanguage()
  const [projects, setProjects] = useState<FinishedProject[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [filteredProjects, setFilteredProjects] = useState<FinishedProject[]>([])

  const fetchFinishedProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiService.getFinishedProjects();
      if (response.success && response.data) {
        setProjects(response.data);
      } else {
        setError(response.error || "Failed to load finished projects.");
      }
    } catch (e: any) {
      setError(e.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFinishedProjects();
  }, [fetchFinishedProjects]);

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

    setFilteredProjects(filtered)
  }, [searchTerm, selectedCategory, projects])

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

  const renderLoadingSkeleton = () => (
      <>
        <div className="grid lg:grid-cols-2 gap-8 mb-12">
          {[1, 2].map(i => (
              <Card key={i} className="bg-white border-green-100">
                <CardHeader>
                  <Skeleton className="h-6 w-1/2 mb-4" />
                  <Skeleton className="h-4 w-3/4" />
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <Skeleton className="h-5 w-full" />
                    <Skeleton className="h-5 w-full" />
                  </div>
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-24 w-full" />
                </CardContent>
              </Card>
          ))}
        </div>
        <Card className="bg-gray-200 h-64"><CardContent className="p-8"><Skeleton className="w-full h-full" /></CardContent></Card>
      </>
  );

  const summary = {
    totalTrees: projects.reduce((sum, p) => sum + p.treesPlanted, 0),
    totalArea: projects.reduce((sum, p) => sum + p.area, 0),
    totalFirebreaks: projects.reduce((sum, p) => sum + p.firebreaksCreated, 0),
    totalStations: projects.reduce((sum, p) => sum + p.monitoringStations, 0),
  };

  return (
      <AuthenticatedLayout>
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50">
          <div className="container mx-auto py-8 px-4 max-w-7xl">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
              <div className="flex items-center gap-4">
                <Link href="/home">
                  <Button
                      variant="outline"
                      className="flex items-center gap-2 bg-white hover:bg-gray-50 border-green-200 hover:border-green-300"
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
              <h1 className="text-4xl font-bold text-green-900 mb-4">
                {t("language") === "pt" ? "Projetos Concluídos" : "Finished Projects"}
              </h1>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                {t("language") === "pt"
                    ? "Explore os projetos de gestão florestal concluídos com sucesso e os seus impactos positivos no ambiente."
                    : "Explore successfully completed forest management projects and their positive environmental impacts."}
              </p>
            </div>

            {/* Search and Filter */}
            <div className="flex flex-col md:flex-row gap-4 mb-8">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                    placeholder={t("language") === "pt" ? "Pesquisar projetos..." : "Search projects..."}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                />
              </div>
              <div className="flex gap-2">
                <Button
                    variant={selectedCategory === "all" ? "default" : "outline"}
                    onClick={() => setSelectedCategory("all")}
                    className="flex items-center gap-2"
                >
                  <Filter className="h-4 w-4" />
                  {t("language") === "pt" ? "Todos" : "All"}
                </Button>
                <Button
                    variant={selectedCategory === "prevention" ? "default" : "outline"}
                    onClick={() => setSelectedCategory("prevention")}
                >
                  {t("language") === "pt" ? "Prevenção" : "Prevention"}
                </Button>
              </div>
            </div>

            {loading ? renderLoadingSkeleton() : error ? (
                <div className="text-center text-red-500 bg-red-50 p-6 rounded-lg">
                  <h3 className="font-bold text-lg mb-2">Error Loading Projects</h3>
                  <p className="text-sm">{error}</p>
                </div>
            ) : filteredProjects.length === 0 ? (
                <div className="text-center text-gray-500 py-12">
                  <h3 className="text-xl font-medium">No Projects Found</h3>
                  <p>There are no projects where all operations have been completed.</p>
                </div>
            ) : (
                <>
                  <div className="grid lg:grid-cols-2 gap-8 mb-12">
                    {filteredProjects.map((project) => (
                        <Card key={project.id} className="bg-white border-green-100 hover:shadow-xl transition-shadow">
                          <CardHeader>
                            <div className="flex justify-between items-start mb-4">
                              <div className="flex items-center gap-2">
                                <CheckCircle className="h-6 w-6 text-green-600" />
                                <Badge className={getCategoryColor(project.category)}>{getCategoryName(project.category)}</Badge>
                              </div>
                              <Badge variant="outline" className="text-green-700 border-green-300">
                                {t("language") === "pt" ? "Concluído" : "Completed"}
                              </Badge>
                            </div>
                            <CardTitle className="text-xl text-green-900">
                              {t("language") === "pt" ? project.namePortuguese : project.name}
                            </CardTitle>
                            <p className="text-gray-600">
                              {t("language") === "pt" ? project.descriptionPortuguese : project.description}
                            </p>
                          </CardHeader>
                          <CardContent>
                            <div className="space-y-4">
                              <div className="grid grid-cols-2 gap-4 text-sm">
                                <div className="flex items-center gap-2">
                                  <Calendar className="h-4 w-4 text-gray-500" />
                                  <span className="text-gray-600">
                            {new Date(project.completedDate).toLocaleDateString(t("language") === "pt" ? "pt-PT" : "en-US")}
                            </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <MapPin className="h-4 w-4 text-gray-500" />
                                  <span className="text-gray-600">
                            {t("language") === "pt" ? project.locationPortuguese : project.location}
                            </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Users className="h-4 w-4 text-gray-500" />
                                  <span className="text-gray-600">
                            {project.teamSize} {t("language") === "pt" ? "membros da equipa" : "team members"}
                            </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Shield className="h-4 w-4 text-gray-500" />
                                  <span className="text-gray-600">{project.area.toFixed(2)} ha</span>
                                </div>
                              </div>
                              <div className="border-t border-gray-100 pt-4">
                                <h4 className="font-semibold text-gray-900 mb-3">
                                  {t("language") === "pt" ? "Resultados Principais" : "Key Outcomes"}
                                </h4>
                                <div className="space-y-2">
                                  {(t("language") === "pt" ? project.outcomesPortuguese : project.outcomes).map(
                                      (outcome, index) => (
                                          <div key={index} className="flex items-start gap-2">
                                            <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                                            <span className="text-sm text-gray-700">{outcome}</span>
                                          </div>
                                      ),
                                  )}
                                </div>
                              </div>
                              <div className="flex gap-2 pt-4 border-t border-gray-100">
                                <Button size="sm" className="flex items-center gap-2 bg-green-600 hover:bg-green-700">
                                  <Eye className="h-4 w-4" />
                                  {t("language") === "pt" ? "Ver Detalhes" : "View Details"}
                                </Button>
                                <Button size="sm" variant="outline" className="flex items-center gap-2 bg-transparent">
                                  <Download className="h-4 w-4" />
                                  {t("language") === "pt" ? "Relatório" : "Report"}
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                    ))}
                  </div>
                  <Card className="bg-gradient-to-r from-green-600 to-blue-600 text-white">
                    <CardContent className="p-8">
                      <div className="text-center mb-8">
                        <h2 className="text-3xl font-bold mb-2">
                          {t("language") === "pt" ? "Impacto Total dos Projetos" : "Total Project Impact"}
                        </h2>
                        <p className="text-green-100">
                          {t("language") === "pt"
                              ? "Resultados cumulativos de todos os projetos concluídos"
                              : "Cumulative results from all completed projects"}
                        </p>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                        <div className="text-center">
                          <div className="text-4xl font-bold mb-2">
                            {summary.totalTrees.toLocaleString()}
                          </div>
                          <div className="text-green-100 flex items-center justify-center gap-2">
                            <TreePine className="h-5 w-5" />
                            {t("language") === "pt" ? "Árvores Plantadas" : "Trees Planted"}
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="text-4xl font-bold mb-2">
                            {summary.totalArea.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                          </div>
                          <div className="text-green-100 flex items-center justify-center gap-2">
                            <Shield className="h-5 w-5" />
                            {t("language") === "pt" ? "Hectares Protegidos" : "Hectares Protected"}
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="text-4xl font-bold mb-2">
                            {summary.totalFirebreaks}
                          </div>
                          <div className="text-green-100 flex items-center justify-center gap-2">
                            <MapPin className="h-5 w-5" />
                            {t("language") === "pt" ? "Km de Aceiros" : "Km of Firebreaks"}
                          </div>
                        </div>
                        <div className="text-center">
                          <div className="text-4xl font-bold mb-2">
                            {summary.totalStations}
                          </div>
                          <div className="text-green-100 flex items-center justify-center gap-2">
                            <Eye className="h-5 w-5" />
                            {t("language") === "pt" ? "Estações Ativas" : "Active Stations"}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </>
            )}
          </div>
        </div>
      </AuthenticatedLayout>
  )
}