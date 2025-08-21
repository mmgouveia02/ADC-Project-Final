import { jwtDecode } from "jwt-decode"

// API configuration and service functions
const API_BASE_URL = "https://1-dot-adc-projeto-463122.oa.r.appspot.com/rest"

export interface LoginRequest {
  uName: string
  password: string
}

export interface RegisterRequest {
  uName: string
  email: string
  PWD: string
  fullName?: string
  partner?: string
  phone?: string
}

export interface AuthToken {
  token: string
}

export interface UserInfo {
  UNAME: string
  ID: string
  role: string
  email: string
  fullName: string
  PN: string
  PR: string
  END: string
  ENDCP: string
  state: string
  profile: string
  PHONE1: string
  PHONE2: string
  nif: string
  ccNumber: string
  CCDE: string
  CCLE: string
  CCV: string
  DNASC: string
  partner: string
  profilePictureURL?: string
}

export interface PartnerRegistrationData {
  partnerName: string
  socialPurpose: string
  address: string
  NIF: string
  EMAIL: string
  EMAIL2: string
  PHONE1: string
  PHONE2: string
  website: string
  representativeName: string
}

export interface PartnerInfo {
  partnerName: string
  socialPurpose: string
  address: string
  NIF: string
  EMAIL: string
  EMAIL2: string
  PHONE1: string
  PHONE2: string
  website: string
  representativeName: string
}

export interface WorksheetData {
  type: string
  crs: {
    type: string
    properties: Record<string, string>
  }
  features: Feature[]
  metadata: WorksheetMetadata
}

export interface Feature {
  type: string
  properties: {
    aigp: string
    rural_property_id: string
    polygon_id: number
    UI_id: number
  }
  geometry: {
    type: string
    coordinates: number[][][]
  }
}

export interface WorksheetMetadata {
  id: number
  starting_date: string
  finishing_date: string
  issue_date: string
  service_provider_id: number
  award_date: string
  issuing_user_id: number
  aigp: string[]
  posa_code: string
  posa_description: string
  posp_code: string
  posp_description: string
  operations: Operation[]
}

export interface Operation {
  operation_code: string
  operation_description: string
  area_ha: number
}

export interface WorksheetSummary {
  id: number
  aigp: string[]
  starting_date: string
  finishing_date: string
  issue_date: string
  service_provider_id: number
  issuing_user_id: number
  posa_code: string
  posa_description: string
  posp_code: string
  posp_description: string
  operations?: Operation[]
  features?: Feature[]
}

export interface AdjudicateData {
  reference: number
  entityAccount: string
  delegationDate: string
  startDate: string
  endDate: string
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}

export interface Track {
  observation: string
  coordinates: number[][]
}

export interface Activity {
  activityId: number
  poUser: string
  startingDate?: string
  finishingDate?: string
  description?: string
  observations?: string
  tracks?: Track[]
  pictures?: string[]
}

export interface OperationExecution {
  operation_id: number
  status: "unassigned" | "assigned" | "ongoing" | "completed" | string // Allow string for global status
  starting_date?: string
  finishing_date?: string
  last_activity_date?: string
  observations?: string
  activities?: Activity[]
}

export interface PolygonOperation {
  polygon_id: number
  operations: OperationExecution[]
}

export interface DetailedExecutionSheet {
  id: number
  worksheet_id: number
  starting_date: string
  finishing_date: string
  last_activity_date: string
  observations?: string
  operations: Operation[]
  polygons_operations: PolygonOperation[]
}

export interface ViewRequest {
  executionsheet_id: number
  polygon_id: number
  operation_id: number
  status?: string
  activityId?: number
  activityDesc?: string
}

export interface GlobalOperationView {
  operation_code: string
  status: string
  "Associated activities": { [polygonId: string]: Activity[] | null } // Allow null for activities
}

export interface StartExecutionsheetData {
  executionsheet_id: number
  polygon_id: number
  operation_id: number
  activityDesc: string
}

export interface StopOperationData {
  executionsheet_id: number
  polygon_id: number
  operation_id: number
  status: "ongoing" | "completed"
  activityId: number
  activityDesc?: string
}

export interface AssignedOpRequest {
  executionsheet_id: string
  polygon_id: string
  operation_id: string
  poId: string
}

