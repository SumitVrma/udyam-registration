#!/bin/bash

# Deployment script for Udyam Registration System
set -e

echo "🚀 Starting deployment process..."

# Check if required environment variables are set
if [ -z "$DATABASE_URL" ]; then
    echo "❌ DATABASE_URL environment variable is required"
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm ci

# Run tests
echo "🧪 Running tests..."
npm run test

# Run linting
echo "🔍 Running linting..."
npm run lint

# Type checking
echo "📝 Running type checking..."
npm run type-check

# Build the application
echo "🏗️ Building application..."
npm run build

# Run database migrations (if using a migration system)
echo "🗄️ Running database setup..."
if [ "$NODE_ENV" = "production" ]; then
    echo "Running production database setup..."
    # In production, you might want to run migrations here
    # npm run db:migrate
else
    echo "Running development database setup..."
    # For development, you might seed the database
    # npm run db:seed
fi

echo "✅ Deployment completed successfully!"

# Optional: Health check
echo "🏥 Running health check..."
if curl -f http://localhost:3000/api/health > /dev/null 2>&1; then
    echo "✅ Health check passed"
else
    echo "⚠️ Health check failed - application might not be running"
fi
