# Phase 5 Architecture Overview

**Status:** 🚀 Ready to Implement  
**Date:** April 16, 2026  
**Duration Estimate:** 9-14 hours  

---

## High-Level Flow Diagram

```
USER INTERFACE FLOW:
┌─────────────┐
│   Dashboard │
└──────┬──────┘
       │
       ├──→ [New: Generate Page] ──→ User fills VideoGenerationForm
       │                              │
       │                              └──→ Submits request
       │
       ├──→ [New: Jobs Page] ──→ Monitors all generation jobs
       │                          │
       └──────────────────────────┴──→ Real-time progress via Socket.io


BACKEND FLOW:
┌──────────────┐
│ API Route    │ POST /api/videos/generate
│ [NEW]        │
└──────┬───────┘
       │
       ├──→ Validate input (Zod)
       ├──→ Check credits
       ├──→ Deduct credits (hold)
       ├──→ Create Job record
       │
       └──→ Enqueue with BullMQ
              │
              ├──→ Worker receives job
              │
              └──→ [New: VideoGenerationProcessor]
                  │
                  ├──→ Update to 'processing'
                  ├──→ Mock video generation (progress loop)
                  ├──→ Save video to storage
                  ├──→ Create Video record
                  ├──→ Update to 'completed'
                  │
                  └──→ Emit Socket.io events
                      │
                      └──→ Frontend receives updates in real-time


REAL-TIME UPDATE FLOW:
┌─────────────┐
│   Socket.io │
│   Client    │
└──────▲──────┘
       │
       │ Listens for events:
       │ • job:progress
       │ • job:completed
       │ • job:failed
       │
       └─── [Socket.io Server] ←─── Worker emits events
           [NEW in API]
```

---

## API Contract Summary

### Endpoint 1: Submit Video Generation Request

```http
POST /api/videos/generate
Authorization: Bearer {jwt_token}
Content-Type: application/json

Request:
{
  "title": "My Awesome Video",
  "prompt": "A cinematic journey through the mountains at sunset",
  "duration": 60,
  "style": "cinematic",
  "music": true,
  "subtitles": false
}

Response (200):
{
  "jobId": "550e8400-e29b-41d4-a716-446655440000",
  "status": "queued",
  "createdAt": "2026-04-16T10:30:00Z",
  "estimatedTime": 120
}

Error (402):
{
  "error": "INSUFFICIENT_CREDITS",
  "message": "You need 35 credits, but only have 12",
  "required": 35,
  "available": 12
}
```

---

### Endpoint 2: Get Job Status

```http
GET /api/videos/{jobId}/status
Authorization: Bearer {jwt_token}

Response (200):
{
  "jobId": "550e8400-e29b-41d4-a716-446655440000",
  "status": "processing",
  "progress": 45,
  "estimatedTimeRemaining": 75,
  "updatedAt": "2026-04-16T10:32:30Z"
}

Response (200 - Completed):
{
  "jobId": "550e8400-e29b-41d4-a716-446655440000",
  "status": "completed",
  "progress": 100,
  "videoUrl": "https://storage.example.com/videos/550e8400.mp4",
  "updatedAt": "2026-04-16T10:34:10Z"
}

Response (200 - Failed):
{
  "jobId": "550e8400-e29b-41d4-a716-446655440000",
  "status": "failed",
  "progress": 65,
  "errorMessage": "Failed to render video: memory exceeded",
  "updatedAt": "2026-04-16T10:33:45Z"
}
```

---

### Endpoint 3: Get Active Jobs

```http
GET /api/videos/user/active
Authorization: Bearer {jwt_token}

Response (200):
{
  "jobs": [
    {
      "jobId": "550e8400-e29b-41d4-a716-446655440000",
      "title": "My Awesome Video",
      "status": "processing",
      "progress": 45,
      "createdAt": "2026-04-16T10:30:00Z"
    },
    {
      "jobId": "660e8400-e29b-41d4-a716-446655440001",
      "title": "Quick Promo",
      "status": "queued",
      "progress": 0,
      "createdAt": "2026-04-16T10:31:00Z"
    }
  ]
}
```

---

## Database Schema Updates

