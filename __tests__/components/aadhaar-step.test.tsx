import { render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import AadhaarStep from "@/components/udyam/aadhaar-step"
import jest from "jest" // Import jest to declare the variable

// Mock fetch
global.fetch = jest.fn()

const mockProps = {
  onNext: jest.fn(),
  onBack: jest.fn(),
  registrationData: {
    userId: "test-user-id",
    registrationId: "test-registration-id",
    currentStep: 1,
  },
}

describe("AadhaarStep Component", () => {
  beforeEach(() => {
    jest.clearAllMocks()
    ;(fetch as jest.Mock).mockClear()
  })

  test("should render Aadhaar input form", () => {
    render(<AadhaarStep {...mockProps} />)

    expect(screen.getByText("Aadhaar Verification")).toBeInTheDocument()
    expect(screen.getByLabelText(/aadhaar number/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/mobile number/i)).toBeInTheDocument()
    expect(screen.getByRole("button", { name: /send otp/i })).toBeInTheDocument()
  })

  test("should format Aadhaar number input", async () => {
    const user = userEvent.setup()
    render(<AadhaarStep {...mockProps} />)

    const aadhaarInput = screen.getByLabelText(/aadhaar number/i)
    await user.type(aadhaarInput, "123456789012")

    expect(aadhaarInput).toHaveValue("1234 5678 9012")
  })

  test("should format mobile number input", async () => {
    const user = userEvent.setup()
    render(<AadhaarStep {...mockProps} />)

    const mobileInput = screen.getByLabelText(/mobile number/i)
    await user.type(mobileInput, "9876543210")

    expect(mobileInput).toHaveValue("98765 43210")
  })

  test("should show validation errors for invalid inputs", async () => {
    const user = userEvent.setup()
    render(<AadhaarStep {...mockProps} />)

    const aadhaarInput = screen.getByLabelText(/aadhaar number/i)
    const mobileInput = screen.getByLabelText(/mobile number/i)
    const sendOtpButton = screen.getByRole("button", { name: /send otp/i })

    await user.type(aadhaarInput, "12345") // Invalid Aadhaar
    await user.type(mobileInput, "123") // Invalid mobile
    await user.click(sendOtpButton)

    await waitFor(() => {
      expect(screen.getByText(/invalid aadhaar number/i)).toBeInTheDocument()
      expect(screen.getByText(/invalid mobile number/i)).toBeInTheDocument()
    })
  })

  test("should send OTP for valid inputs", async () => {
    const user = userEvent.setup()
    ;(fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: { verificationId: "test-verification-id", message: "OTP sent successfully" },
      }),
    })

    render(<AadhaarStep {...mockProps} />)

    const aadhaarInput = screen.getByLabelText(/aadhaar number/i)
    const mobileInput = screen.getByLabelText(/mobile number/i)
    const sendOtpButton = screen.getByRole("button", { name: /send otp/i })

    await user.type(aadhaarInput, "123456789012")
    await user.type(mobileInput, "9876543210")
    await user.click(sendOtpButton)

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        "/api/udyam/verify-aadhaar",
        expect.objectContaining({
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: "test-user-id",
            registrationId: "test-registration-id",
            aadhaarNumber: "123456789012",
            mobileNumber: "9876543210",
          }),
        }),
      )
    })
  })

  test("should show OTP input after successful Aadhaar verification", async () => {
    const user = userEvent.setup()
    ;(fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: { verificationId: "test-verification-id", message: "OTP sent successfully" },
      }),
    })

    render(<AadhaarStep {...mockProps} />)

    const aadhaarInput = screen.getByLabelText(/aadhaar number/i)
    const mobileInput = screen.getByLabelText(/mobile number/i)
    const sendOtpButton = screen.getByRole("button", { name: /send otp/i })

    await user.type(aadhaarInput, "123456789012")
    await user.type(mobileInput, "9876543210")
    await user.click(sendOtpButton)

    await waitFor(() => {
      expect(screen.getByLabelText(/enter otp/i)).toBeInTheDocument()
      expect(screen.getByRole("button", { name: /verify otp/i })).toBeInTheDocument()
    })
  })
})
