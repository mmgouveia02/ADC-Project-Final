"use client"

import React from "react"
import type { ReactElement } from "react"
import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { Loader2, Upload, FileText, Map, MapPin, Info } from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { apiService, type WorksheetSummary, type WorksheetData } from "@/lib/api"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { useLanguage } from "@/hooks/useLanguage"
import { Skeleton } from "@/components/ui/skeleton"
import { AppHeader } from "@/components/app-header"
import { LanguageSwitcher } from "@/components/language-switcher"
import Link from "next/link"
import { ApprovalRequestDetailsDialog } from "@/components/approval-request-details-dialog"
import { ExecutionSheetManager } from "@/components/execution-sheet-manager"
import { toast } from "@/hooks/use-toast"

declare global {
  interface Window {
    google: any
    L: any
  }
}

function FallbackMap({ worksheets }: { worksheets: WorksheetSummary[] }) {
  const [selectedWorksheet, setSelectedWorksheet] = useState<WorksheetSummary | null>(null)
  const { t } = useLanguage()

  const getColorForWorksheet = (index: number) => {
    const colors = [
      "#FF6B6B",
      "#4ECDC4",
      "#45B7D1",
      "#96CEB4",
      "#FFEAA7",
      "#DDA0DD",
      "#98D8C8",
      "#F39C12",
      "#E74C3C",
      "#9B59B6",
    ]
    return colors[index % colors.length]
  }

  return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Worksheet Locations (Fallback View)
          </h3>
          <div className="flex items-center gap-2">
            <Badge variant="outline">{worksheets.length} worksheets</Badge>
          </div>
        </div>

        <div className="h-96 w-full rounded-lg border bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
          <div className="text-center max-w-md">
            <Map className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 mb-2">Interactive Map Unavailable</h3>
            <p className="text-gray-600 mb-4">Google Maps is not loading properly.</p>
            <div className="text-sm text-gray-500 space-y-2">
              <p>📍 Worksheet locations are listed below</p>
            </div>
          </div>
        </div>

        {worksheets.length > 0 ? (
            <div className="space-y-4">
              <h4 className="font-medium text-gray-900">Worksheet Locations:</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {worksheets.map((worksheet, index) => (
                    <Card
                        key={worksheet.id}
                        className="cursor-pointer hover:shadow-md transition-shadow"
                        onClick={() => setSelectedWorksheet(worksheet)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center gap-3 mb-2">
                          <div
                              className="w-4 h-4 rounded-full border-2 border-white shadow-sm"
                              style={{ backgroundColor: getColorForWorksheet(index) }}
                          />
                          <span className="font-medium">Worksheet {worksheet.id}</span>
                        </div>
                        <div className="space-y-1 text-sm text-gray-600">
                          <p>
                            <strong>POSA:</strong> {worksheet.posa_code}
                          </p>
                          <p>
                            <strong>POSP:</strong> {worksheet.posp_code}
                          </p>
                          <p>
                            <strong>Provider:</strong> {worksheet.service_provider_id}
                          </p>
                          <p>
                            <strong>Features:</strong> {worksheet.features?.length || 0}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                ))}
              </div>
            </div>
        ) : (
            <div className="text-center py-8 text-gray-500">
              <MapPin className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No worksheet data available to display</p>
            </div>
        )}

        {selectedWorksheet && (
            <Card className="bg-blue-50 border-blue-200">
              <CardHeader>
                <CardTitle className="text-blue-900">Selected Worksheet Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p>
                      <strong>ID:</strong> {selectedWorksheet.id}
                    </p>
                    <p>
                      <strong>POSA:</strong> {selectedWorksheet.posa_code}
                    </p>
                    <p>
                      <strong>POSP:</strong> {selectedWorksheet.posp_code}
                    </p>
                  </div>
                  <div>
                    <p>
                      <strong>Provider ID:</strong> {selectedWorksheet.service_provider_id}
                    </p>
                    <p>
                      <strong>Issue Date:</strong> {selectedWorksheet.issue_date}
                    </p>
                    <p>
                      <strong>Features:</strong> {selectedWorksheet.features?.length || 0}
                    </p>
                  </div>
                </div>
                <Button
                    variant="outline"
                    size="sm"
                    className="mt-4 bg-transparent"
                    onClick={() => setSelectedWorksheet(null)}
                >
                  {t("close")}
                </Button>
              </CardContent>
            </Card>
        )}
      </div>
  )
}

