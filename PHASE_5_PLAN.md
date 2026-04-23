# Phase 5: Video Generation Workflow

**Status:** 🚀 Ready to Begin  
**Date:** April 16, 2026  
**Previous Phase:** Phase 4 - Dashboard UI ✅ Complete  
**Completion Target:** 500+ lines of new code

---

## Objective

Implement the core video generation workflow, allowing users to:
1. Submit video generation requests with prompts and parameters
2. Track job status in real-time
3. Receive notifications when videos are ready
4. Download/manage generated videos

---

## Phase 5 Deliverables

### 1. Backend API Endpoints (3 new endpoints)

#### Route: `POST /api/videos/generate`
**Purpose:** Accept video generation request  
**Authentication:** Required (JWT)  
**Request Body:**
```typescript
{
  title: string;          // Video title
  prompt: string;         // AI generation prompt
  duration: number;       // Video length in seconds (5-180)
  style: string;          // Visual style (cinematic, casual, professional)
  music: boolean;         // Include background music
  subtitles: boolean;     // Auto-generate subtitles
}
```

**Response:**
```typescript
{
  jobId: string;
  status: 'queued';
  createdAt: string;
  estimatedTime: number;  // seconds
}
```

**Error Cases:**
- 400: Invalid parameters
- 401: Unauthorized
- 402: Insufficient credits
- 429: Rate limited

---

#### Route: `GET /api/videos/:jobId/status`
**Purpose:** Get real-time job status  
**Authentication:** Required  
**Response:**
```typescript
{
  jobId: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  progress: number;       // 0-100
  videoUrl?: string;      // Set when completed
  errorMessage?: string;  // If failed
  updatedAt: string;
}
```

---

#### Route: `GET /api/videos/user/active`
**Purpose:** Get user's active generation jobs  
**Authentication:** Required  
**Response:**
```typescript
{
  jobs: Array<{
    jobId: string;
    title: string;
    status: string;
    progress: number;
    createdAt: string;
  }>;
}
```

---

### 2. Database Schema Updates

#### Update `Job` Model in `prisma/schema.prisma`
- Add fields: `prompt`, `style`, `duration`, `subtitles`, `musicIncluded`
- Add `progress` field (0-100)
- Add `errorMessage` for failed jobs

#### Update `Video` Model
- Add `generationJobId` relationship
- Add metadata: `style`, `duration`, `musicIncluded`, `subtitlesIncluded`

---

### 3. Frontend Components & Pages

#### Component: `VideoGenerationForm.tsx` (NEW)
**Location:** `components/dashboard/VideoGenerationForm.tsx`  
**Features:**
- Text input for AI prompt (placeholder suggestions)
- Title input field
- Duration slider (5-180 seconds)
- Style selector dropdown (cinematic, casual, professional)
- Checkboxes for music and subtitles
- Credit cost calculator (real-time)
- Submit button with loading state
- Validation feedback

**Props:**
```typescript
interface VideoGenerationFormProps {
  onSubmit: (data: GenerationRequest) => void;
  creditBalance: number;
  isLoading: boolean;
}
```

---

#### Component: `JobProgressCard.tsx` (NEW)
**Location:** `components/dashboard/JobProgressCard.tsx`  
**Features:**
- Job title display
- Visual progress bar (0-100%)
- Status badge (queued/processing/completed/failed)
- Estimated time remaining
- Cancel button (if queued)
- View/Download button (if completed)

---

#### Page: `app/dashboard/generate/page.tsx` (NEW)
**Features:**
- Page title: "Generate New Video"
- VideoGenerationForm component
- Instructions/tutorial
- Recent generations widget
- Tip section about optimization

---

#### Page: `app/dashboard/jobs/page.tsx` (NEW)
**Features:**
- List all user's generation jobs
- Filter by status (all/queued/processing/completed/failed)
- Search by title
- Pagination (9 per page)
- Sort by date (newest first)
- Quick actions (view, download, retry, delete)

---

### 4. Worker Service Enhancement

#### New Worker Processor: `generateVideo.processor.ts`
**Location:** `apps/worker/src/processors/generateVideo.processor.ts`  
**Responsibilities:**
- Receive video generation job from queue
- Update job status to 'processing'
- Simulate video generation (Phase 5) / Call AI provider (Phase 6)
- Update progress every 5-10 seconds
- Save generated video to storage
- Update `Video` and `Job` models on completion
- Handle failures gracefully

