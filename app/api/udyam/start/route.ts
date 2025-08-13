import { type NextRequest, NextResponse } from "next/server"
import { createUser, createUdyamRegistration } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    // Create a new user for this registration session
    const user = await createUser()

    // Create initial registration record
    const registration = await createUdyamRegistration(user.id, "")

    return NextResponse.json({
      success: true,
      data: {
        userId: user.id,
        registrationId: registration.id,
        currentStep: 1,
      },
    })
  } catch (error) {
    console.error("Error starting registration:", error)
    return NextResponse.json({ success: false, error: "Failed to start registration" }, { status: 500 })
  }
}