function GoogleMapsComponent({ worksheets }: { worksheets: WorksheetSummary[] }) {
  const mapRef = React.useRef<HTMLDivElement>(null)
  const [map, setMap] = useState<any | null>(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [polygons, setPolygons] = useState<any[]>([])
  const [debugInfo, setDebugInfo] = useState<string[]>([])
  const [mapInitialized, setMapInitialized] = useState(false)

  const addDebugInfo = (message: string) => {
    console.log("Map Debug:", message)
    setDebugInfo((prev) => [...prev.slice(-15), `${new Date().toLocaleTimeString()}: ${message}`])
  }

  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY

    addDebugInfo(`Starting Google Maps initialization`)
    addDebugInfo(`API Key present: ${!!apiKey}`)
    addDebugInfo(`API Key format: ${apiKey?.substring(0, 10)}...`)

    if (!apiKey || apiKey === "YOUR_API_KEY_HERE") {
      addDebugInfo("❌ No valid Google Maps API key found")
      setLoadError("Google Maps API key not configured")
      return
    }

    if (window.google && window.google.maps) {
      addDebugInfo("✅ Google Maps already loaded")
      setIsLoaded(true)
      return
    }

    const existingScript = document.querySelector('script[src*="maps.googleapis.com"]')
    if (existingScript) {
      addDebugInfo("⏳ Google Maps script already exists, waiting for load")
      existingScript.addEventListener("load", () => {
        addDebugInfo("✅ Existing Google Maps script loaded")
        setIsLoaded(true)
      })
      existingScript.addEventListener("error", (e) => {
        addDebugInfo("❌ Existing Google Maps script failed to load")
        console.error("Google Maps script error:", e)
        setLoadError("Failed to load Google Maps - check API key and billing")
      })
      return
    }

    addDebugInfo("📥 Creating new Google Maps script")
    const script = document.createElement("script")
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=geometry&callback=initMap`
    script.async = true
    script.defer = true

    window.initMap = () => {
      addDebugInfo("✅ Google Maps callback executed")
      setIsLoaded(true)
    }

    script.onload = () => {
      addDebugInfo("✅ Google Maps script loaded successfully")
      if (window.google && window.google.maps) {
        setIsLoaded(true)
      } else {
        addDebugInfo("❌ Google Maps object not available after script load")
        setLoadError("Google Maps failed to initialize")
      }
    }

    script.onerror = (e) => {
      addDebugInfo("❌ Failed to load Google Maps script")
      console.error("Google Maps script error:", e)
      setLoadError("Failed to load Google Maps - check API key and billing")
    }

    window.gm_authFailure = () => {
      addDebugInfo("❌ Google Maps authentication failed")
      setLoadError("Google Maps API authentication failed - check your API key")
    }

    document.head.appendChild(script)
    addDebugInfo("📤 Google Maps script added to document")

    return () => {
      const scriptToRemove = document.querySelector('script[src*="maps.googleapis.com"]')
      if (scriptToRemove && scriptToRemove.parentNode) {
        scriptToRemove.parentNode.removeChild(scriptToRemove)
      }
      delete window.gm_authFailure
      delete window.initMap
    }
  }, [])

  useEffect(() => {
    if (!isLoaded || !mapRef.current || map || !window.google || mapInitialized) return

    addDebugInfo("🗺️ Initializing Google Maps")

    try {
      const newMap = new window.google.maps.Map(mapRef.current, {
        center: { lat: 39.5, lng: -8.0 },
        zoom: 7,
        mapTypeId: window.google.maps.MapTypeId.SATELLITE,
        mapTypeControl: true,
        streetViewControl: false,
        fullscreenControl: true,
        zoomControl: true,
      })

      const testMarker = new window.google.maps.Marker({
        position: { lat: 39.5, lng: -8.0 },
        map: newMap,
        title: "Test Marker - Center of Portugal",
        icon: {
          url:
              "data:image/svg+xml;charset=UTF-8," +
              encodeURIComponent(`
            <svg width="20" height="20" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg">
              <circle cx="10" cy="10" r="8" fill="red" stroke="white" strokeWidth="2"/>
              <text x="10" y="14" textAnchor="middle" fill="white" fontSize="12">📍</text>
            </svg>
          `),
          scaledSize: new window.google.maps.Size(20, 20),
        },
      })

      addDebugInfo("✅ Map initialized successfully with test marker")
      setMap(newMap)
      setMapInitialized(true)
    } catch (error) {
      addDebugInfo(`❌ Map initialization error: ${error}`)
      setLoadError("Failed to initialize map")
      console.error("Map initialization error:", error)
    }
  }, [isLoaded, map, mapInitialized])

  useEffect(() => {
    if (!map || !window.google || !mapInitialized) {
      addDebugInfo("⏳ Map not ready for polygon rendering")
      return
    }

    addDebugInfo(`🔄 Processing ${worksheets.length} worksheets for polygon rendering`)

    polygons.forEach((polygon) => {
      polygon.setMap(null)
    })
    setPolygons([])

    if (worksheets.length === 0) {
      addDebugInfo("📭 No worksheets to display")
      return
    }

    const newPolygons: any[] = []
    let totalFeatures = 0
    let successfulPolygons = 0
    let failedPolygons = 0

    worksheets.forEach((worksheet, worksheetIndex) => {
      addDebugInfo(`📋 Processing worksheet ${worksheet.id} (${worksheetIndex + 1}/${worksheets.length})`)

      if (!worksheet.features || worksheet.features.length === 0) {
        addDebugInfo(`📭 Worksheet ${worksheet.id} has no features`)
        return
      }

      totalFeatures += worksheet.features.length
      addDebugInfo(`📊 Worksheet ${worksheet.id} has ${worksheet.features.length} features`)

      worksheet.features.forEach((feature, featureIndex) => {
        try {
          addDebugInfo(`🔍 Processing feature ${featureIndex + 1} of worksheet ${worksheet.id}`)

          if (!feature.geometry) {
            addDebugInfo(`❌ Feature ${featureIndex + 1} has no geometry`)
            failedPolygons++
            return
          }

          if (feature.geometry.type !== "Polygon") {
            addDebugInfo(`❌ Feature ${featureIndex + 1} is not a polygon (type: ${feature.geometry.type})`)
            failedPolygons++
            return
          }

          if (!feature.geometry.coordinates) {
            addDebugInfo(`❌ Feature ${featureIndex + 1} has no coordinates`)
            failedPolygons++
            return
          }

          const coordinates = feature.geometry.coordinates[0]
          if (!Array.isArray(coordinates) || coordinates.length < 4) {
            addDebugInfo(`❌ Invalid coordinate ring: ${coordinates?.length || 0} points`)
            failedPolygons++
            return
          }

          const paths = coordinates
              .map((coord: any) => {
                if (!Array.isArray(coord) || coord.length < 2) {
                  return null
                }
                return {
                  lat: coord[1],
                  lng: coord[0],
                }
              })
              .filter((coord) => coord !== null)

          if (paths.length < 3) {
            addDebugInfo(`❌ Not enough valid coordinates: ${paths.length}`)
            failedPolygons++
            return
          }

          addDebugInfo(`✅ Creating polygon with ${paths.length} points`)

          const polygon = new window.google.maps.Polygon({
            paths: paths,
            strokeColor: getColorForWorksheet(worksheetIndex),
            strokeOpacity: 0.8,
            strokeWeight: 3,
            fillColor: getColorForWorksheet(worksheetIndex),
            fillOpacity: 0.4,
            clickable: true,
          })

          polygon.setMap(map)
          newPolygons.push(polygon)

          const infoWindow = new window.google.maps.InfoWindow({
            content: `
              <div style="max-width: 300px;">
                <h3 style="margin: 0 0 10px 0; color: #1f2937;">Worksheet ${worksheet.id}</h3>
                <div style="font-size: 14px; line-height: 1.4;">
                  <p style="margin: 5px 0;"><strong>POSA:</strong> ${worksheet.posa_code}</p>
                  <p style="margin: 5px 0;"><strong>POSP:</strong> ${worksheet.posp_code}</p>
                  <p style="margin: 5px 0;"><strong>AIGP:</strong> ${feature.properties?.aigp || "N/A"}</p>
                  <p style="margin: 5px 0;"><strong>Area:</strong> ${worksheet.operations?.[0]?.area_ha || "N/A"} ha</p>
                  <p style="margin: 5px 0;"><strong>Provider ID:</strong> ${worksheet.service_provider_id}</p>
                  <p style="margin: 5px 0;"><strong>Points:</strong> ${paths.length}</p>
                </div>
              </div>
            `,
          })

          polygon.addListener("click", (event: any) => {
            addDebugInfo(`🖱️ Polygon clicked for worksheet ${worksheet.id}`)
            infoWindow.setPosition(event.latLng)
            infoWindow.open(map)
          })

          successfulPolygons++
          addDebugInfo(`✅ Successfully created polygon for worksheet ${worksheet.id}, feature ${featureIndex + 1}`)
        } catch (error) {
          addDebugInfo(`❌ Error creating polygon for worksheet ${worksheet.id}, feature ${featureIndex + 1}: ${error}`)
          failedPolygons++
          console.error("Error creating polygon:", error)
        }
      })
    })

    setPolygons(newPolygons)
    addDebugInfo(
        `🎯 Polygon rendering complete: ${successfulPolygons} successful, ${failedPolygons} failed out of ${totalFeatures} total features`,
    )

    if (newPolygons.length > 0) {
      try {
        const bounds = new window.google.maps.LatLngBounds()
        newPolygons.forEach((polygon) => {
          polygon.getPath().forEach((latLng: any) => {
            bounds.extend(latLng)
          })
        })
        map.fitBounds(bounds)
        addDebugInfo(`🎯 Map bounds adjusted to fit ${newPolygons.length} polygons`)
      } catch (error) {
        addDebugInfo(`❌ Error fitting bounds: ${error}`)
      }
    } else {
      addDebugInfo("⚠️ No polygons created - map will remain at default view")
    }
  }, [map, worksheets, mapInitialized])

  const getColorForWorksheet = (index: number) => {
    const colors = [
      "#FF6B6B",
      "#4ECDC4",
      "#45B7D1",
      "#96CEB4",
      "#FFEAA7",
      "#DDA0DD",
      "#98D8C8",
      "#F39C12",
      "#E74C3C",
      "#9B59B6",
    ]
    return colors[index % colors.length]
  }

  if (loadError) {
    return <FallbackMap worksheets={worksheets} />
  }

  if (!isLoaded) {
    return (
        <div className="space-y-4">
          <div className="h-96 flex items-center justify-center bg-gray-100 rounded-lg">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-2" />
              <p>Loading Google Maps...</p>
              <p className="text-sm text-gray-500 mt-2">This may take a few moments</p>
            </div>
          </div>
        </div>
    )
  }

  return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Interactive Worksheet Map
          </h3>
          <div className="flex items-center gap-2">
            <Badge variant="outline">{worksheets.length} worksheets</Badge>
            <Badge variant="outline">{polygons.length} polygons</Badge>
            {mapInitialized && <Badge className="bg-green-600">Map Ready</Badge>}
          </div>
        </div>

        <div ref={mapRef} className="h-96 w-full rounded-lg border" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="text-sm text-gray-600">
            <p className="flex items-center gap-1 mb-2">
              <Info className="h-4 w-4" />
              Click on any polygon to view worksheet details
            </p>
            {worksheets.length === 0 && <p className="text-orange-600">No worksheet data available to display on map.</p>}
            {worksheets.length > 0 && polygons.length === 0 && (
                <p className="text-orange-600">Worksheets loaded but no polygons could be rendered.</p>
            )}
            {mapInitialized && <p className="text-green-600">✅ Map initialized successfully.</p>}
          </div>

          {polygons.length > 0 && (
              <div className="text-sm">
                <p className="font-medium mb-2">Worksheet Colors:</p>
                <div className="grid grid-cols-2 gap-1">
                  {worksheets.slice(0, 6).map((worksheet, index) => (
                      <div key={worksheet.id} className="flex items-center gap-2">
                        <div className="w-4 h-4 rounded border" style={{ backgroundColor: getColorForWorksheet(index) }} />
                        <span className="text-xs">ID: {worksheet.id}</span>
                      </div>
                  ))}
                  {worksheets.length > 6 && (
                      <div className="text-xs text-gray-500 col-span-2">+{worksheets.length - 6} more...</div>
                  )}
                </div>
              </div>
          )}
        </div>
      </div>
  )
}

function WorksheetMap({ worksheets }: { worksheets: WorksheetSummary[] }) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY

  if (!apiKey || apiKey === "YOUR_API_KEY_HERE") {
    return <FallbackMap worksheets={worksheets} />
  }

  return <GoogleMapsComponent worksheets={worksheets} />
}

function WorksheetUpload({ onUploadSuccess }: { onUploadSuccess: () => void }) {
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const { toast } = useToast()
  const { t } = useLanguage()

  const handleFileUpload = async (file: File) => {
    if (!file.name.toLowerCase().endsWith(".geojson") && !file.name.toLowerCase().endsWith(".json")) {
      toast({
        title: "Invalid file type",
        description: "Please upload a GeoJSON file (.geojson or .json)",
        variant: "destructive",
      })
      return
    }

    setIsUploading(true)
    try {
      const fileContent = await file.text()
      const worksheetData: WorksheetData = JSON.parse(fileContent)

      if (!worksheetData.type || worksheetData.type !== "FeatureCollection") {
        throw new Error("Invalid GeoJSON format: must be a FeatureCollection")
      }

      if (!worksheetData.features || !Array.isArray(worksheetData.features)) {
        throw new Error("Invalid GeoJSON format: missing or invalid features array")
      }

      const result = await apiService.importWorksheet(worksheetData)
      if (result.success) {
        toast({
          title: t("success"),
          description: "Worksheet imported successfully",
        })
        onUploadSuccess()
      } else {
        throw new Error(result.error || "Failed to import worksheet")
      }
    } catch (error) {
      toast({
        title: t("error"),
        description: error instanceof Error ? error.message : "Failed to import worksheet",
        variant: "destructive",
      })
    } finally {
      setIsUploading(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const files = Array.from(e.dataTransfer.files)

    if (files.length > 0) {
      const file = files[0]
      if (file.name.toLowerCase().endsWith(".geojson") || file.name.toLowerCase().endsWith(".json")) {
        handleFileUpload(file)
      } else {
        toast({
          title: "Invalid file type",
          description: "Please upload a GeoJSON file (.geojson or .json)",
          variant: "destructive",
        })
      }
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (files && files.length > 0) {
      handleFileUpload(files[0])
    }
  }

  return (
      <div
          className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              isDragging ? "border-green-500 bg-green-50" : "border-gray-300"
          }`}
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
      >
        {isUploading ? (
            <div className="flex flex-col items-center">
              <Loader2 className="h-8 w-8 animate-spin text-green-600 mb-4" />
              <p className="text-gray-600">Importing worksheet...</p>
            </div>
        ) : (
            <div className="flex flex-col items-center">
              <Upload className="h-12 w-12 text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Upload Worksheet</h3>
              <p className="text-gray-600 mb-4">Drag and drop a GeoJSON file here, or click to select</p>
              <div className="text-sm text-gray-500 space-y-1">
                <p>• Supported formats: .geojson, .json</p>
                <p>• Must be a valid GeoJSON FeatureCollection</p>
                <p>• Contains geographic features with coordinates</p>
              </div>
              <input type="file" accept=".geojson,.json" onChange={handleFileSelect} className="hidden" id="file-upload" />
              <label htmlFor="file-upload">
                <Button asChild className="bg-green-700 hover:bg-green-800 mt-4">
                  <span>Select GeoJSON File</span>
                </Button>
              </label>
            </div>
        )}
      </div>
  )
}

