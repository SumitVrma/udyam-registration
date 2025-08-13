import { type NextRequest, NextResponse } from "next/server"
import { createAadhaarVerification, storeOtpCode, updateRegistrationStep } from "@/lib/database"
import { validateAadhaar, validateMobile } from "@/lib/validation-utils"

export async function POST(request: NextRequest) {
  try {
    const { userId, registrationId, aadhaarNumber, mobileNumber } = await request.json()

    // Validate input data
    if (!validateAadhaar(aadhaarNumber)) {
      return NextResponse.json({ success: false, error: "Invalid Aadhaar number format" }, { status: 400 })
    }

    if (!validateMobile(mobileNumber)) {
      return NextResponse.json({ success: false, error: "Invalid mobile number format" }, { status: 400 })
    }

    // Create Aadhaar verification record
    const aadhaarVerification = await createAadhaarVerification(userId, aadhaarNumber, mobileNumber)

    // Generate and store OTP (in real implementation, this would be sent via SMS)
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString()
    await storeOtpCode(aadhaarVerification.id, otpCode)

    // Update registration with Aadhaar verification ID
    await updateRegistrationStep(registrationId, 1, {
      aadhaarVerificationId: aadhaarVerification.id,
      aadhaarNumber: aadhaarNumber.replace(/\d(?=\d{4})/g, "X"), // Mask for security
      mobileNumber: mobileNumber.replace(/\d(?=\d{2})/g, "X"),
    })

    return NextResponse.json({
      success: true,
      data: {
        verificationId: aadhaarVerification.id,
        message: "OTP sent successfully",
        // In development, return OTP for testing
        ...(process.env.NODE_ENV === "development" && { otp: otpCode }),
      },
    })
  } catch (error) {
    console.error("Error verifying Aadhaar:", error)
    return NextResponse.json({ success: false, error: "Failed to verify Aadhaar" }, { status: 500 })
  }
}
