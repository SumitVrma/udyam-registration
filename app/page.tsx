"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Badge } from "@/components/ui/badge"
import { AadhaarStep } from "@/components/udyam/aadhaar-step"
import { PanStep } from "@/components/udyam/pan-step"
import { Building2, Shield, FileText } from 'lucide-react'

export default function UdyamRegistrationPage() {
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState({
    aadhaar_number: "",
    mobile_number: "",
    otp: "",
    pan_number: "",
    name_as_per_pan: "",
    date_of_birth: "",
  })

  const totalSteps = 2
  const progressPercentage = (currentStep / totalSteps) * 100

  const handleStepComplete = (stepData: any) => {
    setFormData({ ...formData, ...stepData })
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handleBackStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-4xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-600 rounded-lg">
              <Building2 className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Udyam Registration Portal</h1>
              <p className="text-sm text-gray-600">Ministry of Micro, Small and Medium Enterprises</p>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Progress Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Registration Progress</h2>
            <Badge variant="secondary" className="text-sm">
              Step {currentStep} of {totalSteps}
            </Badge>
          </div>
          
          <Progress value={progressPercentage} className="h-2 mb-4" />
          
          <div className="flex justify-between text-sm">
            <div className={`flex items-center gap-2 ${currentStep >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>
              <Shield className="h-4 w-4" />
              <span>Aadhaar Verification</span>
            </div>
            <div className={`flex items-center gap-2 ${currentStep >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>
              <FileText className="h-4 w-4" />
              <span>PAN Verification</span>
            </div>
          </div>
        </div>

        {/* Form Steps */}
        <Card className="shadow-lg">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
            <CardTitle className="flex items-center gap-2">
              {currentStep === 1 && (
                <>
                  <Shield className="h-5 w-5" />
                  Aadhaar Verification
                </>
              )}
              {currentStep === 2 && (
                <>
                  <FileText className="h-5 w-5" />
                  PAN Verification
                </>
              )}
            </CardTitle>
            <CardDescription className="text-blue-100">
              {currentStep === 1 && "Verify your identity using Aadhaar number and mobile OTP"}
              {currentStep === 2 && "Verify your PAN details for business registration"}
            </CardDescription>
          </CardHeader>
          
          <CardContent className="p-6">
            {currentStep === 1 && (
              <AadhaarStep
                formData={formData}
                onStepComplete={handleStepComplete}
              />
            )}
            
            {currentStep === 2 && (
              <PanStep
                formData={formData}
                onStepComplete={handleStepComplete}
                onBackStep={handleBackStep}
              />
            )}
          </CardContent>
        </Card>

        {/* Footer Info */}
        <div className="mt-8 text-center text-sm text-gray-600">
          <p>This is a replica of the Udyam Registration Portal for demonstration purposes.</p>
          <p className="mt-1">For official registration, please visit the actual government portal.</p>
        </div>
      </main>
    </div>
  )
}
