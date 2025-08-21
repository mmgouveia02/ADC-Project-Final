"use client"

import React, { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Loader2, MapPin, Info } from "lucide-react"
import type { AssignedOperationSummary } from "@/lib/api"

declare global {
  interface Window {
    google: any
    initOperationsMap: () => void
  }
}

interface OperationsMapProps {
  operations: AssignedOperationSummary[]
  onOperationSelect?: (operation: AssignedOperationSummary) => void
  selectedOperation?: AssignedOperationSummary | null
}

// Simple fallback map component using basic HTML/CSS
function FallbackOperationsMap({ operations }: { operations: AssignedOperationSummary[] }) {
  const [selectedOperation, setSelectedOperation] = useState<AssignedOperationSummary | null>(null)

  const getColorForOperation = (polygonId: number) => {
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
    return colors[polygonId % colors.length]
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          Operation Locations (Fallback View)
        </h3>
        <div className="flex items-center gap-2">
          <Badge variant="outline">{operations.length} operations</Badge>
        </div>
      </div>

      {/* Map placeholder with operation list */}
      <div className="h-96 w-full rounded-lg border bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <MapPin className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">Interactive Map Unavailable</h3>
          <p className="text-gray-600 mb-4">Google Maps is not loading properly.</p>
          <div className="text-sm text-gray-500 space-y-2">
            <p>📍 Operation locations are listed below</p>
          </div>
        </div>
      </div>

      {/* Operation locations list */}
      {operations.length > 0 ? (
        <div className="space-y-4">
          <h4 className="font-medium text-gray-900">Operation Locations:</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {operations.map((operation, index) => (
              <Card
                key={`${operation.executionsheet_id}-${operation.polygon_id}`}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => setSelectedOperation(operation)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div
                      className="w-4 h-4 rounded-full border-2 border-white shadow-sm"
                      style={{ backgroundColor: getColorForOperation(operation.polygon_id) }}
                    />
                    <span className="font-medium">Polygon {operation.polygon_id}</span>
                  </div>
                  <div className="space-y-1 text-sm text-gray-600">
                    <p>
                      <strong>Execution Sheet:</strong> {operation.executionsheet_id}
                    </p>
                    <p>
                      <strong>Operation:</strong> {operation.operation_details}
                    </p>
                    <p>
                      <strong>PRBO:</strong> {operation.prboId}
                    </p>
                    <p>
                      <strong>Operators:</strong> {operation.poIds.join(", ")}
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
          <p>No operation data available to display</p>
        </div>
      )}

      {/* Selected operation details */}
      {selectedOperation && (
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader>
            <CardTitle className="text-blue-900">Selected Operation Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <p>
                  <strong>Execution Sheet ID:</strong> {selectedOperation.executionsheet_id}
                </p>
                <p>
                  <strong>Polygon ID:</strong> {selectedOperation.polygon_id}
                </p>
                <p>
                  <strong>PRBO:</strong> {selectedOperation.prboId}
                </p>
              </div>
              <div>
                <p>
                  <strong>Operation:</strong> {selectedOperation.operation_details}
                </p>
                <p>
                  <strong>Assigned Operators:</strong> {selectedOperation.poIds.join(", ")}
                </p>
              </div>
            </div>
            <button
              className="mt-4 px-3 py-1 bg-blue-100 text-blue-800 rounded text-sm hover:bg-blue-200 transition-colors"
              onClick={() => setSelectedOperation(null)}
            >
              Close
            </button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// Enhanced Google Maps component with comprehensive debugging
function GoogleMapsOperationsComponent({ operations, onOperationSelect, selectedOperation }: OperationsMapProps) {
  const mapRef = React.useRef<HTMLDivElement>(null)
  const [map, setMap] = useState<any | null>(null)
  const [isLoaded, setIsLoaded] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [polygons, setPolygons] = useState<any[]>([])
  const [debugInfo, setDebugInfo] = useState<string[]>([])
  const [mapInitialized, setMapInitialized] = useState(false)

  const addDebugInfo = (message: string) => {
    console.log("Operations Map Debug:", message)
    setDebugInfo((prev) => [...prev.slice(-15), `${new Date().toLocaleTimeString()}: ${message}`])
  }

  // Load Google Maps script with comprehensive error handling
  useEffect(() => {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY

    addDebugInfo(`Starting Google Maps initialization for operations`)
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
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=geometry&callback=initOperationsMap`
    script.async = true
    script.defer = true

    // Add global callback
    window.initOperationsMap = () => {
      addDebugInfo("✅ Google Maps callback executed for operations")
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
      delete window.initOperationsMap
    }
  }, [])

  // Initialize map
  useEffect(() => {
    if (!isLoaded || !mapRef.current || map || !window.google || mapInitialized) return

    addDebugInfo("🗺️ Initializing Google Maps for operations")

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

      addDebugInfo("✅ Operations map initialized successfully with test marker")
      setMap(newMap)
      setMapInitialized(true)
    } catch (error) {
      addDebugInfo(`❌ Operations map initialization error: ${error}`)
      setLoadError("Failed to initialize map")
      console.error("Operations map initialization error:", error)
    }
  }, [isLoaded, map, mapInitialized])

  // Add polygons to map with enhanced debugging
  useEffect(() => {
    if (!map || !window.google || !mapInitialized) {
      addDebugInfo("⏳ Map not ready for operation polygon rendering")
      return
    }

    addDebugInfo(`🔄 Processing ${operations.length} operations for polygon rendering`)

    // Clear existing polygons
    polygons.forEach((polygon) => {
      polygon.setMap(null)
    })
    setPolygons([])

    if (operations.length === 0) {
      addDebugInfo("📭 No operations to display")
      return
    }

    const newPolygons: any[] = []
    const totalOperations = operations.length
    let successfulPolygons = 0
    let failedPolygons = 0

    operations.forEach((operation, operationIndex) => {
      addDebugInfo(
        `📋 Processing operation ${operation.executionsheet_id}-${operation.polygon_id} (${operationIndex + 1}/${operations.length})`,
      )

      try {
        let coordinates: [number, number][]

        // Try to use real coordinates if available
        if (operation.geometry?.coordinates?.[0]) {
          addDebugInfo(`✅ Using real coordinates for operation ${operation.executionsheet_id}-${operation.polygon_id}`)
          coordinates = operation.geometry.coordinates[0].map(([lng, lat]) => [lat, lng])
        } else {
          // Generate mock coordinates around Portugal
          addDebugInfo(
            `⚠️ Generating mock coordinates for operation ${operation.executionsheet_id}-${operation.polygon_id}`,
          )
          const baseId = operation.executionsheet_id + operation.polygon_id
          const baseLat = 39.5 + (baseId % 5) * 0.1
          const baseLng = -8.0 + (baseId % 7) * 0.1
          const numPoints = 4 + (baseId % 3)
          const points: [number, number][] = []

          for (let i = 0; i < numPoints; i++) {
            const angle = (i / numPoints) * 2 * Math.PI
            const radius = 0.02 + (baseId % 3) * 0.01
            const lat = baseLat + Math.cos(angle) * radius
            const lng = baseLng + Math.sin(angle) * radius
            points.push([lat, lng])
          }
          points.push(points[0]) // Close the polygon
          coordinates = points
        }

        if (coordinates.length < 4) {
          addDebugInfo(
            `❌ Not enough coordinates for operation ${operation.executionsheet_id}-${operation.polygon_id}: ${coordinates.length}`,
          )
          failedPolygons++
          return
        }

        const paths = coordinates.map(([lat, lng]) => ({
          lat: lat,
          lng: lng,
        }))

        addDebugInfo(
          `✅ Creating polygon with ${paths.length} points for operation ${operation.executionsheet_id}-${operation.polygon_id}`,
        )

        // Create polygon
        const polygon = new window.google.maps.Polygon({
          paths: paths,
          strokeColor: getColorForOperation(operation.polygon_id),
          strokeOpacity: 0.8,
          strokeWeight: 3,
          fillColor: getColorForOperation(operation.polygon_id),
          fillOpacity: 0.4,
          clickable: true,
        })

        polygon.setMap(map)
        newPolygons.push(polygon)

        // Add info window
        const infoWindow = new window.google.maps.InfoWindow({
          content: `
            <div style="max-width: 300px;">
              <h3 style="margin: 0 0 10px 0; color: #1f2937;">Operation ${operation.polygon_id}</h3>
              <div style="font-size: 14px; line-height: 1.4;">
                <p style="margin: 5px 0;"><strong>Execution Sheet:</strong> ${operation.executionsheet_id}</p>
                <p style="margin: 5px 0;"><strong>Operation:</strong> ${operation.operation_details}</p>
                <p style="margin: 5px 0;"><strong>PRBO:</strong> ${operation.prboId}</p>
                <p style="margin: 5px 0;"><strong>Assigned POs:</strong> ${operation.poIds.join(", ")}</p>
                <p style="margin: 5px 0;"><strong>Points:</strong> ${paths.length}</p>
              </div>
            </div>
          `,
        })

        polygon.addListener("click", (event: any) => {
          addDebugInfo(`🖱️ Polygon clicked for operation ${operation.executionsheet_id}-${operation.polygon_id}`)
          infoWindow.setPosition(event.latLng)
          infoWindow.open(map)
          onOperationSelect?.(operation)
        })

        successfulPolygons++
        addDebugInfo(
          `✅ Successfully created polygon for operation ${operation.executionsheet_id}-${operation.polygon_id}`,
        )
      } catch (error) {
        addDebugInfo(
          `❌ Error creating polygon for operation ${operation.executionsheet_id}-${operation.polygon_id}: ${error}`,
        )
        failedPolygons++
        console.error("Error creating polygon:", error)
      }
    })

    setPolygons(newPolygons)
    addDebugInfo(
      `🎯 Operation polygon rendering complete: ${successfulPolygons} successful, ${failedPolygons} failed out of ${totalOperations} total operations`,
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
        addDebugInfo(`🎯 Map bounds adjusted to fit ${newPolygons.length} operation polygons`)
      } catch (error) {
        addDebugInfo(`❌ Error fitting bounds: ${error}`)
      }
    } else {
      addDebugInfo("⚠️ No operation polygons created - map will remain at default view")
    }
  }, [map, operations, mapInitialized, onOperationSelect])

  const getColorForOperation = (polygonId: number) => {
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
    return colors[polygonId % colors.length]
  }

  if (loadError) {
    return <FallbackOperationsMap operations={operations} />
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
          Interactive Operations Map
        </h3>
        <div className="flex items-center gap-2">
          <Badge variant="outline">{operations.length} operations</Badge>
          <Badge variant="outline">{polygons.length} polygons</Badge>
          {mapInitialized && <Badge className="bg-green-600">Map Ready</Badge>}
        </div>
      </div>

      <div ref={mapRef} className="h-96 w-full rounded-lg border" />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="text-sm text-gray-600">
          <p className="flex items-center gap-1 mb-2">
            <Info className="h-4 w-4" />
            Click on any polygon to view operation details
          </p>
          {operations.length === 0 && <p className="text-orange-600">No operation data available to display on map.</p>}
          {operations.length > 0 && polygons.length === 0 && (
            <p className="text-orange-600">Operations loaded but no polygons could be rendered.</p>
          )}
          {mapInitialized && <p className="text-green-600">✅ Map initialized successfully.</p>}
        </div>

        {/* Color Legend */}
        {polygons.length > 0 && (
          <div className="text-sm">
            <p className="font-medium mb-2">Operation Colors:</p>
            <div className="grid grid-cols-2 gap-1">
              {operations.slice(0, 6).map((operation, index) => (
                <div key={`${operation.executionsheet_id}-${operation.polygon_id}`} className="flex items-center gap-2">
                  <div
                    className="w-4 h-4 rounded border"
                    style={{ backgroundColor: getColorForOperation(operation.polygon_id) }}
                  />
                  <span className="text-xs">P{operation.polygon_id}</span>
                </div>
              ))}
              {operations.length > 6 && (
                <div className="text-xs text-gray-500 col-span-2">+{operations.length - 6} more...</div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// Main map component that chooses between Google Maps and fallback
export function OperationsMap({ operations, onOperationSelect, selectedOperation }: OperationsMapProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY

  // If no API key is configured, use fallback immediately
  if (!apiKey || apiKey === "YOUR_API_KEY_HERE") {
    return <FallbackOperationsMap operations={operations} />
  }

  // Try to use Google Maps
  return (
    <GoogleMapsOperationsComponent
      operations={operations}
      onOperationSelect={onOperationSelect}
      selectedOperation={selectedOperation}
    />
  )
}
