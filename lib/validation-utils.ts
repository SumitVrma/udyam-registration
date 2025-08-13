/**
 * Validation utilities for Udyam registration form
 * Contains all validation rules and helper functions
 */

export interface ValidationRule {
  required?: boolean
  pattern?: string
  minLength?: number
  maxLength?: number
  errorMessage: string
}

export interface ValidationResult {
  isValid: boolean
  errorMessage?: string
}

export class UdyamValidator {
  // Validation patterns
  static readonly PATTERNS = {
    AADHAAR: /^[0-9]{12}$/,
    PAN: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
    MOBILE: /^[6-9][0-9]{9}$/,
    OTP: /^[0-9]{6}$/,
    NAME: /^[A-Za-z\s]{2,100}$/,
    EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  }

  // Error messages
  static readonly ERROR_MESSAGES = {
    AADHAAR_INVALID: "Please enter a valid 12-digit Aadhaar number",
    PAN_INVALID: "Please enter a valid PAN number (e.g., ABCDE1234F)",
    MOBILE_INVALID: "Please enter a valid 10-digit mobile number",
    OTP_INVALID: "Please enter a valid 6-digit OTP",
    NAME_INVALID: "Please enter a valid name (only alphabets and spaces)",
    EMAIL_INVALID: "Please enter a valid email address",
    REQUIRED_FIELD: "This field is required",
    MIN_LENGTH: "Minimum {min} characters required",
    MAX_LENGTH: "Maximum {max} characters allowed",
  }

  /**
   * Validate Aadhaar number
   */
  static validateAadhaar(value: string): ValidationResult {
    if (!value || value.trim() === "") {
      return { isValid: false, errorMessage: this.ERROR_MESSAGES.REQUIRED_FIELD }
    }

    if (!this.PATTERNS.AADHAAR.test(value)) {
      return { isValid: false, errorMessage: this.ERROR_MESSAGES.AADHAAR_INVALID }
    }

    // Additional Aadhaar validation (Verhoeff algorithm can be added here)
    return { isValid: true }
  }

  /**
   * Validate PAN number
   */
  static validatePAN(value: string): ValidationResult {
    if (!value || value.trim() === "") {
      return { isValid: false, errorMessage: this.ERROR_MESSAGES.REQUIRED_FIELD }
    }

    const upperValue = value.toUpperCase()
    if (!this.PATTERNS.PAN.test(upperValue)) {
      return { isValid: false, errorMessage: this.ERROR_MESSAGES.PAN_INVALID }
    }

    return { isValid: true }
  }

  /**
   * Validate mobile number
   */
  static validateMobile(value: string): ValidationResult {
    if (!value || value.trim() === "") {
      return { isValid: false, errorMessage: this.ERROR_MESSAGES.REQUIRED_FIELD }
    }

    if (!this.PATTERNS.MOBILE.test(value)) {
      return { isValid: false, errorMessage: this.ERROR_MESSAGES.MOBILE_INVALID }
    }

    return { isValid: true }
  }

  /**
   * Validate OTP
   */
  static validateOTP(value: string): ValidationResult {
    if (!value || value.trim() === "") {
      return { isValid: false, errorMessage: this.ERROR_MESSAGES.REQUIRED_FIELD }
    }

    if (!this.PATTERNS.OTP.test(value)) {
      return { isValid: false, errorMessage: this.ERROR_MESSAGES.OTP_INVALID }
    }

    return { isValid: true }
  }

  /**
   * Validate name
   */
  static validateName(value: string): ValidationResult {
    if (!value || value.trim() === "") {
      return { isValid: false, errorMessage: this.ERROR_MESSAGES.REQUIRED_FIELD }
    }

    if (!this.PATTERNS.NAME.test(value.trim())) {
      return { isValid: false, errorMessage: this.ERROR_MESSAGES.NAME_INVALID }
    }

    return { isValid: true }
  }

