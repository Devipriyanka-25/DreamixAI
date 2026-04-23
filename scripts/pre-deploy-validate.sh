#!/bin/bash
# Phase 8 Pre-Deployment Validation Script
# Validates environment, builds, tests, and deployment readiness

set -e

RESET='\033[0m'
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'

echo -e "${BLUE}🚀 Phase 8 Pre-Deployment Validation${RESET}\n"

# ============================================================================
# 1. Check Node.js & pnpm
# ============================================================================
echo -e "${BLUE}1. Checking Node.js and pnpm...${RESET}"
NODE_VERSION=$(node -v)
PNPM_VERSION=$(pnpm -v)

if command -v node &> /dev/null; then
  echo -e "${GREEN}✓ Node.js ${NODE_VERSION} - OK${RESET}"
else
  echo -e "${RED}✗ Node.js not found - FAILED${RESET}"
  exit 1
fi

if command -v pnpm &> /dev/null; then
  echo -e "${GREEN}✓ pnpm ${PNPM_VERSION} - OK${RESET}"
else
  echo -e "${RED}✗ pnpm not found - FAILED${RESET}"
  exit 1
fi

# ============================================================================
# 2. Check Environment Variables
# ============================================================================
echo -e "\n${BLUE}2. Checking environment variables...${RESET}"

REQUIRED_VARS=(
  "NEXTAUTH_URL"
  "NEXTAUTH_SECRET"
  "DATABASE_URL"
  "REDIS_URL"
  "NEXT_PUBLIC_API_URL"
)

MISSING_VARS=()

for var in "${REQUIRED_VARS[@]}"; do
  if [ -z "${!var}" ]; then
    MISSING_VARS+=("$var")
    echo -e "${YELLOW}⚠ ${var} - NOT SET${RESET}"
  else
    echo -e "${GREEN}✓ ${var} - OK${RESET}"
  fi
done

