"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Loader2, FileText } from "lucide-react"
import { validateField } from "@/lib/validation-utils"

interface PanStepProps {
  formData: any
  onStepComplete: (data: any) => void
  onBackStep: () => void
}

function PanStep({ formData, onStepComplete, onBackStep }: PanStepProps) {
  const [data, setData] = useState({
    pan_number: formData.pan_number || "",
    name_as_per_pan: formData.name_as_per_pan || "",
    date_of_birth: formData.date_of_birth || "",
  })

  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(false)

  const handleInputChange = (field: string, value: string) => {
    let processedValue = value

    // Auto-uppercase PAN number
    if (field === "pan_number") {
      processedValue = value.toUpperCase()
    }

    setData({ ...data, [field]: processedValue })

    // Clear error when user starts typing
    if (errors[field]) {
      setErrors({ ...errors, [field]: "" })
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    const panError = validateField("pan", data.pan_number)
    if (panError) newErrors.pan_number = panError

    const nameError = validateField("name", data.name_as_per_pan)
    if (nameError) newErrors.name_as_per_pan = nameError

    if (!data.date_of_birth) {
      newErrors.date_of_birth = "Please select your date of birth"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) return

    setIsLoading(true)

    // Simulate API call
    setTimeout(() => {
      setIsLoading(false)
      onStepComplete(data)
      // Show success message or redirect
      alert("Registration completed successfully!")
    }, 2000)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* PAN Number */}
      <div className="space-y-2">
        <Label htmlFor="pan" className="text-sm font-medium">
          PAN Number <span className="text-red-500">*</span>
        </Label>
        <Input
          id="pan"
          type="text"
          placeholder="Enter PAN Number (e.g., ABCDE1234F)"
          value={data.pan_number}
          onChange={(e) => handleInputChange("pan_number", e.target.value)}
          maxLength={10}
          className={errors.pan_number ? "border-red-500" : ""}
        />
        {errors.pan_number && <p className="text-sm text-red-600">{errors.pan_number}</p>}
        <p className="text-xs text-gray-500">Format: 5 letters + 4 digits + 1 letter (e.g., ABCDE1234F)</p>
      </div>

      {/* Name as per PAN */}
      <div className="space-y-2">
        <Label htmlFor="name" className="text-sm font-medium">
          Name as per PAN <span className="text-red-500">*</span>
        </Label>
        <Input
          id="name"
          type="text"
          placeholder="Enter name exactly as mentioned in PAN card"
          value={data.name_as_per_pan}
          onChange={(e) => handleInputChange("name_as_per_pan", e.target.value)}
          maxLength={100}
          className={errors.name_as_per_pan ? "border-red-500" : ""}
        />
        {errors.name_as_per_pan && <p className="text-sm text-red-600">{errors.name_as_per_pan}</p>}
      </div>

      {/* Date of Birth */}
      <div className="space-y-2">
        <Label htmlFor="dob" className="text-sm font-medium">
          Date of Birth <span className="text-red-500">*</span>
        </Label>
        <Input
          id="dob"
          type="date"
          value={data.date_of_birth}
          onChange={(e) => handleInputChange("date_of_birth", e.target.value)}
          max={new Date().toISOString().split("T")[0]}
          className={errors.date_of_birth ? "border-red-500" : ""}
        />
        {errors.date_of_birth && <p className="text-sm text-red-600">{errors.date_of_birth}</p>}
      </div>

      {/* Action Buttons */}
      <div className="flex justify-between pt-4">
        <Button type="button" variant="outline" onClick={onBackStep} className="flex items-center gap-2 bg-transparent">
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>

        <Button type="submit" disabled={isLoading} className="min-w-[140px] flex items-center gap-2">
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Verifying...
            </>
          ) : (
            <>
              <FileText className="h-4 w-4" />
              Verify PAN
            </>
          )}
        </Button>
      </div>
    </form>
  )
}

export default PanStep
export { PanStep }