  /**
   * Generic field validation based on rules
   */
  static validateField(value: string, rules: ValidationRule): ValidationResult {
    // Check required
    if (rules.required && (!value || value.trim() === "")) {
      return { isValid: false, errorMessage: this.ERROR_MESSAGES.REQUIRED_FIELD }
    }

    // Skip other validations if field is empty and not required
    if (!value || value.trim() === "") {
      return { isValid: true }
    }

    // Check pattern
    if (rules.pattern) {
      const regex = new RegExp(rules.pattern)
      if (!regex.test(value)) {
        return { isValid: false, errorMessage: rules.errorMessage }
      }
    }

    // Check min length
    if (rules.minLength && value.length < rules.minLength) {
      return {
        isValid: false,
        errorMessage: this.ERROR_MESSAGES.MIN_LENGTH.replace("{min}", rules.minLength.toString()),
      }
    }

    // Check max length
    if (rules.maxLength && value.length > rules.maxLength) {
      return {
        isValid: false,
        errorMessage: this.ERROR_MESSAGES.MAX_LENGTH.replace("{max}", rules.maxLength.toString()),
      }
    }

    return { isValid: true }
  }

  /**
   * Validate entire form step
   */
  static validateFormStep(formData: Record<string, string>, stepFields: any[]): Record<string, ValidationResult> {
    const results: Record<string, ValidationResult> = {}

    stepFields.forEach((field) => {
      const value = formData[field.name] || ""
      results[field.name] = this.validateField(value, field.validation)
    })

    return results
  }

  /**
   * Check if form step is valid
   */
  static isFormStepValid(validationResults: Record<string, ValidationResult>): boolean {
    return Object.values(validationResults).every((result) => result.isValid)
  }
}

/**
 * Format input values according to field type
 */
export class UdyamFormatter {
  /**
   * Format Aadhaar number with spaces (XXXX XXXX XXXX)
   */
  static formatAadhaar(value: string): string {
    const cleaned = value.replace(/\D/g, "")
    const match = cleaned.match(/^(\d{0,4})(\d{0,4})(\d{0,4})$/)
    if (match) {
      return [match[1], match[2], match[3]].filter(Boolean).join(" ")
    }
    return cleaned
  }

  /**
   * Format PAN number to uppercase
   */
  static formatPAN(value: string): string {
    return value.toUpperCase().replace(/[^A-Z0-9]/g, "")
  }

  /**
   * Format mobile number
   */
  static formatMobile(value: string): string {
    return value.replace(/\D/g, "")
  }

  /**
   * Format OTP
   */
  static formatOTP(value: string): string {
    return value.replace(/\D/g, "")
  }

  /**
   * Format name (capitalize first letter of each word)
   */
  static formatName(value: string): string {
    return value
      .toLowerCase()
      .replace(/[^a-z\s]/g, "")
      .replace(/\b\w/g, (l) => l.toUpperCase())
      .replace(/\s+/g, " ")
      .trim()
  }
}

/**
 * Simple validation function for form components
 * Maps field types to appropriate validation methods
 */
export function validateField(fieldType: string, value: string): string | null {
  switch (fieldType) {
    case "aadhaar":
      const aadhaarResult = UdyamValidator.validateAadhaar(value)
      return aadhaarResult.isValid ? null : aadhaarResult.errorMessage || ""

    case "pan":
      const panResult = UdyamValidator.validatePAN(value)
      return panResult.isValid ? null : panResult.errorMessage || ""

    case "mobile":
      const mobileResult = UdyamValidator.validateMobile(value)
      return mobileResult.isValid ? null : mobileResult.errorMessage || ""

    case "otp":
      const otpResult = UdyamValidator.validateOTP(value)
      return otpResult.isValid ? null : otpResult.errorMessage || ""

    case "name":
      const nameResult = UdyamValidator.validateName(value)
      return nameResult.isValid ? null : nameResult.errorMessage || ""

    default:
      return null
  }
}

// Export the main classes and functions

export function validateAadhaar(value: string): boolean {
  return UdyamValidator.validateAadhaar(value).isValid
}

export function validateMobile(value: string): boolean {
  return UdyamValidator.validateMobile(value).isValid
}

export function validatePAN(value: string): boolean {
  return UdyamValidator.validatePAN(value).isValid
}

export function validateOTP(value: string): boolean {
  return UdyamValidator.validateOTP(value).isValid
}

export function formatAadhaar(value: string): string {
  return UdyamFormatter.formatAadhaar(value)
}

export function formatMobile(value: string): string {
  return UdyamFormatter.formatMobile(value)
}

export function formatPAN(value: string): string {
  return UdyamFormatter.formatPAN(value)
}
