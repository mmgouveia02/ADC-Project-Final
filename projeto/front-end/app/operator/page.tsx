"use client"
import type { ReactElement } from "react"
import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { Loader2, MapPin, Play, Square, Clock, CheckCircle, AlertCircle, Eye, ImagePlus, LocateFixed, GalleryVertical } from "lucide-react"
import { useAuth } from "@/hooks/useAuth"
import { apiService, type AssignedOperationSummary, type Activity, type TrackData } from "@/lib/api"
import { useLanguage } from "@/hooks/useLanguage"
import { Skeleton } from "@/components/ui/skeleton"
import { AppHeader } from "@/components/app-header"
import { LanguageSwitcher } from "@/components/language-switcher"
import Link from "next/link"
import { OperationsMap } from "@/components/operations-map"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Input } from "@/components/ui/input"

interface StartOperationDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  operation: OperationWithActivity | null
  onStart: (activityDesc: string) => void
  isLoading: boolean
}

function StartOperationDialog({ isOpen, onOpenChange, operation, onStart, isLoading }: StartOperationDialogProps) {
  const [activityDesc, setActivityDesc] = useState("")
  const { t } = useLanguage()

  const handleStart = () => {
    if (!activityDesc.trim()) {
      return
    }
    onStart(activityDesc)
    setActivityDesc("")
  }

  return (
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Start Operation</DialogTitle>
            <DialogDescription>
              {operation && (
                  <>
                    Polygon {operation.polygon_id} - Operation {operation.operation_id} - {operation.operation_details}
                  </>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="activityDesc">Activity Description *</Label>
              <Textarea
                  id="activityDesc"
                  value={activityDesc}
                  onChange={(e) => setActivityDesc(e.target.value)}
                  placeholder="Describe what you will be doing in this activity..."
                  rows={3}
                  className="mt-1"
              />
              <p className="text-sm text-gray-500 mt-1">
                Please provide a brief description of the activity you're about to start.
              </p>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
                Cancel
              </Button>
              <Button onClick={handleStart} disabled={isLoading || !activityDesc.trim()}>
                {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Starting...
                    </>
                ) : (
                    <>
                      <Play className="h-4 w-4 mr-2" />
                      Start Activity
                    </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
  )
}

interface StopOperationDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  operation: OperationWithActivity | null
  onStop: (status: "ongoing" | "completed") => void
  isLoading: boolean
}

function StopOperationDialog({ isOpen, onOpenChange, operation, onStop, isLoading }: StopOperationDialogProps) {
  const [status, setStatus] = useState<"ongoing" | "completed">("ongoing")
  const { t } = useLanguage()

  const handleStop = () => {
    onStop(status)
  }

  return (
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Stop Operation</DialogTitle>
            <DialogDescription>
              {operation && (
                  <>
                    Polygon {operation.polygon_id} - Operation {operation.operation_id} - {operation.operation_details}
                  </>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="status">Operation Status</Label>
              <Select value={status} onValueChange={(value: "ongoing" | "completed") => setStatus(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ongoing">
                    <div className="flex flex-col">
                      <span className="font-medium">Ongoing (Pause)</span>
                      <span className="text-sm text-gray-500">Temporarily pause this operation</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="completed">
                    <div className="flex flex-col">
                      <span className="font-medium">Completed (Finish)</span>
                      <span className="text-sm text-gray-500">Mark this operation as completed</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded">
              <p className="font-medium mb-1">Status Options:</p>
              <p>
                • <strong>Ongoing:</strong> Pause the operation, can be resumed later
              </p>
              <p>
                • <strong>Completed:</strong> Mark as finished, operation is done
              </p>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
                Cancel
              </Button>
              <Button onClick={handleStop} disabled={isLoading}>
                {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Stopping...
                    </>
                ) : (
                    <>
                      <Square className="h-4 w-4 mr-2" />
                      Stop Activity
                    </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
  )
}

interface AddInfoDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  operation: OperationWithActivity | null
  onAddInfo: (trackObservation: string, coordinates: number[][], files: File[] | null) => void
  isLoading: boolean
}

function AddInfoDialog({ isOpen, onOpenChange, operation, onAddInfo, isLoading }: AddInfoDialogProps) {
  const [trackObservation, setTrackObservation] = useState("")
  const [coordinates, setCoordinates] = useState<string>("") // Store as string, parse later
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const { toast } = useToast()

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
      setSelectedFiles(Array.from(event.target.files))
    } else {
      setSelectedFiles([])
    }
  }

  const handleAddInfoSubmit = () => {
    let parsedCoordinates: number[][] = []
    if (coordinates.trim()) {
      try {
        // Attempt to parse coordinates as JSON array of arrays
        parsedCoordinates = JSON.parse(coordinates)
        if (!Array.isArray(parsedCoordinates) || !parsedCoordinates.every(Array.isArray)) {
          throw new Error("Invalid coordinates format. Expected array of arrays (e.g., [[lon,lat],[lon,lat]]).")
        }
      } catch (e) {
        toast({
          title: "Invalid Coordinates",
          description: "Please enter coordinates in a valid JSON array of arrays format (e.g., [[lon,lat],[lon,lat]]).",
          variant: "destructive",
        })
        return
      }
    }
    onAddInfo(trackObservation, parsedCoordinates, selectedFiles)
  }

  // Reset form when dialog opens/closes
  useEffect(() => {
    if (!isOpen) {
      setTrackObservation("")
      setCoordinates("")
      setSelectedFiles([])
    }
  }, [isOpen])

  return (
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ImagePlus className="h-5 w-5" />
              Add Info to Activity
            </DialogTitle>
            <DialogDescription>
              {operation && (
                  <>
                    Add details, tracks, or pictures for Polygon {operation.polygon_id} - Operation{" "}
                    {operation.operation_id} (Activity ID: {operation.activeActivity?.activityId})
                  </>
              )}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="trackObservation">Track Observation (Optional)</Label>
              <Textarea
                  id="trackObservation"
                  value={trackObservation}
                  onChange={(e) => setTrackObservation(e.target.value)}
                  placeholder="Enter observations for the track (e.g., 'Path taken through dense forest')."
                  rows={2}
                  className="mt-1"
              />
              <p className="text-sm text-gray-500 mt-1">
                Describe any details related to the path or area covered by the coordinates.
              </p>
            </div>

            <div>
              <Label htmlFor="coordinates">Coordinates (JSON Array of Arrays, Optional)</Label>
              <Textarea
                  id="coordinates"
                  value={coordinates}
                  onChange={(e) => setCoordinates(e.target.value)}
                  placeholder="[[lon1, lat1], [lon2, lat2], ...]"
                  rows={3}
                  className="mt-1"
              />
              <p className="text-sm text-gray-500 mt-1">
                Enter a JSON array of coordinate pairs (e.g., `[[ -9.14, 38.72], [-9.15, 38.73]]`).
              </p>
            </div>

            <div>
              <Label htmlFor="pictureUpload">Upload Picture(s) (Optional)</Label>
              <Input
                  id="pictureUpload"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="mt-1"
                  multiple
              />
              {selectedFiles.length > 0 && (
                  <p className="text-sm text-gray-500 mt-1">Selected files: {selectedFiles.map(f => f.name).join(', ')}</p>
              )}
              <p className="text-sm text-gray-500 mt-1">Upload one or more images related to the activity.</p>
            </div>
          </div>

          <DialogFooter className="mt-6">
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>
              Skip & Close
            </Button>
            <Button onClick={handleAddInfoSubmit} disabled={isLoading}>
              {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Adding Info...
                  </>
              ) : (
                  <>
                    <ImagePlus className="h-4 w-4 mr-2" />
                    Add Info
                  </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
  )
}

interface OperationDetailsDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  operation: OperationWithActivity | null
}

function OperationDetailsDialog({ isOpen, onOpenChange, operation }: OperationDetailsDialogProps) {
  const [operationDetails, setOperationDetails] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const { t } = useLanguage()

  const fetchOperationDetails = useCallback(async () => {
    if (!operation) return

    setLoading(true)
    try {
      const viewRequest = {
        executionsheet_id: operation.executionsheet_id,
        polygon_id: operation.polygon_id,
        operation_id: operation.operation_id,
      }

      console.log("Fetching operation details with request:", viewRequest)

      const result = await apiService.viewExecutionSheetOperation(viewRequest)

      console.log("API response:", result)

      if (result.success && result.data) {
        setOperationDetails(result.data)
        console.log("Operation details set:", result.data)
      } else {
        console.error("API error:", result.error)
        toast({
          title: "Error",
          description: result.error || "Failed to load operation details",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error fetching operation details:", error)
      toast({
        title: "Error",
        description: "Failed to load operation details",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }, [operation, toast])

  useEffect(() => {
    if (isOpen && operation) {
      fetchOperationDetails()
    } else {
      setOperationDetails(null)
    }
  }, [isOpen, operation, fetchOperationDetails])

  return (
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5" />
              Operation Details
            </DialogTitle>
            <DialogDescription>
              {operation && (
                  <>
                    Execution Sheet {operation.executionsheet_id} - Polygon {operation.polygon_id} - Operation{" "}
                    {operation.operation_id}
                  </>
              )}
            </DialogDescription>
          </DialogHeader>

          {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin mr-2" />
                Loading operation details...
              </div>
          ) : operationDetails ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="font-medium">Status</Label>
                    <p className="text-sm mt-1">
                      <Badge
                          variant="outline"
                          className={
                            operationDetails.status === "completed"
                                ? "text-green-600"
                                : operationDetails.status === "ongoing"
                                    ? "text-blue-600"
                                    : "text-yellow-600"
                          }
                      >
                        {operationDetails.status?.toUpperCase() || "UNKNOWN"}
                      </Badge>
                    </p>
                  </div>
                  <div>
                    <Label className="font-medium">Operation Description</Label>
                    <p className="text-sm mt-1">{operation?.operation_details}</p>
                  </div>
                  <div>
                    <Label className="font-medium">Starting Date</Label>
                    <p className="text-sm mt-1">{operationDetails.starting_date || "Not started"}</p>
                  </div>
                  <div>
                    <Label className="font-medium">Finishing Date</Label>
                    <p className="text-sm mt-1">{operationDetails.finishing_date || "Not finished"}</p>
                  </div>
                  <div>
                    <Label className="font-medium">Last Activity Date</Label>
                    <p className="text-sm mt-1">{operationDetails.last_activity_date || "No activity"}</p>
                  </div>
                  <div>
                    <Label className="font-medium">Operation ID</Label>
                    <p className="text-sm mt-1">{operationDetails.operation_id}</p>
                  </div>
                </div>

                {operationDetails.observations && (
                    <div>
                      <Label className="font-medium">Observations</Label>
                      <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm">{operationDetails.observations}</p>
                      </div>
                    </div>
                )}

                {operationDetails.activities && operationDetails.activities.length > 0 && (
                    <div>
                      <Label className="font-medium">Activities ({operationDetails.activities.length})</Label>
                      <div className="mt-2 space-y-2 max-h-60 overflow-y-auto">
                        {operationDetails.activities.map((activity: any, index: number) => (
                            <div key={activity.activityId || index} className="p-3 border rounded-lg bg-white">
                              <div className="grid grid-cols-2 gap-2 text-sm">
                                <div>
                                  <strong>Activity ID:</strong> {activity.activityId}
                                </div>
                                <div>
                                  <strong>PO User:</strong> {activity.poUser}
                                </div>
                                <div>
                                  <strong>Start:</strong> {activity.startingDate || "N/A"}
                                </div>
                                <div>
                                  <strong>Finish:</strong> {activity.finishingDate || "Ongoing"}
                                </div>
                              </div>
                              {activity.description && (
                                  <div className="mt-2 text-sm">
                                    <strong>Description:</strong> {activity.description}
                                  </div>
                              )}
                              {activity.observations && (
                                  <div className="mt-2 text-sm">
                                    <strong>Observations:</strong> {activity.observations}
                                  </div>
                              )}
                              {activity.tracks && activity.tracks.length > 0 && (
                                  <div className="mt-2 text-sm">
                                    <strong>Tracks:</strong> {activity.tracks.length} track(s) recorded
                                  </div>
                              )}
                              {activity.pictures && activity.pictures.length > 0 && (
                                  <div className="mt-2 text-sm">
                                    <strong>Pictures:</strong> {activity.pictures.length} image(s) uploaded
                                    <div className="flex flex-wrap gap-2 mt-2">
                                      {activity.pictures.map((picUrl: string, picIndex: number) => (
                                          <a key={picIndex} href={picUrl} target="_blank" rel="noopener noreferrer">
                                            <img src={picUrl} alt={`Activity pic ${picIndex}`} className="w-16 h-16 object-cover rounded-md border" />
                                          </a>
                                      ))}
                                    </div>
                                  </div>
                              )}
                            </div>
                        ))}
                      </div>
                    </div>
                )}
              </div>
          ) : (
              <div className="text-center py-8 text-gray-500">
                <Eye className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>No operation details available</p>
                <p className="text-sm mt-2">Click "View Details" to load operation information</p>
              </div>
          )}
        </DialogContent>
      </Dialog>
  )
}

interface OperationImagesDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  operation: OperationWithActivity | null
}

function OperationImagesDialog({ isOpen, onOpenChange, operation }: OperationImagesDialogProps) {
  const [images, setImages] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const { t } = useLanguage()

  const fetchOperationImages = useCallback(async () => {
    if (!operation) return

    setLoading(true)
    try {
      const result = await apiService.getOperationImages(
          operation.executionsheet_id,
          operation.polygon_id,
          operation.operation_id,
      )

      if (result.success && result.data) {
        setImages(result.data)
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to load images for operation",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Network error occurred while fetching images.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }, [operation, toast])

  useEffect(() => {
    if (isOpen && operation) {
      fetchOperationImages()
    } else {
      setImages([]) // Clear images when dialog closes
    }
  }, [isOpen, operation, fetchOperationImages])

  return (
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <GalleryVertical className="h-5 w-5" />
              Operation Images
            </DialogTitle>
            <DialogDescription>
              {operation && (
                  <>
                    Images for Polygon {operation.polygon_id} - Operation {operation.operation_id} - {operation.operation_details}
                  </>
              )}
            </DialogDescription>
          </DialogHeader>

          {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin mr-2" />
                Loading images...
              </div>
          ) : images.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 py-4">
                {images.map((imageUrl, index) => (
                    <a key={index} href={imageUrl} target="_blank" rel="noopener noreferrer" className="block group">
                      <img
                          src={imageUrl}
                          alt={`Operation Image ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg shadow-md transition-transform duration-200 group-hover:scale-105"
                      />
                    </a>
                ))}
              </div>
          ) : (
              <div className="text-center py-8 text-muted-foreground">
                <ImagePlus className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p className="font-medium mb-2">No Images Found</p>
                <p className="text-sm">There are no uploaded images for this operation yet.</p>
              </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
  )
}


interface OperationWithActivity extends AssignedOperationSummary {
  // Unique key for this operation using executionsheet_id, polygon_id, and operation_id
  operationKey: string
  activeActivity?: {
    activity: Activity // This contains startingDate and description
    activityId: number // This is the ID returned by start operation, used for stopping
  }
}

// Create unique key for operations using executionsheet_id, polygon_id, and operation_id
function createOperationKey(executionsheet_id: number, polygon_id: number, operation_id: number): string {
  return `${executionsheet_id}-${polygon_id}-${operation_id}`
}

export default function OperatorPanel(): ReactElement {
  const { t } = useLanguage()
  const { userInfo, loading: authLoading, handleLogout } = useAuth()
  const [assignedOperations, setAssignedOperations] = useState<OperationWithActivity[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [startDialogOpen, setStartDialogOpen] = useState(false)
  const [stopDialogOpen, setStopDialogOpen] = useState(false)
  const [addInfoDialogOpen, setAddInfoDialogOpen] = useState(false) // New state for Add Info dialog
  const [detailsDialogOpen, setDetailsDialogOpen] = useState(false)
  const [viewImagesDialogOpen, setViewImagesDialogOpen] = useState(false) // New state for images dialog
  const [selectedOperation, setSelectedOperation] = useState<OperationWithActivity | null>(null)
  const [actionLoading, setActionLoading] = useState(false)
  const { toast } = useToast()

  const fetchAssignedOperations = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await apiService.getAssignedOperations()
      if (response.success && response.data) {
        // Convert to OperationWithActivity format with unique keys
        const operationsWithActivity: OperationWithActivity[] = response.data.map((operation) => ({
          ...operation,
          operationKey: createOperationKey(operation.executionsheet_id, operation.polygon_id, operation.operation_id),
          activeActivity: undefined, // Initially no active activities
        }))
        console.log("Operations with keys:", operationsWithActivity)
        setAssignedOperations(operationsWithActivity)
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
  }, [t, toast])

  useEffect(() => {
    if (!authLoading && userInfo?.role === "PO") {
      fetchAssignedOperations()
    }
  }, [authLoading, userInfo, fetchAssignedOperations])

  const handleStartOperation = async (activityDesc: string) => {
    if (!selectedOperation) return

    setActionLoading(true)
    try {
      console.log("Starting operation:", {
        executionsheet_id: selectedOperation.executionsheet_id,
        polygon_id: selectedOperation.polygon_id,
        operation_id: selectedOperation.operation_id,
        activityDesc,
        operationKey: selectedOperation.operationKey,
      })

      const result = await apiService.startOperation(
          selectedOperation.executionsheet_id,
          selectedOperation.polygon_id,
          selectedOperation.operation_id,
          activityDesc,
      )

      console.log("Start operation result:", result)

      if (result.success && result.data) {
        const activity = result.data

        console.log("Activity started:", activity)

        // Update the specific operation with the active activity using the unique operation key
        setAssignedOperations((prev) =>
            prev.map((op) => {
              if (op.operationKey === selectedOperation.operationKey) {
                return {
                  ...op,
                  activeActivity: {
                    activity,
                    activityId: activity.activityId,
                  },
                }
              }
              return op
            }),
        )

        toast({
          title: t("success"),
          description: `Operation started successfully. Activity ID: ${activity.activityId}`,
        })
        setStartDialogOpen(false)
      } else {
        console.error("Start operation failed:", result.error)
        throw new Error(result.error || "Failed to start operation")
      }
    } catch (error) {
      console.error("Start operation error:", error)
      toast({
        title: t("error"),
        description: error instanceof Error ? error.message : "Failed to start operation",
        variant: "destructive",
      })
    } finally {
      setActionLoading(false)
    }
  }

  const handleStopOperation = async (status: "ongoing" | "completed") => {
    if (!selectedOperation || !selectedOperation.activeActivity) return

    const { activityId } = selectedOperation.activeActivity

    setActionLoading(true)
    try {
      console.log("Stopping operation:", {
        executionsheet_id: selectedOperation.executionsheet_id,
        polygon_id: selectedOperation.polygon_id,
        operation_id: selectedOperation.operation_id,
        status,
        activityId: activityId,
        operationKey: selectedOperation.operationKey,
      })

      const result = await apiService.stopOperation(
          selectedOperation.executionsheet_id,
          selectedOperation.polygon_id,
          selectedOperation.operation_id,
          status,
          activityId,
      )

      if (result.success) {
        // IMPORTANT: Instead of immediately removing activeActivity, open AddInfo dialog
        setStopDialogOpen(false) // Close the stop dialog
        setAddInfoDialogOpen(true) // Open the add info dialog

        toast({
          title: t("success"),
          description: `Operation ${status === "completed" ? "completed" : "paused"} successfully. Please add any final info.`,
        })

        // We will remove activeActivity AFTER addInfo is completed or skipped
      } else {
        throw new Error(result.error || "Failed to stop operation")
      }
    } catch (error) {
      console.error("Stop operation error:", error)
      toast({
        title: t("error"),
        description: error instanceof Error ? error.message : "Failed to stop operation",
        variant: "destructive",
      })
    } finally {
      setActionLoading(false)
    }
  }

  // MODIFICATION START: Centralized function to close the AddInfoDialog and refresh the page data
  /**
   * Closes the 'Add Info' dialog, clears the selected operation,
   * and fetches the latest operations list to refresh the UI.
   */
  const handleFinishActivityFlow = useCallback(() => {
    setAddInfoDialogOpen(false)
    setSelectedOperation(null)
    fetchAssignedOperations()
  }, [fetchAssignedOperations])
  // MODIFICATION END

  const handleAddInfoToActivity = async (trackObservation: string, coordinates: number[][], files: File[] | null) => {
    if (!selectedOperation || !selectedOperation.activeActivity) return

    setActionLoading(true)
    try {
      const trackData: TrackData = {
        executionsheet_id: selectedOperation.executionsheet_id,
        polygon_id: selectedOperation.polygon_id,
        operation_id: selectedOperation.operation_id,
        activityId: selectedOperation.activeActivity.activityId,
        track: (trackObservation || coordinates.length > 0) ? {
          observation: trackObservation,
          coordinates: coordinates,
        } : undefined, // Only include track if there's data
      }

      console.log("Adding info:", { trackData, files })

      const result = await apiService.addInfoExecutionsheet(trackData, files)

      if (result.success) {
        toast({
          title: t("success"),
          description: "Activity information added successfully.",
        })
        // MODIFICATION START: Instead of manually updating state, call the new handler to refresh everything.
        handleFinishActivityFlow()
        // MODIFICATION END
      } else {
        throw new Error(result.error || "Failed to add activity information")
      }
    } catch (error) {
      console.error("Add info error:", error)
      toast({
        title: t("error"),
        description: error instanceof Error ? error.message : "Failed to add activity information",
        variant: "destructive",
      })
    } finally {
      setActionLoading(false)
    }
  }


  const getStatusBadge = (operation: OperationWithActivity) => {
    if (operation.activeActivity) {
      return (
          <Badge variant="outline" className="text-green-600">
            <Play className="h-3 w-3 mr-1" />
            Active (ID: {operation.activeActivity.activityId})
          </Badge>
      )
    }

    return (
        <Badge variant="outline" className="text-blue-600">
          <Clock className="h-3 w-3 mr-1" />
          Assigned
        </Badge>
    )
  }

  const getActiveOperationsCount = () => {
    return assignedOperations.filter((op) => op.activeActivity).length
  }

  const getReadyToStartCount = () => {
    return assignedOperations.filter((op) => !op.activeActivity).length
  }

  const additionalHeaderContent = (
      <>
        <LanguageSwitcher />
        <Link href="/about">
          <Button variant="ghost">{t("about")}</Button>
        </Link>
      </>
  )

  if (authLoading) {
    return (
        <div className="flex flex-col min-h-screen">
          <AppHeader showUserDropdown={false} additionalHeaderContent={additionalHeaderContent} />
          <main className="flex-1 container mx-auto max-w-6xl px-6 py-10">
            <Skeleton className="h-10 w-1/2 mb-4" />
            <Skeleton className="h-6 w-full mb-8" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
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
              <Card>
                <CardHeader>
                  <Skeleton className="h-6 w-1/3" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-64 w-full" />
                </CardContent>
              </Card>
            </div>
          </main>
        </div>
    )
  }

  if (userInfo?.role !== "PO") {
    return (
        <>
          <AppHeader userInfo={userInfo} onLogout={handleLogout} additionalHeaderContent={additionalHeaderContent} />
          <main className="container mx-auto max-w-3xl px-6 py-10">
            <h1 className="text-3xl font-bold mb-4">{t("operatorPanel")}</h1>
            <Card>
              <CardContent className="py-8">
                <div className="text-center text-muted-foreground">
                  <AlertCircle className="h-12 w-12 mx-auto mb-4 text-orange-500" />
                  <p className="text-lg font-medium mb-2">Access Restricted</p>
                  <p>This panel is only available for PO (Partner Operator) users.</p>
                  <p>Please contact your administrator if you believe this is an error.</p>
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
        <main className="container mx-auto max-w-6xl px-6 py-10">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">{t("operatorPanel")}</h1>
            <p className="text-muted-foreground">
              Manage your assigned field operations and track progress in real-time.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Operations List */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Assigned Operations
                </CardTitle>
                <CardDescription>Operations assigned to you for field execution</CardDescription>
              </CardHeader>
              <CardContent>
                {loading ? (
                    <div className="space-y-3">
                      {[1, 2, 3].map((i) => (
                          <div key={i} className="p-4 border rounded-lg">
                            <Skeleton className="h-4 w-3/4 mb-2" />
                            <Skeleton className="h-3 w-1/2 mb-2" />
                            <Skeleton className="h-8 w-20" />
                          </div>
                      ))}
                    </div>
                ) : error ? (
                    <div className="text-center py-8">
                      <AlertCircle className="h-12 w-12 mx-auto mb-4 text-red-500" />
                      <p className="text-red-600 font-medium mb-2">Error Loading Operations</p>
                      <p className="text-sm text-gray-600 mb-4">{error}</p>
                      <Button onClick={fetchAssignedOperations} variant="outline">
                        Try Again
                      </Button>
                    </div>
                ) : assignedOperations.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <MapPin className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <p className="font-medium mb-2">No Operations Assigned</p>
                      <p className="text-sm">You don't have any operations assigned to you at the moment.</p>
                      <p className="text-sm">Check back later or contact your supervisor.</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                      {assignedOperations.map((operation) => (
                          <Card key={operation.operationKey} className="border-l-4 border-l-blue-500">
                            <CardContent className="p-4">
                              <div className="flex items-start justify-between mb-3">
                                <div>
                                  <h3 className="font-semibold text-lg">
                                    Polygon {operation.polygon_id} - Operation {operation.operation_id}
                                  </h3>
                                  <p className="text-sm text-gray-600 mb-1">{operation.operation_details}</p>
                                  <p className="text-xs text-gray-500">Execution Sheet: {operation.executionsheet_id}</p>
                                  <p className="text-xs text-gray-400">Operation Key: {operation.operationKey}</p>
                                </div>
                                {getStatusBadge(operation)}
                              </div>

                              <div className="flex gap-2">
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                      setSelectedOperation(operation)
                                      setDetailsDialogOpen(true)
                                    }}
                                    className="text-blue-600 hover:text-blue-700"
                                >
                                  <Eye className="h-4 w-4 mr-1" />
                                  View Details
                                </Button>
                                {operation.activeActivity ? (
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() => {
                                          setSelectedOperation(operation)
                                          setStopDialogOpen(true)
                                        }}
                                        className="text-orange-600 hover:text-orange-700"
                                    >
                                      <Square className="h-4 w-4 mr-1" />
                                      Stop
                                    </Button>
                                ) : (
                                    <Button
                                        size="sm"
                                        onClick={() => {
                                          setSelectedOperation(operation)
                                          setStartDialogOpen(true)
                                        }}
                                        className="bg-green-600 hover:bg-green-700"
                                    >
                                      <Play className="h-4 w-4 mr-1" />
                                      Start
                                    </Button>
                                )}
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                      setSelectedOperation(operation)
                                      setViewImagesDialogOpen(true)
                                    }}
                                    className="text-purple-600 hover:text-purple-700"
                                >
                                  <GalleryVertical className="h-4 w-4 mr-1" />
                                  View Images
                                </Button>
                              </div>

                              <div className="mt-3 text-xs text-gray-500">
                                <p>
                                  <strong>PRBO:</strong> {operation.prboId}
                                </p>
                                <p>
                                  <strong>Assigned POs:</strong> {operation.poIds.join(", ")}
                                </p>
                                {operation.activeActivity && (
                                    <div className="mt-2 p-2 bg-green-50 rounded border">
                                      <p>
                                        <strong>Active Activity ID:</strong> {operation.activeActivity.activityId}
                                      </p>
                                      <p>
                                        <strong>Started:</strong> {operation.activeActivity.activity.startingDate || "Just now"}
                                      </p>
                                      <p>
                                        <strong>Description:</strong> {operation.activeActivity.activity.description}
                                      </p>
                                    </div>
                                )}
                              </div>
                            </CardContent>
                          </Card>
                      ))}
                    </div>
                )}
              </CardContent>
            </Card>

            {/* Map View */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Operations Map
                </CardTitle>
                <CardDescription>Geographic view of your assigned operations</CardDescription>
              </CardHeader>
              <CardContent>
                {assignedOperations.length > 0 ? (
                    <OperationsMap operations={assignedOperations} />
                ) : (
                    <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
                      <div className="text-center text-gray-500">
                        <MapPin className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                        <p>No operations to display on map</p>
                      </div>
                    </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-8">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <MapPin className="h-4 w-4 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Total Assigned</p>
                    <p className="text-2xl font-bold">{assignedOperations.length}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Play className="h-4 w-4 text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Ready to Start</p>
                    <p className="text-2xl font-bold">{getReadyToStartCount()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-yellow-100 rounded-lg">
                    <Clock className="h-4 w-4 text-yellow-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">In Progress</p>
                    <p className="text-2xl font-bold">{getActiveOperationsCount()}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <CheckCircle className="h-4 w-4 text-purple-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Completed</p>
                    <p className="text-2xl font-bold">
                      {assignedOperations.filter(op => !op.activeActivity && op.executionsheet_id).length - getReadyToStartCount()}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>

        <StartOperationDialog
            isOpen={startDialogOpen}
            onOpenChange={setStartDialogOpen}
            operation={selectedOperation}
            onStart={handleStartOperation}
            isLoading={actionLoading}
        />

        <StopOperationDialog
            isOpen={stopDialogOpen}
            onOpenChange={setStopDialogOpen}
            operation={selectedOperation}
            onStop={handleStopOperation}
            isLoading={actionLoading}
        />
        {/* MODIFICATION START: The onOpenChange prop is updated to ensure refresh on any close action */}
        <AddInfoDialog
            isOpen={addInfoDialogOpen}
            onOpenChange={(open) => {
              if (!open) {
                handleFinishActivityFlow();
              } else {
                setAddInfoDialogOpen(true);
              }
            }}
            operation={selectedOperation}
            onAddInfo={handleAddInfoToActivity}
            isLoading={actionLoading}
        />
        {/* MODIFICATION END */}
        <OperationDetailsDialog
            isOpen={detailsDialogOpen}
            onOpenChange={setDetailsDialogOpen}
            operation={selectedOperation}
        />
        <OperationImagesDialog
            isOpen={viewImagesDialogOpen}
            onOpenChange={setViewImagesDialogOpen}
            operation={selectedOperation}
        />
      </>
  )
}