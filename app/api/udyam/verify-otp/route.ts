import { type NextRequest, NextResponse } from "next/server"
import { verifyOtpCode, updateRegistrationStep } from "@/lib/database"
import { sql } from "@/lib/database"

export async function POST(request: NextRequest) {
  try {
    const { verificationId, registrationId, otpCode } = await request.json()

    if (!otpCode || otpCode.length !== 6) {
      return NextResponse.json({ success: false, error: "Invalid OTP format" }, { status: 400 })
    }

    // Verify OTP
    const otpVerification = await verifyOtpCode(verificationId, otpCode)

    if (!otpVerification) {
      return NextResponse.json({ success: false, error: "Invalid or expired OTP" }, { status: 400 })
    }

    // Update Aadhaar verification status
    await sql`
      UPDATE aadhaar_verifications 
      SET verification_status = 'verified', otp_verified_at = NOW()
      WHERE id = ${verificationId}
    `

    // Move to next step
    await updateRegistrationStep(registrationId, 2)

    return NextResponse.json({
      success: true,
      data: {
        message: "OTP verified successfully",
        nextStep: 2,
      },
    })
  } catch (error) {
    console.error("Error verifying OTP:", error)
    return NextResponse.json({ success: false, error: "Failed to verify OTP" }, { status: 500 })
  }
}
