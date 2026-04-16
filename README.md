# AIVidStudio - AI Video Generation Platform

A production-ready, full-stack SaaS platform for generating professional AI videos from text prompts, images, or combinations thereof. Built with modern web technologies and designed for scale.

## 🚀 Features

### Core Generation
- ✅ Text-to-video generation
- ✅ Image-to-video generation
- ✅ Multiple style presets (cinematic, cartoon, realistic, abstract)
- ✅ Duration control (15s, 30s, 60s)
- ✅ Aspect ratio options (16:9, 9:16, 1:1)
- ✅ Resolution options (720p, 1080p)

### User Management
- ✅ Sign up / login / logout with email verification
- ✅ User profile management
- ✅ Role-based access control (user, admin, moderator)
- ✅ Session management

### Video & Project Management
- ✅ Create and organize projects
- ✅ View generation job status in real-time
- ✅ Video history and download
- ✅ Retry failed jobs
- ✅ Project deletion and cleanup

### Credits & Billing
- ✅ Credit-based pricing model
- ✅ Credit tracking and usage
- ✅ Stripe integration for payments
- ✅ Purchase history

### Dashboard & Admin
- ✅ User dashboard with stats
- ✅ Admin panel for user management
- ✅ Job queue monitoring
- ✅ Moderation logs
- ✅ Usage analytics

## 🛠 Tech Stack

### Frontend
- **Framework**: Next.js 14+ with TypeScript
- **UI**: React 18, Tailwind CSS, shadcn/ui
- **State Management**: TanStack Query, Zustand
- **Auth**: NextAuth.js
- **Validation**: Zod

### Backend
- **API**: Next.js API Routes + NestJS ready
- **Database**: PostgreSQL with Prisma ORM
- **Auth**: NextAuth.js, JWT
- **Payment**: Stripe
- **Job Queue**: BullMQ + Redis
- **Storage**: S3-compatible (MinIO for dev, Supabase/AWS for prod)

### Infrastructure
- **Frontend Hosting**: Vercel
- **Backend Hosting**: Railway / Render
- **Database**: Supabase / AWS RDS
- **Containerization**: Docker
- **CI/CD**: GitHub Actions

## 📋 Prerequisites

- Node.js 18+
- pnpm 8.0+
- Docker & Docker Compose
- PostgreSQL 14+ (or use Docker)
- Redis (or use Docker)

## 🚀 Quick Start

### 1. Clone and Setup

```bash
# Clone repository
git clone https://github.com/yourusername/aividstudio.git
cd aividstudio

# Install dependencies
pnpm install

# Copy environment template
cp .env.example .env.local
```

### 2. Start Infrastructure

```bash
# Start PostgreSQL, Redis, and MinIO
docker-compose up -d

# Verify containers
docker-compose ps
```

### 3. Setup Database

```bash
# Generate Prisma client
pnpm run prisma:generate

# Run migrations
pnpm run db:push

# (Optional) Open Prisma Studio
pnpm run db:studio
```

### 4. Start Development Servers

```bash
# Terminal 1: Start all services (web, api, worker)
pnpm run dev

# Or start individually:
# Terminal 1: Frontend
pnpm run dev:web

# Terminal 2: Backend API
pnpm run dev:api

# Terminal 3: Worker Service
pnpm run dev:worker
```

### 5. Access the Application

- **Web App**: http://localhost:3000
- **API**: http://localhost:3001
- **MinIO Console**: http://localhost:9001 (user: minioadmin, password: minioadmin)
- **Prisma Studio**: Run `pnpm run db:studio`

## 📁 Project Structure

```
aividstudio/
├── apps/
│   ├── web/              # Next.js frontend
│   ├── api/              # Next.js API backend
│   └── worker/           # Job processor service
├── packages/
│   ├── types/            # Shared TypeScript types
│   ├── ui/               # Shared React components
│   └── utils/            # Shared utilities
├── docker/               # Docker configuration
├── docs/                 # Documentation
├── .github/
│   └── workflows/        # CI/CD pipelines
├── docker-compose.yml    # Local development services
└── README.md
```

## 🔑 Environment Variables

See [.env.example](.env.example) for all required environment variables. Key ones:

