# PHASE 1: Product Planning & Architecture

## Executive Summary

**AI Video Generation Platform (CodeName: AIVidStudio)** is a full-stack SaaS application enabling users to generate professional AI videos from text prompts, images, or combined inputs. The platform combines a modern Next.js frontend, scalable Node.js backend, PostgreSQL database, Redis queue system, and pluggable AI provider architecture.

---

## 1. Product Vision

### Mission
Democratize professional video creation by enabling anyone to generate cinematic-quality videos from text prompts in minutes, not hours. Target users: content creators, marketers, educators, and social media influencers.

### Success Metrics
- Time to generate video: < 5 minutes (after processing)
- User retention: 40%+ monthly active users
- Revenue: $100k MRR by Year 2
- Platform uptime: 99.9%
- Customer satisfaction: 4.5+ stars

---

## 2. MVP Feature List (Phase 2-7)

### Core Generation
- ✅ Text-to-video generation
- ✅ Image-to-video generation
- ✅ Multiple style presets (cinematic, cartoon, realistic, abstract)
- ✅ Duration control (15s, 30s, 60s)
- ✅ Aspect ratios (16:9, 9:16, 1:1)
- ✅ Resolution options (720p, 1080p)

### User Management
- ✅ Sign up / login / logout
- ✅ Email verification
- ✅ User profile management
- ✅ Session management
- ✅ Basic role system (user, admin)

### Video Management
- ✅ Create generation jobs
- ✅ View job status in real-time
- ✅ Video history / project list
- ✅ Download videos (MP4)
- ✅ Retry failed jobs
- ✅ Delete projects

### Credits System
- ✅ Credit-based pricing model
- ✅ Track credit usage per generation
- ✅ Display credit balance
- ✅ One-time credit purchase via Stripe

### Dashboard
- ✅ User dashboard with stats
- ✅ Recent generations
- ✅ Credit usage insights
- ✅ Settings page

### Admin Features (Skeleton)
- ✅ Basic admin login
- ✅ User list view
- ✅ Job queue monitoring
- ✅ Manual credit adjustment

---

## 3. Advanced Feature List (Phase 8-11)

### Post-MVP Enhancements
- 🔮 Subscription plans (Supporter, Pro, Enterprise)
- 🔮 Batch generation / scheduling
- 🔮 Prompt template library
- 🔮 Video sharing & collaboration
- 🔮 Advanced analytics (usage by user, trending prompts)
- 🔮 Webhook integrations (Zapier, Make.com)
- 🔮 Custom model training
- 🔮 Video editing suite (trimming, effects)
- 🔮 Real-time collaboration
- 🔮 Multi-language support
- 🔮 Payment methods beyond Stripe (PayPal, crypto)
- 🔮 Mobile app (iOS/Android)

---

## 4. User Roles & Permissions Matrix

| Role | Auth | Generation | Download | History | Credits | Billing | Admin Panel | Moderation |
|------|------|-----------|----------|---------|---------|---------|------------|-----------|
| **Guest** | View only | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| **User** | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| **Pro User** | ✅ | ✅ (priority queue) | ✅ | ✅ | ✅ (more) | ✅ | ❌ | ❌ |
| **Admin** | ✅ | ✅ | ✅ | ✅ | Manage | View | ✅ | ✅ |
| **Moderator** | ✅ | ✅ | ✅ | ✅ | View | View | Limited | ✅ |

---

## 5. Recommended System Architecture