export interface EditOperationData {
  executionsheet_id: number
  polygon_id: number
  operation_id: number
  starting_date?: string
  finishing_date?: string
  observations?: string
}

export interface TrackData {
  executionsheet_id: number
  polygon_id: number
  operation_id: number
  activityId: number
  track?: Track
}

export interface ChatPart {
  text: string
}

export interface ChatContent {
  role: "user" | "model"
  parts: ChatPart[]
}

export interface ChatMessageRequest {
  message: string
  chatHistory: ChatContent[]
}

export interface ChatMessageResponse {
  response: string
}

interface DecodedToken {
  exp: number
}

export interface PartnerSearchResponse {
  partnerNames: string[]
}

export interface AssociatePartnerData {
  username: string
  partnerName: string
}

export interface AssignedOperationSummary {
  executionsheet_id: number
  polygon_id: number
  operation_id: number
  operation_details: string
  prboId: string
  poIds: string[]
  geometry: {
    type: string
    coordinates: number[][][]
  }
  area: number
}

export interface Notification {
  id: number
  title: string
  message: string
  timestamp: number
  read: boolean
}

export interface DevelopmentProject {
  id: number;
  name: string;
  namePortuguese: string;
  description: string;
  descriptionPortuguese: string;
  startDate: string;
  expectedCompletion: string;
  location: string;
  locationPortuguese: string;
  progress: number;
  teamSize: number;
  status: "on-track" | "delayed" | "completed";
  category: string;
  phase: string;
  milestones: { name: string; namePortuguese: string; completed: boolean }[];
  team: { prbo: string[]; pos: string[] };
  alerts: any[];
  budget: number;
  spent: number;
}

export interface FinishedProject {
  id: number;
  name: string;
  namePortuguese: string;
  description: string;
  descriptionPortuguese: string;
  completedDate: string;
  location: string;
  locationPortuguese: string;
  area: number;
  treesPlanted: number;
  firebreaksCreated: number;
  monitoringStations: number;
  teamSize: number;
  budget: number;
  status: "completed";
  category: string;
  outcomes: string[];
  outcomesPortuguese: string[];
}


function isTokenExpired(token: string): boolean {
  try {
    const decoded: DecodedToken = jwtDecode(token)
    if (decoded.exp * 1000 < Date.now()) {
      return true
    }
    return false
  } catch (error) {
    console.error("Error decoding token:", error)
    return true
  }
}

class ApiService {
  private getAuthHeaders(): HeadersInit {
    const token = localStorage.getItem("authToken")
    if (token) {
      if (isTokenExpired(token)) {
        console.warn("Auth token expired. Clearing local storage and treating as unauthenticated.")
        localStorage.removeItem("authToken")
        localStorage.removeItem("userRole")
        localStorage.removeItem("username")
        return { "Content-Type": "application/json" }
      }
      return {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      }
    }
    return { "Content-Type": "application/json" }
  }

  private getAuthHeadersForFormData(): HeadersInit {
    const token = localStorage.getItem("authToken")
    if (token) {
      if (isTokenExpired(token)) {
        console.warn("Auth token expired for FormData. Clearing local storage.")
        localStorage.removeItem("authToken")
        localStorage.removeItem("userRole")
        localStorage.removeItem("username")
        return {}
      }
      return {
        Authorization: `Bearer ${token}`,
      }
    }
    return {}
  }

