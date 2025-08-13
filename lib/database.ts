// Mock database for local development without external dependencies
interface User {
  id: string
  created_at: string
}

interface AadhaarVerification {
  id: string
  user_id: string
  aadhaar_number: string
  mobile_number: string
  verification_status: "pending" | "verified" | "failed"
  created_at: string
}

interface PanVerification {
  id: string
  user_id: string
  pan_number: string
  name_as_per_pan: string
  verification_status: "pending" | "verified" | "failed"
  created_at: string
}

interface UdyamRegistration {
  id: string
  user_id: string
  aadhaar_verification_id: string
  pan_verification_id?: string
  current_step: number
  form_data?: any
  created_at: string
  updated_at: string
}

interface OtpCode {
  id: string
  aadhaar_verification_id: string
  otp_code: string
  expires_at: string
  used_at?: string
}

// In-memory storage for demo purposes
const mockData = {
  users: [] as User[],
  aadhaarVerifications: [] as AadhaarVerification[],
  panVerifications: [] as PanVerification[],
  udyamRegistrations: [] as UdyamRegistration[],
  otpCodes: [] as OtpCode[],
}

function generateId(): string {
  return Math.random().toString(36).substr(2, 9)
}

export const sql = {
  query: async (query: string, params?: any[]) => {
    // Mock SQL interface - returns empty array for compatibility
    console.log("Mock SQL Query:", query, params)
    return []
  },
}

export async function createUser(): Promise<User> {
  const user: User = {
    id: generateId(),
    created_at: new Date().toISOString(),
  }
  mockData.users.push(user)
  return user
}

export async function createAadhaarVerification(
  userId: string,
  aadhaarNumber: string,
  mobileNumber: string,
): Promise<AadhaarVerification> {
  const verification: AadhaarVerification = {
    id: generateId(),
    user_id: userId,
    aadhaar_number: aadhaarNumber,
    mobile_number: mobileNumber,
    verification_status: "pending",
    created_at: new Date().toISOString(),
  }
  mockData.aadhaarVerifications.push(verification)
  return verification
}

export async function createPanVerification(
  userId: string,
  panNumber: string,
  nameAsPerPan: string,
): Promise<PanVerification> {
  const verification: PanVerification = {
    id: generateId(),
    user_id: userId,
    pan_number: panNumber,
    name_as_per_pan: nameAsPerPan,
    verification_status: "pending",
    created_at: new Date().toISOString(),
  }
  mockData.panVerifications.push(verification)
  return verification
}

export async function createUdyamRegistration(
  userId: string,
  aadhaarVerificationId: string,
  panVerificationId?: string,
): Promise<UdyamRegistration> {
  const registration: UdyamRegistration = {
    id: generateId(),
    user_id: userId,
    aadhaar_verification_id: aadhaarVerificationId,
    pan_verification_id: panVerificationId,
    current_step: 1,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }
  mockData.udyamRegistrations.push(registration)
  return registration
}

export async function updateRegistrationStep(
  registrationId: string,
  step: number,
  formData?: any,
): Promise<UdyamRegistration | null> {
  const registration = mockData.udyamRegistrations.find((r) => r.id === registrationId)
  if (registration) {
    registration.current_step = step
    registration.form_data = formData
    registration.updated_at = new Date().toISOString()
    return registration
  }
  return null
}

export async function storeOtpCode(
  aadhaarVerificationId: string,
  otpCode: string,
  expiresInMinutes = 10,
): Promise<OtpCode> {
  const expiresAt = new Date(Date.now() + expiresInMinutes * 60 * 1000)
  const otp: OtpCode = {
    id: generateId(),
    aadhaar_verification_id: aadhaarVerificationId,
    otp_code: otpCode,
    expires_at: expiresAt.toISOString(),
  }
  mockData.otpCodes.push(otp)
  return otp
}

export async function verifyOtpCode(aadhaarVerificationId: string, otpCode: string): Promise<OtpCode | null> {
  const otp = mockData.otpCodes.find(
    (o) =>
      o.aadhaar_verification_id === aadhaarVerificationId &&
      o.otp_code === otpCode &&
      new Date(o.expires_at) > new Date() &&
      !o.used_at,
  )

  if (otp) {
    otp.used_at = new Date().toISOString()
    return otp
  }
  return null
}

export async function getRegistrationByUserId(userId: string): Promise<any | null> {
  const registration = mockData.udyamRegistrations.find((r) => r.user_id === userId)
  if (!registration) return null

  const aadhaarVerification = mockData.aadhaarVerifications.find((av) => av.id === registration.aadhaar_verification_id)

  const panVerification = registration.pan_verification_id
    ? mockData.panVerifications.find((pv) => pv.id === registration.pan_verification_id)
    : null

  return {
    ...registration,
    aadhaar_number: aadhaarVerification?.aadhaar_number,
    mobile_number: aadhaarVerification?.mobile_number,
    aadhaar_status: aadhaarVerification?.verification_status,
    pan_number: panVerification?.pan_number,
    name_as_per_pan: panVerification?.name_as_per_pan,
    pan_status: panVerification?.verification_status,
  }
}
