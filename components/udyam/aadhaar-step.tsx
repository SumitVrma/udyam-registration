"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, Send, Shield } from "lucide-react"
import { validateField } from "@/lib/validation-utils"

interface AadhaarStepProps {
  formData: any
  onStepComplete: (data: any) => void
}

function AadhaarStep({ formData, onStepComplete }: AadhaarStepProps) {
  const [data, setData] = useState({
    aadhaar_number: formData.aadhaar_number || "",
    mobile_number: formData.mobile_number || "",
    otp: formData.otp || "",
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [otpSent, setOtpSent] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [otpLoading, setOtpLoading] = useState(false)

  const handleInputChange = (field: string, value: string) => {
    setData({ ...data, [field]: value })

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors({ ...errors, [field]: "" })
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    const aadhaarError = validateField("aadhaar", data.aadhaar_number)
    if (aadhaarError) newErrors.aadhaar_number = aadhaarError

    const mobileError = validateField("mobile", data.mobile_number)
    if (mobileError) newErrors.mobile_number = mobileError

    if (otpSent) {
      const otpError = validateField("otp", data.otp)
      if (otpError) newErrors.otp = otpError
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSendOtp = async () => {
    // Validate Aadhaar and mobile first
    const aadhaarError = validateField("aadhaar", data.aadhaar_number)
    const mobileError = validateField("mobile", data.mobile_number)

    if (aadhaarError || mobileError) {
      setErrors({
        aadhaar_number: aadhaarError || "",
        mobile_number: mobileError || "",
      })
      return
    }

    setOtpLoading(true)

    // Simulate API call
    setTimeout(() => {
      setOtpSent(true)
      setOtpLoading(false)
    }, 2000)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    setIsLoading(true)

    // Simulate API call
    setTimeout(() => {
      setIsLoading(false)
      onStepComplete(data)
    }, 2000)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Aadhaar Number */}
      <div className="space-y-2">
        <Label htmlFor="aadhaar" className="text-sm font-medium">
          Aadhaar Number <span className="text-red-500">*</span>
        </Label>
        <Input
          id="aadhaar"
          type="text"
          placeholder="Enter 12-digit Aadhaar Number"
          value={data.aadhaar_number}
          onChange={(e) => handleInputChange("aadhaar_number", e.target.value)}
          maxLength={12}
          className={errors.aadhaar_number ? "border-red-500" : ""}
        />
        {errors.aadhaar_number && <p className="text-sm text-red-600">{errors.aadhaar_number}</p>}
      </div>

      {/* Mobile Number */}
      <div className="space-y-2">
        <Label htmlFor="mobile" className="text-sm font-medium">
          Mobile Number <span className="text-red-500">*</span>
        </Label>
        <Input
          id="mobile"
          type="tel"
          placeholder="Enter Mobile Number linked with Aadhaar"
          value={data.mobile_number}
          onChange={(e) => handleInputChange("mobile_number", e.target.value)}
          maxLength={10}
          className={errors.mobile_number ? "border-red-500" : ""}
        />
        {errors.mobile_number && <p className="text-sm text-red-600">{errors.mobile_number}</p>}
      </div>

      {/* Send OTP Button */}
      <div className="flex gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={handleSendOtp}
          disabled={otpLoading || otpSent}
          className="flex items-center gap-2 bg-transparent"
        >
          {otpLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          {otpSent ? "OTP Sent" : "Send OTP"}
        </Button>

        {otpSent && (
          <Alert className="flex-1">
            <Shield className="h-4 w-4" />
            <AlertDescription>
              OTP sent to your mobile number ending with {data.mobile_number.slice(-4)}
            </AlertDescription>
          </Alert>
        )}
      </div>

      {/* OTP Field */}
      {otpSent && (
        <div className="space-y-2">
          <Label htmlFor="otp" className="text-sm font-medium">
            Enter OTP <span className="text-red-500">*</span>
          </Label>
          <Input
            id="otp"
            type="text"
            placeholder="Enter 6-digit OTP"
            value={data.otp}
            onChange={(e) => handleInputChange("otp", e.target.value)}
            maxLength={6}
            className={errors.otp ? "border-red-500" : ""}
          />
          {errors.otp && <p className="text-sm text-red-600">{errors.otp}</p>}
        </div>
      )}

      {/* Submit Button */}
      <div className="flex justify-end pt-4">
        <Button type="submit" disabled={!otpSent || isLoading} className="min-w-[140px]">
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Verifying...
            </>
          ) : (
            "Verify & Continue"
          )}
        </Button>
      </div>
    </form>
  )
}

export default AadhaarStep
export { AadhaarStep }