  async login(credentials: LoginRequest): Promise<ApiResponse<AuthToken>> {
    try {
      const response = await fetch(`${API_BASE_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(credentials),
      })

      if (response.ok) {
        const authResponse: AuthToken = await response.json()
        localStorage.setItem("authToken", authResponse.token)
        localStorage.setItem("username", credentials.uName)
        return { success: true, data: authResponse }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Login failed" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async registerRU(userData: RegisterRequest): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(`${API_BASE_URL}/register/RU`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      })

      if (response.ok) {
        return { success: true }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Registration failed" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async registerADLU(userData: RegisterRequest): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(`${API_BASE_URL}/register/ADLU`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      })

      if (response.ok) {
        return { success: true }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Registration failed" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async registerPO(userData: RegisterRequest): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(`${API_BASE_URL}/register/PO`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(userData),
      })

      if (response.ok) {
        return { success: true }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Registration failed" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async logout(): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(`${API_BASE_URL}/logout`, {
        method: "POST",
        headers: this.getAuthHeaders(),
      })

      localStorage.removeItem("authToken")
      localStorage.removeItem("userRole")
      localStorage.removeItem("username")

      if (response.ok) {
        return { success: true }
      } else {
        return { success: true }
      }
    } catch (error) {
      localStorage.removeItem("authToken")
      localStorage.removeItem("userRole")
      localStorage.removeItem("username")
      return { success: true }
    }
  }

  async getUserInfo(): Promise<ApiResponse<UserInfo>> {
    try {
      const response = await fetch(`${API_BASE_URL}/userInfo`, {
        method: "GET",
        headers: this.getAuthHeaders(),
      })

      if (response.ok) {
        const userInfo: UserInfo = await response.json()
        return { success: true, data: userInfo }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to fetch user info" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  isAuthenticated(): boolean {
    const token = localStorage.getItem("authToken")
    if (!token) {
      return false
    }
    if (isTokenExpired(token)) {
      console.warn("Auth token found but expired. Clearing local storage.")
      localStorage.removeItem("authToken")
      localStorage.removeItem("userRole")
      localStorage.removeItem("username")
      return false
    }
    return true
  }

  getUserRole(): string | null {
    return localStorage.getItem("userRole")
  }

  getUsername(): string | null {
    return localStorage.getItem("username")
  }

  async updateAccount(attributes: Record<string, string>): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(`${API_BASE_URL}/updateAccount`, {
        method: "PUT",
        headers: this.getAuthHeaders(),
        body: JSON.stringify({
          attributes: attributes,
        }),
      })

      if (response.ok) {
        return { success: true }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Update failed" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async changePassword(oldPWD: string, newPWD: string, confirmationPWD: string): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(`${API_BASE_URL}/changePassword`, {
        method: "PUT",
        headers: this.getAuthHeaders(),
        body: JSON.stringify({
          oldPWD: oldPWD,
          newPWD: newPWD,
          confirmationPWD: confirmationPWD,
        }),
      })

      if (response.ok) {
        return { success: true }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Password change failed" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async uploadProfilePicture(file: File): Promise<ApiResponse<{ profilePictureURL: string }>> {
    try {
      const formData = new FormData()
      formData.append("file", file)

      const response = await fetch(`${API_BASE_URL}/profilePicture/upload`, {
        method: "POST",
        headers: this.getAuthHeadersForFormData(),
        body: formData,
      })

      if (response.ok) {
        const result = await response.json()
        return { success: true, data: result }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to upload profile picture" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async deleteProfilePicture(): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(`${API_BASE_URL}/profilePicture`, {
        method: "DELETE",
        headers: this.getAuthHeaders(),
      })

      if (response.ok) {
        return { success: true }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to delete profile picture" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async listUsers(filter?: string): Promise<ApiResponse<UserInfo[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/listAccs`, {
        method: "GET",
        headers: this.getAuthHeaders(),
      })

      if (response.ok) {
        const users: UserInfo[] = await response.json()
        return { success: true, data: users }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to fetch users" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async listActiveUsers(): Promise<ApiResponse<UserInfo[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/listAccs/active`, {
        method: "GET",
        headers: this.getAuthHeaders(),
      })

      if (response.ok) {
        const users: UserInfo[] = await response.json()
        return { success: true, data: users }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to fetch active users" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async listInactiveUsers(): Promise<ApiResponse<UserInfo[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/listAccs/unactive`, {
        method: "GET",
        headers: this.getAuthHeaders(),
      })

