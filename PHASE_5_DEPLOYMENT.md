# Phase 5 Deployment & Testing Guide

**Created:** April 16, 2026  
**Status:** Ready for Deployment  
**Estimated Time to Full Phase 5:** 1-2 hours  

---

## 🚀 Quick Start: Get Phase 5 Running

### Step 1: Database Migration (15 min)

```bash
# Navigate to API directory
cd apps/api

# Create and apply migration
pnpm prisma migrate dev --name add_video_generation_phase5

# Generate Prisma client
pnpm prisma generate

# View database schema (optional)
pnpm prisma studio
```

**What this does:**
- Creates migration files in `prisma/migrations/`
- Applies schema changes to PostgreSQL
- Updates Prisma client types
- Opens Prisma Studio for inspection

**Expected Output:**
```
✔ Your database is now in sync with your schema.
✨ Generated Prisma Client
```

---

### Step 2: Start Services

**Terminal 1: Docker Containers**
```bash
# From project root
docker-compose up -d

# Verify containers
docker-compose ps

# Should show: postgres, redis, minio (all "Up")
```

**Terminal 2: Development Server**
```bash
# From project root
pnpm run dev

# You should see:
# ✓ apps/api ready - http://localhost:3001
# ✓ apps/web ready - http://localhost:3000  
```

**Terminal 3: Worker Service**
```bash
# From project root (in separate terminal)
cd apps/worker
pnpm run dev

# You should see:
# Starting AIVidStudio Worker...
# Worker connected to Redis: localhost:6379
# Worker is ready and listening for jobs...
```

---

### Step 3: Test the System

#### Test 1: Check Database
```bash
# Open Prisma Studio
cd apps/api
pnpm prisma studio

# Visit http://localhost:5555
# You should see the new Job model listed
```

#### Test 2: Create Test User (if needed)
```bash
# Login at http://localhost:3000
# Or use test credentials if available:
# Email: test@example.com
# Password: TestPassword123
```

#### Test 3: Test API Direct Submission
```bash
# Get JWT token from browser dev tools
# Application → Cookies → next-auth.session-token

# Replace TOKEN and USER_ID in commands below

# Submit video generation
curl -X POST http://localhost:3000/api/videos/generate \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "My Test Video",
    "prompt": "A serene forest landscape with birds singing",
    "duration": 30,
    "style": "cinematic",
    "music": true,
    "subtitles": false
  }'

# Response should be:
# {
#   "jobId": "xxxxx",
#   "status": "queued",
#   "estimatedTime": 45,
#   "creditsRequired": 32
# }
```

#### Test 4: Check Job Status
```bash
# Using jobId from previous response
curl http://localhost:3000/api/videos/JOB_ID/status \
  -H "Authorization: Bearer TOKEN"

# Response shows progress
# {
#   "jobId": "xxxxx",
#   "status": "processing",
#   "progress": 45,
#   "updatedAt": "2026-04-16T..."
# }
```

#### Test 5: Frontend Testing
1. Open browser: https://localhost:3000
2. Login with test account
3. Click "🎬 Generate Video" in sidebar
4. Fill out form:
   - Title: "My Video"
   - Prompt: "Generate a beautiful sunset"
   - Duration: 30s
   - Style: Cinematic
   - Enable music
5. Click "🎬 Generate Video" button
6. Watch credits deduct
7. Redirect to jobs page
8. See progress update in real-time
9. Monitor worker logs for processing

---

## 🧪 Testing Scenarios

### Scenario 1: Successful Generation
**Expected Flow:**
1. User submits form ✓
2. Credits deducted ✓
3. Job appears in list (0% queued) ✓
4. Worker picks up job ✓
5. Progress bar updates (20%, 40%, 60%, 80%, 100%) ✓
6. Video record created ✓
7. Download button appears ✓

**Check These:**
```bash
# Terminal watching worker
# Should see:
# ✅ Job abc123 completed successfully
# ✅ Video created: vid_123
# ✅ Job abc123 completed successfully

# Database should have:
# - Job record with status=completed, progress=100
# - Video record with generationJobId set
# - Credit transaction recorded
```

### Scenario 2: Insufficient Credits
**Expected:**
- Form shows "Insufficient credits" message
- Button disabled
- No submission

**Test:**
1. Use account with < 32 credits
2. Try to generate 60s video with music
3. Should see error message

### Scenario 3: Invalid Input
**Expected:**
- Form validation prevents submission
- Error messages shown

**Test:**
1. Leave prompt empty
2. Try to submit
3. Should see "Prompt must be at least 10 characters"

### Scenario 4: Rate Limiting
**Expected:**
- Can submit 5 requests per minute
- 6th request gets 429 error

**Test:**
1. Submit 5 quick requests
2. 6th should fail with rate limit error

---

## 🔍 Debugging Checklist

### Database Issues
```bash
# Check database connection
pnpm prisma db execute --stdin <<EOF
SELECT NOW();
EOF

# Check if Job table exists
pnpm prisma studio
# Look for "Job" model listed

# View recent data
pnpm prisma db execute --stdin <<EOF
SELECT * FROM "Job" ORDER BY "createdAt" DESC LIMIT 5;
EOF
```

### Queue Issues
```bash
# Check Redis connection
docker exec -it redis redis-cli PING
# Should return: PONG

# Check queue length
docker exec -it redis redis-cli LLEN bull:video-generation:
```

### Worker Issues
```bash
# Check worker logs
# Terminal should show connection confirmation and job pickup

# Manual queue test (in Node REPL)
const { videoQueue } = require('./lib/queue');
await videoQueue.add('test', { test: true });
# Should return: Job created with ID
```

