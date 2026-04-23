# Phase 5 Quick Start Guide

**Last Updated:** April 16, 2026  
**Quick Start Duration:** 2-3 days  
**Difficulty Level:** Intermediate  

---

## 📚 Documentation to Read First

1. [PHASE_5_PLAN.md](./PHASE_5_PLAN.md) - 10 min read
2. [PHASE_5_ARCHITECTURE.md](./PHASE_5_ARCHITECTURE.md) - 15 min read
3. [PHASE_5_CHECKLIST.md](./PHASE_5_CHECKLIST.md) - 5 min read (reference during work)

---

## 🎯 Before You Start

### Prerequisites ✅
- [ ] Node.js 18+ installed
- [ ] Docker & Docker Compose running
- [ ] PostgreSQL, Redis, MinIO containers running
- [ ] `pnpm` workspaces configured
- [ ] Phase 4 (Dashboard) completed and working

### Quick Setup Check
```bash
# From workspace root
cd d:\Priya\Project\AI\ Video\ Editing

# Verify workspace is set up
pnpm install --recursive

# Check if services are running
docker-compose ps

# Should show: postgres, redis, minio (all "Up")
```

---

## 🚀 Implementation Path (Step-by-Step)

### Day 1: Backend Foundation

#### Task 1: Update Database Schema (30 min)
```bash
# 1. Open apps/api/prisma/schema.prisma
# 2. Update Job model with these fields:
#    - progress: Int (default: 0)
#    - prompt: String
#    - style: String?
#    - duration: Int
#    - subtitles: Boolean
#    - musicIncluded: Boolean
#    - errorMessage: String?

# 3. Update Video model with these fields:
#    - generationJobId: String?
#    - style: String?
#    - musicIncluded: Boolean
#    - subtitlesIncluded: Boolean

# 4. Create migration
cd apps/api
pnpm prisma migrate dev --name add_video_generation_fields

# 5. Generate Prisma client
pnpm prisma generate
```

