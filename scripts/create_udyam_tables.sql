-- Creating comprehensive database schema for Udyam registration form
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table for storing basic user information
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Aadhaar verification table
CREATE TABLE IF NOT EXISTS aadhaar_verifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    aadhaar_number VARCHAR(12) NOT NULL,
    mobile_number VARCHAR(10) NOT NULL,
    otp_sent_at TIMESTAMP WITH TIME ZONE,
    otp_verified_at TIMESTAMP WITH TIME ZONE,
    verification_status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- PAN verification table
CREATE TABLE IF NOT EXISTS pan_verifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    pan_number VARCHAR(10) NOT NULL,
    name_as_per_pan VARCHAR(255) NOT NULL,
    verification_status VARCHAR(20) DEFAULT 'pending',
    verified_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Main Udyam registrations table
CREATE TABLE IF NOT EXISTS udyam_registrations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    aadhaar_verification_id UUID REFERENCES aadhaar_verifications(id),
    pan_verification_id UUID REFERENCES pan_verifications(id),
    current_step INTEGER DEFAULT 1,
    registration_status VARCHAR(20) DEFAULT 'in_progress',
    form_data JSONB,
    submitted_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- OTP storage table
CREATE TABLE IF NOT EXISTS otp_codes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    aadhaar_verification_id UUID REFERENCES aadhaar_verifications(id) ON DELETE CASCADE,
    otp_code VARCHAR(6) NOT NULL,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    used_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_aadhaar_verifications_user_id ON aadhaar_verifications(user_id);
CREATE INDEX IF NOT EXISTS idx_pan_verifications_user_id ON pan_verifications(user_id);
CREATE INDEX IF NOT EXISTS idx_udyam_registrations_user_id ON udyam_registrations(user_id);
CREATE INDEX IF NOT EXISTS idx_otp_codes_verification_id ON otp_codes(aadhaar_verification_id);
CREATE INDEX IF NOT EXISTS idx_otp_codes_expires_at ON otp_codes(expires_at);

-- Add unique constraints
ALTER TABLE aadhaar_verifications ADD CONSTRAINT unique_aadhaar_per_user UNIQUE(user_id);
ALTER TABLE pan_verifications ADD CONSTRAINT unique_pan_per_user UNIQUE(user_id);
ALTER TABLE udyam_registrations ADD CONSTRAINT unique_registration_per_user UNIQUE(user_id);
