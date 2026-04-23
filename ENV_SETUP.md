# Environment Variables Configuration

All required and optional environment variables for AI Video Studio.

## ✅ Required Variables (Must Set)

### Authentication
```
NEXTAUTH_URL=https://app.aividstudio.com    # Application URL for OAuth
NEXTAUTH_SECRET=<use-openssl-rand-base64-32> # Encryption secret for JWT
```

Generate NEXTAUTH_SECRET:
```bash
openssl rand -base64 32
```

### Database
```
DATABASE_URL=postgresql://user:password@localhost:5432/aividstudio
DATABASE_POOL_SIZE=20  # Connection pool size
```

### Cache
```
REDIS_URL=redis://localhost:6379
```

### API Configuration
```
NEXT_PUBLIC_API_URL=https://api.aividstudio.com  # Backend API URL (public)
NEXT_PUBLIC_APP_URL=https://app.aividstudio.com   # Frontend URL (public)
```

### Third-party Integrations
```
KIDZSTORYMAGIC_API_URL=https://api.kidzstorymagic.com
KIDZSTORYMAGIC_API_KEY=<your-api-key>
KIDZSTORYMAGIC_SECRET=<your-secret>
```

---

## 🔧 Optional Variables (Nice to Have)

### File Storage (AWS S3)
```
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=<your-access-key>
AWS_SECRET_ACCESS_KEY=<your-secret-key>
AWS_S3_BUCKET=aividstudio-media-prod
AWS_S3_CDN_URL=https://cdn.aividstudio.com
```

### Payment Processing
```
STRIPE_SECRET_KEY=sk_live_<key>
STRIPE_PUBLISHABLE_KEY=pk_live_<key>
STRIPE_WEBHOOK_SECRET=whsec_<key>
```

### Email Service
```
SENDGRID_API_KEY=<your-api-key>
SENDGRID_FROM_EMAIL=noreply@aividstudio.com
SENDGRID_FROM_NAME=AI Video Studio
```

### Email/SMS Notifications
```
TWILIO_ACCOUNT_SID=<your-sid>
TWILIO_AUTH_TOKEN=<your-token>
TWILIO_PHONE_NUMBER=+1234567890
```

### Analytics & Monitoring
```
SEGMENT_WRITE_KEY=<your-key>
SENTRY_DSN=https://<key>@sentry.io/<project>
MIXPANEL_TOKEN=<your-token>
```

### Feature Flags
```
FEATURE_VOICE_CLONING=true
FEATURE_ADVANCED_EDITING=true
FEATURE_BATCH_PROCESSING=true
FEATURE_STORYBOOK_GENERATION=true
FEATURE_ANALYTICS=true
```

### Development/Debug
```
DEBUG=aividstudio:*
LOG_LEVEL=info
NODE_ENV=production
NEXT_TELEMETRY_DISABLED=1
```

---

## 📋 Development Setup

### 1. Create `.env.local` for local development:

```bash
# Copy template
cp .env.example .env.local

# Edit with your values
nano .env.local
```

### 2. Start with minimal setup:

```
DATABASE_URL=postgresql://postgres:password@localhost:5432/aividstudio_dev
REDIS_URL=redis://localhost:6379

NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=<generate-locally>

NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_APP_URL=http://localhost:3000

KIDZSTORYMAGIC_API_URL=https://api.kidzstorymagic.com
KIDZSTORYMAGIC_API_KEY=<optional-for-dev>
```

### 3. Add optional services gradually:

- Start with S3 for file uploads
- Add Stripe after payment implementation
- Add email services after notification feature

---

## 🚀 Production Setup

### Vercel Deployment

1. Connect GitHub repository
2. Add environment variables in Project Settings:

```
Environment Variables → Add
NEXT_PUBLIC_API_URL=https://api.aividstudio.com
NEXTAUTH_URL=https://app.aividstudio.com
NEXTAUTH_SECRET=<production-secret>
DATABASE_URL=<production-db>
REDIS_URL=<production-redis>
```

3. Select "Production" for each variable

### Azure Deployment

```bash
az webapp config appsettings set \
  --resource-group aividstudio-prod \
  --name aividstudio-app \
  --settings \
    NEXT_PUBLIC_API_URL="https://api.aividstudio.com" \
    NEXTAUTH_URL="https://app.aividstudio.com" \
    DATABASE_URL="$DATABASE_URL"
```

### AWS Deployment

```bash
aws ecs register-task-definition \
  --family aividstudio \
  --container-definitions file://container-defs.json \
  --environment \
    "name=NEXT_PUBLIC_API_URL,value=https://api.aividstudio.com" \
    "name=NEXTAUTH_URL,value=https://app.aividstudio.com"
```

---

## 🔐 Security Best Practices

