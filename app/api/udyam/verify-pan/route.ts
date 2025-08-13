import { type NextRequest, NextResponse } from "next/server"
import { createPanVerification } from "@/lib/database"
import { validatePAN } from "@/lib/validation-utils"
import { sql } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    const { userId, registrationId, panNumber, nameAsPerPan } = await request.json()

    // Validate PAN format
    if (!validatePAN(panNumber)) {
      return NextResponse.json({ success: false, error: "Invalid PAN format" }, { status: 400 })
    }

    if (!nameAsPerPan || nameAsPerPan.trim().length < 2) {
      return NextResponse.json({ success: false, error: "Name as per PAN is required" }, { status: 400 })
    }

    // Create PAN verification record
    const panVerification = await createPanVerification(userId, panNumber.toUpperCase(), nameAsPerPan.trim())

    // In real implementation, this would verify with Income Tax Department
    // For demo purposes, we'll mark it as verified
    await sql`
      UPDATE pan_verifications 
      SET verification_status = 'verified', verified_at = NOW()
      WHERE id = ${panVerification.id}
    `

    // Update registration with PAN verification
    await sql`
      UPDATE udyam_registrations 
      SET pan_verification_id = ${panVerification.id}, current_step = 3
      WHERE id = ${registrationId}
    `

    return NextResponse.json({
      success: true,
      data: {
        verificationId: panVerification.id,
        message: "PAN verified successfully",
        nextStep: 3,
      },
    })
  } catch (error) {
    console.error("Error verifying PAN:", error)
    return NextResponse.json({ success: false, error: "Failed to verify PAN" }, { status: 500 })
  }
}