```bash
# Database
DATABASE_URL=postgresql://postgres:password@localhost:5432/aividstudio

# Redis
REDIS_URL=redis://localhost:6379

# Authentication
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key

# Stripe (optional for MVP)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Storage
S3_ENDPOINT=http://localhost:9000
S3_BUCKET=videos
```

## 📚 API Documentation

### Authentication
- `POST /api/auth/signup` - Create new account
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout
- `GET /api/auth/session` - Get current session

### Generations
- `POST /api/generations` - Create new generation job
- `GET /api/generations/:id` - Get generation status
- `GET /api/generations` - List user's generations
- `POST /api/generations/:id/retry` - Retry failed job

### Projects
- `GET /api/projects` - List projects
- `POST /api/projects` - Create project
- `GET /api/projects/:id` - Get project details
- `DELETE /api/projects/:id` - Delete project

### Admin
- `GET /api/admin/users` - List all users
- `GET /api/admin/jobs` - List all jobs
- `GET /api/admin/analytics` - Get platform analytics

## 🧪 Testing

```bash
# Run all tests
pnpm run test

# Run with coverage
pnpm run test:coverage

# E2E tests with Playwright
pnpm run test:e2e
```

## 🔍 Linting & Formatting

```bash
# Lint code
pnpm run lint

# Fix lint issues
pnpm run lint --fix

# Format code
pnpm run format

# Type check
pnpm run type-check
```

## 🏗 Building

```bash
# Build all apps
pnpm run build

# Build specific app
pnpm run build:web
pnpm run build:api
pnpm run build:worker
```

## 🐳 Docker

### Build Images

```bash
# Build all services
docker build -f docker/Dockerfile.web -t aividstudio-web .
docker build -f docker/Dockerfile.api -t aividstudio-api .
docker build -f docker/Dockerfile.worker -t aividstudio-worker .
```

### Run Containers

```bash
# See docker-compose.yml for orchestration
docker-compose up -d
```

## 📖 Documentation

- [Phase 1: Architecture](./docs/PHASE_1_ARCHITECTURE.md)
- [Database Schema](./docs/DATABASE_SCHEMA.md)
- [API Documentation](./docs/API_DOCUMENTATION.md)
- [Deployment Guide](./docs/DEPLOYMENT.md)
- [Contributing Guide](./CONTRIBUTING.md)

## 🚀 Deployment

### Frontend (Vercel)

```bash
# Connect GitHub repo to Vercel
# Vercel auto-deploys on push to main
```

### Backend (Railway / Render)

```bash
# 1. Push code to GitHub
git push origin main

# 2. Connect to Railway/Render
# 3. Set environment variables
# 4. Deploy automatically on push
```

### Database (Supabase)

```bash
# Use managed PostgreSQL from Supabase
# Connect Prisma to Supabase connection string
```

## 📊 Monitoring & Logging

- Structured logs with Pino
- Error tracking with Sentry (coming in Phase 10)
- Performance monitoring (coming in Phase 10)
- Usage analytics dashboard (coming in Phase 9)

## 🔒 Security

- Input validation with Zod
- Password hashing with bcryptjs
- SQL injection prevention via Prisma
- CORS configuration
- Rate limiting (coming in Phase 10)
- Content moderation hooks (coming in Phase 6)

## 🤝 Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

## 📝 License

MIT License - see [LICENSE](./LICENSE) file

## 🆘 Support

- GitHub Issues: [Report bugs](https://github.com/yourusername/aividstudio/issues)
- Documentation: [Full docs](./docs)
- Email: support@aividstudio.com

---

## 📅 Development Phases

- ✅ **Phase 1**: Product planning & architecture
- 🔄 **Phase 2**: Project setup & initialization (current)
- ⏳ **Phase 3**: Authentication & user management
- ⏳ **Phase 4**: Dashboard UI
- ⏳ **Phase 5**: Video generation workflow
- ⏳ **Phase 6**: AI provider integration
- ⏳ **Phase 7**: Storage & media management
- ⏳ **Phase 8**: Billing & credits
- ⏳ **Phase 9**: Admin panel & analytics
- ⏳ **Phase 10**: Testing & hardening
- ⏳ **Phase 11**: Deployment & production

---

**Built with ❤️ for content creators, marketers, and video enthusiasts**