```prisma
model Job {
  id String @id @default(cuid())
  userId String
  user User @relation(fields: [userId], references: [id])
  
  // NEW FIELDS FOR PHASE 5:
  title String                          // "My Awesome Video"
  prompt String                         // AI generation prompt
  style String?                         // "cinematic", "casual", "professional"
  duration Int                          // 60 seconds
  subtitle Boolean @default(false)
  musicIncluded Boolean @default(false)
  
  status JobStatus                      // queued, processing, completed, failed
  progress Int @default(0)              // 0-100
  errorMessage String?                  // Error details if failed
  
  // EXISTING FIELDS:
  type JobType
  videoId String?
  video Video? @relation("JobToVideo", fields: [videoId], references: [id])
  input Json
  output Json?
  
  // METADATA:
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  startedAt DateTime?
  completedAt DateTime?
}

model Video {
  id String @id @default(cuid())
  userId String
  user User @relation(fields: [userId], references: [id])
  
  title String
  url String
  duration Int
  
  // NEW FIELDS FOR PHASE 5:
  generationJobId String?               // Link to Job record
  generationJob Job? @relation("JobToVideo", fields: [generationJobId], references: [id])
  style String?
  musicIncluded Boolean @default(false)
  subtitlesIncluded Boolean @default(false)
  
  // EXISTING FIELDS:
  thumbnail String?
  status String
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

---

## Frontend Component Structure

```
Dashboard
├── Sidebar (Updated)
│   ├── Dashboard link
│   ├── [NEW] Generate Video link
│   ├── [NEW] My Jobs link
│   ├── History link
│   └── Settings link
│
├── Pages
│   ├── /dashboard/page.tsx (Enhanced)
│   │   └── [NEW] ActiveJobsList component
│   │
│   ├── [NEW] /dashboard/generate/page.tsx
│   │   └── VideoGenerationForm component
│   │
│   └── [NEW] /dashboard/jobs/page.tsx
│       ├── Job filters
│       ├── Search input
│       └── JobProgressCard (repeated)
│
└── Components
    ├── [NEW] VideoGenerationForm.tsx
    │   ├── Prompt textarea
    │   ├── Title input
    │   ├── Duration slider
    │   ├── Style dropdown
    │   ├── Music/Subtitles checkboxes
    │   ├── Credit cost calculator
    │   └── Submit button
    │
    ├── [NEW] JobProgressCard.tsx
    │   ├── Title + metadata
    │   ├── Progress bar
    │   ├── Status badge
    │   ├── Estimated time
    │   └── Action buttons
    │
    └── [NEW] ActiveJobsList.tsx
        └── Max 3 active jobs displayed
```

---

## Technology Stack Enhancements

### New Libraries (if needed)
- `socket.io-client` - Real-time WebSocket communication
- `socket.io` - Server-side WebSocket for API
- No new database libraries (using existing Prisma)

### Existing Technologies Leveraged
- **BullMQ** - Job queue (already set up in Phase 2)
- **Redis** - Job backing store (already running in Docker)
- **Prisma** - Database ORM (already configured)
- **NextAuth.js** - Authentication (Phase 3)
- **Axios** - HTTP client (frontend)

---

## Credit System Calculation

```
Example: 60-second cinematic video with music and subtitles

Base cost: 10 credits
Duration cost: (60 / 5) * 2 = 24 credits
Music: +5 credits
Subtitles: +3 credits
─────────────────────────
Total: 42 credits
```

**Formula:**
```
totalCredits = 10 + (duration / 5) * 2 + (music ? 5 : 0) + (subtitles ? 3 : 0)
```

---

## Mock Video Generation Simulation

### Typical Timeline for 60-second Video:
```
t=0s:   Job starts, status=processing, progress=0%
t=15s:  progress=25%
t=30s:  progress=50%
t=45s:  progress=75%
t=60s:  progress=90%
t=65s:  Video saved, status=completed, progress=100%
Total:  ~65 seconds of processing time
```

### Mock Implementation Strategy:
```typescript
// Pseudo-code for mock generation
async function generateVideoMock(duration: number, jobId: string) {
  const steps = 20;
  const stepDuration = (duration + 5) / steps;
  
  for (let i = 0; i < steps; i++) {
    // Update progress in database
    progress = Math.floor((i / steps) * 100);
    // Emit WebSocket event
    io.to(`user-${userId}`).emit('job:progress', { progress, jobId });
    // Wait
    await sleep(stepDuration * 100);
  }
  
  // Create placeholder video
  status = 'completed';
  videoUrl = `${storageUrl}/videos/${jobId}.mp4`;
}
```

---

## Real-Time Update Events

### Socket.io Events Flow

```
Client connects → Joins room 'user-{userId}-jobs'