### DO ✅
- ✅ Use strong, random secrets (minimum 32 characters)
- ✅ Rotate secrets every 90 days
- ✅ Use different secrets for dev/staging/prod
- ✅ Store secrets in secure vaults (Vercel, Azure Key Vault, AWS Secrets Manager)
- ✅ Never commit `.env.local` to git
- ✅ Use HTTPS for all URLs in production
- ✅ Restrict database access by IP

### DON'T ❌
- ❌ Commit environment files to git
- ❌ Share secrets via Slack/Email
- ❌ Use weak or predictable secrets
- ❌ Hardcode secrets in code
- ❌ Reuse secrets across environments
- ❌ Log sensitive values

---

## 📱 CI/CD Environment Variables

### GitHub Actions Secrets

Settings → Secrets and Variables → Actions

```
NEXTAUTH_SECRET
DATABASE_URL_PROD
DATABASE_URL_STAGING
REDIS_URL_PROD
REDIS_URL_STAGING
AWS_ACCESS_KEY_ID
AWS_SECRET_ACCESS_KEY
SLACK_WEBHOOK
```

### Azure Pipelines

2. Create Variable Groups:
- `aividstudio-dev`
- `aividstudio-staging`
- `aividstudio-prod`

3. Add variables to each group

### Accessing in Pipeline

#### GitHub Actions
```yaml
env:
  NEXTAUTH_SECRET: ${{ secrets.NEXTAUTH_SECRET }}
```

#### Azure Pipelines
```yaml
variables:
  - group: aividstudio-prod
```

---

## 🧪 Environment Variable Validation

### Check Script

```bash
#!/bin/bash
# scripts/validate-env.sh

required_vars=(
  "NEXTAUTH_URL"
  "NEXTAUTH_SECRET"
  "DATABASE_URL"
  "REDIS_URL"
  "NEXT_PUBLIC_API_URL"
)

missing_vars=()

for var in "${required_vars[@]}"; do
  if [ -z "${!var}" ]; then
    missing_vars+=("$var")
  fi
done

if [ ${#missing_vars[@]} -gt 0 ]; then
  echo "❌ Missing environment variables:"
  printf '%s\n' "${missing_vars[@]}"
  exit 1
else
  echo "✅ All required environment variables are set"
fi
```

### Usage

```bash
chmod +x scripts/validate-env.sh
npm run validate-env
```

---

## 🔄 Updating Environment Variables

### Local Development
```bash
# Edit .env.local
nano .env.local

# Restart dev server
npm run dev
```

### Vercel
```bash
# Via CLI
pnpm dlx vercel env add NEW_VAR
# Enter value
# Select environment

# Or via Dashboard
# Project Settings → Environment Variables → Add
```

### Azure
```bash
az webapp config appsettings set \
  --resource-group aividstudio-prod \
  --name aividstudio-app \
  --settings NEW_VAR=value
```

### AWS ECS
```bash
# Update task definition
aws ecs update-service \
  --cluster aividstudio-prod \
  --service aividstudio-api \
  --task-definition aividstudio:new-version
```

---

## 📊 Environment Matrix

| Variable | Dev | Staging | Prod | Required |
|----------|-----|---------|------|----------|
| NEXTAUTH_URL | localhost:3000 | staging.aividstudio.com | app.aividstudio.com | ✅ |
| NEXTAUTH_SECRET | dev-secret | staging-secret | prod-secret | ✅ |
| DATABASE_URL | local postgres | rds-staging | rds-prod | ✅ |
| REDIS_URL | local redis | elasticache-staging | elasticache-prod | ✅ |
| AWS_S3_BUCKET | dev-bucket | staging-bucket | prod-bucket | ❌ |
| STRIPE_SECRET_KEY | sk_test | sk_test | sk_live | ❌ |
| LOG_LEVEL | debug | info | warn | ❌ |

---

## 🐛 Troubleshooting

### "NEXTAUTH_SECRET not set"
```bash
# Generate and add to .env.local
echo "NEXTAUTH_SECRET=$(openssl rand -base64 32)" >> .env.local
```

### "DATABASE connection refused"
```bash
# Check DATABASE_URL format
echo $DATABASE_URL

# Test connection
psql $DATABASE_URL -c "SELECT 1"
```

### "REDIS connection timeout"
```bash
# Check Redis is running
redis-cli ping

# Check REDIS_URL
redis-cli -u $REDIS_URL ping
```

### "API_URL returns 404"
```bash
# Verify URL is correct
curl $NEXT_PUBLIC_API_URL/health

# Check if API service is running
npm run dev:api
```

---

## 📚 Resource Links

- [Next.js Environment Variables](https://nextjs.org/docs/basic-features/environment-variables)
- [NextAuth.js Configuration](https://next-auth.js.org/getting-started/introduction)
- [Vercel Environment Variables](https://vercel.com/docs/concepts/projects/environment-variables)
- [AWS Secrets Manager](https://aws.amazon.com/secrets-manager/)
- [Azure Key Vault](https://azure.microsoft.com/services/key-vault/)
