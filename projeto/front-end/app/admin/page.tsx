"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import {
  Loader2,
  Users,
  UserCheck,
  UserX,
  UserMinus,
  Shield,
  ArrowLeft,
  Search,
  RefreshCw,
  Settings,
  AlertTriangle,
  Trash2,
  Eye,
  PlusCircle,
  Building,
} from "lucide-react"
import { AuthenticatedLayout } from "@/components/authenticated-layout"
import { useAuth } from "@/hooks/useAuth"
import Link from "next/link"
import { apiService, type UserInfo, type PartnerInfo, type PartnerRegistrationData } from "@/lib/api"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { UserAvatar } from "@/components/user-avatar"

// Simple confirmation dialog instead of AlertDialog to avoid potential issues
function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title, // Now a prop
  description, // Now a prop
  isLoading,
}: {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  title: string // Added
  description: string // Added
  isLoading: boolean
}) {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60]">
      <div className="bg-white p-6 rounded-lg max-w-md w-full mx-4">
        <h3 className="text-lg font-semibold mb-2">{title}</h3> {/* Used title prop */}
        <p className="text-gray-600 mb-4">{description}</p> {/* Used description prop */}
        <div className="flex gap-2 justify-end">
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirm}
            disabled={isLoading}
            className="bg-red-600 hover:bg-red-700"
          >
            {
              isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  {title.includes("Remove User") ? "Removing..." : "Deleting..."} {/* Dynamic text */}
                </>
              ) : title.includes("Remove User") ? (
                "Remove User"
              ) : (
                "Delete Partner"
              ) // Dynamic text
            }
          </Button>
        </div>
      </div>
    </div>
  )
}

