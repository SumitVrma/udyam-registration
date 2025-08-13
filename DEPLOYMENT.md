# Deployment Guide - Udyam Registration System

## Overview
This guide covers deployment options for the Udyam Registration System, including local development, Docker containerization, and cloud deployment.

## Prerequisites
- Node.js 18 or higher
- PostgreSQL database (local or cloud)
- Docker (for containerized deployment)
- Vercel account (for cloud deployment)

## Environment Variables
Create a `.env.local` file with the following variables:

\`\`\`env
# Database
DATABASE_URL="postgresql://username:password@localhost:5432/udyam_db"

# Application
NODE_ENV="development"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Security (generate random strings)
NEXTAUTH_SECRET="your-secret-key-here"
NEXTAUTH_URL="http://localhost:3000"
\`\`\`

## Local Development

### 1. Install Dependencies
\`\`\`bash
npm install
\`\`\`

### 2. Setup Database
\`\`\`bash
# Create database and run migrations
npm run db:setup
\`\`\`

### 3. Run Development Server
\`\`\`bash
npm run dev
\`\`\`

### 4. Run Tests
\`\`\`bash
npm run test
npm run test:watch  # Watch mode
npm run test:coverage  # With coverage
\`\`\`

## Docker Deployment

### 1. Build Docker Image
\`\`\`bash
docker build -t udyam-registration .
\`\`\`

### 2. Run with Docker Compose
\`\`\`bash
docker-compose up -d
\`\`\`

This will start:
- Next.js application on port 3000
- PostgreSQL database on port 5432
- Redis cache on port 6379

### 3. Access Application
- Application: http://localhost:3000
- Database: localhost:5432

## Cloud Deployment (Vercel)

### 1. Install Vercel CLI
\`\`\`bash
npm i -g vercel
\`\`\`

### 2. Login to Vercel
\`\`\`bash
vercel login
\`\`\`

### 3. Deploy
\`\`\`bash
vercel --prod
\`\`\`

### 4. Set Environment Variables
In Vercel dashboard, add:
- `DATABASE_URL`: Your PostgreSQL connection string
- `NEXTAUTH_SECRET`: Random secret key
- `NEXTAUTH_URL`: Your production URL

## Database Setup

### Production Database Options
1. **Neon** (Recommended for Vercel)
2. **Supabase**
3. **PlanetScale**
4. **AWS RDS**

### Migration Commands
\`\`\`bash
# Run database setup script
npm run db:setup

# Reset database (development only)
npm run db:reset
\`\`\`

## Monitoring and Health Checks

### Health Check Endpoint
\`\`\`
GET /api/health
\`\`\`

Returns application and database status.

### Logging
- Application logs are available in Vercel dashboard
- Database logs depend on your provider

## Performance Optimization

### 1. Database Indexing
- Indexes are created automatically via migration scripts
- Monitor query performance in production

### 2. Caching
- API responses are cached where appropriate
- Static assets are cached by Vercel CDN

### 3. Bundle Analysis
\`\`\`bash
npm run analyze
\`\`\`

## Security Considerations

### 1. Environment Variables
- Never commit `.env` files
- Use Vercel's environment variable management
- Rotate secrets regularly

### 2. Database Security
- Use connection pooling
- Enable SSL in production
- Regular backups

### 3. API Security
- Rate limiting implemented
- Input validation on all endpoints
- CORS configured properly

## Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Check DATABASE_URL format
   - Verify database is running
   - Check firewall settings

2. **Build Failures**
   - Clear `.next` folder
   - Delete `node_modules` and reinstall
   - Check TypeScript errors

3. **API Errors**
   - Check server logs
   - Verify environment variables
   - Test database connectivity

### Support
For deployment issues, check:
1. Application logs in Vercel dashboard
2. Database provider logs
3. GitHub Actions workflow logs