### High-Level Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                     CLIENT LAYER                            │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Web Browser (Next.js Frontend + React)              │  │
│  │  - Pages: Home, Signup, Dashboard, Editor, Admin     │  │
│  │  - Components: Video Generator, History, Settings    │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│              API GATEWAY / AUTH LAYER                       │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  NextAuth / Clerk for Authentication                 │  │
│  │  Session middleware, JWT validation                  │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        ▼                     ▼                     ▼
┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│  API ROUTES      │  │ WEBHOOK HANDLER  │  │  ADMIN ROUTES    │
│  - Auth          │  │ - Stripe         │  │  - Users         │
│  - Generation    │  │ - Job updates    │  │  - Jobs          │
│  - Videos        │  │                  │  │  - Analytics     │
│  - Credits       │  │                  │  │  - Moderation    │
│  - Billing       │  │                  │  │                  │
└──────────────────┘  └──────────────────┘  └──────────────────┘
        │                     │                     │
        └─────────────────────┼─────────────────────┘
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                  SERVICE LAYER                              │
│  ┌──────────────────────────────────────────────────────┐  │
│  │ - AuthService        - VideoService                 │  │
│  │ - GenerationService  - StorageService               │  │
│  │ - CreditService      - NotificationService          │  │
│  │ - UserService        - ProvidersService             │  │
│  │ - BillingService     - ModerationService            │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        ▼                     ▼                     ▼
┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│  DATABASE        │  │  MESSAGE QUEUE   │  │  AI PROVIDERS    │
│  PostgreSQL      │  │  Redis + BullMQ  │  │  (Pluggable)     │
│  - Users         │  │  - Generation Q  │  │  - OpenAI        │
│  - Projects      │  │  - Webhook Q     │  │  - Stability AI  │
│  - Videos        │  │  - Email Q       │  │  - Custom API    │
│  - Credits       │  │                  │  │                  │
│  - Audit logs    │  │                  │  │                  │
└──────────────────┘  └──────────────────┘  └──────────────────┘
        │
        └──────► External Services ◄────────┐
                                               │
                ┌──────────────────────────────┼───────────────────┐
                ▼                              ▼                   ▼
            ┌────────────┐              ┌────────────┐      ┌────────────┐
            │   S3/CDN   │              │   Stripe   │      │  SendGrid  │
            │  (Storage) │              │ (Payments) │      │  (Email)   │
            └────────────┘              └────────────┘      └────────────┘
```

### Microservice Consideration
- **MVP**: Monolithic Next.js backend with separate worker service
- **Post-MVP**: Can split into separate NestJS services for generation, billing, admin

---

## 6. Database Schema (PostgreSQL + Prisma)

### Core Models

```
User
├─ id: UUID (PK)
├─ email: String (unique)
├─ password: String (hashed)
├─ name: String
├─ role: ENUM(user, admin, moderator)
├─ avatar_url: String
├─ email_verified: Boolean
├─ credits: Int (current balance)
├─ total_credits_purchased: Int
├─ subscription_plan: ENUM(free, supporter, pro, enterprise)
├─ subscription_status: ENUM(active, cancelled, expired)
├─ subscription_renewed_at: DateTime
├─ created_at: DateTime
├─ updated_at: DateTime
└─ deleted_at: DateTime (soft delete)

Project
├─ id: UUID (PK)
├─ user_id: UUID (FK)
├─ title: String
├─ description: String
├─ created_at: DateTime
├─ updated_at: DateTime
└─ deleted_at: DateTime