**Reference:** See [PHASE_5_PLAN.md#2-database-schema-updates](./PHASE_5_PLAN.md) for exact schema

---

#### Task 2: Create Validation Schema (20 min)
**File:** `apps/api/src/validators/videoGeneration.schema.ts`

```typescript
import { z } from 'zod';

export const generateVideoSchema = z.object({
  title: z.string().min(3).max(200),
  prompt: z.string().min(10).max(500),
  duration: z.number().int().min(5).max(180),
  style: z.enum(['cinematic', 'casual', 'professional']),
  music: z.boolean().default(false),
  subtitles: z.boolean().default(false),
});

export type GenerateVideoRequest = z.infer<typeof generateVideoSchema>;
```

---

#### Task 3: Create Credit Calculator (15 min)
**File:** `apps/api/src/utils/creditCalculato.ts`

```typescript
export interface CreditCalculationParams {
  duration: number;
  music: boolean;
  subtitles: boolean;
}

export function calculateCreditsRequired(params: CreditCalculationParams): number {
  let credits = 10; // base
  credits += (params.duration / 5) * 2; // duration multiplier
  if (params.music) credits += 5;
  if (params.subtitles) credits += 3;
  return Math.ceil(credits);
}
```

---

#### Task 4: Create VideoGenerationService (1 hour)
**File:** `apps/api/src/services/videoGeneration.service.ts`

Key methods to implement:
- `submitGenerationRequest()` - Validate, deduct credits, enqueue job
- `getJobStatus()` - Retrieve job with progress
- `getUserActiveJobs()` - Get processing/queued jobs
- `calculateCreditsRequired()` - Call creditCalculator utility

**Example stub:**
```typescript
export class VideoGenerationService {
  constructor(private prisma: PrismaClient) {}

  async submitGenerationRequest(userId: string, params: GenerateVideoRequest) {
    // 1. Calculate credits needed
    // 2. Check user balance
    // 3. Create Job record (status: 'queued', progress: 0)
    // 4. Deduct credits from user.credits
    // 5. Enqueue job with BullMQ
    // 6. Return { jobId, status, estimatedTime }
  }

  async getJobStatus(userId: string, jobId: string) {
    // 1. Find job by ID
    // 2. Verify user owns job
    // 3. Return job with status, progress, videoUrl if completed
  }
}
```

---

#### Task 5: Create API Endpoints (1 hour)
**Files:**
- `apps/api/src/pages/api/videos/generate.ts` - POST endpoint
- `apps/api/src/pages/api/videos/[jobId]/status.ts` - GET status
- `apps/api/src/pages/api/videos/user/active.ts` - GET active jobs

**Example POST endpoint stub:**
```typescript
import { NextApiRequest, NextApiResponse } from 'next';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]';
import { VideoGenerationService } from '@/services/videoGeneration.service';
import { generateVideoSchema } from '@/validators/videoGeneration.schema';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') return res.status(405).end();

  const session = await getServerSession(req, res, authOptions);
  if (!session) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const body = generateVideoSchema.parse(req.body);
    const service = new VideoGenerationService(prisma);
    const result = await service.submitGenerationRequest(session.user.id, body);
    return res.status(200).json(result);
  } catch (error) {
    // Handle errors
  }
}
```

---

### Day 2: Worker & Real-time Updates

#### Task 6: Create Worker Processor (1.5 hours)
**File:** `apps/worker/src/processors/generateVideo.processor.ts`

```typescript
import { Job } from 'bullmq';

export async function generateVideoProcessor(job: Job) {
  const { userId, jobId, title, prompt, duration } = job.data;

  try {
    // Get job from database
    const dbJob = await prisma.job.findUnique({ where: { id: jobId } });
    
    // Update to processing
    await prisma.job.update({
      where: { id: jobId },
      data: { status: 'processing' }
    });

    // Simulate video generation with progress
    const steps = 20;
    for (let i = 0; i < steps; i++) {
      const progress = Math.floor((i / steps) * 100);
      
      // Update database
      await prisma.job.update({
        where: { id: jobId },
        data: { progress }
      });

      // Emit WebSocket event
      // io.to(`user-${userId}`).emit('job:progress', { jobId, progress });

      // Wait
      await new Promise(resolve => setTimeout(resolve, (duration * 1000) / steps));
    }

    // Mark completed
    await prisma.job.update({
      where: { id: jobId },
      data: { 
        status: 'completed',
        progress: 100,
        completedAt: new Date()
      }
    });

    // Create Video record
    await prisma.video.create({
      data: {
        userId,
        title,
        duration,
        url: `placeholder-video-${jobId}.mp4`,
        generationJobId: jobId
      }
    });

  } catch (error) {
    await prisma.job.update({
      where: { id: jobId },
      data: { 
        status: 'failed',
        errorMessage: String(error)
      }
    });
  }
}
```

---

#### Task 7: Register Worker Processor (15 min)
**File:** `apps/worker/src/index.ts`

```typescript
import { Worker } from 'bullmq';
import { generateVideoProcessor } from './processors/generateVideo.processor';

const worker = new Worker('video-generation', generateVideoProcessor, {
  connection: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379'),
  },
});

worker.on('completed', (job) => {
  console.log(`✅ Job ${job.id} completed`);
});

worker.on('failed', (job, err) => {
  console.error(`❌ Job ${job.id} failed:`, err.message);
});
```

---

### Day 3: Frontend Components

#### Task 8: Create VideoGenerationForm Component (45 min)
**File:** `apps/web/src/components/dashboard/VideoGenerationForm.tsx`

```typescript
'use client';

import { useState } from 'react';
import { calculateCreditsRequired } from '@/lib/creditCalculator';

interface VideoGenerationFormProps {
  creditBalance: number;
  onSuccess?: () => void;
}

export function VideoGenerationForm({ creditBalance, onSuccess }: VideoGenerationFormProps) {
  const [formData, setFormData] = useState({
    title: '',
    prompt: '',
    duration: 30,
    style: 'cinematic',
    music: false,
    subtitles: false,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const creditsRequired = calculateCreditsRequired({
    duration: formData.duration,
    music: formData.music,
    subtitles: formData.subtitles,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/videos/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message || 'Failed to generate video');
      }

      onSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Title Input */}
      <div>
        <label className="block text-sm font-medium">Title</label>
        <input
          type="text"
          value={formData.title}
          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          className="w-full mt-1 px-3 py-2 border border-gray-700 rounded-lg bg-gray-900 text-white"
          placeholder="My Video Title"
          required
        />
      </div>

      {/* Prompt Textarea */}
      <div>
        <label className="block text-sm font-medium">Prompt</label>
        <textarea
          value={formData.prompt}
          onChange={(e) => setFormData({ ...formData, prompt: e.target.value })}
          className="w-full mt-1 px-3 py-2 border border-gray-700 rounded-lg bg-gray-900 text-white"
          placeholder="Describe the video you want to generate..."
          rows={4}
          required
        />
      </div>

      {/* Duration Slider */}
      <div>
        <label className="block text-sm font-medium">
          Duration: {formData.duration}s
        </label>
        <input
          type="range"
          min="5"
          max="180"
          value={formData.duration}
          onChange={(e) => setFormData({ ...formData, duration: Number(e.target.value) })}
          className="w-full mt-1"
        />
      </div>

      {/* Style Selector */}
      <div>
        <label className="block text-sm font-medium">Style</label>
        <select
          value={formData.style}
          onChange={(e) => setFormData({ ...formData, style: e.target.value })}
          className="w-full mt-1 px-3 py-2 border border-gray-700 rounded-lg bg-gray-900 text-white"
        >
          <option value="cinematic">Cinematic</option>
          <option value="casual">Casual</option>
          <option value="professional">Professional</option>
        </select>
      </div>

      {/* Checkboxes */}
      <div className="space-y-2">
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={formData.music}
            onChange={(e) => setFormData({ ...formData, music: e.target.checked })}
            className="w-4 h-4"
          />
          <span className="ml-2 text-sm">Include Background Music (+5 credits)</span>
        </label>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={formData.subtitles}
            onChange={(e) => setFormData({ ...formData, subtitles: e.target.checked })}
            className="w-4 h-4"
          />
          <span className="ml-2 text-sm">Add Subtitles (+3 credits)</span>
        </label>
      </div>

      {/* Credits Display */}
      <div className="p-3 bg-blue-900/20 border border-blue-700 rounded-lg">
        <p className="text-sm">
          Credits Required: <span className="font-bold">{creditsRequired}</span> / {creditBalance} available
        </p>
      </div>

      {/* Error Display */}
      {error && (
        <div className="p-3 bg-red-900/20 border border-red-700 rounded-lg text-red-200">
          {error}
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isLoading || creditsRequired > creditBalance}
        className="w-full py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 rounded-lg font-medium transition"
      >
        {isLoading ? 'Generating...' : 'Generate Video'}
      </button>
    </form>
  );
}
```

---

#### Task 9: Create JobProgressCard Component (30 min)
**File:** `apps/web/src/components/dashboard/JobProgressCard.tsx`

```typescript
'use client';

import { useState, useEffect } from 'react';

interface JobData {
  jobId: string;
  title: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  progress: number;
  videoUrl?: string;
  errorMessage?: string;
  createdAt: string;
}

export function JobProgressCard({ jobId, onRefresh }: { jobId: string; onRefresh: () => void }) {
  const [job, setJob] = useState<JobData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch(`/api/videos/${jobId}/status`);
        if (res.ok) {
          const data = await res.json();
          setJob(data);
        }
      } catch (err) {
        console.error('Failed to fetch job status:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStatus();
    const interval = setInterval(fetchStatus, 5000);
    return () => clearInterval(interval);
  }, [jobId]);

  if (isLoading || !job) return <div>Loading...</div>;

  const statusColors: Record<string, string> = {
    queued: 'bg-yellow-900/20 text-yellow-200',
    processing: 'bg-blue-900/20 text-blue-200',
    completed: 'bg-green-900/20 text-green-200',
    failed: 'bg-red-900/20 text-red-200',
  };

  return (
    <div className="p-4 bg-gray-800 rounded-lg border border-gray-700">
      <div className="flex justify-between items-start mb-3">
        <div>
          <h3 className="font-semibold">{job.title}</h3>
          <p className="text-xs text-gray-400">Job ID: {job.jobId.slice(0, 8)}</p>
        </div>
        <span className={`px-2 py-1 rounded text-xs font-medium ${statusColors[job.status]}`}>
          {job.status.toUpperCase()}
        </span>
      </div>

      {/* Progress Bar */}
      {job.status !== 'completed' && job.status !== 'failed' && (
        <div className="w-full bg-gray-700 rounded-full h-2 mb-3">
          <div
            className="bg-blue-500 h-2 rounded-full transition-all"
            style={{ width: `${job.progress}%` }}
          />
        </div>
      )}

      <p className="text-sm text-gray-300">{job.progress}% Complete</p>

      {job.status === 'completed' && job.videoUrl && (
        <a href={job.videoUrl} download className="mt-3 inline-block px-4 py-2 bg-green-600 rounded hover:bg-green-700">
          Download Video
        </a>
      )}

      {job.status === 'failed' && (
        <div className="mt-3 text-red-200 text-sm">{job.errorMessage}</div>
      )}
    </div>
  );
}
```

---

#### Task 10: Create Pages (1 hour)
**File:** `apps/web/src/app/dashboard/generate/page.tsx` (NEW)

```typescript
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { VideoGenerationForm } from '@/components/dashboard/VideoGenerationForm';

export default function GeneratePage() {
  const router = useRouter();
  const { user } = useAuth();

  const handleSuccess = () => {
    alert('Video generation started!');
    router.push('/dashboard/jobs');
  };

  if (!user) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Generate New Video</h1>
        <p className="text-gray-400">Tell us what video you want to create...</p>
      </div>

      <VideoGenerationForm creditBalance={user.credits} onSuccess={handleSuccess} />
    </div>
  );
}
```

**File:** `apps/web/src/app/dashboard/jobs/page.tsx` (NEW)

```typescript
'use client';

import { useEffect, useState } from 'react';
import { JobProgressCard } from '@/components/dashboard/JobProgressCard';

interface Job {
  jobId: string;
  title: string;
  status: string;
  progress: number;
  createdAt: string;
}

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await fetch('/api/videos/user/active');
        if (res.ok) {
          const data = await res.json();
          setJobs(data.jobs);
        }
      } catch (err) {
        console.error('Failed to fetch jobs:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchJobs();
    const interval = setInterval(fetchJobs, 5000);
    return () => clearInterval(interval);
  }, []);

  if (isLoading) return <div>Loading...</div>;

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">My Video Generation Jobs</h1>

      {jobs.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-400">No active jobs</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {jobs.map((job) => (
            <JobProgressCard key={job.jobId} jobId={job.jobId} onRefresh={() => {}} />
          ))}
        </div>
      )}
    </div>
  );
}
```

---

## 📝 Checklist Format

As you complete each section above, update the [PHASE_5_CHECKLIST.md](./PHASE_5_CHECKLIST.md) file:

```markdown
### Database Schema Updates
- [x] Add `progress: Int` to `Job` model
- [x] Add `prompt: String` to `Job` model
- [ ] Add `style: String?` to `Job` model
...
```

---

## 🧪 Testing Your Work

### Test 1: Submit Video Request
```bash
curl -X POST http://localhost:3000/api/videos/generate \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "Test Video",
    "prompt": "A beautiful sunset over mountains",
    "duration": 30,
    "style": "cinematic",
    "music": true,
    "subtitles": false
  }'

# Should return: { jobId, status: "queued", estimatedTime }
```

### Test 2: Check Job Status
```bash
curl http://localhost:3000/api/videos/{jobId}/status \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Should return: { jobId, status, progress, videoUrl? }
```

### Test 3: Get Active Jobs
```bash
curl http://localhost:3000/api/videos/user/active \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"

# Should return: { jobs: [...] }
```

---

## ⚠️ Common Issues & Fixes

### Issue: "Job processor not registered"
**Fix:** Check that `generateVideoProcessor` is properly exported and registered in worker index.ts

### Issue: "Redis connection refused"
**Fix:** Ensure Docker containers are running: `docker-compose up -d`

### Issue: "Credits not deducting"
**Fix:** Verify User model has `credits` field and creditCalculator is being called

### Issue: "WebSocket not connecting"
**Fix:** Phase 5 doesn't require WebSocket yet—that's optional for real-time updates

---

## 📞 Need Help?

- Check [PHASE_5_PLAN.md](./PHASE_5_PLAN.md) for requirements
- Review [PHASE_5_ARCHITECTURE.md](./PHASE_5_ARCHITECTURE.md) for design
- Look at existing code in Phase 3 (auth) for patterns

---

## ✅ Phase 5 Complete When:

- [ ] All API endpoints working (test with curl)
- [ ] Frontend pages rendering without errors
- [ ] Video generation job submitted successfully
- [ ] Job status updates as it processes
- [ ] Credits deducted correctly
- [ ] Mock video generation completes
- [ ] All tests passing
- [ ] No console errors

**Estimated Total Time:** 9-14 hours over 2-3 days

Good luck! 🚀
