"use client"

import { useState, useCallback, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { Loader2, FileText, Calendar, Play, CheckCircle, Eye, Edit, Download, Save, X, UserPlus, Globe } from "lucide-react"
import {
  apiService,
  type WorksheetSummary,
  type DetailedExecutionSheet,
  type OperationExecution,
  type ViewRequest,
  type EditOperationData,
  type AssignedOpRequest,
} from "@/lib/api"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { useLanguage } from "@/hooks/useLanguage"
import { useAuth } from "@/hooks/useAuth"

interface OperationViewDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  executionSheetId: number
  polygonId: number
  operationId: number
  operationCode: string
  viewType: "local" | "global"
}

function OperationViewDialog({
                               isOpen,
                               onOpenChange,
                               executionSheetId,
                               polygonId,
                               operationId,
                               operationCode,
                               viewType,
                             }: OperationViewDialogProps) {
  const [operation, setOperation] = useState<OperationExecution | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()
  const { t } = useLanguage()

  // --- FIX START: Replaced previous data fetching logic with a standard useEffect hook ---
  useEffect(() => {
    if (isOpen) {
      setOperation(null) // Clear previous data to prevent showing stale info
      setIsLoading(true)

      const fetchOperationData = async () => {
        try {
          const viewRequest: ViewRequest = {
            executionsheet_id: executionSheetId,
            polygon_id: polygonId,
            operation_id: operationId,
          }

          const result =
              viewType === "global"
                  ? await apiService.viewGlobalExecutionSheetOperation(viewRequest)
                  : await apiService.viewExecutionSheetOperation(viewRequest)

          if (result.success && result.data) {
            setOperation(result.data)
          } else {
            toast({
              title: t("error"),
              description: result.error || "Failed to load operation details",
              variant: "destructive",
            })
            onOpenChange(false) // Close dialog on error
          }
        } catch (error) {
          console.error(`Error loading ${viewType} operation:`, error)
          toast({
            title: t("error"),
            description: "Failed to load operation details",
            variant: "destructive",
          })
          onOpenChange(false) // Close dialog on error
        } finally {
          setIsLoading(false)
        }
      }

      fetchOperationData()
    }
  }, [isOpen, executionSheetId, polygonId, operationId, viewType, toast, t, onOpenChange])
  // --- FIX END ---

  return (
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {viewType === "global" ? "Global View" : "Local View"} - {operationCode}
            </DialogTitle>
            <DialogDescription>
              Execution Sheet {executionSheetId} - Polygon {polygonId} - Operation {operationId}
            </DialogDescription>
          </DialogHeader>

          {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin mr-2" />
                Loading operation details...
              </div>
          ) : operation ? (
              <div className="space-y-4">
                {/* Debug info showing unique operation identifier */}
                <div className="p-2 bg-blue-50 rounded text-xs">
                  <strong>Operation Key:</strong> {executionSheetId}-{polygonId}-{operationId}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="font-medium">Status</Label>
                    <Badge variant="outline" className="mt-1">
                      {operation.status.toUpperCase()}
                    </Badge>
                  </div>
                  <div>
                    <Label className="font-medium">Operation ID</Label>
                    <p>{operation.operation_id}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="font-medium">Start Date</Label>
                    <p>{operation.starting_date || "Not started"}</p>
                  </div>
                  <div>
                    <Label className="font-medium">Finish Date</Label>
                    <p>{operation.finishing_date || "Not finished"}</p>
                  </div>
                </div>

                <div>
                  <Label className="font-medium">Last Activity Date</Label>
                  <p>{operation.last_activity_date || "No activity"}</p>
                </div>

                {operation.observations && (
                    <div>
                      <Label className="font-medium">Observations</Label>
                      <p className="mt-1 p-2 bg-gray-50 rounded text-sm">{operation.observations}</p>
                    </div>
                )}

                {operation.activities && operation.activities.length > 0 && (
                    <div>
                      <Label className="font-medium">Activities ({operation.activities.length})</Label>
                      <div className="mt-2 space-y-2 max-h-60 overflow-y-auto">
                        {operation.activities.map((activity, index) => (
                            <div key={activity.activityId || index} className="p-3 border rounded">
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
                                  <strong>Finish:</strong> {activity.finishingDate || "N/A"}
                                </div>
                              </div>
                              {activity.description && (
                                  <div className="mt-2">
                                    <strong>Description:</strong> {activity.description}
                                  </div>
                              )}
                              {activity.observations && (
                                  <div className="mt-2">
                                    <strong>Observations:</strong> {activity.observations}
                                  </div>
                              )}
                              {activity.tracks && activity.tracks.length > 0 && (
                                  <div className="mt-2">
                                    <strong>Tracks:</strong> {activity.tracks.length} track(s)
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
                <p>No operation details available</p>
                {/* The retry button is no longer needed as useEffect handles reloading */}
              </div>
          )}
        </DialogContent>
      </Dialog>
  )
}

interface OperationEditDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  executionSheetId: number
  polygonId: number
  operationId: number
  operationCode: string
  currentOperation: OperationExecution | null
  onSave: () => void
}

function OperationEditDialog({
                               isOpen,
                               onOpenChange,
                               executionSheetId,
                               polygonId,
                               operationId,
                               operationCode,
                               currentOperation,
                               onSave,
                             }: OperationEditDialogProps) {
  const [startingDate, setStartingDate] = useState("")
  const [finishingDate, setFinishingDate] = useState("")
  const [observations, setObservations] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const { toast } = useToast()
  const { t } = useLanguage()

  useEffect(() => {
    if (isOpen && currentOperation) {
      setStartingDate(currentOperation.starting_date || "")
      setFinishingDate(currentOperation.finishing_date || "")
      setObservations(currentOperation.observations || "")
    }
  }, [isOpen, currentOperation])

  const handleSave = async () => {
    setIsSaving(true)
    try {
      const editData: EditOperationData = {
        executionsheet_id: executionSheetId,
        polygon_id: polygonId,
        operation_id: operationId,
        starting_date: startingDate || undefined,
        finishing_date: finishingDate || undefined,
        observations: observations || undefined,
      }

      console.log("Editing operation with data:", editData)

      const result = await apiService.editOperation(editData)

      console.log("Edit operation result:", result)

      if (result.success) {
        toast({
          title: t("success"),
          description: "Operation updated successfully",
        })
        onSave()
        onOpenChange(false)
      } else {
        throw new Error(result.error || "Failed to update operation")
      }
    } catch (error) {
      console.error("Edit operation error:", error)
      toast({
        title: t("error"),
        description: error instanceof Error ? error.message : "Failed to update operation",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  return (
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Operation - {operationCode}</DialogTitle>
            <DialogDescription>
              Execution Sheet {executionSheetId} - Polygon {polygonId} - Operation {operationId}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Debug info */}
            <div className="p-2 bg-blue-50 rounded text-xs">
              <strong>Editing Operation:</strong> {executionSheetId}-{polygonId}-{operationId}
            </div>

            <div>
              <Label htmlFor="startingDate">Starting Date</Label>
              <Input id="startingDate" type="date" value={startingDate} onChange={(e) => setStartingDate(e.target.value)} />
            </div>

            <div>
              <Label htmlFor="finishingDate">Finishing Date</Label>
              <Input id="finishingDate" type="date" value={finishingDate} onChange={(e) => setFinishingDate(e.target.value)} />
            </div>

            <div>
              <Label htmlFor="observations">Observations</Label>
              <Textarea
                  id="observations"
                  value={observations}
                  onChange={(e) => setObservations(e.target.value)}
                  placeholder="Enter observations..."
                  rows={3}
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={isSaving}>
                {isSaving ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Saving...
                    </>
                ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Save
                    </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
  )
}

interface AssignOperationDialogProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
  executionSheetId: number
  polygonId: number
  operationId: number
  operationCode: string
  currentOperation: OperationExecution | null
  onAssign: () => void
}

function AssignOperationDialog({
                                 isOpen,
                                 onOpenChange,
                                 executionSheetId,
                                 polygonId,
                                 operationId,
                                 operationCode,
                                 currentOperation,
                                 onAssign,
                               }: AssignOperationDialogProps) {
  const [selectedPO, setSelectedPO] = useState("")
  const [partnerOperators, setPartnerOperators] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isAssigning, setIsAssigning] = useState(false)
  const { toast } = useToast()
  const { t } = useLanguage()

  const getAssignedPOUsers = useCallback(() => {
    if (!currentOperation?.activities) return []

    const assignedPOs = new Set<string>()
    currentOperation.activities.forEach((activity) => {
      if (activity.poUser) {
        assignedPOs.add(activity.poUser)
      }
    })

    return Array.from(assignedPOs)
  }, [currentOperation])

  useEffect(() => {
    if (isOpen) {
      const loadPartnerOperators = async () => {
        setIsLoading(true)
        try {
          const result = await apiService.listPartnerOperators()
          if (result.success && result.data) {
            const assignedPOs = getAssignedPOUsers()
            const availablePOs = result.data.filter((username) => !assignedPOs.includes(username))

            setPartnerOperators(availablePOs)
            console.log("All partner operators:", result.data)
            console.log("Already assigned POs:", assignedPOs)
            console.log("Available partner operators (not already assigned):", availablePOs)
          } else {
            toast({
              title: t("error"),
              description: result.error || "Failed to load partner operators",
              variant: "destructive",
            })
          }
        } catch (error) {
          console.error("Error loading partner operators:", error)
          toast({
            title: t("error"),
            description: "Failed to load partner operators",
            variant: "destructive",
          })
        } finally {
          setIsLoading(false)
        }
      }
      loadPartnerOperators()
    }
  }, [isOpen, toast, t, getAssignedPOUsers])

  const handleAssign = async () => {
    if (!selectedPO) {
      toast({
        title: t("error"),
        description: "Please select a PO user to assign",
        variant: "destructive",
      })
      return
    }

    setIsAssigning(true)
    try {
      const assignRequest: AssignedOpRequest = {
        executionsheet_id: executionSheetId.toString(),
        polygon_id: polygonId.toString(),
        operation_id: operationId.toString(),
        poId: selectedPO,
      }

      console.log("Assigning operation with request:", assignRequest)

      const result = await apiService.assignOperation(assignRequest)

      if (result.success) {
        toast({
          title: t("success"),
          description: `Operation assigned successfully to ${selectedPO}`,
        })
        onAssign()
        onOpenChange(false)
        setSelectedPO("")
      } else {
        throw new Error(result.error || "Failed to assign operation")
      }
    } catch (error) {
      console.error("Error assigning operation:", error)
      toast({
        title: t("error"),
        description: error instanceof Error ? error.message : "Failed to assign operation",
        variant: "destructive",
      })
    } finally {
      setIsAssigning(false)
    }
  }

  const assignedPOs = getAssignedPOUsers()

  return (
      <Dialog open={isOpen} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Assign Operation - {operationCode}</DialogTitle>
            <DialogDescription>
              Execution Sheet {executionSheetId} - Polygon {polygonId} - Operation {operationId}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {assignedPOs.length > 0 && (
                <div className="p-3 bg-blue-50 rounded-lg">
                  <Label className="font-medium text-blue-900">Already Assigned To:</Label>
                  <div className="mt-1 flex flex-wrap gap-1">
                    {assignedPOs.map((poUser) => (
                        <Badge key={poUser} variant="outline" className="text-blue-700">
                          {poUser}
                        </Badge>
                    ))}
                  </div>
                </div>
            )}

            <div>
              <Label htmlFor="poSelect">Select Additional PO User</Label>
              {isLoading ? (
                  <div className="flex items-center justify-center py-4">
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Loading available partner operators...
                  </div>
              ) : (
                  <Select value={selectedPO} onValueChange={setSelectedPO}>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose a PO user to assign this operation" />
                    </SelectTrigger>
                    <SelectContent>
                      {partnerOperators.length === 0 ? (
                          <div className="p-2 text-sm text-gray-500">
                            {assignedPOs.length > 0
                                ? "All available partner operators already have this operation assigned"
                                : "No partner operators found"}
                          </div>
                      ) : (
                          partnerOperators.map((username) => (
                              <SelectItem key={username} value={username}>
                                <div className="flex flex-col">
                                  <span className="font-medium">{username}</span>
                                  <span className="text-xs text-blue-600">Partner Operator</span>
                                </div>
                              </SelectItem>
                          ))
                      )}
                    </SelectContent>
                  </Select>
              )}
            </div>

            <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded">
              <p className="font-medium mb-1">Assignment Info:</p>
              <p>• Operations can be assigned to multiple PO users</p>
              <p>• Each PO user can only be assigned to the same operation once</p>
              <p>• Only PO users from your partner company are shown</p>
              <p>• PO users already assigned to this operation are excluded from the list</p>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                <X className="h-4 w-4 mr-2" />
                Cancel
              </Button>
              <Button onClick={handleAssign} disabled={isAssigning || !selectedPO || partnerOperators.length === 0}>
                {isAssigning ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Assigning...
                    </>
                ) : (
                    <>
                      <UserPlus className="h-4 w-4 mr-2" />
                      Assign
                    </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
  )
}

export function ExecutionSheetManager({
                                        worksheets,
                                        onExecutionSheetUpdate,
                                      }: {
  worksheets: WorksheetSummary[]
  onExecutionSheetUpdate: () => void
}) {
  const [selectedWorksheet, setSelectedWorksheet] = useState<WorksheetSummary | null>(null)
  const [executionSheet, setExecutionSheet] = useState<DetailedExecutionSheet | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isCreating, setIsCreating] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [viewDialogOpen, setViewDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [assignDialogOpen, setAssignDialogOpen] = useState(false)
  const [selectedOperation, setSelectedOperation] = useState<{
    executionSheetId: number
    polygonId: number
    operationId: number
    operationCode: string
    operation: OperationExecution | null
  } | null>(null)
  const [viewType, setViewType] = useState<"local" | "global">("local")
  const { toast } = useToast()
  const { t } = useLanguage()
  const { userInfo } = useAuth()

  const loadExecutionSheet = useCallback(
      async (worksheetId: number) => {
        setIsLoading(true)
        try {
          const result = await apiService.getExecutionSheet(worksheetId)
          if (result.success && result.data) {
            setExecutionSheet(result.data)
          } else if (result.error?.includes("not found")) {
            setExecutionSheet(null)
          } else {
            toast({
              title: t("error"),
              description: result.error || "Failed to load execution sheet",
              variant: "destructive",
            })
          }
        } catch (error) {
          toast({
            title: t("error"),
            description: "Failed to load execution sheet",
            variant: "destructive",
          })
        } finally {
          setIsLoading(false)
        }
      },
      [toast, t],
  )

  const createExecutionSheet = async (worksheetId: number) => {
    setIsCreating(true)
    try {
      const result = await apiService.createExecutionSheet(worksheetId)

      if (result.success) {
        toast({
          title: t("success"),
          description: "Execution sheet created successfully",
        })
        loadExecutionSheet(worksheetId)
        onExecutionSheetUpdate()
      } else {
        throw new Error(result.error || "Failed to create execution sheet")
      }
    } catch (error) {
      toast({
        title: t("error"),
        description: error instanceof Error ? error.message : "Failed to create execution sheet",
        variant: "destructive",
      })
    } finally {
      setIsCreating(false)
    }
  }

  const exportExecutionSheet = async (worksheetId: number) => {
    setIsExporting(true)
    try {
      const result = await apiService.exportExecutionSheet(worksheetId)

      if (result.success && result.data) {
        const dataStr = JSON.stringify(result.data, null, 2)
        const dataBlob = new Blob([dataStr], { type: "application/json" })
        const url = URL.createObjectURL(dataBlob)
        const link = document.createElement("a")
        link.href = url
        link.download = `execution-sheet-${worksheetId}.json`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        URL.revokeObjectURL(url)

        toast({
          title: t("success"),
          description: "Execution sheet exported successfully",
        })
      } else {
        throw new Error(result.error || "Failed to export execution sheet")
      }
    } catch (error) {
      toast({
        title: t("error"),
        description: error instanceof Error ? error.message : "Failed to export execution sheet",
        variant: "destructive",
      })
    } finally {
      setIsExporting(false)
    }
  }

  const updateOperationStatus = async (
      executionSheetId: number,
      polygonId: number,
      operationId: number,
      action: "start" | "stop",
  ) => {
    try {
      let result
      switch (action) {
        case "start":
          result = await apiService.startOperation(executionSheetId, polygonId, operationId, "Manual start")
          break
        case "stop":
          result = await apiService.stopOperation(executionSheetId, polygonId, operationId, "completed", 0)
          break
      }

      if (result.success) {
        toast({
          title: t("success"),
          description: `Operation ${action}ed successfully`,
        })
        if (selectedWorksheet) {
          loadExecutionSheet(selectedWorksheet.id)
        }
        onExecutionSheetUpdate()
      } else {
        throw new Error(result.error || `Failed to ${action} operation`)
      }
    } catch (error) {
      toast({
        title: t("error"),
        description: error instanceof Error ? error.message : `Failed to ${action} operation`,
        variant: "destructive",
      })
    }
  }

  const handleViewOperation = (
      executionSheetId: number,
      polygonId: number,
      operationId: number,
      operationCode: string,
      viewType: "local" | "global",
  ) => {
    console.log(`Opening ${viewType} view for operation:`, {
      executionSheetId,
      polygonId,
      operationId,
      operationCode,
    })

    setSelectedOperation({
      executionSheetId,
      polygonId,
      operationId,
      operationCode,
      operation: null,
    })
    setViewType(viewType)
    setViewDialogOpen(true)
  }

  const handleEditOperation = (
      executionSheetId: number,
      polygonId: number,
      operationId: number,
      operationCode: string,
      operation: OperationExecution,
  ) => {
    console.log("Opening edit dialog for operation:", {
      executionSheetId,
      polygonId,
      operationId,
      operationCode,
    })

    setSelectedOperation({
      executionSheetId,
      polygonId,
      operationId,
      operationCode,
      operation,
    })
    setEditDialogOpen(true)
  }

  const handleAssignOperation = (
      executionSheetId: number,
      polygonId: number,
      operationId: number,
      operationCode: string,
      operation: OperationExecution,
  ) => {
    setSelectedOperation({
      executionSheetId,
      polygonId,
      operationId,
      operationCode,
      operation,
    })
    setAssignDialogOpen(true)
  }

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "unassigned":
        return "secondary"
      case "assigned":
        return "outline"
      case "ongoing":
        return "default"
      case "completed":
        return "default"
      default:
        return "secondary"
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "unassigned":
        return "text-gray-600"
      case "assigned":
        return "text-yellow-600"
      case "ongoing":
        return "text-blue-600"
      case "completed":
        return "text-green-600"
      default:
        return "text-gray-600"
    }
  }

  const renderOperationActions = (
      executionSheetId: number,
      polygonId: number,
      operationId: number,
      operationCode: string,
      operation: OperationExecution,
      status: string,
  ) => {
    const isPRBO = userInfo?.role === "PRBO"
    const isPO = userInfo?.role === "PO"

    return (
        <div className="flex gap-1 flex-wrap">
          <Button
              size="sm"
              variant="ghost"
              onClick={() => handleViewOperation(executionSheetId, polygonId, operationId, operationCode, "local")}
              title="View Local"
          >
            <Eye className="h-3 w-3" />
          </Button>

          <Button
              size="sm"
              variant="ghost"
              onClick={() => handleViewOperation(executionSheetId, polygonId, operationId, operationCode, "global")}
              title="View Global"
          >
            <Globe className="h-3 w-3" />
          </Button>

          <Button
              size="sm"
              variant="ghost"
              onClick={() => handleEditOperation(executionSheetId, polygonId, operationId, operationCode, operation)}
              title="Edit Operation"
          >
            <Edit className="h-3 w-3" />
          </Button>

          {isPRBO && status !== "completed" && (
              <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleAssignOperation(executionSheetId, polygonId, operationId, operationCode, operation)}
                  className="text-yellow-600 hover:text-yellow-700"
                  title="Assign to PO"
              >
                <UserPlus className="h-3 w-3 mr-1" />
                Assign
              </Button>
          )}

          {isPO && status === "assigned" && (
              <Button
                  size="sm"
                  variant="outline"
                  onClick={() => updateOperationStatus(executionSheetId, polygonId, operationId, "start")}
                  className="text-blue-600 hover:text-blue-700"
              >
                <Play className="h-3 w-3 mr-1" />
                Start
              </Button>
          )}

          {isPO && status === "ongoing" && (
              <Button
                  size="sm"
                  variant="outline"
                  onClick={() => updateOperationStatus(executionSheetId, polygonId, operationId, "stop")}
                  className="text-green-600 hover:text-green-700"
              >
                <CheckCircle className="h-3 w-3 mr-1" />
                Complete
              </Button>
          )}

          {status === "assigned" && !isPO && (
              <Badge variant="outline" className="text-yellow-600">
                <UserPlus className="h-3 w-3 mr-1" />
                Assigned
              </Badge>
          )}

          {status === "ongoing" && !isPO && (
              <Badge variant="outline" className="text-blue-600">
                <div className="flex items-center">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mr-1 animate-pulse" />
                  In Progress
                </div>
              </Badge>
          )}

          {status === "completed" && (
              <Badge variant="default" className="text-green-600">
                <CheckCircle className="h-3 w-3 mr-1" />
                Completed
              </Badge>
          )}
        </div>
    )
  }

  return (
      <div className="space-y-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Select Worksheet</h3>
            <div className="flex gap-2">
              {selectedWorksheet && executionSheet && (
                  <Button
                      onClick={() => exportExecutionSheet(selectedWorksheet.id)}
                      disabled={isExporting}
                      variant="outline"
                      className="bg-green-50 hover:bg-green-100"
                  >
                    {isExporting ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Exporting...
                        </>
                    ) : (
                        <>
                          <Download className="h-4 w-4 mr-2" />
                          Export
                        </>
                    )}
                  </Button>
              )}
              {selectedWorksheet && !executionSheet && (
                  <Button
                      onClick={() => createExecutionSheet(selectedWorksheet.id)}
                      disabled={isCreating}
                      className="bg-purple-700 hover:bg-purple-800"
                  >
                    {isCreating ? (
                        <>
                          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                          Creating...
                        </>
                    ) : (
                        <>
                          <FileText className="h-4 w-4 mr-2" />
                          Create Execution Sheet
                        </>
                    )}
                  </Button>
              )}
            </div>
          </div>

          <Select
              value={selectedWorksheet?.id.toString() || ""}
              onValueChange={async (value) => {
                const worksheet = worksheets.find((w) => w.id === Number(value))
                if (worksheet) {
                  try {
                    const detailedResult = await apiService.viewDetWorksheet(worksheet.id)
                    if (detailedResult.success && detailedResult.data) {
                      setSelectedWorksheet(detailedResult.data)
                    } else {
                      setSelectedWorksheet(worksheet)
                    }
                  } catch (error) {
                    console.error("Failed to load detailed worksheet:", error)
                    setSelectedWorksheet(worksheet)
                  }
                  loadExecutionSheet(worksheet.id)
                } else {
                  setSelectedWorksheet(null)
                  setExecutionSheet(null)
                }
              }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select a worksheet to manage execution sheets" />
            </SelectTrigger>
            <SelectContent>
              {worksheets.map((worksheet) => {
                return (
                    <SelectItem key={worksheet.id} value={worksheet.id.toString()}>
                      <div className="flex items-center justify-between w-full">
                    <span>
                      Worksheet {worksheet.id} - {worksheet.posa_code}
                    </span>
                        <Badge variant="outline" className="ml-2">
                          {worksheet.operations?.length || 0} ops
                        </Badge>
                      </div>
                    </SelectItem>
                )
              })}
            </SelectContent>
          </Select>
        </div>

        {selectedWorksheet && (
            <Card className="bg-purple-50 border-purple-200">
              <CardContent className="pt-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <Label className="font-medium text-purple-900">Worksheet ID</Label>
                    <p>{selectedWorksheet.id}</p>
                  </div>
                  <div>
                    <Label className="font-medium text-purple-900">POSA Code</Label>
                    <p>{selectedWorksheet.posa_code}</p>
                  </div>
                  <div>
                    <Label className="font-medium text-purple-900">Operations</Label>
                    <p>{selectedWorksheet.operations?.length || 0} operations</p>
                  </div>
                </div>
              </CardContent>
            </Card>
        )}

        {selectedWorksheet && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Execution Sheet for Worksheet {selectedWorksheet.id}
                </CardTitle>
                <CardDescription>
                  Manage the execution status of each operation by polygon. Each operation is uniquely identified by Execution
                  Sheet ID + Polygon ID + Operation ID.
                  {userInfo?.role === "PRBO" && (
                      <span className="block mt-1 text-blue-600">
                  • As a PRBO, you can assign operations to multiple PO users from your partner company • Each PO user can
                  only be assigned to the same operation once • Completed operations cannot be reassigned
                </span>
                  )}
                  {userInfo?.role === "PO" && (
                      <span className="block mt-1 text-green-600">
                  • As a PO, you can start and complete operations assigned to you • Only operations assigned to you will
                  show start/complete buttons
                </span>
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin mr-2" />
                      Loading execution sheet...
                    </div>
                ) : !executionSheet ? (
                    <div className="text-center py-8 text-gray-500">
                      <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                      <p>No execution sheet found for this worksheet</p>
                      <p className="text-sm">Click "Create Execution Sheet" to generate one for this worksheet</p>
                    </div>
                ) : (
                    <div className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
                        <div>
                          <Label className="font-medium text-gray-700">Start Date</Label>
                          <p>{executionSheet.starting_date}</p>
                        </div>
                        <div>
                          <Label className="font-medium text-gray-700">End Date</Label>
                          <p>{executionSheet.finishing_date}</p>
                        </div>
                        <div>
                          <Label className="font-medium text-gray-700">Last Activity</Label>
                          <p>{executionSheet.last_activity_date}</p>
                        </div>
                      </div>

                      {executionSheet.polygons_operations.map((polygonOp) => (
                          <div key={polygonOp.polygon_id} className="border rounded-lg p-4">
                            <h4 className="font-semibold mb-4">Polygon {polygonOp.polygon_id}</h4>
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>Operation</TableHead>
                                  <TableHead>Unique Key</TableHead>
                                  <TableHead>Status</TableHead>
                                  <TableHead>Start Date</TableHead>
                                  <TableHead>End Date</TableHead>
                                  <TableHead className="w-[250px]">Actions</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {polygonOp.operations.map((operation) => {
                                  const opId = operation.operation_id;
                                  const operationInfo = selectedWorksheet.operations?.[opId] || {
                                    operation_code: `Operation ${opId}`,
                                    operation_description: "Unknown operation",
                                  };

                                  const uniqueKey = `${executionSheet.id}-${polygonOp.polygon_id}-${operation.operation_id}`

                                  return (
                                      <TableRow key={uniqueKey}>
                                        <TableCell className="font-medium">{operationInfo.operation_code}</TableCell>
                                        <TableCell className="text-xs text-gray-500">{uniqueKey}</TableCell>
                                        <TableCell>
                                          <Badge
                                              variant={getStatusBadgeVariant(operation.status)}
                                              className={getStatusColor(operation.status)}
                                          >
                                            {operation.status.toUpperCase()}
                                          </Badge>
                                        </TableCell>
                                        <TableCell>
                                          {operation.starting_date ? (
                                              <div className="flex items-center gap-1">
                                                <Calendar className="h-4 w-4 text-gray-400" />
                                                {operation.starting_date}
                                              </div>
                                          ) : (
                                              <span className="text-gray-400">Not started</span>
                                          )}
                                        </TableCell>
                                        <TableCell>
                                          {operation.finishing_date ? (
                                              <div className="flex items-center gap-1">
                                                <Calendar className="h-4 w-4 text-gray-400" />
                                                {operation.finishing_date}
                                              </div>
                                          ) : (
                                              <span className="text-gray-400">Not finished</span>
                                          )}
                                        </TableCell>
                                        <TableCell>
                                          {renderOperationActions(
                                              executionSheet.id,
                                              polygonOp.polygon_id,
                                              operation.operation_id,
                                              operationInfo.operation_code,
                                              operation,
                                              operation.status,
                                          )}
                                        </TableCell>
                                      </TableRow>
                                  )
                                })}
                              </TableBody>
                            </Table>
                          </div>
                      ))}
                    </div>
                )}
              </CardContent>
            </Card>
        )}

        {/* --- FIX START: Corrected onOpenChange handlers to clear state when dialogs close --- */}
        {selectedOperation && (
            <OperationViewDialog
                isOpen={viewDialogOpen}
                onOpenChange={(open) => {
                  setViewDialogOpen(open)
                  if (!open) {
                    setSelectedOperation(null)
                  }
                }}
                executionSheetId={selectedOperation.executionSheetId}
                polygonId={selectedOperation.polygonId}
                operationId={selectedOperation.operationId}
                operationCode={selectedOperation.operationCode}
                viewType={viewType}
            />
        )}

        {selectedOperation && (
            <OperationEditDialog
                isOpen={editDialogOpen}
                onOpenChange={(open) => {
                  setEditDialogOpen(open)
                  if (!open) {
                    setSelectedOperation(null)
                  }
                }}
                executionSheetId={selectedOperation.executionSheetId}
                polygonId={selectedOperation.polygonId}
                operationId={selectedOperation.operationId}
                operationCode={selectedOperation.operationCode}
                currentOperation={selectedOperation.operation}
                onSave={() => {
                  if (selectedWorksheet) {
                    loadExecutionSheet(selectedWorksheet.id)
                  }
                  onExecutionSheetUpdate()
                }}
            />
        )}

        {selectedOperation && (
            <AssignOperationDialog
                isOpen={assignDialogOpen}
                onOpenChange={(open) => {
                  setAssignDialogOpen(open)
                  if (!open) {
                    setSelectedOperation(null)
                  }
                }}
                executionSheetId={selectedOperation.executionSheetId}
                polygonId={selectedOperation.polygonId}
                operationId={selectedOperation.operationId}
                operationCode={selectedOperation.operationCode}
                currentOperation={selectedOperation.operation}
                onAssign={() => {
                  if (selectedWorksheet) {
                    loadExecutionSheet(selectedWorksheet.id)
                  }
                  onExecutionSheetUpdate()
                }}
            />
        )}
        {/* --- FIX END --- */}
      </div>
  )
}
