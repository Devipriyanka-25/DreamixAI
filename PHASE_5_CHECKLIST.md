# Phase 5 Implementation Checklist

**Status:** 🚀 Starting  
**Week:** April 16-22, 2026  
**Developer:** Single Dev  

---

## 📋 Database Schema Updates

### Prisma Schema Changes
- [ ] Add `progress: Int` (0-100) to `Job` model
- [ ] Add `prompt: String` to `Job` model
- [ ] Add `style: String?` to `Job` model (cinematic, casual, professional)
- [ ] Add `duration: Int` to `Job` model
- [ ] Add `subtitles: Boolean` to `Job` model
- [ ] Add `musicIncluded: Boolean` to `Job` model
- [ ] Add `errorMessage: String?` to `Job` model
- [ ] Add `generationJobId: String?` to `Video` model
- [ ] Add relation from `Video` to `Job`
- [ ] Create migration file
- [ ] Generate Prisma client
- [ ] Test schema locally

---

## 🔌 Backend API Routes

### File: `apps/api/src/pages/api/videos/generate.ts`
- [ ] Create POST endpoint
- [ ] Add authentication middleware
- [ ] Validate request body (zod schema)
- [ ] Check user credit balance
- [ ] Deduct initial credits (hold)
- [ ] Create Job record in database
- [ ] Enqueue job with BullMQ
- [ ] Return jobId and estimatedTime
- [ ] Add error responses (400, 401, 402, 429)
- [ ] Add rate limiting

### File: `apps/api/src/pages/api/videos/[jobId]/status.ts`
- [ ] Create GET endpoint
- [ ] Add authentication middleware
- [ ] Verify user owns job
- [ ] Return job status with progress
- [ ] Return video URL if completed
- [ ] Handle job not found (404)

### File: `apps/api/src/pages/api/videos/user/active.ts`
- [ ] Create GET endpoint
- [ ] Add authentication middleware
- [ ] Fetch user's active jobs (status: queued/processing)
- [ ] Return array with job details
- [ ] Sort by most recent first

---

## 🛠️ Service Layer

### File: `apps/api/src/services/videoGeneration.service.ts` (NEW)
- [ ] Create `VideoGenerationService` class
- [ ] Implement `submitGenerationRequest()` method
- [ ] Implement `getJobStatus()` method
- [ ] Implement `getUserActiveJobs()` method
- [ ] Implement `cancelJob()` method
- [ ] Implement `estimateCreditsRequired()` method
- [ ] Add TypeScript interfaces
- [ ] Add comprehensive error handling
- [ ] Add logging

### File: `apps/api/src/validators/videoGeneration.schema.ts` (NEW)
- [ ] Create Zod schema for video generation request
- [ ] Add validation for prompt (min/max length)
- [ ] Add validation for duration (5-180)
- [ ] Add validation for style enum
- [ ] Add validation for boolean fields

### File: `apps/api/src/utils/creditCalculator.ts` (NEW)
- [ ] Implement `calculateCreditsRequired()` function
- [ ] Base cost: 10 credits
- [ ] Duration multiplier
- [ ] Music: +5 credits
- [ ] Subtitles: +3 credits
- [ ] Add unit tests

---

## 🔄 Worker/Queue Processing

### File: `apps/worker/src/processors/generateVideo.processor.ts` (NEW)
- [ ] Create exports for processor function
- [ ] Get job details from database
- [ ] Update job status to 'processing'
- [ ] Initialize progress at 0%
- [ ] Implement mock video generation (10-30 second loop)
- [ ] Update progress every 5 seconds
- [ ] Simulate success/occasional failure
- [ ] Save mock video to storage (or placeholder)
- [ ] Create Video record in database
- [ ] Deduct full credits
- [ ] Update job status to 'completed'
- [ ] Handle errors and update job status
- [ ] Emit completion event

### File: `apps/worker/src/index.ts`
- [ ] Register `generateVideo` processor
- [ ] Add error handling for processor crashes
- [ ] Add logging for all events

---

## 🎨 Frontend Components

### File: `apps/web/src/components/dashboard/VideoGenerationForm.tsx` (NEW)
- [ ] Create React component
- [ ] Add prompt textarea (min 10, max 500 chars)
- [ ] Add title input field
- [ ] Add duration slider (5-180)
- [ ] Add style dropdown (cinematic, casual, professional)
- [ ] Add music checkbox
- [ ] Add subtitles checkbox
- [ ] Add real-time credit cost calculator
- [ ] Add form validation
- [ ] Add error message display
- [ ] Add loading state to submit button
- [ ] Add TypeScript interfaces
- [ ] Add success/error toast notifications

### File: `apps/web/src/components/dashboard/JobProgressCard.tsx` (NEW)
- [ ] Create React component
- [ ] Display job title
- [ ] Add visual progress bar (0-100%)
- [ ] Add status badge with color coding
- [ ] Display estimated time remaining
- [ ] Add cancel button (for queued jobs)
- [ ] Add view/download button (for completed jobs)
- [ ] Add retry button (for failed jobs)
- [ ] Show error message if failed
- [ ] Real-time updates via props

