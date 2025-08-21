"use client"

import { useState, useEffect, useRef, memo } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AuthenticatedLayout } from "@/components/authenticated-layout"
import { useAuth } from "@/hooks/useAuth"
import { useLanguage } from "@/hooks/useLanguage"
import { apiService, type WorksheetSummary, type UserInfo, type Operation, type AssignedOperationSummary, type DetailedExecutionSheet } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"
import {
  CheckCircle,
  Clock,
  Newspaper,
  Loader2,
  MapPin,
  TrendingUp,
  Shield,
  Activity,
  FileText,
  AlertTriangle,
  Briefcase,
  Leaf,
  Handshake,
  ListChecks,
  ArrowRight,
  Users,
  UserCheck,
  UserMinus,
  Search,
  UserPlus,
} from "lucide-react"
import Link from "next/link"
import { UserAvatar } from "@/components/user-avatar"

// --- Reusable and Helper Components ---

// FIXED: OperationsMap component with robust script loading using a callback
const OperationsMap = memo(({ operations }: { operations: AssignedOperationSummary[] }) => {
  const mapRef = useRef<HTMLDivElement>(null)
  const [isMapLoaded, setIsMapLoaded] = useState(false)

  useEffect(() => {

    const loadGoogleMapsScript = () => {

      if (window.google) {

        setIsMapLoaded(true);

        return;

      }

      const script = document.createElement("script");

      script.src = `https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_Maps_API_KEY}`;

      script.async = true;

      script.defer = true;

      script.onload = () => setIsMapLoaded(true);

      document.head.appendChild(script);



    };

    loadGoogleMapsScript();

  }, []);

  useEffect(() => {
    if (isMapLoaded && mapRef.current && operations.length > 0) {
      const map = new window.google.maps.Map(mapRef.current, {
        center: { lat: 39.5, lng: -8.0 },
        zoom: 7,
        disableDefaultUI: true,
      })

      const bounds = new window.google.maps.LatLngBounds()

      operations.forEach((op) => {
        if (op.geometry && op.geometry.coordinates) {
          const polygonPaths = op.geometry.coordinates[0].map((coord) => ({
            lat: coord[1],
            lng: coord[0],
          }))

          polygonPaths.forEach((path) => bounds.extend(path))

          const polygon = new window.google.maps.Polygon({
            paths: polygonPaths,
            strokeColor: "#16a34a",
            strokeOpacity: 0.8,
            strokeWeight: 2,
            fillColor: "#16a34a",
            fillOpacity: 0.25,
          })
          polygon.setMap(map)
        }
      })

      if (!bounds.isEmpty()) {
        map.fitBounds(bounds)
      }
    }
  }, [isMapLoaded, operations])

  if (operations.length === 0) {
    return (
        <div className="h-[600px] w-full flex items-center justify-center bg-gray-100 rounded-lg">
          <div className="text-center text-gray-500">
            <MapPin className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>No operations with geographic data to display</p>
          </div>
        </div>
    )
  }

  return <div ref={mapRef} className="h-[600px] w-full rounded-lg bg-gray-100" />
})
OperationsMap.displayName = "OperationsMap"

