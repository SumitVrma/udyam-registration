import {
  validateAadhaar,
  validateMobile,
  validatePAN,
  validateOTP,
  formatAadhaar,
  formatMobile,
  formatPAN,
} from "@/lib/validation-utils"

describe("Validation Utils", () => {
  describe("validateAadhaar", () => {
    test("should validate correct Aadhaar numbers", () => {
      expect(validateAadhaar("123456789012")).toBe(true)
      expect(validateAadhaar("987654321098")).toBe(true)
    })

    test("should reject invalid Aadhaar numbers", () => {
      expect(validateAadhaar("12345678901")).toBe(false) // 11 digits
      expect(validateAadhaar("1234567890123")).toBe(false) // 13 digits
      expect(validateAadhaar("12345678901a")).toBe(false) // contains letter
      expect(validateAadhaar("")).toBe(false) // empty
      expect(validateAadhaar("000000000000")).toBe(false) // all zeros
    })
  })

  describe("validateMobile", () => {
    test("should validate correct mobile numbers", () => {
      expect(validateMobile("9876543210")).toBe(true)
      expect(validateMobile("8123456789")).toBe(true)
      expect(validateMobile("7000000000")).toBe(true)
    })

    test("should reject invalid mobile numbers", () => {
      expect(validateMobile("123456789")).toBe(false) // 9 digits
      expect(validateMobile("12345678901")).toBe(false) // 11 digits
      expect(validateMobile("5876543210")).toBe(false) // starts with 5
      expect(validateMobile("987654321a")).toBe(false) // contains letter
      expect(validateMobile("")).toBe(false) // empty
    })
  })

  describe("validatePAN", () => {
    test("should validate correct PAN numbers", () => {
      expect(validatePAN("ABCDE1234F")).toBe(true)
      expect(validatePAN("XYZAB9876C")).toBe(true)
      expect(validatePAN("abcde1234f")).toBe(true) // lowercase should work
    })

    test("should reject invalid PAN numbers", () => {
      expect(validatePAN("ABCDE1234")).toBe(false) // 9 characters
      expect(validatePAN("ABCDE12345")).toBe(false) // 10 characters but wrong format
      expect(validatePAN("12345ABCDE")).toBe(false) // wrong pattern
      expect(validatePAN("ABCDE123AF")).toBe(false) // wrong pattern
      expect(validatePAN("")).toBe(false) // empty
    })
  })

  describe("validateOTP", () => {
    test("should validate correct OTP", () => {
      expect(validateOTP("123456")).toBe(true)
      expect(validateOTP("000000")).toBe(true)
      expect(validateOTP("999999")).toBe(true)
    })

    test("should reject invalid OTP", () => {
      expect(validateOTP("12345")).toBe(false) // 5 digits
      expect(validateOTP("1234567")).toBe(false) // 7 digits
      expect(validateOTP("12345a")).toBe(false) // contains letter
      expect(validateOTP("")).toBe(false) // empty
    })
  })

  describe("formatAadhaar", () => {
    test("should format Aadhaar numbers correctly", () => {
      expect(formatAadhaar("123456789012")).toBe("1234 5678 9012")
      expect(formatAadhaar("1234 5678 9012")).toBe("1234 5678 9012") // already formatted
    })
  })

  describe("formatMobile", () => {
    test("should format mobile numbers correctly", () => {
      expect(formatMobile("9876543210")).toBe("98765 43210")
      expect(formatMobile("98765 43210")).toBe("98765 43210") // already formatted
    })
  })

  describe("formatPAN", () => {
    test("should format PAN numbers correctly", () => {
      expect(formatPAN("abcde1234f")).toBe("ABCDE1234F")
      expect(formatPAN("ABCDE1234F")).toBe("ABCDE1234F") // already formatted
    })
  })
})