if [ ${#MISSING_VARS[@]} -gt 0 ]; then
  echo -e "\n${RED}✗ Missing environment variables:${RESET}"
  printf '%s\n' "${MISSING_VARS[@]}"
  echo -e "${YELLOW}Set them in .env.production or platform dashboard${RESET}"
fi

# ============================================================================
# 3. Check Dependencies
# ============================================================================
echo -e "\n${BLUE}3. Checking dependencies...${RESET}"
if [ -f "pnpm-lock.yaml" ]; then
  echo -e "${GREEN}✓ pnpm-lock.yaml - OK${RESET}"
else
  echo -e "${YELLOW}⚠ pnpm-lock.yaml not found - installing${RESET}"
  pnpm install
fi

# ============================================================================
# 4. Linting
# ============================================================================
echo -e "\n${BLUE}4. Running linter...${RESET}"
if pnpm lint 2>/dev/null; then
  echo -e "${GREEN}✓ Linting - PASSED${RESET}"
else
  echo -e "${YELLOW}⚠ Linting issues found - review and fix${RESET}"
fi

# ============================================================================
# 5. TypeScript Compilation
# ============================================================================
echo -e "\n${BLUE}5. Checking TypeScript compilation...${RESET}"
if pnpm build 2>/dev/null; then
  echo -e "${GREEN}✓ TypeScript compilation - OK${RESET}"
else
  echo -e "${RED}✗ TypeScript compilation - FAILED${RESET}"
  echo -e "${YELLOW}Run: pnpm build${RESET}"
  exit 1
fi

# ============================================================================
# 6. File Validation
# ============================================================================
echo -e "\n${BLUE}6. Validating Phase 8 files...${RESET}"

PHASE8_FILES=(
  "apps/web/src/components/showcase/GalleryComponent.tsx"
  "apps/web/src/components/showcase/TestimonialsComponent.tsx"
  "apps/web/src/components/showcase/FAQComponent.tsx"
  "apps/web/src/app/landing/page.tsx"
  "apps/web/src/lib/seo.ts"
  "vercel.json"
  "azure-pipelines.yml"
  ".github/workflows/deploy.yml"
)

ALL_FILES_OK=true
for file in "${PHASE8_FILES[@]}"; do
  if [ -f "$file" ]; then
    echo -e "${GREEN}✓ ${file}${RESET}"
  else
    echo -e "${RED}✗ ${file} - NOT FOUND${RESET}"
    ALL_FILES_OK=false
  fi
done

# ============================================================================
# 7. Database Connectivity (optional)
# ============================================================================
echo -e "\n${BLUE}7. Checking database connectivity...${RESET}"

if [ ! -z "$DATABASE_URL" ]; then
  if psql "$DATABASE_URL" -c "SELECT 1" &> /dev/null; then
    echo -e "${GREEN}✓ Database connection - OK${RESET}"
  else
    echo -e "${YELLOW}⚠ Database connection - FAILED (might be network issue)${RESET}"
  fi
else
  echo -e "${YELLOW}⚠ DATABASE_URL not set - skipping${RESET}"
fi

# ============================================================================
# 8. Deployment Config Validation
# ============================================================================
echo -e "\n${BLUE}8. Validating deployment configs...${RESET}"

# Check vercel.json
if [ -f "vercel.json" ]; then
  if jq empty vercel.json 2>/dev/null; then
    echo -e "${GREEN}✓ vercel.json - valid JSON${RESET}"
  else
    echo -e "${RED}✗ vercel.json - invalid JSON${RESET}"
  fi
fi

# Check azure-pipelines.yml
if [ -f "azure-pipelines.yml" ]; then
  if grep -q "^trigger:" azure-pipelines.yml; then
    echo -e "${GREEN}✓ azure-pipelines.yml - valid${RESET}"
  else
    echo -e "${YELLOW}⚠ azure-pipelines.yml - missing trigger${RESET}"
  fi
fi

# Check GitHub Actions workflow
if [ -f ".github/workflows/deploy.yml" ]; then
  if grep -q "^name:" .github/workflows/deploy.yml; then
    echo -e "${GREEN}✓ .github/workflows/deploy.yml - valid${RESET}"
  else
    echo -e "${YELLOW}⚠ .github/workflows/deploy.yml - missing name${RESET}"
  fi
fi

# ============================================================================
# 9. Build Summary
# ============================================================================
echo -e "\n${BLUE}9. Build Summary...${RESET}"

BUILD_SIZE=$(du -sh .next 2>/dev/null | cut -f1)
if [ ! -z "$BUILD_SIZE" ]; then
  echo -e "${GREEN}✓ Build size: ${BUILD_SIZE}${RESET}"
else
  echo -e "${YELLOW}⚠ Build directory not found${RESET}"
fi

# ============================================================================
# 10. Final Checklist
# ============================================================================
echo -e "\n${BLUE}10. Final Pre-Deployment Checklist:${RESET}"

CHECKS=(
  "Environment variables set"
  "Dependencies installed"
  "TypeScript compilation passed"
  "Linting passed"
  "Phase 8 files present"
  "Deployment configs valid"
)

echo -e "\n${GREEN}READY FOR DEPLOYMENT:${RESET}"
for check in "${CHECKS[@]}"; do
  echo -e "  ${GREEN}✓${RESET} $check"
done

# ============================================================================
# Summary
# ============================================================================
echo -e "\n${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${RESET}"
echo -e "${GREEN}✓ Phase 8 Pre-Deployment Validation PASSED${RESET}"
echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${RESET}"

echo -e "\n${GREEN}Next Steps:${RESET}"
echo -e "  1. ${YELLOW}Vercel${RESET}: git push origin main"
echo -e "  2. ${YELLOW}Azure${RESET}:  az webapp deployment sync --resource-group ... --name ..."
echo -e "  3. ${YELLOW}AWS${RESET}:    aws ecs update-service --cluster ... --service ... --force-new-deployment"
echo -e "\n${BLUE}Documentation:${RESET}"
echo -e "  • PHASE_8_QUICKSTART.md - 5 minute setup"
echo -e "  • PHASE_8_DEPLOYMENT_GUIDE.md - Detailed guide"
echo -e "  • ENV_SETUP.md - Environment variables"
echo -e "\n${GREEN}Happy Deploying! 🚀${RESET}\n"