### File: `apps/web/src/components/dashboard/ActiveJobsList.tsx` (NEW)
- [ ] Create component showing user's active jobs
- [ ] Display up to 3 active jobs
- [ ] Use `JobProgressCard` component for each
- [ ] Add "View All" link to jobs page
- [ ] Empty state if no active jobs

---

## 📄 Frontend Pages

### File: `apps/web/src/app/dashboard/generate/page.tsx` (NEW)
- [ ] Create page layout
- [ ] Add page title and description
- [ ] Include `VideoGenerationForm` component
- [ ] Add instructions/tips sidebar
- [ ] Show recent generations
- [ ] Show credit balance at top
- [ ] Add back/home button

### File: `apps/web/src/app/dashboard/jobs/page.tsx` (NEW)
- [ ] Create page layout
- [ ] Add job list with pagination (9 per page)
- [ ] Add status filter tabs (all, queued, processing, completed, failed)
- [ ] Add search by title
- [ ] Add sort options
- [ ] Use `JobProgressCard` for each job
- [ ] Add empty state
- [ ] Add quick actions per job (download, retry, delete)

---

## 🪝 Frontend Hooks

### File: `apps/web/src/hooks/useVideoGeneration.ts` (NEW)
- [ ] Create `useVideoGeneration()` hook
- [ ] Add `submitRequest()` function
- [ ] Add polling for job status
- [ ] Add WebSocket connection for real-time updates
- [ ] Handle connection errors
- [ ] Cancel polling on unmount
- [ ] Return `{ loading, progress, status, videoUrl, error }`

---

## 🔔 Real-time Updates (Socket.io)

### File: `apps/api/src/lib/socket.ts` (NEW or Enhanced)
- [ ] Set up Socket.io server in API
- [ ] Configure CORS
- [ ] Add authentication middleware
- [ ] Create room structure: `user-{userId}-jobs`

### Events to Emit
- [ ] `job:queued` - Job added to queue
- [ ] `job:processing` - Job started
- [ ] `job:progress` - Progress updated
- [ ] `job:completed` - Job finished successfully
- [ ] `job:failed` - Job failed

### Frontend Socket Connection
- [ ] Connect to Socket.io on dashboard mount
- [ ] Join user-specific room
- [ ] Listen for job events
- [ ] Update UI in real-time
- [ ] Disconnect on unmount

---

## 🧪 Testing

### Unit Tests
- [ ] Test `creditCalculator.ts`
- [ ] Test `VideoGenerationService` methods
- [ ] Test Zod validation schemas
- [ ] Mock database and queue operations

### Integration Tests
- [ ] Test full video generation flow (submit → process → complete)
- [ ] Test error handling (insufficient credits, invalid input)
- [ ] Test concurrent job processing
- [ ] Test job cancellation

### E2E Tests (Manual)
- [ ] Submit video generation request
- [ ] Monitor progress in real-time
- [ ] Download completed video
- [ ] Filter and search jobs
- [ ] Verify credits deducted correctly
- [ ] Test error scenarios
- [ ] Test WebSocket connection

---

## 🐛 Debugging & Fixes

- [ ] Check database migrations ran successfully
- [ ] Verify Worker job processor registered
- [ ] Test Queue connectivity (Redis)
- [ ] Check Socket.io connection in browser dev tools
- [ ] Verify API routes respond correctly
- [ ] Check frontend makes correct API calls
- [ ] Validate error messages display properly
- [ ] Test on mobile/tablet responsiveness

---

## 📱 Dashboard Navigation Updates

### File: `apps/web/src/components/dashboard/Sidebar.tsx`
- [ ] Add "Generate Video" link → `/dashboard/generate`
- [ ] Add "My Jobs" link → `/dashboard/jobs`
- [ ] Add icon for each new menu item
- [ ] Highlight active route

---

## 🚀 Deployment Checklist

- [ ] All tests pass
- [ ] No console errors
- [ ] Environment variables set correctly
- [ ] Database schema in sync
- [ ] Worker service running
- [ ] Socket.io server accessible
- [ ] Rate limiter working
- [ ] Error handling tested
- [ ] Documentation updated
- [ ] Git commits organized

---

## 📊 Progress Tracking

### Completed
- [ ] Phase 5 Plan created

### In Progress
- (To be updated as work starts)

### Not Started
- Database schema updates
- API endpoints
- Service layer
- Worker processor
- Frontend components
- Pages
- Hooks
- WebSocket setup
- Testing

---

## 🎯 Success Metrics

- ✅ Video generation request submitted successfully
- ✅ Job queued and shows in active jobs
- ✅ Progress updates visible in real-time
- ✅ Video ready for download after completion
- ✅ Credits properly deducted
- ✅ Error handling works for edge cases
- ✅ All frontend components render without errors
- ✅ WebSocket updates function correctly

---

## 📝 Notes

- Use mock data for video generation in Phase 5
- Keep track of time spent on each component
- Commit frequently with descriptive messages
- Update tests as you write code
- Keep TypeScript types strict

---

## 🔗 Related Documents

- [PHASE_5_PLAN.md](./PHASE_5_PLAN.md) - Detailed Phase 5 architecture
- [PROJECT_STATUS.md](./PROJECT_STATUS.md) - Overall project status
- [PHASE_4_SUMMARY.md](./PHASE_4_SUMMARY.md) - Phase 4 completion summary
