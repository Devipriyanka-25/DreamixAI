# Development Setup

## Initial Setup

```bash
# 1. Install pnpm (if not already installed)
npm install -g pnpm@8

# 2. Install dependencies
pnpm install

# 3. Setup environment
cp .env.example .env.local

# 4. Start Docker services
docker-compose up -d

# 5. Setup database
pnpm run db:push
```

## Local Development

### Start all services
```bash
pnpm run dev
```

### Services will be available at:
- Frontend: http://localhost:3000
- API: http://localhost:3001
- MinIO: http://localhost:9001
- Database UI (Prisma Studio): Run `pnpm run db:studio`

### Useful commands:

```bash
# Development
pnpm run dev:web    # Frontend only
pnpm run dev:api    # Backend only
pnpm run dev:worker # Worker only

# Building
pnpm run build      # Build all
pnpm run build:web  # Frontend only

# Database
pnpm run db:migrate # Create migration
pnpm run db:push    # Push schema
pnpm run db:studio  # Open Prisma Studio

# Code quality
pnpm run lint       # Check lint
pnpm run format     # Format code
pnpm run type-check # TypeScript check

# Testing
pnpm run test       # Run tests
```

## Docker Services

### View logs
```bash
docker-compose logs -f postgres    # Database
docker-compose logs -f redis       # Redis
docker-compose logs -f minio       # MinIO
```

### Stop services
```bash
docker-compose down
```

### Reset database
```bash
docker-compose down -v postgres
docker-compose up -d postgres
pnpm run db:push
```

## Database Migrations

### Create migration
```bash
pnpm run db:migrate
# Follow the prompts to name your migration
```

### View migrations
```bash
# Open Prisma Studio
pnpm run db:studio
```

## Debugging

### VSCode Launch Configuration

Add to `.vscode/launch.json`:

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Next.js API",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/node_modules/.bin/next",
      "args": ["dev", "-p", "3001"],
      "cwd": "${workspaceFolder}/apps/api",
      "console": "integratedTerminal"
    }
  ]
}
```

## Environment Variables Guide

See `.env.example` for all variables. Override as needed in `.env.local`:

```bash
# Database - defaults to local Docker Postgres
DATABASE_URL=postgresql://postgres:password@localhost:5432/aividstudio

# Redis - defaults to local Docker Redis
REDIS_URL=redis://localhost:6379

# Storage - defaults to local MinIO
S3_ENDPOINT=http://localhost:9000
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin

# Mock provider - enabled by default for development
ENABLE_MOCK_PROVIDER=true
```

## Common Issues

### Port already in use
```bash
# Find process using port
lsof -i :3000  # Port 3000

# Kill process
kill -9 <PID>
```

### Database connection failed
```bash
# Check if Postgres is running
docker ps | grep postgres

# Start if not running
docker-compose up -d postgres

# Check logs
docker-compose logs postgres
```

### pnpm install issues
```bash
# Clear cache
pnpm store prune

# Reinstall
pnpm install --force
```

Need help? Check the main [README.md](../README.md) or [CONTRIBUTING.md](../CONTRIBUTING.md).