Generation
├─ id: UUID (PK)
├─ project_id: UUID (FK)
├─ user_id: UUID (FK)
├─ prompt: String
├─ image_url: String (nullable)
├─ style_preset: ENUM(cinematic, cartoon, realistic, abstract, etc)
├─ duration: ENUM(15s, 30s, 60s)
├─ aspect_ratio: ENUM(16:9, 9:16, 1:1)
├─ resolution: ENUM(720p, 1080p)
├─ status: ENUM(pending, processing, completed, failed)
├─ credits_cost: Int
├─ output_video_url: String (nullable)
├─ error_message: String (nullable)
├─ retry_count: Int (default 0)
├─ max_retries: Int (default 3)
├─ provider: String (ai-provider used)
├─ provider_job_id: String (external provider's job id)
├─ started_at: DateTime
├─ completed_at: DateTime
├─ created_at: DateTime
└─ updated_at: DateTime

Credit
├─ id: UUID (PK)
├─ user_id: UUID (FK)
├─ amount: Int
├─ type: ENUM(purchase, generation, refund, bonus)
├─ related_generation_id: UUID (FK, nullable)
├─ description: String
├─ created_at: DateTime

BillingTransaction
├─ id: UUID (PK)
├─ user_id: UUID (FK)
├─ stripe_payment_id: String (unique)
├─ amount_cents: Int
├─ credits_granted: Int
├─ status: ENUM(pending, completed, failed, refunded)
├─ payment_method: String
├─ created_at: DateTime
└─ updated_at: DateTime

AuditLog
├─ id: UUID (PK)
├─ user_id: UUID (FK, nullable - for system actions)
├─ action: String (e.g., "generation_started", "user_banned")
├─ resource_type: String (e.g., "generation", "user")
├─ resource_id: UUID (nullable)
├─ changes: JSON (delta of what changed)
├─ ip_address: String
├─ user_agent: String
├─ created_at: DateTime

ModerationLog
├─ id: UUID (PK)
├─ generation_id: UUID (FK)
├─ user_id: UUID (FK)
├─ status: ENUM(pending, approved, rejected)
├─ reason: String (why rejected)
├─ banned: Boolean (did this trigger user ban?)
├─ created_at: DateTime
└─ updated_at: DateTime
```

---

## 7. API Endpoints (MVP)

### Authentication Endpoints
```
POST   /api/auth/signup
POST   /api/auth/login
POST   /api/auth/logout
POST   /api/auth/verify-email
POST   /api/auth/forgot-password
POST   /api/auth/reset-password
GET    /api/auth/session
```

### User Endpoints
```
GET    /api/users/profile
PATCH  /api/users/profile
GET    /api/users/credits
GET    /api/users/stats
```

### Generation Endpoints
```
POST   /api/generations
  - body: { prompt, image_url?, style_preset, duration, aspect_ratio, resolution, project_id }
  - returns: { id, status, credits_cost }

GET    /api/generations/:id
  - returns: full generation object with video_url if completed

GET    /api/generations?user_id=...&status=...
  - returns: paginated list of generations

DELETE /api/generations/:id

POST   /api/generations/:id/retry
  - retry a failed generation
```

### Project Endpoints
```
GET    /api/projects
POST   /api/projects
  - body: { title, description }

GET    /api/projects/:id
  - returns: project + all generations

PATCH  /api/projects/:id
DELETE /api/projects/:id
```

### Credit Endpoints
```
GET    /api/credits
  - returns: current balance + transaction history

GET    /api/credits/pricing
  - returns: credit packages available
```

### Billing Endpoints
```
POST   /api/billing/create-checkout
  - body: { package_id, success_url, cancel_url }
  - returns: Stripe session URL

POST   /api/billing/webhook
  - receives: Stripe webhook events

GET    /api/billing/transactions
```

### Admin Endpoints
```
GET    /api/admin/users
  - query: { page, limit, sort, search }

GET    /api/admin/users/:id
PATCH  /api/admin/users/:id
  - body: { credits, role, ban_status }

GET    /api/admin/jobs
  - query: { status, user_id, date_range }

GET    /api/admin/analytics
  - returns: user count, total credits, revenue, etc

GET    /api/admin/moderation-logs

POST   /api/admin/moderation/:generation_id/approve
POST   /api/admin/moderation/:generation_id/reject
```

---

## 8. Folder Structure (Monorepo)

```
ai-video-generation-platform/
├── .github/
│   └── workflows/
│       ├── ci.yml (run tests on PR)
│       ├── deploy.yml (deploy when merged)
│       └── docker.yml (build docker images)
├── apps/
│   ├── web/                          # Next.js Frontend
│   │   ├── public/
│   │   ├── src/
│   │   │   ├── app/                 # Next.js pages (new App Router)
│   │   │   │   ├── layout.tsx
│   │   │   │   ├── page.tsx         # Landing page
│   │   │   │   ├── auth/
│   │   │   │   │   ├── signup/page.tsx
│   │   │   │   │   ├── login/page.tsx
│   │   │   │   │   └── verify/page.tsx
│   │   │   │   ├── dashboard/
│   │   │   │   │   ├── layout.tsx   # Protected layout
│   │   │   │   │   ├── page.tsx     # Main dashboard
│   │   │   │   │   ├── generator/page.tsx
│   │   │   │   │   ├── history/page.tsx
│   │   │   │   │   └── settings/page.tsx
│   │   │   │   ├── pricing/page.tsx
│   │   │   │   ├── admin/
│   │   │   │   │   ├── layout.tsx   # Admin layout
│   │   │   │   │   ├── users/page.tsx
│   │   │   │   │   ├── jobs/page.tsx
│   │   │   │   │   └── analytics/page.tsx
│   │   │   │   └── api/
│   │   │   │       ├── auth/[...nextauth]/route.ts
│   │   │   │       ├── generations/route.ts
│   │   │   │       ├── generations/[id]/route.ts
│   │   │   │       ├── projects/route.ts
│   │   │   │       ├── users/route.ts
│   │   │   │       ├── billing/route.ts
│   │   │   │       ├── webhook/stripe.ts
│   │   │   │       └── admin/route.ts
│   │   │   ├── components/
│   │   │   │   ├── layout/
│   │   │   │   │   ├── Header.tsx
│   │   │   │   │   ├── Sidebar.tsx
│   │   │   │   │   └── Footer.tsx
│   │   │   │   ├── auth/
│   │   │   │   │   ├── LoginForm.tsx
│   │   │   │   │   └── SignupForm.tsx
│   │   │   │   ├── generator/
│   │   │   │   │   ├── PromptInput.tsx
│   │   │   │   │   ├── StylePresets.tsx
│   │   │   │   │   ├── GenerationForm.tsx
│   │   │   │   │   └── GenerationProgress.tsx
│   │   │   │   ├── video/
│   │   │   │   │   ├── VideoCard.tsx
│   │   │   │   │   ├── VideoPlayer.tsx
│   │   │   │   │   └── HistoryList.tsx
│   │   │   │   ├── dashboard/
│   │   │   │   │   ├── StatsCard.tsx
│   │   │   │   │   ├── UsageChart.tsx
│   │   │   │   │   └── RecentVideos.tsx
│   │   │   │   ├── admin/
│   │   │   │   │   ├── UserTable.tsx
│   │   │   │   │   ├── JobMonitor.tsx
│   │   │   │   │   └── AnalyticsPanel.tsx
│   │   │   │   └── ui/
│   │   │   │       ├── Button.tsx (shadcn/ui)
│   │   │   │       ├── Input.tsx
│   │   │   │       ├── Modal.tsx
│   │   │   │       ├── Spinner.tsx
│   │   │   │       ├── Toast.tsx
│   │   │   │       └── ...
│   │   │   ├── hooks/
│   │   │   │   ├── useAuth.ts
│   │   │   │   ├── useGeneration.ts
│   │   │   │   ├── useCredits.ts
│   │   │   │   └── usePolling.ts
│   │   │   ├── lib/
│   │   │   │   ├── api-client.ts   # fetch wrapper
│   │   │   │   ├── auth.ts
│   │   │   │   ├── constants.ts
│   │   │   │   └── utils.ts
│   │   │   ├── styles/
│   │   │   │   └── globals.css     # Tailwind setup
│   │   │   ├── types/              # Shared types (from packages)
│   │   │   └── middleware.ts       # Auth middleware
│   │   ├── .env.local
│   │   ├── tailwind.config.ts
│   │   ├── tsconfig.json
│   │   ├── next.config.js
│   │   └── package.json
│   │
│   └── api/                         # Next.js Backend (or separate NestJS later)
│       ├── src/
│       │   ├── pages/api/           # API Routes
│       │   │   ├── auth/
│       │   │   ├── generations/
│       │   │   ├── users/
│       │   │   ├── projects/
│       │   │   ├── billing/
│       │   │   ├── admin/
│       │   │   └── health.ts
│       │   ├── services/            # Business logic
│       │   │   ├── auth.service.ts
│       │   │   ├── user.service.ts
│       │   │   ├── generation.service.ts
│       │   │   ├── provider.service.ts
│       │   │   ├── credit.service.ts
│       │   │   ├── billing.service.ts
│       │   │   ├── storage.service.ts
│       │   │   ├── moderation.service.ts
│       │   │   └── notification.service.ts
│       │   ├── repositories/        # Database access
│       │   │   ├── user.repository.ts
│       │   │   ├── generation.repository.ts
│       │   │   ├── project.repository.ts
│       │   │   ├── credit.repository.ts
│       │   │   └── audit.repository.ts
│       │   ├── providers/           # AI provider abstraction
│       │   │   ├── types.ts         # Provider interface
│       │   │   ├── mock.provider.ts
│       │   │   ├── openai.provider.ts
│       │   │   ├── stabilityai.provider.ts
│       │   │   └── factory.ts      # Provider factory
│       │   ├── middleware/
│       │   │   ├── auth.middleware.ts
│       │   │   ├── error.middleware.ts
│       │   │   ├── validate.middleware.ts
│       │   │   └── rate-limit.middleware.ts
│       │   ├── validators/          # Zod schemas
│       │   │   ├── generation.schema.ts
│       │   │   ├── auth.schema.ts
│       │   │   └── user.schema.ts
│       │   ├── types/               # DTO & interfaces
│       │   │   ├── index.ts
│       │   │   ├── generation.types.ts
│       │   │   └── ...
│       │   ├── utils/
│       │   │   ├── logger.ts
│       │   │   ├── errors.ts
│       │   │   ├── env.ts
│       │   │   └── helpers.ts
│       │   ├── config/
│       │   │   ├── database.ts
│       │   │   ├── stripe.ts
│       │   │   ├── queue.ts
│       │   │   └── providers.ts
│       │   └── init.ts
│       ├── .env.local
│       ├── prisma/
│       │   └── schema.prisma
│       ├── tsconfig.json
│       └── package.json
│   │
│   └── worker/                      # Job Processing Worker
│       ├── src/
│       │   ├── processors/
│       │   │   ├── generation.processor.ts  # Process generation jobs
│       │   │   ├── webhook.processor.ts
│       │   │   └── email.processor.ts
│       │   ├── services/             # Duplicate of backend services
│       │   ├── providers/
│       │   ├── config/
│       │   ├── utils/
│       │   └── index.ts
│       ├── .env.local
│       ├── tsconfig.json
│       └── package.json
│
├── packages/                        # Shared code
│   ├── types/
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── user.types.ts
│   │   │   ├── generation.types.ts
│   │   │   ├── api.types.ts
│   │   │   └── providers.types.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   ├── ui/                         # Reusable UI components
│   │   ├── src/
│   │   │   ├── components/
│   │   │   └── index.ts
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── utils/
│       ├── src/
│       │   ├── validators.ts
│       │   ├── formatters.ts
│       │   └── helpers.ts
│       ├── package.json
│       └── tsconfig.json
│
├── docker/
│   ├── Dockerfile.web
│   ├── Dockerfile.api
│   ├── Dockerfile.worker
│   └── docker-compose.yml
│
├── docs/
│   ├── PHASE_1_ARCHITECTURE.md      # This file
│   ├── API_DOCUMENTATION.md
│   ├── DATABASE_SCHEMA.md
│   └── DEPLOYMENT.md
│
├── .env.example
├── .gitignore
├── .eslintrc.json
├── .prettierrc
├── tsconfig.json
├── pnpm-workspace.yaml
├── package.json
└── README.md
```

---

## 9. Tech Stack Justification

| Component | Technology | Why |
|-----------|-----------|-----|
| **Frontend Framework** | Next.js 14+ | SSR, static export, API routes, excellent TypeScript support, fast refresh |
| **Language** | TypeScript | Type safety, better IDE experience, catches bugs early |
| **UI Library** | React 18+ | Industry standard, large ecosystem, good performance |
| **Styling** | Tailwind CSS 3+ | Rapid development, consistent design, small bundle size |
| **UI Components** | shadcn/ui | Production-ready, customizable, Radix UI under hood |
| **Backend Framework** | Next.js API Routes (MVP) | Quick start; scalable to NestJS later |
| **Backend Language** | TypeScript | Consistency with frontend, strong typing |
| **Database** | PostgreSQL 14+ | ACID compliance, JSON support, robust, battle-tested |
| **ORM** | Prisma | Excellent DX, type-safe queries, auto-migrations |
| **Auth** | NextAuth.js v4+ | Open source, flexible, no vendor lock-in |
| **Payment** | Stripe | Best-in-class API, excellent documentation, global reach |
| **Job Queue** | BullMQ + Redis | Reliable, pub/sub support, job retry logic built-in |
| **Storage** | MinIO (self-hosted) or S3-compatible | Cost-effective, compatible with AWS S3 API |
| **Validation** | Zod | Runtime validation, TypeScript inference, composable |
| **State Management** | TanStack Query + Zustand | Query caching, real-time updates, minimal boilerplate |
| **Testing** | Jest + Playwright | Jest for unit/integration, Playwright for E2E, both excellent |
| **Logging** | Pino + structured logs | Fast, structured JSON logging, good for cloud |
| **Monitoring** | Sentry | Error tracking, performance monitoring, alerting |
| **Containerization** | Docker | Consistency across environments, easy deployment |
| **CI/CD** | GitHub Actions | Native integration, free for public repos, good parallelization |
| **Deployment** | Vercel (Frontend) + Railway/Render (API) | Vercel for Next.js optimization; Railway/Render for backend |

---

## 10. Risks and Assumptions

### Risks (with mitigation)

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|-----------|
| AI provider outages | High | High | Implement provider fallback logic, queue retries |
| Video processing delays | High | Medium | Queue SLA, async notifications, transparent status |
| Database scaling | Medium | High | Use connection pooling (PgBouncer), read replicas post-MVP |
| Stripe integration issues | Low | High | Comprehensive webhook testing, idempotency keys |
| Long processing times | High | Medium | Set realistic expectations, show estimates in UI |
| Storage costs overrun | Medium | High | Implement video cleanup, compression, configurable retention |
| Security breaches (user data) | Low | Critical | Input validation, SQL injection prevention, OWASP guidelines |
| Chargebacks from users | Medium | Medium | Clear terms, email receipts, dispute handling process |

### Assumptions

1. **Video processing < 5 minutes** for 60-second videos
2. **Users willing to pay** $0.10-3.00 per video based on quality
3. **Initial traffic < 1000 concurrent users**
4. **Single AI provider sufficient** for MVP (can switch later)
5. **Users have stable internet** for uploads/downloads
6. **PostgreSQL performance** sufficient for 100k+ users initially
7. **Email deliverability** via SendGrid/similar is acceptable
8. **Stripe is available** in user's region

---

## 11. Development Roadmap

### Timeline & Phases

```
├─ Phase 1: Planning & Arch (1 week)
│  └─ ✅ CURRENT - Database design, API spec, folder structure
│
├─ Phase 2: Project Setup (1 week)
│  └─ Monorepo init, TypeScript, Tailwind, Prisma, Docker
│
├─ Phase 3: Auth (1 week)
│  └─ NextAuth, signup/login, email verification, profile
│
├─ Phase 4: Dashboard & UI (2 weeks)
│  └─ Landing, pricing, user dashboard, settings skeleton
│
├─ Phase 5: Generation Workflow (2 weeks)
│  └─ Job creation, queueing, status tracking, retry logic
│
├─ Phase 6: Provider Integration (1 week)
│  └─ Mock provider, real provider template, prompt enhancement
│
├─ Phase 7: Storage & Media (1 week)
│  └─ S3 upload, video download, metadata storage
│
├─ Phase 8: Billing & Credits (1.5 weeks)
│  └─ Stripe checkout, credit purchase, usage tracking
│
├─ Phase 9: Admin Panel (1.5 weeks)
│  └─ User management, job monitoring, moderation, analytics
│
├─ Phase 10: Testing & Hardening (2 weeks)
│  └─ Unit tests, E2E tests, security audit, performance tuning
│
└─ Phase 11: Deployment & Production (1 week)
   └─ CI/CD setup, monitoring, docs, runbooks

Total: ~16 weeks (4 months) to production-ready MVP
Post-MVP: Add subscription plans, advanced features, scaling
```

---

## 12. Environment Variables & Configuration

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=random-secret-key
```

### Backend API (.env.local)
```
DATABASE_URL=postgresql://user:password@localhost:5432/video_db
REDIS_URL=redis://localhost:6379
JWT_SECRET=secret
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
S3_ENDPOINT=http://localhost:9000
S3_BUCKET=videos
S3_REGION=us-east-1
S3_ACCESS_KEY=minioadmin
S3_SECRET_KEY=minioadmin
OPENAI_API_KEY=sk-...
SENDGRID_API_KEY=SG...
SENTRY_DSN=https://...
NODE_ENV=development
```

### Worker (.env.local)
```
DATABASE_URL=postgresql://user:password@localhost:5432/video_db
REDIS_URL=redis://localhost:6379
S3_* (same as API)
PROVIDER_* (credentials)
```

---

## 13. Quick Start Commands (Phase 2 onwards)

```bash
# Setup & Install
pnpm install
pnpm run setup:db         # Prisma migrate + seed

# Development
docker-compose up -d      # Start Redis, Postgres, MinIO
pnpm run dev              # Start web (3000), api (3001), worker in parallel

# Testing
pnpm run test             # Jest
pnpm run test:e2e         # Playwright

# Building
pnpm run build            # All apps
pnpm run docker:build     # Build all Docker images

# Deployment
pnpm run deploy:web       # Deploy to Vercel
pnpm run deploy:api       # Deploy to Railway/Render
```

---

## Summary: Phase 1 Deliverables ✅

- ✅ Product vision & mission defined
- ✅ MVP feature list (15 core features)
- ✅ Advanced feature roadmap (12 post-MVP features)
- ✅ User roles matrix with permissions
- ✅ System architecture diagram
- ✅ Complete database schema (7 core models)
- ✅ RESTful API endpoints (30+ routes)
- ✅ Monorepo folder structure (web, api, worker, packages)
- ✅ Tech stack with justification
- ✅ Risk mitigation strategies
- ✅ 16-week development roadmap

---

## ✅ Phase 1 Complete

**What's ready:** Complete blueprint for production-grade AI video generation platform

**Next Phase (Phase 2):** Project initialization
- Initialize monorepo with pnpm workspaces
- Configure TypeScript + ESLint + Prettier
- Setup Tailwind + shadcn/ui
- Setup Prisma + PostgreSQL
- Docker compose for local development
- Base README with team documentation

---

## Questions to Consider Before Phase 2

1. **Hosting preference:** Vercel (web) + Railway (API) + external Postgres?
2. **AI Provider:** Mock API for MVP or integrate real provider (OpenAI, Stability AI)?
3. **Authentication:** NextAuth.js or Clerk (Clerk easier but less control)?
4. **Storage:** MinIO locally for dev, S3 for prod?
5. **Timeline:** Can you commit ~4 months before launch?
6. **Team:** Single developer or team of 3+?

---

**Ready to proceed to Phase 2?**
