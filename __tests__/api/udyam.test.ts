import { createMocks } from "node-mocks-http"
import { POST as startRegistration } from "@/app/api/udyam/start/route"
import { POST as verifyAadhaar } from "@/app/api/udyam/verify-aadhaar/route"
import { POST as verifyOTP } from "@/app/api/udyam/verify-otp/route"
import { POST as verifyPAN } from "@/app/api/udyam/verify-pan/route"
import jest from "jest" // Import jest to declare the variable

// Mock the database functions
jest.mock("@/lib/database", () => ({
  createUser: jest.fn().mockResolvedValue({ id: "test-user-id", created_at: new Date() }),
  createUdyamRegistration: jest.fn().mockResolvedValue({ id: "test-registration-id", created_at: new Date() }),
  createAadhaarVerification: jest.fn().mockResolvedValue({ id: "test-aadhaar-id", created_at: new Date() }),
  createPanVerification: jest.fn().mockResolvedValue({ id: "test-pan-id", created_at: new Date() }),
  storeOtpCode: jest.fn().mockResolvedValue({ id: "test-otp-id", expires_at: new Date() }),
  verifyOtpCode: jest.fn().mockResolvedValue({ id: "test-otp-id", used_at: new Date() }),
  updateRegistrationStep: jest.fn().mockResolvedValue({ id: "test-registration-id", current_step: 2 }),
  sql: jest.fn().mockResolvedValue([{ id: "test-id" }]),
}))

describe("/api/udyam/start", () => {
  test("should create new registration successfully", async () => {
    const { req } = createMocks({
      method: "POST",
    })

    const response = await startRegistration(req as any)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.data).toHaveProperty("userId")
    expect(data.data).toHaveProperty("registrationId")
    expect(data.data.currentStep).toBe(1)
  })
})

describe("/api/udyam/verify-aadhaar", () => {
  test("should verify valid Aadhaar and mobile number", async () => {
    const { req } = createMocks({
      method: "POST",
      body: {
        userId: "test-user-id",
        registrationId: "test-registration-id",
        aadhaarNumber: "123456789012",
        mobileNumber: "9876543210",
      },
    })

    const response = await verifyAadhaar(req as any)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.data).toHaveProperty("verificationId")
    expect(data.data.message).toBe("OTP sent successfully")
  })

  test("should reject invalid Aadhaar number", async () => {
    const { req } = createMocks({
      method: "POST",
      body: {
        userId: "test-user-id",
        registrationId: "test-registration-id",
        aadhaarNumber: "12345678901", // Invalid - 11 digits
        mobileNumber: "9876543210",
      },
    })

    const response = await verifyAadhaar(req as any)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.success).toBe(false)
    expect(data.error).toBe("Invalid Aadhaar number format")
  })

  test("should reject invalid mobile number", async () => {
    const { req } = createMocks({
      method: "POST",
      body: {
        userId: "test-user-id",
        registrationId: "test-registration-id",
        aadhaarNumber: "123456789012",
        mobileNumber: "123456789", // Invalid - 9 digits
      },
    })

    const response = await verifyAadhaar(req as any)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.success).toBe(false)
    expect(data.error).toBe("Invalid mobile number format")
  })
})

describe("/api/udyam/verify-otp", () => {
  test("should verify valid OTP", async () => {
    const { req } = createMocks({
      method: "POST",
      body: {
        verificationId: "test-aadhaar-id",
        registrationId: "test-registration-id",
        otpCode: "123456",
      },
    })

    const response = await verifyOTP(req as any)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.data.message).toBe("OTP verified successfully")
    expect(data.data.nextStep).toBe(2)
  })

  test("should reject invalid OTP format", async () => {
    const { req } = createMocks({
      method: "POST",
      body: {
        verificationId: "test-aadhaar-id",
        registrationId: "test-registration-id",
        otpCode: "12345", // Invalid - 5 digits
      },
    })

    const response = await verifyOTP(req as any)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.success).toBe(false)
    expect(data.error).toBe("Invalid OTP format")
  })
})

describe("/api/udyam/verify-pan", () => {
  test("should verify valid PAN", async () => {
    const { req } = createMocks({
      method: "POST",
      body: {
        userId: "test-user-id",
        registrationId: "test-registration-id",
        panNumber: "ABCDE1234F",
        nameAsPerPan: "John Doe",
      },
    })

    const response = await verifyPAN(req as any)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.success).toBe(true)
    expect(data.data.message).toBe("PAN verified successfully")
    expect(data.data.nextStep).toBe(3)
  })

  test("should reject invalid PAN format", async () => {
    const { req } = createMocks({
      method: "POST",
      body: {
        userId: "test-user-id",
        registrationId: "test-registration-id",
        panNumber: "INVALID123", // Invalid format
        nameAsPerPan: "John Doe",
      },
    })

    const response = await verifyPAN(req as any)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.success).toBe(false)
    expect(data.error).toBe("Invalid PAN format")
  })

  test("should reject empty name", async () => {
    const { req } = createMocks({
      method: "POST",
      body: {
        userId: "test-user-id",
        registrationId: "test-registration-id",
        panNumber: "ABCDE1234F",
        nameAsPerPan: "", // Empty name
      },
    })

    const response = await verifyPAN(req as any)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.success).toBe(false)
    expect(data.error).toBe("Name as per PAN is required")
  })
})