// FIXED: PoStatsOverview component with corrected logic for Current Activities
const PoStatsOverview = ({ userInfo }: { userInfo: UserInfo }) => {
  const [stats, setStats] = useState<{
    totalOperations: number
    currentActivities: number
    workingArea: number
    partner: string
  } | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchPoData = async () => {
      setIsLoading(true)
      try {
        const assignedOpsResponse = await apiService.getAssignedOperations()
        if (!assignedOpsResponse.success || !assignedOpsResponse.data) {
          throw new Error(assignedOpsResponse.error || "Failed to fetch assigned operations.")
        }

        const assignedOps = assignedOpsResponse.data;
        const totalOperations = assignedOps.length;
        const partner = userInfo.partner || "N/A";

        const totalArea = assignedOps.reduce((sum, op) => sum + (op.area || 0), 0);

        let ongoingOperationsCount = 0;

        if (assignedOps.length > 0) {
          const executionSheetIds = [...new Set(assignedOps.map((op) => op.executionsheet_id))];
          const sheetDetailsMap = new Map<number, DetailedExecutionSheet>();

          const sheetDetailsResults = await Promise.all(
              executionSheetIds.map((id) => apiService.getExecutionSheet(id))
          );

          sheetDetailsResults.forEach((res, index) => {
            if (res.success && res.data) {
              sheetDetailsMap.set(executionSheetIds[index], res.data);
            }
          });

          // Iterate through assigned operations to count how many are "ongoing"
          for (const op of assignedOps) {
            const sheetDetails = sheetDetailsMap.get(op.executionsheet_id);
            if (!sheetDetails) continue;

            const polygonOp = sheetDetails.polygons_operations.find((p) => p.polygon_id === op.polygon_id);
            const opExec = polygonOp?.operations.find((o) => o.operation_id === op.operation_id);

            // An operation is "ongoing" if it has at least one activity that has started but not finished.
            const isOperationOngoing = opExec?.activities?.some(
                (act) => act.startingDate && !act.finishingDate
            );

            if (isOperationOngoing) {
              ongoingOperationsCount++;
            }
          }
        }

        setStats({
          totalOperations,
          currentActivities: ongoingOperationsCount, // Set the corrected count here
          workingArea: Math.round(totalArea * 100) / 100,
          partner,
        });
      } catch (e: any) {
        console.error("Failed to fetch PO stats:", e);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPoData();
  }, [userInfo]);

  if (isLoading) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 4 }).map((_, index) => (
              <Card key={index} className="bg-white">
                <CardContent className="p-6 flex items-center justify-center h-32">
                  <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
                </CardContent>
              </Card>
          ))}
        </div>
    )
  }

  return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="bg-white border-green-100 hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Operations</p>
                <p className="text-3xl font-bold text-green-600">{stats?.totalOperations ?? "0"}</p>
              </div>
              <Briefcase className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white border-blue-100 hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Current Activities</p>
                <p className="text-3xl font-bold text-blue-600">{stats?.currentActivities ?? "0"}</p>
              </div>
              <Activity className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white border-purple-100 hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Working Area</p>
                <p className="text-3xl font-bold text-purple-600">{stats?.workingArea ?? "0"}</p>
                <p className="text-xs text-gray-500">hectares</p>
              </div>
              <Leaf className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white border-orange-100 hover:shadow-lg transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Partner</p>
                <p className="text-3xl font-bold text-orange-600">{stats?.partner ?? "N/A"}</p>
              </div>
              <Handshake className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>
  )
}