// User Profile Dialog Component
function UserProfileDialog({
  user,
  isOpen,
  onClose,
}: {
  user: UserInfo | null
  isOpen: boolean
  onClose: () => void
}) {
  if (!user) return null

  const formatValue = (value: string) => {
    return value && value !== "NOT DEFINED" ? value : "-"
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <UserAvatar user={user} size="md" showDownloadIndicator />
              <span>User Profile: {user.UNAME}</span>
            </div>
          </DialogTitle>
          <DialogDescription>Complete user information and profile details</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Basic Information</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium text-gray-500">Username</Label>
                <p className="text-sm">{user.UNAME}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">User ID</Label>
                <p className="text-sm">{formatValue(user.ID)}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Email</Label>
                <p className="text-sm">{formatValue(user.email)}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Full Name</Label>
                <p className="text-sm">{formatValue(user.fullName)}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Role</Label>
                <Badge className="mt-1">{user.role}</Badge>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Status</Label>
                <Badge
                  className={`mt-1 ${
                    user.state === "ATIVADA"
                      ? "bg-green-100 text-green-800"
                      : user.state === "SUSPENSA"
                        ? "bg-red-100 text-red-800"
                        : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {user.state}
                </Badge>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Profile</Label>
                <Badge variant="outline" className="mt-1">
                  {user.profile}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium text-gray-500">Primary Phone</Label>
                <p className="text-sm">{formatValue(user.PHONE1)}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Secondary Phone</Label>
                <p className="text-sm">{formatValue(user.PHONE2)}</p>
              </div>
              <div className="md:col-span-2">
                <Label className="text-sm font-medium text-gray-500">Address</Label>
                <p className="text-sm">{formatValue(user.END)}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Postal Code</Label>
                <p className="text-sm">{formatValue(user.ENDCP)}</p>
              </div>
            </CardContent>
          </Card>

          {/* Location Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Location Information</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium text-gray-500">Country of Nationality</Label>
                <p className="text-sm">{formatValue(user.PN)}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Country of Residence</Label>
                <p className="text-sm">{formatValue(user.PR)}</p>
              </div>
            </CardContent>
          </Card>

          {/* Legal Information */}
          {(user.role === "ADLU" || user.nif !== "NOT DEFINED" || user.ccNumber !== "NOT DEFINED") && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Legal Information</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium text-gray-500">NIF (Tax Number)</Label>
                  <p className="text-sm">{formatValue(user.nif)}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-500">Citizen Card Number</Label>
                  <p className="text-sm">{formatValue(user.ccNumber)}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-500">CC Issue Date</Label>
                  <p className="text-sm">{formatValue(user.CCDE)}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-500">CC Issue Location</Label>
                  <p className="text-sm">{formatValue(user.CCLE)}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-500">CC Validity Date</Label>
                  <p className="text-sm">{formatValue(user.CCV)}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium text-gray-500">Date of Birth</Label>
                  <p className="text-sm">{formatValue(user.DNASC)}</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Partner Information */}
          {user.role === "PO" && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Partner Information</CardTitle>
              </CardHeader>
              <CardContent>
                <div>
                  <Label className="text-sm font-medium text-gray-500">Partner Organization</Label>
                  <p className="text-sm">{formatValue(user.partner)}</p>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}

// Partner Details Dialog Component
function PartnerDetailsDialog({
  partner,
  isOpen,
  onClose,
}: {
  partner: PartnerInfo | null
  isOpen: boolean
  onClose: () => void
}) {
  if (!partner) return null

  const formatValue = (value: string) => {
    return value && value !== "NOT DEFINED" && value !== "" ? value : "-"
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <Building className="h-6 w-6" />
            Partner Details: {partner.partnerName}
          </DialogTitle>
          <DialogDescription>Comprehensive information about the partner organization.</DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">General Information</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium text-gray-500">Partner Name</Label>
                <p className="text-sm">{formatValue(partner.partnerName)}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Social Purpose</Label>
                <p className="text-sm">{formatValue(partner.socialPurpose)}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">NIF (Tax Number)</Label>
                <p className="text-sm">{formatValue(partner.NIF)}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Representative Name</Label>
                <p className="text-sm">{formatValue(partner.representativeName)}</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium text-gray-500">Primary Email</Label>
                <p className="text-sm">{formatValue(partner.EMAIL)}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Secondary Email</Label>
                <p className="text-sm">{formatValue(partner.EMAIL2)}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Primary Phone</Label>
                <p className="text-sm">{formatValue(partner.PHONE1)}</p>
              </div>
              <div>
                <Label className="text-sm font-medium text-gray-500">Secondary Phone</Label>
                <p className="text-sm">{formatValue(partner.PHONE2)}</p>
              </div>
              <div className="md:col-span-2">
                <Label className="text-sm font-medium text-gray-500">Address</Label>
                <p className="text-sm">{formatValue(partner.address)}</p>
              </div>
              <div className="md:col-span-2">
                <Label className="text-sm font-medium text-gray-500">Website</Label>
                <p className="text-sm">
                  {formatValue(partner.website) !== "-" ? (
                    <a
                      href={partner.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline"
                    >
                      {partner.website}
                    </a>
                  ) : (
                    "-"
                  )}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default function AdminPage() {
  const { userInfo } = useAuth()
  const [users, setUsers] = useState<UserInfo[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedFilter, setSelectedFilter] = useState("all")
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean
    username: string
    action: string
  }>({ isOpen: false, username: "", action: "" })
  const [selectedUser, setSelectedUser] = useState<UserInfo | null>(null)
  const [isProfileDialogOpen, setIsProfileDialogOpen] = useState(false)
  const { toast } = useToast()
  const [actionsDialogOpen, setActionsDialogOpen] = useState<string | null>(null)
  const [roleChangeDialog, setRoleChangeDialog] = useState<{
    isOpen: boolean
    username: string
    currentRole: string
    newRole: string
  }>({ isOpen: false, username: "", currentRole: "", newRole: "" })

  // Partner Management States
  const [activeTab, setActiveTab] = useState("users") // New state to track active tab
  const [partnersList, setPartnersList] = useState<string[]>([])
  const [newPartnerData, setNewPartnerData] = useState<PartnerRegistrationData>({
    partnerName: "",
    socialPurpose: "",
    address: "",
    NIF: "",
    EMAIL: "",
    EMAIL2: "",
    PHONE1: "",
    PHONE2: "",
    website: "",
    representativeName: "",
  })
  const [isRegisteringPartner, setIsRegisteringPartner] = useState(false)
  const [deletePartnerConfirmDialog, setDeletePartnerConfirmDialog] = useState<{
    isOpen: boolean
    partnerName: string
  }>({ isOpen: false, partnerName: "" })
  const [partnerSearchTerm, setPartnerSearchTerm] = useState("")
  const [isPartnersLoading, setIsPartnersLoading] = useState(false)
  const [selectedPartner, setSelectedPartner] = useState<PartnerInfo | null>(null)
  const [isPartnerDetailsDialogOpen, setIsPartnerDetailsDialogOpen] = useState(false)

  // Check if user has admin privileges
  const isAdmin = userInfo?.role === "SYSADMIN" || userInfo?.role === "SYSBO"
  const isSysAdmin = userInfo?.role === "SYSADMIN" // Specific check for SYSADMIN

  useEffect(() => {
    if (!isAdmin) {
      return
    }
    if (activeTab === "users") {
      loadUsers(selectedFilter === "all" ? undefined : selectedFilter)
    } else if (activeTab === "partners" && isSysAdmin) {
      loadPartners()
    }
  }, [isAdmin, selectedFilter, activeTab, isSysAdmin]) // Added activeTab and isSysAdmin to dependencies

  const loadUsers = async (filter?: string) => {
    setIsLoading(true)
    try {
      let result

      // Use specific backend endpoints for filtering
      switch (filter) {
        case "active":
          result = await apiService.listActiveUsers()
          break
        case "inactive":
          result = await apiService.listInactiveUsers()
          break
        case "suspended":
          result = await apiService.listSuspendedUsers()
          break
        case "toRemove":
          result = await apiService.listToRemoveUsers()
          break
        case "public":
          result = await apiService.listPublicUsers()
          break
        case "private":
          result = await apiService.listPrivateUsers()
          break
        default:
          result = await apiService.listUsers()
          break
      }

      if (result.success && result.data) {
        setUsers(result.data)
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to load users",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load users",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const loadPartners = async () => {
    setIsPartnersLoading(true)
    try {
      const result = await apiService.searchPartners(partnerSearchTerm)
      if (result.success && result.data) {
        setPartnersList(result.data)
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to load partners",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load partners",
        variant: "destructive",
      })
    } finally {
      setIsPartnersLoading(false)
    }
  }

  // Validation functions based on AttributeVerifier.java
  const nonEmptyOrBlankField = (value: string) => value != null && value.trim() !== "" && value !== "NOT DEFINED"
  const emailVerification = (email: string) => {
    const emailRegex = /^[A-Za-z0-9.]+@([A-Za-z0-9-]+\.)+[A-Za-z]{2,}$/
    return emailRegex.test(email) && nonEmptyOrBlankField(email)
  }
  const phoneVerification = (phone: string) => {
    const phoneRegex = /^\+?[0-9]{9,15}$/
    return phoneRegex.test(phone) && nonEmptyOrBlankField(phone)
  }
  const nifVerification = (nif: string) => {
    const nifRegex = /^[0-9]{9}$/
    return nifRegex.test(nif) && nonEmptyOrBlankField(nif)
  }
  const isValidWebsite = (website: string) => {
    const websiteRegex = /^https:\/\/.*/
    return websiteRegex.test(website) && nonEmptyOrBlankField(website)
  }

  const handleRegisterPartner = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsRegisteringPartner(true)

    // Client-side validation
    const { partnerName, socialPurpose, address, NIF, EMAIL, EMAIL2, PHONE1, PHONE2, website, representativeName } =
      newPartnerData

    if (!nonEmptyOrBlankField(partnerName)) {
      toast({ title: "Validation Error", description: "Partner Name is required.", variant: "destructive" })
      setIsRegisteringPartner(false)
      return
    }
    if (!nonEmptyOrBlankField(socialPurpose)) {
      toast({ title: "Validation Error", description: "Social Purpose is required.", variant: "destructive" })
      setIsRegisteringPartner(false)
      return
    }
    if (!nonEmptyOrBlankField(address)) {
      toast({ title: "Validation Error", description: "Address is required.", variant: "destructive" })
      setIsRegisteringPartner(false)
      return
    }
    if (!nifVerification(NIF)) {
      toast({ title: "Validation Error", description: "NIF must be 9 digits.", variant: "destructive" })
      setIsRegisteringPartner(false)
      return
    }
    if (!emailVerification(EMAIL)) {
      toast({ title: "Validation Error", description: "Primary Email is invalid.", variant: "destructive" })
      setIsRegisteringPartner(false)
      return
    }
    if (EMAIL2 && !emailVerification(EMAIL2)) {
      toast({ title: "Validation Error", description: "Secondary Email is invalid.", variant: "destructive" })
      setIsRegisteringPartner(false)
      return
    }
    if (!phoneVerification(PHONE1)) {
      toast({ title: "Validation Error", description: "Primary Phone is invalid.", variant: "destructive" })
      setIsRegisteringPartner(false)
      return
    }
    if (PHONE2 && !phoneVerification(PHONE2)) {
      toast({ title: "Validation Error", description: "Secondary Phone is invalid.", variant: "destructive" })
      setIsRegisteringPartner(false)
      return
    }
    if (website && !isValidWebsite(website)) {
      toast({
        title: "Validation Error",
        description: "Website must start with 'https://'.",
        variant: "destructive",
      })
      setIsRegisteringPartner(false)
      return
    }
    if (!nonEmptyOrBlankField(representativeName)) {
      toast({ title: "Validation Error", description: "Representative Name is required.", variant: "destructive" })
      setIsRegisteringPartner(false)
      return
    }

    try {
      const result = await apiService.registerPartner(newPartnerData)
      if (result.success) {
        toast({
          title: "Success",
          description: `Partner "${newPartnerData.partnerName}" registered successfully.`,
        })
        setNewPartnerData({
          partnerName: "",
          socialPurpose: "",
          address: "",
          NIF: "",
          EMAIL: "",
          EMAIL2: "",
          PHONE1: "",
          PHONE2: "",
          website: "",
          representativeName: "",
        })
        loadPartners() // Refresh the list
      } else {
        throw new Error(result.error || "Failed to register partner.")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to register partner.",
        variant: "destructive",
      })
    } finally {
      setIsRegisteringPartner(false)
    }
  }

  const handleDeletePartner = async (partnerName: string) => {
    setActionLoading(`delete-partner-${partnerName}`) // Use actionLoading for partner deletion too
    try {
      const result = await apiService.deletePartner(partnerName)
      if (result.success) {
        toast({
          title: "Success",
          description: `Partner "${partnerName}" deleted successfully.`,
        })
        loadPartners() // Refresh the list
        setDeletePartnerConfirmDialog({ isOpen: false, partnerName: "" })
      } else {
        throw new Error(result.error || "Failed to delete partner.")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete partner.",
        variant: "destructive",
      })
    } finally {
      setActionLoading(null)
    }
  }

  const handleViewPartnerDetails = async (partnerName: string) => {
    setIsPartnersLoading(true) // Indicate loading for partner details
    try {
      const result = await apiService.viewPartner(partnerName)
      if (result.success && result.data) {
        setSelectedPartner(result.data)
        setIsPartnerDetailsDialogOpen(true)
      } else {
        toast({
          title: "Error",
          description: result.error || "Failed to load partner details.",
          variant: "destructive",
        })
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to load partner details.",
        variant: "destructive",
      })
    } finally {
      setIsPartnersLoading(false)
    }
  }

  const handleUserAction = async (action: string, username: string) => {
    setActionLoading(`${action}-${username}`)
    try {
      let result
      switch (action) {
        case "activate":
          result = await apiService.activateUser(username)
          break
        case "deactivate":
          result = await apiService.deactivateUser(username)
          break
        case "suspend":
          result = await apiService.suspendUser(username)
          break
        case "remove":
          result = await apiService.removeUser(username)
          break
        default:
          throw new Error("Invalid action")
      }

      if (result.success) {
        toast({
          title: "Success",
          description: `User ${username} ${action}d successfully`,
        })
        loadUsers(selectedFilter === "all" ? undefined : selectedFilter) // Refresh the list
        setConfirmDialog({ isOpen: false, username: "", action: "" })
      } else {
        throw new Error(result.error || `Failed to ${action} user`)
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : `Failed to ${action} user`,
        variant: "destructive",
      })
    } finally {
      setActionLoading(null)
    }
  }

  const handleRoleChange = async (username: string, newRole: string) => {
    setActionLoading(`role-${username}`)
    try {
      const result = await apiService.changeUserRole(username, newRole)
      if (result.success) {
        toast({
          title: "Success",
          description: `User ${username} role changed to ${newRole} successfully`,
        })
        loadUsers(selectedFilter === "all" ? undefined : selectedFilter) // Refresh the list
        return { success: true }
      } else {
        throw new Error(result.error || "Failed to change user role")
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to change user role",
        variant: "destructive",
      })
      return { success: false }
    } finally {
      setActionLoading(null)
    }
  }

  const handleRoleChangeConfirm = async () => {
    const result = await handleRoleChange(roleChangeDialog.username, roleChangeDialog.newRole)
    if (result.success) {
      setRoleChangeDialog({ isOpen: false, username: "", currentRole: "", newRole: "" })
    }
    // Don't close the dialog if there was an error, so user can try again
  }

  const handleViewProfile = (user: UserInfo) => {
    setSelectedUser(user)
    setIsProfileDialogOpen(true)
  }

  const getStatusBadge = (state: string) => {
    switch (state) {
      case "ATIVADA":
        return <Badge className="bg-green-100 text-green-800">Active</Badge>
      case "DESATIVADA":
        return <Badge className="bg-gray-100 text-gray-800">Inactive</Badge>
      case "SUSPENSA":
        return <Badge className="bg-red-100 text-red-800">Suspended</Badge>
      case "AREMOVER":
        return <Badge className="bg-orange-100 text-orange-800">To Remove</Badge>
      default:
        return <Badge variant="secondary">{state}</Badge>
    }
  }

  const getRoleBadge = (role: string) => {
    const colors = {
      SYSADMIN: "bg-purple-100 text-purple-800",
      SYSBO: "bg-blue-100 text-blue-800",
      SMBO: "bg-indigo-100 text-indigo-800",
      SGVBO: "bg-teal-100 text-teal-800",
      SDVBO: "bg-cyan-100 text-cyan-800",
      PRBO: "bg-pink-100 text-pink-800",
      PO: "bg-orange-100 text-orange-800",
      ADLU: "bg-lime-100 text-lime-800",
      RU: "bg-green-100 text-green-800",
    }
    return <Badge className={colors[role as keyof typeof colors] || "bg-gray-100 text-gray-800"}>{role}</Badge>
  }

  const filteredUsers = users.filter((user) => {
    const searchTermLower = searchTerm.toLowerCase()
    return (
      user.UNAME.toLowerCase().includes(searchTermLower) ||
      user.email.toLowerCase().includes(searchTermLower) ||
      user.fullName.toLowerCase().includes(searchTermLower)
    )
  })

  const filteredPartners = partnersList.filter((partner) => {
    const partnerSearchTermLower = partnerSearchTerm.toLowerCase()
    return partner.toLowerCase().includes(partnerSearchTermLower)
  })

  if (!isAdmin) {
    return (
      <AuthenticatedLayout>
        <div className="container mx-auto py-8 px-4 max-w-4xl">
          <Card className="bg-white border-red-200">
            <CardHeader>
              <CardTitle className="text-red-900 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Access Denied
              </CardTitle>
              <CardDescription>You don't have permission to access the admin panel.</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">This page is only accessible to users with SYSADMIN or SYSBO roles.</p>
              <Link href="/">
                <Button>
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Home
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </AuthenticatedLayout>
    )
  }

  return (
    <AuthenticatedLayout>
      <div className="container mx-auto py-8 px-4 max-w-7xl">
        <div className="mb-8 flex items-center space-x-4">
          <Link href="/" className="flex items-center text-green-700 hover:text-green-900 transition-colors">
            <ArrowLeft className="h-5 w-5 mr-2" />
            Back to Home
          </Link>
        </div>

        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Shield className="h-8 w-8 text-green-700" />
            <h1 className="text-3xl font-bold text-green-900">Admin Panel</h1>
            <Badge variant="secondary">{userInfo?.role}</Badge>
          </div>
          <p className="text-muted-foreground">Manage Watch Tower users, roles, and account states.</p>
        </div>

        <Tabs defaultValue="users" className="space-y-6" onValueChange={setActiveTab}>
          {" "}
          {/* Added onValueChange */}
          <TabsList className="grid w-full grid-cols-3">
            {" "}
            {/* Changed grid-cols-2 to grid-cols-3 */}
            <TabsTrigger value="users">User Management</TabsTrigger>
            <TabsTrigger value="statistics">Statistics</TabsTrigger>
            {isSysAdmin && ( // Only show Partner Management for SYSADMIN
              <TabsTrigger value="partners">Partner Management</TabsTrigger>
            )}
          </TabsList>
          <TabsContent value="users">
            <Card className="bg-white border-green-100">
              <CardHeader>
                <CardTitle className="text-green-900">User Management</CardTitle>
                <CardDescription>View and manage all Watch Tower users</CardDescription>
              </CardHeader>
              <CardContent>
                {/* Filters and Search */}
                <div className="flex flex-col md:flex-row gap-4 mb-6">
                  <div className="flex-1">
                    <Label htmlFor="search">Search Users</Label>
                    <div className="relative">
                      <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                      <Input
                        id="search"
                        placeholder="Search by username, email, or name..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="filter">Filter by Status</Label>
                    <Select value={selectedFilter} onValueChange={setSelectedFilter}>
                      <SelectTrigger className="w-48">
                        <SelectValue placeholder="Select filter" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Users</SelectItem>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                        <SelectItem value="suspended">Suspended</SelectItem>
                        <SelectItem value="toRemove">To Remove</SelectItem>
                        <SelectItem value="public">Public Profile</SelectItem>
                        <SelectItem value="private">Private Profile</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-end">
                    <Button
                      onClick={() => loadUsers(selectedFilter === "all" ? undefined : selectedFilter)}
                      disabled={isLoading}
                    >
                      <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
                      Refresh
                    </Button>
                  </div>
                </div>

                {/* Users Table */}
                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Username</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Full Name</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Profile</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {isLoading ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center py-8">
                            <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                            Loading users...
                          </TableCell>
                        </TableRow>
                      ) : filteredUsers.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                            No users found
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredUsers.map((user) => (
                          <TableRow key={user.UNAME}>
                            <TableCell className="font-medium">
                              <div className="flex items-center gap-2">
                                <UserAvatar user={user} size="xs" />
                                {user.UNAME}
                              </div>
                            </TableCell>
                            <TableCell>{user.email !== "NOT DEFINED" ? user.email : "-"}</TableCell>
                            <TableCell>{user.fullName !== "NOT DEFINED" ? user.fullName : "-"}</TableCell>
                            <TableCell>{getRoleBadge(user.role)}</TableCell>
                            <TableCell>{getStatusBadge(user.state)}</TableCell>
                            <TableCell>
                              <Badge variant="outline">{user.profile}</Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleViewProfile(user)}
                                  title="View Profile"
                                >
                                  <Eye className="h-4 w-4" />
                                </Button>
                                <Dialog
                                  open={actionsDialogOpen === user.UNAME}
                                  onOpenChange={(open) => setActionsDialogOpen(open ? user.UNAME : null)}
                                >
                                  <DialogTrigger asChild>
                                    <Button variant="outline" size="sm">
                                      <Settings className="h-4 w-4" />
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent className="max-w-md">
                                    <DialogHeader>
                                      <DialogTitle>Manage User: {user.UNAME}</DialogTitle>
                                      <DialogDescription>Change user role or account status</DialogDescription>
                                    </DialogHeader>
                                    <div className="space-y-4">
                                      <div>
                                        <Label>Change Role</Label>
                                        <Select
                                          onValueChange={(value) => {
                                            setActionsDialogOpen(null) // Close the actions dialog first
                                            setRoleChangeDialog({
                                              isOpen: true,
                                              username: user.UNAME,
                                              currentRole: user.role,
                                              newRole: value,
                                            })
                                          }}
                                          disabled={actionLoading === `role-${user.UNAME}`}
                                        >
                                          <SelectTrigger>
                                            <SelectValue placeholder={`Current: ${user.role}`} />
                                          </SelectTrigger>
                                          <SelectContent>
                                            <SelectItem value="RU">Registered User (RU)</SelectItem>
                                            <SelectItem value="ADLU">Adherent Landowner User (ADLU)</SelectItem>
                                            <SelectItem value="PO">Partner Operator (PO)</SelectItem>
                                            <SelectItem value="PRBO">
                                              Partner Representative BackOffice (PRBO)
                                            </SelectItem>
                                            <SelectItem value="SDVBO">Sheet Detailed Viewer (SDVBO)</SelectItem>
                                            <SelectItem value="SGVBO">
                                              Sheet General Viewer BackOffice (SGVBO)
                                            </SelectItem>
                                            <SelectItem value="SMBO">Sheet Manager Backoffice (SMBO)</SelectItem>
                                            {userInfo?.role === "SYSADMIN" && (
                                              <>
                                                <SelectItem value="SYSBO">System Backoffice (SYSBO)</SelectItem>
                                                <SelectItem value="SYSADMIN">System Admin (SYSADMIN)</SelectItem>
                                              </>
                                            )}
                                          </SelectContent>
                                        </Select>
                                      </div>
                                      <div className="grid grid-cols-2 gap-2">
                                        <Button
                                          onClick={() => handleUserAction("activate", user.UNAME)}
                                          disabled={
                                            user.state === "ATIVADA" || actionLoading === `activate-${user.UNAME}`
                                          }
                                          className="bg-green-600 hover:bg-green-700"
                                          size="sm"
                                        >
                                          {actionLoading === `activate-${user.UNAME}` ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                          ) : (
                                            <UserCheck className="h-4 w-4" />
                                          )}
                                          Activate
                                        </Button>
                                        <Button
                                          onClick={() => handleUserAction("deactivate", user.UNAME)}
                                          disabled={
                                            user.state === "DESATIVADA" || actionLoading === `deactivate-${user.UNAME}`
                                          }
                                          variant="outline"
                                          size="sm"
                                        >
                                          {actionLoading === `deactivate-${user.UNAME}` ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                          ) : (
                                            <UserX className="h-4 w-4" />
                                          )}
                                          Deactivate
                                        </Button>
                                        <Button
                                          onClick={() => handleUserAction("suspend", user.UNAME)}
                                          disabled={
                                            user.state === "SUSPENSA" || actionLoading === `suspend-${user.UNAME}`
                                          }
                                          variant="destructive"
                                          size="sm"
                                        >
                                          {actionLoading === `suspend-${user.UNAME}` ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                          ) : (
                                            <UserMinus className="h-4 w-4" />
                                          )}
                                          Suspend
                                        </Button>
                                        <Button
                                          variant="destructive"
                                          size="sm"
                                          disabled={actionLoading === `remove-${user.UNAME}`}
                                          onClick={() => {
                                            setActionsDialogOpen(null) // Close the actions dialog first
                                            setConfirmDialog({
                                              isOpen: true,
                                              username: user.UNAME,
                                              action: "remove",
                                            })
                                          }}
                                        >
                                          {actionLoading === `remove-${user.UNAME}` ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                          ) : (
                                            <Trash2 className="h-4 w-4" />
                                          )}
                                          Remove
                                        </Button>
                                      </div>
                                    </div>
                                  </DialogContent>
                                </Dialog>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
                {/* Role Change Confirmation Dialog */}
                {roleChangeDialog.isOpen && (
                  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[80]">
                    <div className="bg-white p-6 rounded-lg max-w-md w-full mx-4">
                      <h3 className="text-lg font-semibold mb-2">Confirm Role Change</h3>
                      <p className="text-gray-600 mb-4">
                        Are you sure you want to change <strong>{roleChangeDialog.username}</strong>'s role from{" "}
                        <span className="font-medium text-blue-600">{roleChangeDialog.currentRole}</span> to{" "}
                        <span className="font-medium text-green-600">{roleChangeDialog.newRole}</span>?
                      </p>
                      <div className="flex gap-2 justify-end">
                        <Button
                          variant="outline"
                          onClick={() =>
                            setRoleChangeDialog({ isOpen: false, username: "", currentRole: "", newRole: "" })
                          }
                          disabled={actionLoading === `role-${roleChangeDialog.username}`}
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={handleRoleChangeConfirm}
                          disabled={actionLoading === `role-${roleChangeDialog.username}`}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          {actionLoading === `role-${roleChangeDialog.username}` ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin mr-2" />
                              Changing...
                            </>
                          ) : (
                            "Confirm Change"
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="statistics">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="bg-white border-green-100 shadow-md">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                  <Users className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{users.length}</div>
                  <p className="text-xs text-muted-foreground">All registered users</p>
                </CardContent>
              </Card>

              <Card className="bg-white border-green-100 shadow-md">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                  <UserCheck className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{users.filter((user) => user.state === "ATIVADA").length}</div>
                  <p className="text-xs text-muted-foreground">Currently active accounts</p>
                </CardContent>
              </Card>

              <Card className="bg-white border-green-100 shadow-md">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Suspended Users</CardTitle>
                  <UserMinus className="h-4 w-4 text-red-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{users.filter((user) => user.state === "SUSPENSA").length}</div>
                  <p className="text-xs text-muted-foreground">Suspended accounts</p>
                </CardContent>
              </Card>

              <Card className="bg-white border-green-100 shadow-md">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Admin Users</CardTitle>
                  <Shield className="h-4 w-4 text-purple-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {users.filter((user) => user.role === "SYSADMIN" || user.role === "SYSBO").length}
                  </div>
                  <p className="text-xs text-muted-foreground">System administrators</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          {isSysAdmin && ( // Only render this tab content for SYSADMIN
            <TabsContent value="partners">
              <Card className="bg-white border-green-100">
                <CardHeader>
                  <CardTitle className="text-green-900">Partner Management</CardTitle>
                  <CardDescription>Register, view, and delete partner organizations.</CardDescription>
                </CardHeader>
                <CardContent>
                  {/* Register New Partner Section */}
                  <div className="mb-8 p-4 border rounded-lg bg-gray-50">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <PlusCircle className="h-5 w-5 text-green-700" />
                      Register New Partner
                    </h3>
                    <form onSubmit={handleRegisterPartner} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="partnerName">Partner Name</Label>
                        <Input
                          id="partnerName"
                          placeholder="e.g., Green Solutions Inc."
                          value={newPartnerData.partnerName}
                          onChange={(e) => setNewPartnerData({ ...newPartnerData, partnerName: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="socialPurpose">Social Purpose</Label>
                        <Input
                          id="socialPurpose"
                          placeholder="e.g., Engineering Works, Civil Construction"
                          value={newPartnerData.socialPurpose}
                          onChange={(e) => setNewPartnerData({ ...newPartnerData, socialPurpose: e.target.value })}
                          required
                        />
                      </div>
                      <div className="md:col-span-2">
                        <Label htmlFor="address">Address</Label>
                        <Input
                          id="address"
                          placeholder="e.g., Tocadelos, 2670-770 Lousa, LRS"
                          value={newPartnerData.address}
                          onChange={(e) => setNewPartnerData({ ...newPartnerData, address: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="NIF">NIF (Tax Number)</Label>
                        <Input
                          id="NIF"
                          placeholder="e.g., 506383125"
                          value={newPartnerData.NIF}
                          onChange={(e) => setNewPartnerData({ ...newPartnerData, NIF: e.target.value })}
                          required
                          maxLength={9}
                        />
                      </div>
                      <div>
                        <Label htmlFor="EMAIL">Primary Email</Label>
                        <Input
                          id="EMAIL"
                          type="email"
                          placeholder="e.g., contact@greensolutions.com"
                          value={newPartnerData.EMAIL}
                          onChange={(e) => setNewPartnerData({ ...newPartnerData, EMAIL: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="EMAIL2">Secondary Email (Optional)</Label>
                        <Input
                          id="EMAIL2"
                          type="email"
                          placeholder="e.g., info@greensolutions.com"
                          value={newPartnerData.EMAIL2}
                          onChange={(e) => setNewPartnerData({ ...newPartnerData, EMAIL2: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="PHONE1">Primary Phone</Label>
                        <Input
                          id="PHONE1"
                          placeholder="e.g., +351912345678"
                          value={newPartnerData.PHONE1}
                          onChange={(e) => setNewPartnerData({ ...newPartnerData, PHONE1: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="PHONE2">Secondary Phone (Optional)</Label>
                        <Input
                          id="PHONE2"
                          placeholder="e.g., +351212345678"
                          value={newPartnerData.PHONE2}
                          onChange={(e) => setNewPartnerData({ ...newPartnerData, PHONE2: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="website">Website</Label>
                        <Input
                          id="website"
                          placeholder="e.g., https://www.greensolutions.com"
                          value={newPartnerData.website}
                          onChange={(e) => setNewPartnerData({ ...newPartnerData, website: e.target.value })}
                        />
                      </div>
                      <div>
                        <Label htmlFor="representativeName">Representative Name</Label>
                        <Input
                          id="representativeName"
                          placeholder="e.g., papainoel"
                          value={newPartnerData.representativeName}
                          onChange={(e) => setNewPartnerData({ ...newPartnerData, representativeName: e.target.value })}
                          required
                        />
                      </div>
                      <div className="md:col-span-2 flex justify-end">
                        <Button type="submit" disabled={isRegisteringPartner}>
                          {isRegisteringPartner ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin mr-2" />
                              Registering...
                            </>
                          ) : (
                            "Register Partner"
                          )}
                        </Button>
                      </div>
                    </form>
                  </div>

                  {/* Existing Partners Section */}
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <Building className="h-5 w-5 text-green-700" />
                      Existing Partners
                    </h3>
                    <div className="flex flex-col md:flex-row gap-4 mb-4">
                      <div className="flex-1">
                        <Label htmlFor="partnerSearch">Search Partners</Label>
                        <div className="relative">
                          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                          <Input
                            id="partnerSearch"
                            placeholder="Search by partner name..."
                            value={partnerSearchTerm}
                            onChange={(e) => setPartnerSearchTerm(e.target.value)}
                            className="pl-10"
                          />
                        </div>
                      </div>
                      <div className="flex items-end">
                        <Button onClick={loadPartners} disabled={isPartnersLoading}>
                          <RefreshCw className={`h-4 w-4 mr-2 ${isPartnersLoading ? "animate-spin" : ""}`} />
                          Refresh
                        </Button>
                      </div>
                    </div>

                    <div className="border rounded-lg">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Partner Name</TableHead>
                            <TableHead>Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {isPartnersLoading ? (
                            <TableRow>
                              <TableCell colSpan={2} className="text-center py-8">
                                <Loader2 className="h-6 w-6 animate-spin mx-auto mb-2" />
                                Loading partners...
                              </TableCell>
                            </TableRow>
                          ) : filteredPartners.length === 0 ? (
                            <TableRow>
                              <TableCell colSpan={2} className="text-center py-8 text-gray-500">
                                No partners found
                              </TableCell>
                            </TableRow>
                          ) : (
                            filteredPartners.map((partner) => (
                              <TableRow key={partner}>
                                <TableCell className="font-medium">{partner}</TableCell>
                                <TableCell>
                                  <div className="flex gap-2 justify-end">
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => handleViewPartnerDetails(partner)}
                                      title="View Details"
                                    >
                                      <Eye className="h-4 w-4" />
                                    </Button>
                                    <Button
                                      variant="destructive"
                                      size="sm"
                                      disabled={actionLoading === `delete-partner-${partner}`}
                                      onClick={() =>
                                        setDeletePartnerConfirmDialog({ isOpen: true, partnerName: partner })
                                      }
                                    >
                                      {actionLoading === `delete-partner-${partner}` ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                      ) : (
                                        <Trash2 className="h-4 w-4" />
                                      )}
                                      Delete
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </div>
                  {/* Partner Delete Confirmation Dialog */}
                  <ConfirmDialog
                    isOpen={deletePartnerConfirmDialog.isOpen}
                    onClose={() => setDeletePartnerConfirmDialog({ isOpen: false, partnerName: "" })}
                    onConfirm={() => handleDeletePartner(deletePartnerConfirmDialog.partnerName)}
                    title="Delete Partner"
                    description={`Are you sure you want to permanently delete partner "${deletePartnerConfirmDialog.partnerName}"? This action cannot be undone.`}
                    isLoading={actionLoading === `delete-partner-${deletePartnerConfirmDialog.partnerName}`}
                  />
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>

        {/* User Profile Dialog */}
        <UserProfileDialog
          user={selectedUser}
          isOpen={isProfileDialogOpen}
          onClose={() => {
            setIsProfileDialogOpen(false)
            setSelectedUser(null)
          }}
        />

        {/* Partner Details Dialog */}
        <PartnerDetailsDialog
          partner={selectedPartner}
          isOpen={isPartnerDetailsDialogOpen}
          onClose={() => {
            setIsPartnerDetailsDialogOpen(false)
            setSelectedPartner(null)
          }}
        />

        {/* Confirmation Dialog (for user removal) */}
        <ConfirmDialog
          isOpen={confirmDialog.isOpen}
          onClose={() => setConfirmDialog({ isOpen: false, username: "", action: "" })}
          onConfirm={() => handleUserAction(confirmDialog.action, confirmDialog.username)}
          title="Remove User" // Added
          description={`Are you sure you want to permanently remove user "${confirmDialog.username}"? This action cannot be undone.`} // Added
          isLoading={actionLoading === `remove-${confirmDialog.username}`}
        />
      </div>
    </AuthenticatedLayout>
  )
}
