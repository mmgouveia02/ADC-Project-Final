"use client"

import React from "react"
import type { ReactElement } from "react"
import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/hooks/use-toast"
import {
  Loader2,
  Upload,
  FileText,
  Search,
  Eye,
  Trash2,
  Calendar,
  AlertTriangle,
  Map,
  MapPin,
  Info,
} from "lucide-react"
import { AuthenticatedLayout } from "@/components/authenticated-layout"
import { useAuth } from "@/hooks/useAuth"
import { apiService, type WorksheetSummary, type WorksheetData } from "@/lib/api"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { useLanguage } from "@/hooks/useLanguage"
import { WorksheetDetailsDialog } from "@/components/worksheet-details-dialog"
import { ExecutionSheetManager } from "@/components/execution-sheet-manager" // Import ExecutionSheetManager

declare global {
  interface Window {
    google: any
    L: any
  }
}

// Simple fallback map component using basic HTML/CSS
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

      {/* Map placeholder with worksheet list */}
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

      {/* Worksheet locations list */}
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

      {/* Selected worksheet details */}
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

// Enhanced Google Maps component with comprehensive debugging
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

  // Load Google Maps script with comprehensive error handling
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

    // Check if Google Maps is already loaded
    if (window.google && window.google.maps) {
      addDebugInfo("✅ Google Maps already loaded")
      setIsLoaded(true)
      return
    }

    // Check if script is already being loaded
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

    // Add global callback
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

    // Listen for Google Maps API errors
    window.gm_authFailure = () => {
      addDebugInfo("❌ Google Maps authentication failed")
      setLoadError("Google Maps API authentication failed - check your API key")
    }

    document.head.appendChild(script)
    addDebugInfo("📤 Google Maps script added to document")

    return () => {
      // Cleanup
      const scriptToRemove = document.querySelector('script[src*="maps.googleapis.com"]')
      if (scriptToRemove && scriptToRemove.parentNode) {
        scriptToRemove.parentNode.removeChild(scriptToRemove)
      }
      delete window.gm_authFailure
      delete window.initMap
    }
  }, [])

  // Initialize map
  useEffect(() => {
    if (!isLoaded || !mapRef.current || map || !window.google || mapInitialized) return

    addDebugInfo("🗺️ Initializing Google Maps")

    try {
      const newMap = new window.google.maps.Map(mapRef.current, {
        center: { lat: 39.5, lng: -8.0 }, // Center of Portugal
        zoom: 7,
        mapTypeId: window.google.maps.MapTypeId.SATELLITE,
        mapTypeControl: true,
        streetViewControl: false,
        fullscreenControl: true,
        zoomControl: true,
      })

      // Add a test marker to verify map is working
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

  // Add polygons to map with enhanced debugging
  useEffect(() => {
    if (!map || !window.google || !mapInitialized) {
      addDebugInfo("⏳ Map not ready for polygon rendering")
      return
    }

    addDebugInfo(`🔄 Processing ${worksheets.length} worksheets for polygon rendering`)

    // Clear existing polygons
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

          // Enhanced coordinate validation and conversion
          const coordinates = feature.geometry.coordinates[0] // Get first ring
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
                lat: coord[1], // Latitude is second in GeoJSON
                lng: coord[0], // Longitude is first in GeoJSON
              }
            })
            .filter((coord) => coord !== null)

          if (paths.length < 3) {
            addDebugInfo(`❌ Not enough valid coordinates: ${paths.length}`)
            failedPolygons++
            return
          }

          addDebugInfo(`✅ Creating polygon with ${paths.length} points`)

          // Create polygon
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

          // Add info window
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

    // Fit map to show all polygons if any were created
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

        {/* Color Legend */}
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

// Main map component that chooses between Google Maps and fallback
function WorksheetMap({ worksheets }: { worksheets: WorksheetSummary[] }) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY

  // If no API key is configured, use fallback immediately
  if (!apiKey || apiKey === "YOUR_API_KEY_HERE") {
    return <FallbackMap worksheets={worksheets} />
  }

  // Try to use Google Maps
  return <GoogleMapsComponent worksheets={worksheets} />
}

// File upload component
function WorksheetUpload({ onUploadSuccess }: { onUploadSuccess: () => void }) {
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const { toast } = useToast()
  const { t } = useLanguage()

  const handleFileUpload = async (file: File) => {
    // Check if it's a GeoJSON file
    if (!file.name.toLowerCase().endsWith(".geojson") && !file.name.toLowerCase().endsWith(".json")) {
      toast({
        title: "Invalid file type",
        description: "Please upload a GeoJSON file (.geojson or .json)",
        variant: "destructive",
      })
      return
    }

    // Additional validation: check if the content is valid GeoJSON
    setIsUploading(true)
    try {
      const fileContent = await file.text()
      const worksheetData: WorksheetData = JSON.parse(fileContent)

      // Basic GeoJSON validation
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

export default function DashboardPage(): ReactElement {
  const { userInfo } = useAuth()
  const { t } = useLanguage()
  const [worksheets, setWorksheets] = useState<WorksheetSummary[]>([])
  const [detailedWorksheets, setDetailedWorksheets] = useState<WorksheetSummary[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedWorksheet, setSelectedWorksheet] = useState<WorksheetSummary | null>(null)
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false)
  const [viewType, setViewType] = useState<"general" | "detailed">("general")
  const { toast } = useToast()

  // Check user permissions
  const canImportDelete = userInfo?.role === "SMBO" || userInfo?.role === "SYSADMIN"
  const canViewDetailed = ["SMBO", "SDVBO", "SYSADMIN"].includes(userInfo?.role || "")
  const canViewGeneral = ["SMBO", "SDVBO", "SGVBO", "SYSADMIN"].includes(userInfo?.role || "")

  const loadWorksheets = useCallback(async () => {
    if (!canViewGeneral) return

    setIsLoading(true)
    try {
      const result = await apiService.searchGenWorksheets()
      if (result.success && result.data) {
        setWorksheets(result.data)
        console.log("Loaded general worksheets:", result.data)
      } else {
        toast({
          title: t("error"),
          description: result.error || "Failed to load worksheets",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: t("error"),
        description: "Failed to load worksheets",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }, [canViewGeneral, toast, t])

  const loadDetailedWorksheets = useCallback(async () => {
    if (!canViewDetailed) return

    try {
      const result = await apiService.searchDetWorksheets()
      if (result.success && result.data) {
        setDetailedWorksheets(result.data)
        console.log("Loaded detailed worksheets:", result.data)
      }
    } catch (error) {
      console.error("Failed to load detailed worksheets:", error)
    }
  }, [canViewDetailed])

  useEffect(() => {
    loadWorksheets()
    if (canViewDetailed) {
      loadDetailedWorksheets()
    }
  }, [loadWorksheets, loadDetailedWorksheets, canViewDetailed])

  const handleDeleteWorksheet = async (worksheetId: number) => {
    if (!canImportDelete) return

    try {
      const result = await apiService.deleteWorksheet(worksheetId)
      if (result.success) {
        toast({
          title: t("success"),
          description: "Worksheet deleted successfully",
        })
        loadWorksheets()
        if (canViewDetailed) {
          loadDetailedWorksheets()
        }
      } else {
        throw new Error(result.error || "Failed to delete worksheet")
      }
    } catch (error) {
      toast({
        title: t("error"),
        description: error instanceof Error ? error.message : "Failed to delete worksheet",
        variant: "destructive",
      })
    }
  }

  const handleViewWorksheet = async (worksheetId: number, type: "general" | "detailed") => {
    try {
      const result =
        type === "detailed"
          ? await apiService.viewDetWorksheet(worksheetId)
          : await apiService.viewGenWorksheet(worksheetId)

      if (result.success && result.data) {
        setSelectedWorksheet(result.data)
        setViewType(type)
        setIsDetailsDialogOpen(true)
      } else {
        throw new Error(result.error || "Failed to view worksheet")
      }
    } catch (error) {
      toast({
        title: t("error"),
        description: error instanceof Error ? error.message : "Failed to view worksheet",
        variant: "destructive",
      })
    }
  }

  const filteredWorksheets = worksheets.filter((worksheet) => {
    if (!searchTerm) return true
    return (
      worksheet.id.toString().includes(searchTerm) ||
      worksheet.posa_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      worksheet.posp_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      worksheet.service_provider_id.toString().includes(searchTerm)
    )
  })

  if (!canViewGeneral) {
    return (
      <AuthenticatedLayout>
        <div className="container mx-auto py-8 px-4 max-w-4xl">
          <Card className="bg-white border-red-200">
            <CardHeader>
              <CardTitle className="text-red-900 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Access Denied
              </CardTitle>
              <CardDescription>You don't have permission to access the worksheet dashboard.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                This page is only accessible to users with SMBO, SDVBO, SGVBO, or SYSADMIN roles.
              </p>
            </CardContent>
          </Card>
        </div>
      </AuthenticatedLayout>
    )
  }

  const tabsConfig = [
    { value: "worksheets", label: t("viewWorksheets") },
    { value: "map", label: t("mapView") },
    { value: "execution-sheets", label: t("executionSheets") }, // Added new tab
    ...(canImportDelete ? [{ value: "import", label: t("importWorksheet") }] : []),
  ]

  return (
    <AuthenticatedLayout>
      <div className="container mx-auto py-8 px-4 max-w-7xl">
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <FileText className="h-8 w-8 text-green-700" />
            <h1 className="text-3xl font-bold text-green-900">{t("worksheetManagement")}</h1>
            <Badge variant="secondary">{userInfo?.role}</Badge>
          </div>
          <p className="text-muted-foreground">{t("worksheetManagementDesc")}</p>
        </div>

        <Tabs defaultValue="worksheets" className="space-y-6">
          <TabsList className={`grid w-full grid-cols-${tabsConfig.length}`}>
            {tabsConfig.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value}>
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="worksheets">
            <Card className="bg-white border-green-100">
              <CardHeader>
                <CardTitle className="text-green-900">{t("viewWorksheets")}</CardTitle>
                <CardDescription>{t("worksheetManagementDesc")}</CardDescription>
              </CardHeader>
              <CardContent>
                {/* Search */}
                <div className="flex gap-4 mb-6">
                  <div className="flex-1">
                    <Label htmlFor="search">{t("searchWorksheets")}</Label>
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="search"
                        placeholder="Search by ID, POSA code, POSP code, or provider ID..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <div className="flex items-end">
                    <Button onClick={loadWorksheets} disabled={isLoading}>
                      <Search className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
                      {t("refresh")}
                    </Button>
                  </div>
                </div>

                {/* Worksheets Table */}
                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{t("id")}</TableHead>
                        <TableHead>POSA Code</TableHead>
                        <TableHead>POSP Code</TableHead>
                        <TableHead>Provider ID</TableHead>
                        <TableHead>Issue Date</TableHead>
                        <TableHead>Period</TableHead>
                        <TableHead>{t("actions")}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isLoading ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center py-8">
                            <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                            {t("loadingWorksheets")}
                          </TableCell>
                        </TableRow>
                      ) : filteredWorksheets.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                            {t("noWorksheetsFound")}
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredWorksheets.map((worksheet) => (
                          <TableRow key={worksheet.id}>
                            <TableCell className="font-medium">{worksheet.id}</TableCell>
                            <TableCell>{worksheet.posa_code}</TableCell>
                            <TableCell>{worksheet.posp_code}</TableCell>
                            <TableCell>{worksheet.service_provider_id}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1">
                                <Calendar className="h-4 w-4 text-gray-400" />
                                {worksheet.issue_date}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="text-sm">
                                <div>{worksheet.starting_date}</div>
                                <div className="text-gray-500">to {worksheet.finishing_date}</div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleViewWorksheet(worksheet.id, "general")}
                                  title="View General"
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                                {canViewDetailed && (
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleViewWorksheet(worksheet.id, "detailed")}
                                    title="View Detailed"
                                    className="bg-blue-50 hover:bg-blue-100"
                                  >
                                    <FileText className="h-4 w-4" />
                                  </Button>
                                )}
                                {canImportDelete && (
                                  <Button
                                    variant="destructive"
                                    size="sm"
                                    onClick={() => handleDeleteWorksheet(worksheet.id)}
                                    title="Delete"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                )}
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="map">
            <Card className="bg-white border-blue-100">
              <CardHeader>
                <CardTitle className="text-blue-900 flex items-center gap-2">
                  <Map className="h-5 w-5" />
                  {t("mapView")}
                </CardTitle>
                <CardDescription>Interactive map showing worksheet locations and boundaries</CardDescription>
              </CardHeader>
              <CardContent>
                <WorksheetMap worksheets={canViewDetailed ? detailedWorksheets : worksheets} />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="execution-sheets">
            <Card className="bg-white border-purple-100">
              <CardHeader>
                <CardTitle className="text-purple-900 flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  {t("executionSheetManagement")}
                </CardTitle>
                <CardDescription>Manage and track the execution of operations for each worksheet.</CardDescription>
              </CardHeader>
              <CardContent>
                <ExecutionSheetManager
                  worksheets={canViewDetailed ? detailedWorksheets : worksheets} // Pass detailedWorksheets if available
                  onExecutionSheetUpdate={() => {
                    loadWorksheets()
                    if (canViewDetailed) {
                      loadDetailedWorksheets()
                    }
                  }}
                />
              </CardContent>
            </Card>
          </TabsContent>

          {canImportDelete && (
            <TabsContent value="import">
              <Card className="bg-white border-green-100">
                <CardHeader>
                  <CardTitle className="text-green-900">{t("importWorksheet")}</CardTitle>
                  <CardDescription>Upload a JSON file containing worksheet data</CardDescription>
                </CardHeader>
                <CardContent>
                  <WorksheetUpload
                    onUploadSuccess={() => {
                      loadWorksheets()
                      if (canViewDetailed) {
                        loadDetailedWorksheets()
                      }
                    }}
                  />
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>

        {/* Worksheet Details Dialog */}
        <WorksheetDetailsDialog
          worksheet={selectedWorksheet}
          isOpen={isDetailsDialogOpen}
          onClose={() => setIsDetailsDialogOpen(false)}
          viewType={viewType}
        />
      </div>
    </AuthenticatedLayout>
  )
}