// --- Admin Dashboard Component ---
const AdminDashboard = () => {
  const { toast } = useToast();
  const [users, setUsers] = useState<UserInfo[]>([]);
  const [inactiveUsers, setInactiveUsers] = useState<UserInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [allUsersRes, inactiveUsersRes] = await Promise.all([
        apiService.listUsers(),
        apiService.listInactiveUsers()
      ]);

      if (allUsersRes.success && allUsersRes.data) {
        setUsers(allUsersRes.data);
      } else {
        toast({ title: "Error", description: allUsersRes.error || "Failed to load users", variant: "destructive" });
      }

      if (inactiveUsersRes.success && inactiveUsersRes.data) {
        setInactiveUsers(inactiveUsersRes.data);
      } else {
        toast({ title: "Error", description: inactiveUsersRes.error || "Failed to load users for activation", variant: "destructive" });
      }
    } catch (error) {
      toast({ title: "Error", description: "A network error occurred.", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [toast]);

  const handleActivateUser = async (username: string) => {
    setActionLoading(username);
    try {
      const result = await apiService.activateUser(username);
      if (result.success) {
        toast({ title: "Success", description: `User ${username} activated.` });
        fetchData();
      } else {
        throw new Error(result.error || `Failed to activate ${username}`);
      }
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setActionLoading(null);
    }
  };

  const filteredUsers = users.filter(user =>
      user.UNAME.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (user.fullName && user.fullName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (user.email && user.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const stats = {
    total: users.length,
    active: users.filter(u => u.state === 'ATIVADA').length,
    suspended: users.filter(u => u.state === 'SUSPENSA').length,
    admin: users.filter(u => u.role === 'SYSADMIN' || u.role === 'SYSBO').length
  };

  return (
      <>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white border-blue-100 hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Users</p>
                  <p className="text-3xl font-bold text-blue-600">{isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : stats.total}</p>
                </div>
                <Users className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white border-green-100 hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Users</p>
                  <p className="text-3xl font-bold text-green-600">{isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : stats.active}</p>
                </div>
                <UserCheck className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white border-yellow-100 hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Suspended Users</p>
                  <p className="text-3xl font-bold text-yellow-600">{isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : stats.suspended}</p>
                </div>
                <UserMinus className="h-8 w-8 text-yellow-600" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white border-red-100 hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Admin Users</p>
                  <p className="text-3xl font-bold text-red-600">{isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : stats.admin}</p>
                </div>
                <Shield className="h-8 w-8 text-red-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card className="h-full">
              <CardHeader>
                <CardTitle>All Users</CardTitle>
                <CardDescription>A complete list of all users in the system.</CardDescription>
                <div className="relative pt-2">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                      placeholder="Search by username, name, or email..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                  />
                </div>
              </CardHeader>
              <CardContent className="max-h-[600px] overflow-y-auto">
                {isLoading ? (
                    <div className="flex justify-center items-center h-40">
                      <Loader2 className="h-8 w-8 animate-spin text-gray-300" />
                    </div>
                ) : (
                    <ul className="divide-y divide-gray-200">
                      {filteredUsers.map(user => (
                          <li key={user.ID} className="py-3 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <UserAvatar user={user} size="sm" />
                              <div>
                                <p className="text-sm font-medium text-gray-900">{user.fullName !== "NOT DEFINED" ? user.fullName : user.UNAME}</p>
                                <p className="text-xs text-gray-500">{user.email !== "NOT DEFINED" ? user.email : 'No email'}</p>
                              </div>
                            </div>
                            <Badge variant={user.state === 'ATIVADA' ? 'default' : 'secondary'}>{user.state}</Badge>
                          </li>
                      ))}
                    </ul>
                )}
              </CardContent>
            </Card>
          </div>
          <div>
            <Card className="h-full">
              <CardHeader>
                <CardTitle>Accounts to Activate</CardTitle>
                <CardDescription>Users pending account activation.</CardDescription>
              </CardHeader>
              <CardContent className="max-h-[600px] overflow-y-auto">
                {isLoading ? (
                    <div className="flex justify-center items-center h-40">
                      <Loader2 className="h-8 w-8 animate-spin text-gray-300" />
                    </div>
                ) : inactiveUsers.length > 0 ? (
                    <ul className="divide-y divide-gray-200">
                      {inactiveUsers.map(user => (
                          <li key={user.ID} className="py-3 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <UserAvatar user={user} size="sm" />
                              <div>
                                <p className="text-sm font-medium text-gray-900">{user.UNAME}</p>
                                <p className="text-xs text-gray-500">{new Date().toLocaleDateString()}</p>
                              </div>
                            </div>
                            <Button
                                size="sm"
                                onClick={() => handleActivateUser(user.UNAME)}
                                disabled={actionLoading === user.UNAME}
                            >
                              {actionLoading === user.UNAME ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                  <UserPlus className="h-4 w-4" />
                              )}
                              <span className="ml-2">Activate</span>
                            </Button>
                          </li>
                      ))}
                    </ul>
                ) : (
                    <div className="text-center py-10 text-gray-500">
                      <UserCheck className="h-10 w-10 mx-auto mb-2 text-gray-300" />
                      <p>No accounts to activate.</p>
                    </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </>
  );
};

// --- Manager Dashboard Component ---
const ManagerDashboard = () => {
  const { language } = useLanguage();
  const [stats, setStats] = useState({
    totalWorksheets: 0,
    activeProjects: 0,
    monitoredArea: 0,
    workProgress: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [worksheets, setWorksheets] = useState<WorksheetSummary[]>([]);
  const mapRef = useRef<HTMLDivElement>(null);
  const [isMapLoaded, setIsMapLoaded] = useState(false);

  useEffect(() => {

    const loadGoogleMapsScript = () => {

      if (window.google) {

        setIsMapLoaded(true);

        return;

      }

      const script = document.createElement("script");

      script.src = `https://maps.googleapis.com/maps/api/js?key=${process.env.NEXT_PUBLIC_Maps_API_KEY}`;

      script.async = true;

      script.defer = true;

      script.onload = () => setIsMapLoaded(true);

      document.head.appendChild(script);



    };

    loadGoogleMapsScript();

  }, []);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const [worksheetsRes, projectsRes] = await Promise.all([
          apiService.searchDetWorksheets({}),
          apiService.getDevelopmentProjects(),
        ]);

        let totalWorksheets = 0;
        let monitoredArea = 0;
        if (worksheetsRes.success && worksheetsRes.data) {
          setWorksheets(worksheetsRes.data);
          totalWorksheets = worksheetsRes.data.length;
          monitoredArea = worksheetsRes.data.reduce((total, ws) => {
            const sheetArea = ws.operations?.reduce((subTotal, op) => subTotal + (op.area_ha || 0), 0) || 0;
            return total + sheetArea;
          }, 0);
        }

        let activeProjects = 0;
        let workProgress = 0;
        if (projectsRes.success && projectsRes.data) {
          const projects = projectsRes.data;
          activeProjects = projects.length;
          if (projects.length > 0) {
            const totalProgress = projects.reduce((sum, p) => sum + p.progress, 0);
            workProgress = Math.round(totalProgress / projects.length);
          }
        }

        setStats({
          totalWorksheets,
          activeProjects,
          monitoredArea: Math.round(monitoredArea),
          workProgress,
        });
      } catch (error) {
        console.error("Failed to fetch manager data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (isMapLoaded && mapRef.current && worksheets.length > 0) {
      const map = new window.google.maps.Map(mapRef.current, {
        center: { lat: 39.5, lng: -8.0 },
        zoom: 7,
      });
      const bounds = new window.google.maps.LatLngBounds();
      worksheets.forEach(ws => {
        if (ws.features && ws.features.length > 0) {
          const feature = ws.features[0];
          if (feature.geometry && feature.geometry.coordinates) {
            const coords = feature.geometry.coordinates[0][0];
            if (coords) {
              const position = { lat: coords[1], lng: coords[0] };
              new window.google.maps.Marker({ position, map, title: ws.posa_description });
              bounds.extend(position);
            }
          }
        }
      });
      if (!bounds.isEmpty()) {
        map.fitBounds(bounds);
      }
    }
  }, [isMapLoaded, worksheets]);


  return (
      <>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-white border-green-100 hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Worksheets</p>
                  <p className="text-3xl font-bold text-green-600">{isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : stats.totalWorksheets}</p>
                </div>
                <FileText className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white border-blue-100 hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Projects</p>
                  <p className="text-3xl font-bold text-blue-600">{isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : stats.activeProjects}</p>
                </div>
                <Activity className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white border-purple-100 hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Monitored Area (ha)</p>
                  <p className="text-3xl font-bold text-purple-600">{isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : stats.monitoredArea.toLocaleString()}</p>
                </div>
                <MapPin className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
          <Card className="bg-white border-orange-100 hover:shadow-lg transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Work Progress</p>
                  <p className="text-3xl font-bold text-orange-600">{isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : `${stats.workProgress}%`}</p>
                </div>
                <TrendingUp className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Worksheets Location</CardTitle>
              </CardHeader>
              <CardContent>
                <div ref={mapRef} className="h-[600px] w-full rounded-lg bg-gray-100" />
              </CardContent>
            </Card>
          </div>
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Recent Worksheets</CardTitle>
              </CardHeader>
              <CardContent className="max-h-[600px] overflow-y-auto">
                {isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : (
                    worksheets.length > 0 ? (
                        <ul className="divide-y">
                          {worksheets.slice(0, 4).map(ws => (
                              <li key={ws.id} className="py-2">
                                <p className="font-medium">{ws.posa_description || `Worksheet #${ws.id}`}</p>
                                <p className="text-sm text-gray-500">{new Date(ws.issue_date).toLocaleDateString()}</p>
                              </li>
                          ))}
                        </ul>
                    ) : (
                        <div className="text-center py-10 text-gray-500">
                          <FileText className="h-10 w-10 mx-auto mb-2 text-gray-300" />
                          <p>No worksheets found.</p>
                        </div>
                    )
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </>
  );
};

// --- NEW: PRBO Dashboard Component ---
const PrboDashboard = ({ userInfo }: { userInfo: UserInfo }) => {
  const [stats, setStats] = useState({
    totalOperations: 0,
    currentActivities: 0,
    workingArea: 0,
    partner: userInfo.partner || "N/A",
  });
  const [assignedOps, setAssignedOps] = useState<AssignedOperationSummary[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPrboData = async () => {
      setIsLoading(true);
      try {
        const prboOpsRes = await apiService.getPrboAssignedOperations();
        if (!prboOpsRes.success || !prboOpsRes.data) {
          throw new Error("Could not fetch PRBO assigned operations");
        }

        const prboOps = prboOpsRes.data;
        setAssignedOps(prboOps);

        let totalOperations = 0;
        let currentActivities = 0;
        let workingArea = 0;

        const executionSheetIds = [...new Set(prboOps.map(op => op.executionsheet_id))];

        if (executionSheetIds.length > 0) {
          const executionSheets: DetailedExecutionSheet[] = [];
          const results = await Promise.all(executionSheetIds.map(id => apiService.getExecutionSheet(id)));
          results.forEach(res => {
            if (res.success && res.data) {
              executionSheets.push(res.data);
            }
          });

          executionSheets.forEach(sheet => {
            totalOperations += sheet.operations.length;
            workingArea += sheet.operations.reduce((sum, op) => sum + (op.area_ha || 0), 0);
            sheet.polygons_operations.forEach(polyOp => {
              polyOp.operations.forEach(opExec => {
                if (opExec.activities) {
                  currentActivities += opExec.activities.filter(act => !act.finishingDate).length;
                }
              });
            });
          });
        }

        setStats({
          totalOperations,
          currentActivities,
          workingArea: Math.round(workingArea * 100) / 100,
          partner: userInfo.partner || "N/A",
        });

      } catch (error) {
        console.error("Failed to fetch PRBO data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPrboData();
  }, [userInfo]);

  return (
      <>
        <div className="mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-white border-green-100 hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Operations</p>
                    <p className="text-3xl font-bold text-green-600">{isLoading ? <Loader2 className="h-6 w-6 animate-spin"/> : stats.totalOperations}</p>
                  </div>
                  <Briefcase className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-white border-blue-100 hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Current Activities</p>
                    <p className="text-3xl font-bold text-blue-600">{isLoading ? <Loader2 className="h-6 w-6 animate-spin"/> : stats.currentActivities}</p>
                  </div>
                  <Activity className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-white border-purple-100 hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Working Area</p>
                    <p className="text-3xl font-bold text-purple-600">{isLoading ? <Loader2 className="h-6 w-6 animate-spin"/> : stats.workingArea}</p>
                    <p className="text-xs text-gray-500">hectares</p>
                  </div>
                  <Leaf className="h-8 w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>
            <Card className="bg-white border-orange-100 hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Partner</p>
                    <p className="text-3xl font-bold text-orange-600">{stats.partner}</p>
                  </div>
                  <Handshake className="h-8 w-8 text-orange-600" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>My Operations Map</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? <Loader2 className="h-8 w-8 animate-spin"/> : <OperationsMap operations={assignedOps} />}
              </CardContent>
            </Card>
          </div>
          <div>
            <Card className="bg-white border-green-100">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-900">
                  <ListChecks className="h-5 w-5" />
                  My Assigned Operations
                </CardTitle>
                <CardDescription>Operations you have assigned to POs</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                    <div className="flex justify-center items-center h-40">
                      <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
                    </div>
                ) : assignedOps.length > 0 ? (
                    <div className="space-y-4 max-h-[500px] overflow-y-auto">
                      {assignedOps.map((op) => (
                          <div
                              key={`${op.executionsheet_id}-${op.polygon_id}-${op.operation_id}`}
                              className="p-4 rounded-lg border border-gray-200"
                          >
                            <h4 className="font-medium text-gray-900 text-sm mb-1">{op.operation_details}</h4>
                            <p className="text-xs text-gray-600">
                              Sheet ID: {op.executionsheet_id} / Polygon ID: {op.polygon_id}
                            </p>
                            <div className="flex items-center justify-between mt-2">
                              <Badge variant="secondary" className="text-xs">
                                PO(s): {op.poIds.join(', ')}
                              </Badge>
                            </div>
                          </div>
                      ))}
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-full text-center text-sm text-gray-500 py-10">
                      You have not assigned any operations.
                    </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </>
  );
};

// --- RESTORED: PO Assigned Operations Card ---
const PoAssignedOperationsCard = () => {
  const [assignedOps, setAssignedOps] = useState<AssignedOperationSummary[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchAssignedOps = async () => {
      setIsLoading(true)
      const response = await apiService.getAssignedOperations()
      if (response.success && response.data) {
        setAssignedOps(response.data)
      }
      setIsLoading(false)
    }
    fetchAssignedOps()
  }, [])

  return (
      <Card className="bg-white border-green-100">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-900">
            <ListChecks className="h-5 w-5" />
            My Assigned Operations
          </CardTitle>
          <CardDescription>Active operations assigned to you</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
              <div className="flex justify-center items-center h-40">
                <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
              </div>
          ) : assignedOps.length > 0 ? (
              <div className="space-y-4 max-h-[500px] overflow-y-auto">
                {assignedOps.slice(0, 4).map((op) => (
                    <div
                        key={`${op.executionsheet_id}-${op.polygon_id}-${op.operation_id}`}
                        className="p-4 rounded-lg border border-gray-200 hover:border-green-200 hover:shadow-sm transition-all"
                    >
                      <h4 className="font-medium text-gray-900 text-sm mb-1">{op.operation_details}</h4>
                      <p className="text-xs text-gray-600">
                        Sheet ID: {op.executionsheet_id} / Polygon ID: {op.polygon_id}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <Badge variant="outline" className="text-xs">
                          Assigned
                        </Badge>
                        <span className="text-xs text-gray-500">Assigned by: {op.prboId}</span>
                      </div>
                    </div>
                ))}
                {assignedOps.length > 4 && (
                    <p className="text-center text-xs text-gray-500 pt-2">...and {assignedOps.length - 4} more.</p>
                )}
              </div>
          ) : (
              <div className="flex items-center justify-center h-full text-center text-sm text-gray-500 py-10">
                You have no active assigned operations.
              </div>
          )}
        </CardContent>
        <CardFooter>
          <Link href="/operator" className="w-full">
            <Button className="w-full">
              See More Details
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </CardFooter>
      </Card>
  )
}


// --- Main Home Page Component ---

export default function AuthenticatedHomePage() {
  const { userInfo } = useAuth()
  const { t, language } = useLanguage()
  const [poOperations, setPoOperations] = useState<AssignedOperationSummary[]>([])
  const [isLoadingPoOperations, setIsLoadingPoOperations] = useState(true)

  const isAdminView = userInfo && ["SYSADMIN", "SYSBO"].includes(userInfo.role);
  const isManagerView = userInfo && ["SMBO", "RU", "ADLU", "SGVBO", "SDVBO"].includes(userInfo.role);
  const isPrboView = userInfo && userInfo.role === 'PRBO';

  useEffect(() => {
    if (userInfo?.role === "PO") {
      setIsLoadingPoOperations(true)
      apiService
          .getAssignedOperations()
          .then((response) => {
            if (response.success && response.data) {
              setPoOperations(response.data)
            }
          })
          .finally(() => {
            setIsLoadingPoOperations(false)
          })
    }
  }, [userInfo])

  if (!userInfo) {
    return (
        <AuthenticatedLayout>
          <div className="container mx-auto py-8 px-4 max-w-7xl">
            <div className="text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
              <p>{t("loading")}</p>
            </div>
          </div>
        </AuthenticatedLayout>
    )
  }

  const displayName = userInfo.fullName !== "NOT DEFINED" ? userInfo.fullName : userInfo.UNAME

  return (
      <AuthenticatedLayout>
        <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-green-50">
          <div className="container mx-auto py-8 px-4 max-w-7xl">
            <div className="mb-8">
              <div className="bg-gradient-to-r from-green-600 to-blue-600 rounded-2xl p-8 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-3xl font-bold mb-2">
                      {language === "pt" ? "Bem-vindo de volta" : "Welcome back"}, {displayName}!
                    </h2>
                    <p className="text-green-100 text-lg">
                      {isAdminView || isManagerView || isPrboView
                          ? "Here is your overview of the system."
                          : "Here's today's fire prevention activities summary."}
                    </p>
                  </div>
                  <div className="hidden md:block">
                    <Shield className="h-24 w-24 text-white opacity-20" />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Link href="/projects/finished">
                <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 hover:shadow-lg transition-all cursor-pointer group">
                  <CardContent className="p-6 flex items-center space-x-4">
                    <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                      <CheckCircle className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-green-900">Finished Projects</h3>
                      <p className="text-sm text-green-700">View completed projects</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
              <Link href="/projects/development">
                <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 hover:shadow-lg transition-all cursor-pointer group">
                  <CardContent className="p-6 flex items-center space-x-4">
                    <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Activity className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-blue-900">Projects in Development</h3>
                      <p className="text-sm text-blue-700">Track progress</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
              <Link href="/news">
                <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 hover:shadow-lg transition-all cursor-pointer group">
                  <CardContent className="p-6 flex items-center space-x-4">
                    <div className="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Newspaper className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-purple-900">News</h3>
                      <p className="text-sm text-purple-700">Latest updates</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </div>

            {isAdminView ? <AdminDashboard /> :
                isManagerView ? <ManagerDashboard /> :
                    isPrboView ? <PrboDashboard userInfo={userInfo} /> :
                        userInfo.role === "PO" ? (
                            <>
                              <div className="mb-8">
                                <PoStatsOverview userInfo={userInfo} />
                              </div>
                              <div className="grid lg:grid-cols-3 gap-8">
                                <div className="lg:col-span-2">
                                  <Card className="bg-white border-green-100">
                                    <CardHeader>
                                      <CardTitle className="flex items-center gap-2 text-green-900">
                                        <MapPin className="h-5 w-5" />
                                        My Operations Map
                                      </CardTitle>
                                      <CardDescription>Geographic view of your assigned operations</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                      {isLoadingPoOperations ? (
                                          <div className="h-[600px] w-full flex items-center justify-center bg-gray-100 rounded-lg">
                                            <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
                                          </div>
                                      ) : (
                                          <OperationsMap operations={poOperations} />
                                      )}
                                    </CardContent>
                                  </Card>
                                </div>
                                <div className="space-y-6">
                                  <PoAssignedOperationsCard />
                                </div>
                              </div>
                            </>
                        ) : (
                            <div className="text-center p-10 bg-white rounded-lg shadow">
                              <h3 className="text-xl font-semibold">Dashboard</h3>
                              <p className="text-gray-500">Your default dashboard view.</p>
                            </div>
                        )}
          </div>
        </div>
      </AuthenticatedLayout>
  )
}
