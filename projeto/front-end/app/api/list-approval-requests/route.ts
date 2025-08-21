import { NextResponse } from "next/server"

// Mock data for approval requests
const mockApprovalRequests = [
  { username: "user123", partner: "GreenForest Inc." },
  { username: "landowner456", partner: "EcoSolutions Ltd." },
  { username: "citizen789", partner: "ForestGuard Co." },
]

export async function GET() {
  try {
    // Simulate a delay for network request
    await new Promise((resolve) => setTimeout(resolve, 500))

    // In a real application, you would fetch this data from your backend
    // For now, we return mock data
    return NextResponse.json(mockApprovalRequests, { status: 200 })
  } catch (error) {
    console.error("Error fetching approval requests:", error)
    return NextResponse.json({ message: "Failed to fetch approval requests" }, { status: 500 })
  }
}