      if (response.ok) {
        const users: UserInfo[] = await response.json()
        return { success: true, data: users }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to fetch inactive users" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async listSuspendedUsers(): Promise<ApiResponse<UserInfo[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/listAccs/suspended`, {
        method: "GET",
        headers: this.getAuthHeaders(),
      })

      if (response.ok) {
        const users: UserInfo[] = await response.json()
        return { success: true, data: users }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to fetch suspended users" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async listPublicUsers(): Promise<ApiResponse<UserInfo[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/listAccs/public`, {
        method: "GET",
        headers: this.getAuthHeaders(),
      })

      if (response.ok) {
        const users: UserInfo[] = await response.json()
        return { success: true, data: users }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to fetch public users" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async listPrivateUsers(): Promise<ApiResponse<UserInfo[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/listAccs/private`, {
        method: "GET",
        headers: this.getAuthHeaders(),
      })

      if (response.ok) {
        const users: UserInfo[] = await response.json()
        return { success: true, data: users }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to fetch private users" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async listToRemoveUsers(): Promise<ApiResponse<UserInfo[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/listAccs/toRemove`, {
        method: "GET",
        headers: this.getAuthHeaders(),
      })

      if (response.ok) {
        const users: UserInfo[] = await response.json()
        return { success: true, data: users }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to fetch users to remove" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async changeUserRole(targetUsername: string, role: string): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(`${API_BASE_URL}/changeRole`, {
        method: "PUT",
        headers: this.getAuthHeaders(),
        body: JSON.stringify({
          targetUsername,
          role,
        }),
      })

      if (response.ok) {
        return { success: true }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to change user role" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async activateUser(targetUsername: string): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(`${API_BASE_URL}/changeState/activate`, {
        method: "PUT",
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ targetUsername }),
      })

      if (response.ok) {
        return { success: true }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to activate user" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async deactivateUser(targetUsername: string): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(`${API_BASE_URL}/changeState/deactivate`, {
        method: "PUT",
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ targetUsername }),
      })

      if (response.ok) {
        return { success: true }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to deactivate user" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async suspendUser(targetUsername: string): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(`${API_BASE_URL}/changeState/suspend`, {
        method: "PUT",
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ targetUsername }),
      })

      if (response.ok) {
        return { success: true }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to suspend user" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async removeUser(targetUsername: string): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(`${API_BASE_URL}/removeUser`, {
        method: "DELETE",
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ targetUsername }),
      })

      if (response.ok) {
        return { success: true }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to remove user" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async requestAccountRemoval(): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(`${API_BASE_URL}/changeState/requestRemoval`, {
        method: "PUT",
        headers: this.getAuthHeaders(),
      })

      if (response.ok) {
        return { success: true }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to request account removal" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async importWorksheet(worksheetData: WorksheetData): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(`${API_BASE_URL}/worksheet/import`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(worksheetData),
      })

      if (response.ok) {
        return { success: true }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to import worksheet" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async deleteWorksheet(worksheetID: number): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(`${API_BASE_URL}/worksheet/delete`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(worksheetID),
      })

      if (response.ok) {
        return { success: true }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to delete worksheet" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async adjudicateWorksheet(adjudicationData: AdjudicateData): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(`${API_BASE_URL}/worksheet/adjudicate`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(adjudicationData),
      })

      if (response.ok) {
        return { success: true }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to adjudicate worksheet" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async viewGenWorksheet(worksheetID: number): Promise<ApiResponse<WorksheetSummary>> {
    try {
      const response = await fetch(`${API_BASE_URL}/worksheet/viewGenWorksheet`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(worksheetID),
      })

      if (response.ok) {
        const data = await response.json()
        return { success: true, data }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to view worksheet" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async viewDetWorksheet(worksheetID: number): Promise<ApiResponse<WorksheetSummary>> {
    try {
      const response = await fetch(`${API_BASE_URL}/worksheet/viewDetWorksheet`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(worksheetID),
      })

      if (response.ok) {
        const data = await response.json()
        return { success: true, data }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to view detailed worksheet" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async searchGenWorksheets(filters: Record<string, string> = {}): Promise<ApiResponse<WorksheetSummary[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/worksheet/searchGen`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(filters),
      })

      if (response.ok) {
        const data = await response.json()
        return { success: true, data }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to search worksheets" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async searchDetWorksheets(filters: Record<string, string> = {}): Promise<ApiResponse<WorksheetSummary[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/worksheet/searchDet`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(filters),
      })

      if (response.ok) {
        const data = await response.json()
        return { success: true, data }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to search detailed worksheets" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async getExecutionSheet(worksheetId: number): Promise<ApiResponse<DetailedExecutionSheet>> {
    try {
      const response = await fetch(`${API_BASE_URL}/executionsheet/get/${worksheetId}`, {
        method: "GET",
        headers: this.getAuthHeaders(),
      })

      console.log(`[API] getExecutionSheet response status: ${response.status}`)
      if (!response.ok) {
        const errorText = await response.text()
        console.error(`[API] getExecutionSheet error response: ${errorText}`)
        if (response.status === 404) {
          return { success: false, error: "Execution sheet not found for this worksheet." }
        }
        return { success: false, error: errorText || "Failed to get execution sheet" }
      }
      const data: DetailedExecutionSheet = await response.json()
      console.log("[API] getExecutionSheet success data:", data)
      return { success: true, data }
    } catch (error) {
      console.error("[API] getExecutionSheet network error:", error)
      return { success: false, error: "Network error occurred" }
    }
  }

  async getDetailedExecutionSheet(worksheetId: number): Promise<ApiResponse<DetailedExecutionSheet>> {
    return this.getExecutionSheet(worksheetId)
  }

  async createExecutionSheet(worksheetId: number): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(`${API_BASE_URL}/executionsheet/create`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(worksheetId),
      })

      if (response.ok) {
        return { success: true }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to create execution sheet" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async assignOperation(assignedOpRequest: AssignedOpRequest): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(`${API_BASE_URL}/executionsheet/assign`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(assignedOpRequest),
      })

      if (response.ok) {
        return { success: true }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to assign operation" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async startOperation(
      executionsheet_id: number,
      polygon_id: number,
      operation_id: number,
      activityDesc: string,
  ): Promise<ApiResponse<Activity>> {
    try {
      const startData: StartExecutionsheetData = {
        executionsheet_id,
        polygon_id,
        operation_id,
        activityDesc,
      }

      console.log("Starting operation with data:", startData)

      const response = await fetch(`${API_BASE_URL}/executionsheet/start`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(startData),
      })

      if (response.ok) {
        const responseText = await response.text()
        console.log("Start operation raw response:", responseText)

        try {
          const activityIdMatch =
              responseText.match(/With AcctivityId:\s*(\d+)/i) ||
              responseText.match(/ActivityId[:\s]*(\d+)/i) ||
              responseText.match(/ID[:\s]*(\d+)/i)

          if (activityIdMatch) {
            const activityId = Number.parseInt(activityIdMatch[1])
            console.log("Extracted activity ID from text:", activityId)

            const activity: Activity = {
              activityId: activityId,
              poUser: localStorage.getItem("username") || "unknown",
              description: activityDesc,
              startingDate: new Date().toISOString(),
            }
            return { success: true, data: activity }
          } else {
            console.error("Could not extract activity ID from response:", responseText)
            return { success: false, error: "Invalid response format from server" }
          }
        } catch (jsonError) {
          console.error("Failed to parse start operation response:", jsonError)
          return { success: false, error: "Invalid response format from server" }
        }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to start operation" }
      }
    } catch (error) {
      console.error("Start operation error:", error)
      return { success: false, error: "Network error occurred" }
    }
  }

  async stopOperation(
      executionsheet_id: number,
      polygon_id: number,
      operation_id: number,
      status: "ongoing" | "completed",
      activityId: number,
  ): Promise<ApiResponse<void>> {
    try {
      const stopData: ViewRequest = {
        executionsheet_id,
        polygon_id,
        operation_id,
        status,
        activityId,
      }

      console.log("Stopping operation with data:", stopData)

      const response = await fetch(`${API_BASE_URL}/executionsheet/stop`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(stopData),
      })

      if (response.ok) {
        return { success: true }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to stop operation" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async addInfoExecutionsheet(trackData: TrackData, files: File[] | null): Promise<ApiResponse<{ pictureURLs?: string[] }>> {
    try {
      const formData = new FormData()

      formData.append("data", JSON.stringify(trackData))

      if (files && files.length > 0) {
        files.forEach((file) => {
          formData.append("files", file)
        })
      }

      const response = await fetch(`${API_BASE_URL}/executionsheet/addInfo`, {
        method: "POST",
        headers: this.getAuthHeadersForFormData(),
        body: formData,
      })

      if (response.ok) {
        const responseText = await response.text()
        try {
          const result = JSON.parse(responseText)
          return { success: true, data: { pictureURLs: Array.isArray(result.pictureURLs) ? result.pictureURLs : [] } }
        } catch (e) {
          return { success: true, data: {} }
        }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to add info to operation" }
      }
    } catch (error) {
      console.error("Error in addInfoExecutionsheet:", error)
      return { success: false, error: "Network error occurred" }
    }
  }

  async editOperation(editData: EditOperationData): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(`${API_BASE_URL}/executionsheet/edit`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(editData),
      })
      if (response.ok) {
        return { success: true }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to edit operation" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async viewExecutionSheetOperation(viewRequest: ViewRequest): Promise<ApiResponse<OperationExecution>> {
    try {
      const response = await fetch(`${API_BASE_URL}/executionsheet/view`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(viewRequest),
      })
      if (response.ok) {
        const data: OperationExecution = await response.json()
        return { success: true, data }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to view operation" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async viewGlobalExecutionSheetOperation(viewRequest: ViewRequest): Promise<ApiResponse<OperationExecution>> {
    try {
      const response = await fetch(`${API_BASE_URL}/executionsheet/viewGlobal`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(viewRequest),
      })
      if (response.ok) {
        const rawData: GlobalOperationView = await response.json()

        // --- CORRECTED LINE ---
        // Filters out any null/undefined values from the activities map before flattening.
        const allActivities = Object.values(rawData["Associated activities"] || {}).filter(Boolean).flat()

        const transformedData: OperationExecution = {
          operation_id: viewRequest.operation_id,
          status: rawData.status,
          activities: allActivities,
        }
        return { success: true, data: transformedData }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to view global execution sheet" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async exportExecutionSheet(worksheetId: number): Promise<ApiResponse<DetailedExecutionSheet>> {
    try {
      const response = await fetch(`${API_BASE_URL}/executionsheet/export`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(worksheetId),
      })
      if (response.ok) {
        const data: DetailedExecutionSheet = await response.json()
        return { success: true, data }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to export export execution sheet" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async searchPartners(name?: string): Promise<ApiResponse<string[]>> {
    try {
      const url = new URL(`${API_BASE_URL}/partners/search`)
      if (name && name.trim()) {
        url.searchParams.append("name", name.trim())
      }

      const response = await fetch(url.toString(), {
        method: "GET",
        headers: this.getAuthHeaders(),
      })

      if (response.ok) {
        const partnerNames: string[] = await response.json()
        return { success: true, data: partnerNames }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to search partners" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async registerPartner(partnerData: PartnerRegistrationData): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(`${API_BASE_URL}/partners/register`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(partnerData),
      })

      if (response.ok) {
        return { success: true }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to register partner" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async deletePartner(partnerName: string): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(`${API_BASE_URL}/partners/unregister/${partnerName}`, {
        method: "DELETE",
        headers: this.getAuthHeaders(),
      })

      if (response.ok) {
        return { success: true }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to delete partner" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async viewPartner(partnerName: string): Promise<ApiResponse<PartnerInfo>> {
    try {
      const response = await fetch(`${API_BASE_URL}/partners/view/${partnerName}`, {
        method: "GET",
        headers: this.getAuthHeaders(),
      })

      if (response.ok) {
        const data: PartnerInfo = await response.json()
        return { success: true, data }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to view partner details" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async listApprovalRequests(): Promise<ApiResponse<AssociatePartnerData[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/partners/listApprovalRequests`, {
        method: "GET",
        headers: this.getAuthHeaders(),
      })
      if (response.ok) {
        const data: AssociatePartnerData[] = await response.json()
        return { success: true, data }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to list approval requests" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async approvePartnerOperator(data: AssociatePartnerData): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(`${API_BASE_URL}/partners/approvePartnerOperator`, {
        method: "PUT",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(data),
      })
      if (response.ok) {
        return { success: true }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to approve partner operator" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async rejectPartnerOperator(data: AssociatePartnerData): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(`${API_BASE_URL}/partners/rejectPartnerOperator`, {
        method: "PUT",
        headers: this.getAuthHeaders(),
        body: JSON.stringify(data),
      })
      if (response.ok) {
        return { success: true }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to reject partner operator" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async getAssignedOperations(): Promise<ApiResponse<AssignedOperationSummary[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/executionsheet/getAssignedOp`, {
        method: "GET",
        headers: this.getAuthHeaders(),
      })

      if (response.ok) {
        const data: AssignedOperationSummary[] = await response.json()
        console.log("Assigned operations response:", data)
        return { success: true, data }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to get assigned operations" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async getPrboAssignedOperations(): Promise<ApiResponse<AssignedOperationSummary[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/executionsheet/getPrboAssignedOp`, {
        method: "GET",
        headers: this.getAuthHeaders(),
      })

      if (response.ok) {
        const data: AssignedOperationSummary[] = await response.json()
        return { success: true, data }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to get PRBO assigned operations" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async listPOUsers(): Promise<ApiResponse<UserInfo[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/listAccs`, {
        method: "GET",
        headers: this.getAuthHeaders(),
      })

      if (response.ok) {
        const users: UserInfo[] = await response.json()
        const poUsers = users.filter((user) => user.role === "PO")
        return { success: true, data: poUsers }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to fetch PO users" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async listPartnerOperators(): Promise<ApiResponse<string[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/partners/listPartnerOperators`, {
        method: "GET",
        headers: this.getAuthHeaders(),
      })

      if (response.ok) {
        const partnerOperators: string[] = await response.json()
        return { success: true, data: partnerOperators }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to fetch partner operators" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async sendChatMessage(message: string, chatHistory: ChatContent[]): Promise<ApiResponse<ChatMessageResponse>> {
    try {
      const response = await fetch(`${API_BASE_URL}/chat/gemini`, {
        method: "POST",
        headers: this.getAuthHeaders(),
        body: JSON.stringify({ message, chatHistory }),
      })

      if (response.ok) {
        const data: ChatMessageResponse = await response.json()
        return { success: true, data }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to send message" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async getActivityImages(executionsheetId: number, polygonId: number, operationId: number, activityId: number): Promise<ApiResponse<string[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/executionsheet/getActivityImages?executionsheet_id=${executionsheetId}&polygon_id=${polygonId}&operation_id=${operationId}&activity_id=${activityId}`, {
        method: "GET",
        headers: this.getAuthHeaders(),
      })

      if (response.ok) {
        const data: string[] = await response.json()
        return { success: true, data }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to get activity images" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }


  async getOperationImages(executionsheetId: number, polygonId: number, operationId: number): Promise<ApiResponse<string[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/executionsheet/getOperationImages?executionsheet_id=${executionsheetId}&polygon_id=${polygonId}&operation_id=${operationId}`, {
        method: "GET",
        headers: this.getAuthHeaders(),
      })

      if (response.ok) {
        const data: string[] = await response.json()
        return { success: true, data }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to get operation images" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async getNotifications(): Promise<ApiResponse<Notification[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/notifications`, {
        method: "GET",
        headers: this.getAuthHeaders(),
      })
      if (response.ok) {
        const data: Notification[] = await response.json()
        return { success: true, data }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to fetch notifications" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async markNotificationAsRead(notificationId: number): Promise<ApiResponse<void>> {
    try {
      const response = await fetch(`${API_BASE_URL}/notifications/${notificationId}/read`, {
        method: "POST",
        headers: this.getAuthHeaders(),
      })
      if (response.ok) {
        return { success: true }
      } else {
        const errorText = await response.text()
        return { success: false, error: errorText || "Failed to mark as read" }
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" }
    }
  }

  async getDevelopmentProjects(): Promise<ApiResponse<DevelopmentProject[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/executionsheet/projects/summary`, {
        method: "GET",
        headers: this.getAuthHeaders(),
      });

      if (response.ok) {
        const data: DevelopmentProject[] = await response.json();
        return { success: true, data };
      } else {
        const errorText = await response.text();
        return { success: false, error: errorText || "Failed to fetch projects" };
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" };
    }
  }

  async getFinishedProjects(): Promise<ApiResponse<FinishedProject[]>> {
    try {
      const response = await fetch(`${API_BASE_URL}/executionsheet/projects/finished`, {
        method: "GET",
        headers: this.getAuthHeaders(),
      });

      if (response.ok) {
        const data: FinishedProject[] = await response.json();
        return { success: true, data };
      } else {
        const errorText = await response.text();
        return { success: false, error: errorText || "Failed to fetch finished projects" };
      }
    } catch (error) {
      return { success: false, error: "Network error occurred" };
    }
  }

}


export const apiService = new ApiService()