# 🚀 Phase 8 Deployment Guide

Complete guide to deploy AI Video Studio to production across Vercel, Azure, and AWS.

## Table of Contents
1. [Environment Setup](#environment-setup)
2. [Vercel Deployment](#vercel-deployment)
3. [Azure Deployment](#azure-deployment)
4. [AWS Deployment](#aws-deployment)
5. [Post-Deployment](#post-deployment)
6. [Monitoring & Alerts](#monitoring--alerts)

---

## Environment Setup

### Required Environment Variables

Create a `.env.production` file in the root directory:

```bash
# API Configuration
NEXT_PUBLIC_API_URL=https://api.aividstudio.com
NEXT_PUBLIC_APP_URL=https://app.aividstudio.com

# Authentication
NEXTAUTH_URL=https://app.aividstudio.com
NEXTAUTH_SECRET=<generate-with-openssl-rand-base64-32>

# Database
DATABASE_URL=postgresql://user:password@db-host/aividstudio_prod
DATABASE_POOL_SIZE=20

# Redis/Cache
REDIS_URL=redis://cache-host:6379

# AWS S3 (for media storage)
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=<your-access-key>
AWS_SECRET_ACCESS_KEY=<your-secret-key>
AWS_S3_BUCKET=aividstudio-media-prod

# Storybook Integration
KIDZSTORYMAGIC_API_URL=https://api.kidzstorymagic.com
KIDZSTORYMAGIC_API_KEY=<your-api-key>
KIDZSTORYMAGIC_SECRET=<your-secret-key>

# Third-party Services
STRIPE_SECRET_KEY=sk_live_<your-key>
STRIPE_PUBLISHABLE_KEY=pk_live_<your-key>
SENDGRID_API_KEY=<your-api-key>

# Features (optional)
FEATURE_VOICE_CLONING=true
FEATURE_ADVANCED_EDITING=true
FEATURE_BATCH_PROCESSING=true
```

### Generate NEXTAUTH_SECRET

```bash
openssl rand -base64 32
```

### Verifying Environment Variables

```bash
# Create script to verify all required vars
pnpm run verify-env
```

---

## Vercel Deployment

### Prerequisites
- Vercel account (vercel.com)
- GitHub repository connected to Vercel
- Domain configured (e.g., aividstudio.com)

### Step 1: Connect GitHub Repository

```bash
# Login to Vercel CLI
pnpm dlx vercel login

# Link project
pnpm dlx vercel link --confirm
```

### Step 2: Set Environment Variables

```bash
pnpm dlx vercel env add NEXT_PUBLIC_API_URL
# Enter: https://api.aividstudio.com
# Select: Production

pnpm dlx vercel env add NEXTAUTH_URL
# Enter: https://app.aividstudio.com
# Select: Production

pnpm dlx vercel env add NEXTAUTH_SECRET
# Enter: <your-generated-secret>
# Select: Production

# ... Repeat for all environment variables
```

Or add via Vercel Dashboard:
1. Project Settings → Environment Variables
2. Add all production variables
3. Ensure "Production" is selected for each

### Step 3: Deploy

```bash
# Deploy to production
pnpm dlx vercel --prod

# Or push to main branch (auto-deploys)
git push origin main
```

### Step 4: Configure Domain

1. Go to Vercel Dashboard
2. Project Settings → Domains
3. Add custom domain: aividstudio.com
4. Configure DNS records provided by Vercel

### Verification

```bash
# Check deployment status
curl https://app.aividstudio.com

# Check health endpoint
curl https://api.aividstudio.com/health

# View logs
pnpm dlx vercel logs --follow
```

---

## Azure Deployment

### Prerequisites
- Azure account (portal.azure.com)
- Azure DevOps project or GitHub Actions
- Azure App Service plan

### Step 1: Create Azure Resources

```bash
# Install Azure CLI
# https://docs.microsoft.com/cli/azure/install-azure-cli

# Login to Azure
az login

# Create resource group
az group create \
  --name aividstudio-prod \
  --location eastus

# Create App Service Plan
az appservice plan create \
  --name aividstudio-plan-prod \
  --resource-group aividstudio-prod \
  --sku P1V2 \
  --is-linux

# Create App Service
az webapp create \
  --resource-group aividstudio-prod \
  --plan aividstudio-plan-prod \
  --name aividstudio-app \
  --runtime "node|18-lts"
```

### Step 2: Configure Deployment

Option A: Using GitHub Actions (Recommended)

1. Create secrets in GitHub:
   - Go to Settings → Secrets and Variables → Actions
   - Add:
     - `AZURE_SUBSCRIPTION_ID`
     - `AZURE_RESOURCE_GROUP`
     - `AZURE_APP_NAME`

2. The `azure-pipelines.yml` will automatically deploy on push to main

Option B: Using Azure Pipelines

```bash
# Create Azure DevOps Pipeline
az devops configure --defaults organization=<your-org> project=<your-project>

az pipelines create \
  --name aividstudio-prod \
  --repository <repo-name> \
  --repository-type github \
  --branch main \
  --yml-path azure-pipelines.yml
```

### Step 3: Set Environment Variables

```bash
# Set environment variables in App Service
az webapp config appsettings set \
  --resource-group aividstudio-prod \
  --name aividstudio-app \
  --settings \
    NEXT_PUBLIC_API_URL=https://api.aividstudio.com \
    NEXTAUTH_URL=https://app.aividstudio.com \
    NEXTAUTH_SECRET=<your-secret> \
    DATABASE_URL=<your-db-url> \
    REDIS_URL=<your-redis-url>
```

### Step 4: Enable SSL

```bash
# Create managed certificate
az webapp config ssl bind \
  --resource-group aividstudio-prod \
  --name aividstudio-app \
  --certificate-name aividstudio-cert
```

### Verification

```bash
# Check deployment status
az webapp deployment show \
  --resource-group aividstudio-prod \
  --name aividstudio-app

# View logs
az webapp log tail \
  --resource-group aividstudio-prod \
  --name aividstudio-app
```

---

## AWS Deployment

### Prerequisites
- AWS account
- AWS CLI configured
- CDK installed: `npm install -g aws-cdk`

### Step 1: Prepare CDK Infrastructure

```bash
# Navigate to infrastructure
cd infrastructure

# Install CDK dependencies
npm install

# Bootstrap CDK (one-time setup)
cdk bootstrap aws://<ACCOUNT-ID>/<REGION>
```

### Step 2: Deploy Infrastructure

```bash
# Preview changes
cdk diff

# Deploy stack
cdk deploy

# Accept prompts to create resources
```

This will create:
- VPC with multi-AZ setup
- RDS PostgreSQL database
- ElastiCache Redis cluster
- ECR repository
- ECS cluster
- Application Load Balancer
- S3 media storage bucket
- CloudFront CDN

### Step 3: Build and Push Docker Image

```bash
# Get ECR login token
aws ecr get-login-password --region us-east-1 | \
  docker login --username AWS --password-stdin <ACCOUNT-ID>.dkr.ecr.us-east-1.amazonaws.com

# Build multi-stage image
docker build -f Dockerfile.multi -t aividstudio:latest .

# Tag for ECR
docker tag aividstudio:latest \
  <ACCOUNT-ID>.dkr.ecr.us-east-1.amazonaws.com/aividstudio:latest

# Push to ECR
docker push <ACCOUNT-ID>.dkr.ecr.us-east-1.amazonaws.com/aividstudio:latest
```

### Step 4: Deploy to ECS

```bash
# Create ECS task definition
aws ecs register-task-definition \
  --cli-input-json file://ecs-task-definition.json

# Update ECS service
aws ecs update-service \
  --cluster aividstudio-prod \
  --service aividstudio-api \
  --force-new-deployment

# Wait for deployment
aws ecs wait services-stable \
  --cluster aividstudio-prod \
  --services aividstudio-api
```

### Step 5: Configure Database

```bash
# Get RDS endpoint
aws rds describe-db-instances \
  --query 'DBInstances[0].Endpoint.Address'

# Run Prisma migrations
DATABASE_URL="postgresql://..." pnpm prisma migrate deploy
```

### Verification

```bash
# Check ECS service status
aws ecs describe-services \
  --cluster aividstudio-prod \
  --services aividstudio-api

# Test API endpoint
curl https://api.aividstudio.com/health
```

---

## Post-Deployment

### Database Migrations

```bash
# Run all pending migrations
pnpm prisma migrate deploy

# Check migration status
pnpm prisma migrate status
```

### Seed Database (Optional)

```bash
pnpm prisma db seed
```

### Create Admin User

```bash
# Connect to production database
psql $DATABASE_URL

-- Create admin user
INSERT INTO users (email, username, role, credits, status, verified_at, created_at)
VALUES (
  'admin@aividstudio.com',
  'admin',
  'admin',
  10000,
  'active',
  NOW(),
  NOW()
);
```

### Verify Deployment

```bash
# 1. Check application is running
curl https://app.aividstudio.com

# 2. Check API is accessible
curl https://api.aividstudio.com/health

# 3. Check authentication
curl -X POST https://api.aividstudio.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@aividstudio.com","password":"temp-password"}'

# 4. Check database connection
curl https://api.aividstudio.com/api/admin/db-status

# 5. Verify CDN/S3
curl https://cdn.aividstudio.com/test-image.jpg
```

---

## Monitoring & Alerts

### Vercel Monitoring

```bash
# View analytics
open https://vercel.com/dashboard/aividstudio/analytics

# View logs
pnpm dlx vercel logs --follow --scope aividstudio
```

### Azure Monitoring

```bash
# Enable Application Insights
az monitor app-insights component create \
  --app aividstudio-insights \
  --location eastus \
  --resource-group aividstudio-prod

# View logs
az monitor log-analytics query \
  --workspace <workspace-id> \
  --analytics-query "AppServiceConsoleLogs | tail 50"
```

### AWS Monitoring

```bash
# View CloudWatch logs
aws logs tail /ecs/aividstudio --follow

# Create CPU alarm
aws cloudwatch put-metric-alarm \
  --alarm-name aividstudio-cpu-high \
  --alarm-description "Alert when CPU > 80%" \
  --metric-name CPUUtilization \
  --namespace AWS/ECS \
  --statistic Average \
  --period 300 \
  --threshold 80 \
  --comparison-operator GreaterThanThreshold
```

### Alerting Setup

1. **Slack Integration**
   - Add webhook in Vercel, Azure, and AWS
   - Configure notification channels

2. **Email Alerts**
   - Setup CloudWatch SNS topics
   - Configure alert destinations

3. **Uptime Monitoring**
   - Use Pingdom or UptimeRobot
   - Monitor https://api.aividstudio.com/health
   - Alert on >5 min downtime

---

## Rollback Procedures

### Vercel Rollback
```bash
pnpm dlx vercel rollback --prod
```

### Azure Rollback
```bash
az webapp deployment slot swap \
  --resource-group aividstudio-prod \
  --name aividstudio-app \
  --slot staging
```

### AWS Rollback
```bash
# Update ECS service to previous task definition
aws ecs update-service \
  --cluster aividstudio-prod \
  --service aividstudio-api \
  --task-definition aividstudio:1
```

---

## Troubleshooting

### Common Issues

1. **Deployment Fails: "Out of Memory"**
   - Increase Node memory: `NODE_OPTIONS="--max-old-space-size=4096"`
   - Check build optimizations

2. **Database Connection Timeout**
   - Verify security group rules
   - Check database credentials
   - Test connection: `psql $DATABASE_URL`

3. **API responding with 502**
   - Check ECS task health
   - Review application logs
   - Verify environment variables

4. **Slow Performance**
   - Enable Redis caching
   - Optimize database queries
   - Use CDN for static assets

### Debug Commands

```bash
# Check environment
env | grep -E "(NEXT|DATABASE|REDIS)"

# Test database
npm run test:db

# Run health check
npm run health-check

# Check logs in real-time
npm run logs:production
```

---

## Support & Escalation

- **Documentation**: docs/DEPLOYMENT.md
- **Issues Board**: github.com/aividstudio/issues
- **Slack Channel**: #prod-deployment
- **On-Call**: Check ops rotation