export default function PartnerPanel(): ReactElement {
  const { t } = useLanguage()
  const { userInfo, loading: authLoading, handleLogout } = useAuth()
  const [approvalRequests, setApprovalRequests] = useState<any[]>([])
  const [worksheets, setWorksheets] = useState<WorksheetSummary[]>([])
  const [loading, setLoading] = useState(true)
  const [worksheetLoading, setWorksheetLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false)
  const [selectedRequest, setSelectedRequest] = useState<any | null>(null)

  const fetchApprovalRequests = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiService.listApprovalRequests()
      if (response.success && response.data) {
        setApprovalRequests(response.data)
      } else {
        setError(response.error || t("error"))
        toast({
          title: t("error"),
          description: response.error || t("error"),
          variant: "destructive",
        })
      }
    } catch (e: any) {
      setError(e.message)
      toast({
        title: t("error"),
        description: `${t("error")}: ${e.message}`,
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }, [t])

  const fetchWorksheets = useCallback(async () => {
    setWorksheetLoading(true)
    try {
      const result = await apiService.searchGenWorksheets()
      if (result.success && result.data) {
        setWorksheets(result.data)
      } else {
        toast({
          title: t("error"),
          description: result.error || "Failed to load worksheets for operations.",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: t("error"),
        description: "Failed to load worksheets for operations.",
        variant: "destructive",
      })
    } finally {
      setWorksheetLoading(false)
    }
  }, [t])

  useEffect(() => {
    if (!authLoading) {
      if (userInfo?.role === "SMBO" || userInfo?.role === "SYSADMIN" || userInfo?.role === "PRBO") {
        fetchApprovalRequests()
      }

      if (userInfo?.role === "SMBO" || userInfo?.role === "SYSADMIN" || userInfo?.role === "PRBO") {
        fetchWorksheets()
      }
    }
  }, [authLoading, fetchApprovalRequests, fetchWorksheets, userInfo])

  const handleApprove = async (request: any) => {
    const response = await apiService.approvePartnerOperator(request)
    if (response.success) {
      toast({
        title: t("success"),
        description: `${t("accept")} ${request.username} ${t("for")} ${request.partnerName}.`,
      })
      fetchApprovalRequests()
    } else {
      toast({
        title: t("error"),
        description: response.error || `${t("reject")} ${request.username}.`,
        variant: "destructive",
      })
    }
  }

  const handleReject = async (request: any) => {
    const response = await apiService.rejectPartnerOperator(request)
    if (response.success) {
      toast({
        title: t("success"),
        description: `${t("reject")} ${request.username} ${t("for")} ${request.partnerName}.`,
      })
      fetchApprovalRequests()
    } else {
      toast({
        title: t("error"),
        description: response.error || `${t("reject")} ${request.username}.`,
        variant: "destructive",
      })
    }
  }

  const handleView = (request: any) => {
    setSelectedRequest(request)
    setIsViewDialogOpen(true)
  }

  const additionalHeaderContent = (
      <>
        <LanguageSwitcher />
        <Link href="/about">
          <Button variant="ghost">{t("about")}</Button>
        </Link>
      </>
  )

  const canManageApprovals = userInfo?.role === "SMBO" || userInfo?.role === "SYSADMIN" || userInfo?.role === "PRBO"
  const canManageExecutionSheets =
      userInfo?.role === "SMBO" || userInfo?.role === "SYSADMIN" || userInfo?.role === "PRBO"

  if (authLoading) {
    return (
        <div className="flex flex-col min-h-screen">
          <AppHeader showUserDropdown={false} additionalHeaderContent={additionalHeaderContent} />
          <main className="flex-1 container mx-auto max-w-3xl px-6 py-10">
            <Skeleton className="h-10 w-1/2 mb-4" />
            <Skeleton className="h-6 w-full mb-8" />
            <Card>
              <CardHeader>
                <Skeleton className="h-6 w-1/3" />
              </CardHeader>
              <CardContent className="space-y-2">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
              </CardContent>
            </Card>
          </main>
        </div>
    )
  }

  if (!canManageApprovals && !canManageExecutionSheets) {
    return (
        <>
          <AppHeader userInfo={userInfo} onLogout={handleLogout} additionalHeaderContent={additionalHeaderContent} />
          <main className="container mx-auto max-w-3xl px-6 py-10">
            <h1 className="text-3xl font-bold mb-4">{t("partnerPanel")}</h1>
            <Card>
              <CardContent className="py-8">
                <div className="text-center text-muted-foreground">
                  <p>{t("noPermission")}</p>
                  <p>{t("contactAdmin")}</p>
                </div>
              </CardContent>
            </Card>
          </main>
        </>
    )
  }

  return (
      <>
        <AppHeader userInfo={userInfo} onLogout={handleLogout} additionalHeaderContent={additionalHeaderContent} />
        <main className="container mx-auto max-w-3xl px-6 py-10">
          <h1 className="text-3xl font-bold mb-4">{t("partnerPanel")}</h1>
          <p className="text-muted-foreground leading-relaxed mb-8">{t("partnerPanelContent")}</p>

          <Tabs defaultValue="approvalRequests" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="approvalRequests">{t("approvalRequests")}</TabsTrigger>
              <TabsTrigger value="executionSheets">{t("executionSheets")}</TabsTrigger>
            </TabsList>

            <TabsContent value="approvalRequests">
              <Card>
                <CardHeader>
                  <CardTitle>{t("approvalRequests")}</CardTitle>
                </CardHeader>
                <CardContent>
                  {loading ? (
                      <div className="space-y-2">
                        <Skeleton className="h-8 w-full" />
                        <Skeleton className="h-8 w-full" />
                        <Skeleton className="h-8 w-full" />
                      </div>
                  ) : error ? (
                      <div className="text-red-500">
                        {t("error")}: {error}
                      </div>
                  ) : approvalRequests.length === 0 ? (
                      <div className="text-muted-foreground text-center py-8">{t("noApprovalRequests")}</div>
                  ) : (
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>{t("operatorUsername")}</TableHead>
                            <TableHead>{t("operatorPartner")}</TableHead>
                            <TableHead className="text-right">{t("actions")}</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {approvalRequests.map((request, index) => (
                              <TableRow key={index}>
                                <TableCell>{request.username}</TableCell>
                                <TableCell>{request.partnerName}</TableCell>
                                <TableCell className="text-right">
                                  <Button
                                      variant="outline"
                                      size="sm"
                                      className="mr-2 bg-transparent"
                                      onClick={() => handleView(request)}
                                  >
                                    {t("view")}
                                  </Button>
                                  <Button variant="default" size="sm" className="mr-2" onClick={() => handleApprove(request)}>
                                    {t("accept")}
                                  </Button>
                                  <Button variant="destructive" size="sm" onClick={() => handleReject(request)}>
                                    {t("reject")}
                                  </Button>
                                </TableCell>
                              </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="executionSheets">
              <Card className="bg-white border-purple-100">
                <CardHeader>
                  <CardTitle className="text-purple-900 flex items-center gap-2">
                    <FileText className="h-5 w-5" />
                    Execution Sheets Management
                  </CardTitle>
                  <CardDescription>{t("manageExecutionSheets")}</CardDescription>
                </CardHeader>
                <CardContent>
                  {worksheetLoading ? (
                      <div className="flex items-center justify-center py-8">
                        <Skeleton className="h-6 w-1/3 mb-2" />
                        <Skeleton className="h-4 w-1/2" />
                        <p className="mt-4">{t("loadingWorksheets")}</p>
                      </div>
                  ) : (
                      <ExecutionSheetManager worksheets={worksheets} onExecutionSheetUpdate={fetchWorksheets} />
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </main>

        <ApprovalRequestDetailsDialog
            isOpen={isViewDialogOpen}
            onOpenChange={setIsViewDialogOpen}
            request={selectedRequest}
        />
      </>
  )
}