### API Issues
```bash
# Check API logs
# Device tools network tab should show 200 responses

# Manual test
curl -v http://localhost:3000/api/videos/generate

# Should NOT show ECONNREFUSED or ENOTFOUND
```

---

## 📊 Monitoring Phase 5

### Real-time Logs

**API Logs:**
```bash
# In Terminal 2, look for:
[API] /api/videos/generate
[API] Job submitted: abc123
[API] Credits deducted: 32
```

**Worker Logs:**
```bash
# In Terminal 3, look for:
Starting video generation job abc123
📹 Job abc123 now processing: My Video
Job abc123 progress: 25%
Job abc123 progress: 50%
...
✅ Job abc123 completed successfully
```

### Database Inspection

```bash
# View all jobs
pnpm prisma studio
# Navigate to Job model
# See entries with status progression

# Count by status
pnpm prisma db execute --stdin <<EOF
SELECT status, COUNT(*) FROM "Job" GROUP BY status;
EOF
```

### Performance Metrics

```bash
# How long does generation take?
# Should be roughly: duration * 1.5 (e.g., 30s video = 45s processing)

# How many jobs processed?
pnpm prisma db execute --stdin <<EOF
SELECT COUNT(*) FROM "Job" WHERE status = 'completed';
EOF
```

---

## 🚨 Common Issues & Solutions

### Issue: "ECONNREFUSED" (Redis)
**Cause:** Redis container not running
**Fix:**
```bash
docker-compose ps
docker-compose up -d redis
```

### Issue: "No database connection"
**Cause:** PostgreSQL not running or DATABASE_URL wrong
**Fix:**
```bash
docker-compose up -d postgres
# Check DATABASE_URL in .env
```

### Issue: "Queue worker not processing jobs"
**Cause:** Worker not running or not connected to Redis
**Fix:**
```bash
# Terminal 3 should show "Worker is ready"
# If not: restart with `pnpm run dev` from apps/worker
```

### Issue: "TypeScript errors"
**Cause:** Type conflicts or missing types
**Fix:**
```bash
cd apps/api
pnpm prisma generate
pnpm tsc --noEmit
```

### Issue: "Form not submitting"
**Cause:** API endpoint not responding
**Fix:**
```bash
# Check Terminal 2 for API errors
# Check CORS settings
# Verify authentication token
```

### Issue: "Worker processor crashes"
**Cause:** Database connection error
**Fix:**
```bash
# Worker has its own Prisma client
# Check it can connect: 
# In apps/worker, check logs for connection errors
```

---

## ✅ Final Verification Checklist

Before declaring Phase 5 complete, verify:

**Backend:**
- [ ] Database migration applied successfully
- [ ] Job table exists in database
- [ ] All 3 API endpoints respond (200 OK)
- [ ] Rate limiting works
- [ ] Credit calculation correct

**Worker:**
- [ ] Worker connects to Redis
- [ ] Worker picks up jobs from queue
- [ ] Progress updates every 5 steps
- [ ] Video record created on completion
- [ ] Error handling works

**Frontend:**
- [ ] Form renders and validates
- [ ] Credit calculator updates real-time
- [ ] Form submission works
- [ ] Jobs page shows list
- [ ] Progress card updates
- [ ] Download button appears

**Integration:**
- [ ] End-to-end: Submit → Process → Download works
- [ ] Credits deducted correctly
- [ ] No console errors in browser
- [ ] Worker logs show all steps
- [ ] Database has complete records

---

## 🎯 Next Phase (Phase 6)

After Phase 5 is complete, Phase 6 will:
- Replace mock video generation with real AI API
- Integrate with OpenAI or Stability AI
- Handle API rate limiting
- Add retry logic for failed generations
- Track API usage and costs

The architecture in Phase 5 makes this transition easy!

---

## 📱 Troubleshooting by Symptom

| Symptom | Likely Cause | Solution |
|---------|-------------|----------|
| Form won't submit | API endpoint issue | Check Terminal 2 logs |
| Jobs not appearing | Worker not running | Start worker in Terminal 3 |
| Progress not updating | Redis issue | Check `docker-compose ps` |
| Credits not deducting | Database issue | Check Prisma Studio |
| Download link dead | Video not saved | Check worker logs |
| "Method not allowed" | Wrong HTTP method | Check API route method |
| "Unauthorized" | Missing auth token | Check session cookie |
| CORS error | Frontend/API mismatch | Check `localhost:3000` vs `:3001` |

---

## 🎉 Success Indicators

When you see these, Phase 5 is working:

1. ✅ Form submitted successfully
2. ✅ Job appears in list immediately (0% queued)
3. ✅ Worker logs show "Processing..."
4. ✅ Progress bar moves (25% → 50% → 75% → 100%)
5. ✅ Page shows "✅ Completed"
6. ✅ Download button active
7. ✅ Credits shown as deducted
8. ✅ Worker logs show "completed successfully"
9. ✅ Database has Job and Video records
10. ✅ No errors in console

---

## 📞 Support

If stuck:
1. Check the logs in all 3 terminals
2. Review [PHASE_5_IMPLEMENTATION.md](./PHASE_5_IMPLEMENTATION.md) for what was built
3. Check database with Prisma Studio
4. Review API code for error messages
5. Consult [PHASE_5_PLAN.md](./PHASE_5_PLAN.md) for architecture

---

**Deployment started:** April 16, 2026  
**Expected completion:** April 16, 2026 (few hours)  
**Next milestone:** Phase 6 - AI Integration 🤖