Job submitted → Server emits 'job:queued'
               ↓
Job processing → Server emits 'job:progress' (every 5 seconds)
                ↓
               Client updates progress bar in real-time
               ↓
Job completed → Server emits 'job:completed'
               ↓
Client shows "Video Ready!" and download button

If error → Server emits 'job:failed'
          ↓
          Client shows error message
```

---

## Error Handling Strategy

| Scenario | HTTP Status | Response |
|----------|------------|----------|
| Invalid input (no prompt) | 400 | `{ error: "INVALID_INPUT", message: "..." }` |
| Not authenticated | 401 | `{ error: "UNAUTHORIZED" }` |
| Insufficient credits | 402 | `{ error: "INSUFFICIENT_CREDITS", required: 42, available: 12 }` |
| Rate limited (>5/min) | 429 | `{ error: "RATE_LIMIT_EXCEEDED", retryAfter: 60 }` |
| Job not found | 404 | `{ error: "JOB_NOT_FOUND" }` |
| Internal server error | 500 | `{ error: "INTERNAL_ERROR", message: "..." }` |

---

## Testing Strategy

### Unit Tests
- ✅ Credit calculator logic
- ✅ Validation schemas
- ✅ Service methods (isolated)

### Integration Tests
- ✅ API endpoint functionality
- ✅ Database writes/reads
- ✅ Queue submission and processing
- ✅ WebSocket emissions

### E2E Test Flow
1. Create test user account
2. Submit video generation request
3. Monitor through all status changes
4. Verify video saved correctly
5. Check credits deducted
6. Test error scenarios

---

## Success Criteria for Phase 5

✅ **User can submit video request with valid parameters**  
✅ **Request properly queued and processed**  
✅ **Job status accessible via API**  
✅ **Real-time progress visible to user**  
✅ **Credits correctly calculated and deducted**  
✅ **Mock video generation completes**  
✅ **WebSocket updates received in real-time**  
✅ **Error handling works for all edge cases**  
✅ **Proper TypeScript types throughout**  
✅ **All tests passing**  
✅ **No console errors in browser or server**  

---

## Phase 5 → Phase 6 Transition

After Phase 5 is complete, Phase 6 will:
1. Replace mock video generation with real API calls
2. Integrate with OpenAI API (or other provider)
3. Handle API rate limiting
4. Implement retry logic for failed generations
5. Store generated videos permanently in production storage

The architecture in Phase 5 is designed to make this transition seamless.

---

## Key Decision: Single Provider Pattern

Even though we'll support multiple AI providers later, Phase 5 uses a factory pattern:

```typescript
interface IVideoProvider {
  generate(prompt: string, duration: number, style: string): Promise<string>;
}

class MockVideoProvider implements IVideoProvider {
  // Phase 5
}

class OpenAIProvider implements IVideoProvider {
  // Phase 6
}

// Choose at runtime:
const provider = process.env.VIDEO_PROVIDER === 'openai' 
  ? new OpenAIProvider()
  : new MockVideoProvider();
```

This allows easy switching in Phase 6 without architectural changes.

---

## Deployment Considerations

### Docker Compose (Local Dev)
- PostgreSQL: CRUD operations ✅
- Redis: BullMQ workers ✅
- MinIO: Video storage ✅
- New: Socket.io server in API (over HTTP/WS) ✅

### Production (Phase 11)
- Supabase Postgres: CRUD
- Upstash Redis: Queue  
- Supabase Storage: Videos
- Railway API: WebSocket support
- Vercel Frontend: Socket.io client

All already planned in Phase 2 architecture!

---

## Milestones & Checkpoints

```
📋 Start: Database schema updates
   ↓
🔌 API endpoints (POST /generate, GET /status)
   ↓
🛠️  VideoGenerationService
   ↓
🔄 Worker processor  
   ↓
🎨 Frontend components
   ↓
🪝 Frontend hooks
   ↓
🔔 WebSocket setup
   ↓
✅ Complete Phase 5
```

Expected duration: **2-3 days** with focused development

---

## Notes & Observations

- Mock video generation uses simple sleep-and-progress pattern
- No external API calls in Phase 5 (makes testing faster)
- All database migrations should be tested locally first
- BullMQ infrastructure already in place from Phase 2
- Can reuse existing auth middleware on all new routes
- TypeScript strict mode maintained throughout