**Pseudo-code:**
```typescript
export async function generateVideoProcessor(job: Job) {
  // 1. Get job details from database
  // 2. Update status to 'processing'
  // 3. Simulate/run video generation (~90% of duration)
  // 4. Update progress in 10% increments
  // 5. Check credit balance
  // 6. Save video (MinIO or Supabase Storage)
  // 7. Create Video record
  // 8. Update Job status to 'completed'
  // 9. Emit notification
}
```

---

### 5. Socket.io Implementation (Real-time Updates)

#### WebSocket Event: `job:progress`
**Server → Client:**
```typescript
{
  jobId: string;
  progress: number;
  status: string;
  estimatedTimeRemaining: number;
}
```

---

#### WebSocket Event: `job:completed`
**Server → Client:**
```typescript
{
  jobId: string;
  videoId: string;
  videoUrl: string;
  title: string;
}
```

---

### 6. Service Layer Enhancement

#### New Service: `VideoGenerationService`
**Location:** `apps/api/src/services/videoGeneration.service.ts`  
**Methods:**
- `submitGenerationRequest()` - Validate and queue job
- `getJobStatus()` - Retrieve job status with real-time data
- `getUserActiveJobs()` - Get user's running jobs
- `cancelJob()` - Abort queued job
- `estimateCreditsRequired()` - Calculate credit cost based on parameters

---

### 7. Middleware & Utilities

#### Middleware: `videoGenerationRateLimiter.ts`
- Limit: 5 submissions per minute per user
- Prevent queue spam

---

#### Utility: `creditCalculator.ts`
- Base cost: 10 credits
- Duration multiplier: `credits += (duration / 5) * 2`
- Music: +5 credits
- Subtitles: +3 credits
- High quality: +10 credits

---

### 8. Frontend Hooks

#### Hook: `useVideoGeneration.ts` (NEW)
**Location:** `apps/web/src/hooks/useVideoGeneration.ts`  
**Features:**
- Submit generation request
- Poll job status
- Real-time progress updates (WebSocket)
- Error handling

---

## Implementation Steps

### Step 1: Update Database Schema
1. Update `prisma/schema.prisma` with new Job/Video fields
2. Create migration: `pnpm db:migrate`
3. Generate Prisma client: `pnpm db:generate`

### Step 2: Backend API Endpoints
1. Create `VideoGenerationService`
2. Create API routes in `apps/api/src/pages/api/videos/`
3. Add authentication middleware
4. Implement error handling

### Step 3: Worker Enhancement
1. Create `generateVideo.processor.ts`
2. Register processor with BullMQ
3. Implement mock video generation (Phase 5)
4. Add error recovery

### Step 4: Frontend Components
1. Create `VideoGenerationForm.tsx`
2. Create `JobProgressCard.tsx`
3. Create `/dashboard/generate` page
4. Create `/dashboard/jobs` page

### Step 5: Real-time Updates
1. Set up Socket.io server in API
2. Implement client-side WebSocket connection
3. Create event listeners for job updates

### Step 6: UX Enhancements
1. Add toast notifications
2. Add success/error messages
3. Add loading states
4. Add empty states

---

## Testing Checklist

- [ ] Submit video generation request with valid parameters
- [ ] Verify credits are deducted
- [ ] Check job appears in active jobs list
- [ ] Monitor progress updates in real-time
- [ ] Verify job completion and video availability
- [ ] Test error handling (insufficient credits, invalid input)
- [ ] Test cancel functionality
- [ ] Verify WebSocket updates work
- [ ] Test duplicate submission prevention
- [ ] Verify job history is saved

---

## Estimated Effort

- **Backend APIs:** 2-3 hours
- **Database Updates:** 30 minutes
- **Worker Enhancement:** 2-3 hours
- **Frontend Components:** 2-3 hours
- **Real-time Updates:** 1-2 hours
- **Testing & Refinement:** 1-2 hours

**Total:** 9-14 hours (1-2 days of focused development)

---

## Success Criteria

✅ Users can submit video generation requests  
✅ Jobs are queued and processed in order  
✅ Real-time progress updates visible to user  
✅ Video available for download upon completion  
✅ Credit system properly deducts costs  
✅ Error handling and recovery in place  
✅ All tests pass  
✅ No console errors  

---

## Next Phase Preview

**Phase 6: AI Provider Integration**
- Replace mock video generation with real API calls
- Integrate with OpenAI, Stability AI, or custom provider
- Handle AI API rate limiting
- Implement fallback/retry logic

---

## Notes

- Phase 5 uses **mock video generation** to test complete workflow
- Phase 6 will integrate real AI providers
- Architecture supports easy provider switching
- All timestamps use ISO 8601 format
- All IDs use UUIDv4 format (via Prisma defaults)
