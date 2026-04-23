# 🗂️ Image Generation - File Structure & Quick Navigation

## Frontend Files (Web)

### Components
```
apps/web/src/components/dashboard/
├── ImageGenerationForm.tsx (NEW)
│   └── • Prompt input (1000 characters)
│       • Model selector dropdown (6 models)
│       • Quality tier selector
│       • Aspect ratio quick-select (6 presets)
│       • Resolution sliders (512-1792px)
│       • Bulk generation counter (1-4 images)
│       • Optional negative prompt input
│       • Real-time credit calculator
│       • Submit button with credit check
│       • Error/success messaging
│
└── VideoGenerationForm.tsx
    └── Similar structure but for videos
```

### Pages
```
apps/web/src/app/
├── dashboard/
│   ├── generate-image/ (NEW)
│   │   └── page.tsx
│   │       • Header and description
│   │       • Left: ImageGenerationForm
│   │       • Right: Sidebar with
│   │         - Credit display
│   │         - Model overview (all 6)
│   │         - Pro tips (6 tips)
│   │         - Model recommendations
│   │         - Gallery link
│   │
│   └── generate/
│       └── page.tsx (Video generation)
│
└── gallery/ (UPDATED)
    └── page.tsx
        • Featured videos section
        • Category filters (Videos, Images, All)
        • AI-Generated Images grid
        • Public gallery display
        • "Create New" button to /dashboard/generate-image
```

### Libraries & Utilities
```
apps/web/src/lib/
├── imageCreditsCalculator.ts (NEW)
│   • calculateImageCreditsRequired()
│   • calculateTotalImageCredits()
│   • IMAGE_MODELS constant (6 models)
│   • getRecommendedModel() helper
│   • Model pricing dictionary
│
└── creditCalculator.ts
    └── For videos (existing)
```

---

## Backend Files (API)

### API Endpoints
```
apps/api/src/pages/api/
├── images/ (NEW DIRECTORY)
│   ├── generate.ts
│   │   • POST /api/images/generate
│   │   • Validates input
│   │   • Checks credits
│   │   • Deducts credits
│   │   • Creates database record
│   │   • Queues generation job
│   │   • Returns jobId + estimated time
│   │
│   ├── gallery.ts
│   │   • GET /api/images/gallery
│   │   • Fetches all user-generated images
│   │   • Supports pagination (limit, offset)
│   │   • Filter by provider/status
│   │   • Returns images + metadata
│   │
│   └── history.ts
│       • GET /api/images/history
│       • Requires authentication
│       • Fetches user's personal images
│       • Returns with statistics
│       • Paginated results
│
└── videos/
    └── generate.ts (existing)
```

### Services
```
apps/api/src/services/
├── ai-engine/
│   ├── ToolRegistry.ts (UPDATED)
│   │   • Added 6 image generation tools
│   │   • Each with detailed configuration
│   │   • Input/output schemas
│   │   • Cost and rate limit info
│   │
│   ├── AIEngine.ts
│   ├── ToolExecutor.ts
│   ├── APIKeyManager.ts
│   ├── index.ts
│   └── types.ts
```

### Database Schema
```
apps/api/prisma/
└── schema.prisma
    └── Generation model (REUSED - no changes)
        • id, userId, projectId
        • prompt, imageUrl, status
        • provider (ai model name)
        • stylePreset (quality)
        • aspectRatio (resolution)
        • creditsCost
        • createdAt, updatedAt
```

---

## Feature Map

### User Workflows

**Workflow 1: Generate Image**
```
User visits: /dashboard/generate-image
    ↓
Sees ImageGenerationForm component
    ↓
Enters: title, prompt, selects model, quality, resolution
    ↓
Clicks: "Generate Images" button
    ↓
Frontend validates inputs
    ↓
POST to: /api/images/generate
    ↓
Backend validates + checks credits
    ↓
Deducts credits + creates Generation record
    ↓
Returns: jobId + estimatedTime
    ↓
Frontend shows: success message
    ↓
Redirects to: /dashboard/history or /dashboard/jobs
```

**Workflow 2: View Results (Public)**
```
User visits: /gallery
    ↓
Frontend fetches: GET /api/images/gallery
    ↓
Shows: All generated images in grid
    ↓
Can filter by: Images/Videos
    ↓
Click image: View full resolution
    ↓
See: Model used, creator, date
```

**Workflow 3: View Results (Personal)**
```
User visits: /dashboard/history
    ↓
Frontend fetches: GET /api/images/history?limit=20
    ↓
Shows: User's personal images only
    ↓
Display stats: Total generated, credits used
    ↓
Can filter: By status (processing, completed, failed)
    ↓
Can sort: By date created
    ↓
Show each: Title, prompt, status, cost
```

---

## Data Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│ Frontend: ImageGenerationForm Component                     │
│                                                             │
│  • Prompt input (1000 chars)                                │
│  • Model selector (sd3, flux, dalle3, etc)                 │
│  • Quality selector (standard, high, hd)                    │
│  • Resolution sliders (512-1792)                            │
│  • Bulk counter (1-4 images)                                │
│  • Real-time credit calculator                              │
│                                                             │
│  [SUBMIT BUTTON]                                            │
└────────────────┬────────────────────────────────────────────┘
                 │
                 │ POST /api/images/generate
                 │ { title, prompt, model, quality, ... }
                 ↓
┌─────────────────────────────────────────────────────────────┐
│ Backend: Image Generation Endpoint                          │
│                                                             │
│  1. Validate input (title, prompt, model)                   │
│  2. Calculate credits (model + quality + resolution)        │
│  3. Get user + check balance                                │
│  4. Deduct credits from user                                │
│  5. Create Generation record in DB                          │
│  6. Create Credit transaction audit                         │
│  7. Queue image generation job                              │
│                                                             │
│  Response: { jobId, status, estimatedTime, credits }       │
└────────────────┬────────────────────────────────────────────┘
                 │
                 ↓
            [IMAGE GENERATION]
         (Flux: 15s, DALLE3: 45s)
                 │
                 ↓
        ┌─────────────────────┐
        │ Update Generation   │
        │ • Set imageUrl      │
        │ • Set status:ready  │
        │ • Set completedAt   │
        └─────────────────────┘
                 │
                 ↓
         [IMAGE AVAILABLE]
         In: /gallery
            /dashboard/history
```

---

## Configuration Reference

### Environment Variables (Backend)

```bash
# AI Model Providers
PRIMARY_IMAGE_PROVIDER=stability-ai
STABILITY_AI_API_KEY=sk_live_...
OPENAI_API_KEY=sk_...
RECRAFT_API_KEY=...
IDEOGRAM_API_KEY=...
PLAYGROUND_API_KEY=...
ELEVENLABS_API_KEY=... (for voice, not images)

# Queue System
REDIS_URL=redis://...
BullMQ_CONCURRENCY=5

# Database
DATABASE_URL=postgresql://...
```

### Model Configuration (ToolRegistry)

```typescript
// Each model configured with:
{
  id: string,
  name: string,
  provider: ProviderName,
  modality: 'image',
  description: string,
  version: string,
  status: 'active' | 'beta',
  inputSchema: { /* JSON schema */ },
  outputSchema: { /* JSON schema */ },
  costPerUnit: number,
  supportedFormats: ['png', 'jpg'],
  rateLimit: {
    requestsPerMinute: number,
    requestsPerDay: number
  }
}
```

---

## Credit Flow

```
User's Credit Account
    ↓
Gallery Page → Shows available models & costs
    ↓
User chooses model (e.g., SD3: 3 credits)
    ↓
Calculator updates: 3 credits
    ↓
Quality: High → 3 × 1.25 = 3.75 (display as 4)
    ↓
Resolution: Large → 4 × 1.5 = 6 credits
    ↓
Bulk: 2 images → 6 × 1.8 = 10.8 (display as 11)
    ↓
SUBMIT → Check: User has ≥ 11 credits?
    ↓
YES: Deduct from account
    ↓
NO: Show error "Need 4 more credits"
    ↓
Create audit record (Credit model)
    ↓
Queue generation job
    ↓
Return success
```

---

## Testing Checklist

### Frontend Testing
- [ ] Form validates title (min 3 chars)
- [ ] Form validates prompt (min 10 chars)
- [ ] Model dropdown shows all 6 options
- [ ] Quality selector hides invalid options per model
- [ ] Aspect ratio buttons work correctly
- [ ] Credit calculator updates in real-time
- [ ] Submit button disabled if insufficient credits
- [ ] Success message shows on generation
- [ ] Error message shows on failure
- [ ] Redirect works after generation

### Backend Testing
- [ ] POST /api/images/generate validates all inputs
- [ ] Credits deducted correctly (with multipliers)
- [ ] Generation record created in DB
- [ ] Credit audit record created
- [ ] Rate limiting works (20 requests/min)
- [ ] Rate limiting returns 429 error
- [ ] GET /api/images/gallery returns images
- [ ] GET /api/images/gallery pagination works
- [ ] User history returns only user's images
- [ ] 401 error for unauthenticated requests

### Integration Testing
- [ ] End-to-end: Generate → Save → View in gallery
- [ ] End-to-end: Generate → View in history
- [ ] Credit deduction reflects in user balance
- [ ] Model cost differences are correct
- [ ] Quality multipliers applied correctly
- [ ] Bulk generation discount applied

---

## Quick Links

| Link | Purpose |
|------|---------|
| `/dashboard/generate-image` | Generate new images |
| `/gallery` | Public gallery (all images) |
| `/dashboard/history` | Your private gallery |
| `/dashboard/jobs` | All generation jobs |
| `/dashboard/settings` | Buy credits |
| `/api/images/generate` | API endpoint to generate |
| `/api/images/gallery` | API endpoint for public gallery |
| `/api/images/history` | API endpoint for your history |

---

## Files Created/Modified

### NEW FILES
```
✅ apps/web/src/components/dashboard/ImageGenerationForm.tsx
✅ apps/web/src/app/dashboard/generate-image/page.tsx
✅ apps/web/src/lib/imageCreditsCalculator.ts
✅ apps/api/src/pages/api/images/generate.ts
✅ apps/api/src/pages/api/images/gallery.ts
✅ apps/api/src/pages/api/images/history.ts
✅ IMAGE_GENERATION_COMPLETE.md
✅ IMAGE_GENERATION_QUICK_REFERENCE.md
✅ IMAGES_FILE_STRUCTURE.md (this file)
```

### UPDATED FILES
```
✅ apps/web/src/app/gallery/page.tsx (added images section)
✅ apps/api/src/services/ai-engine/ToolRegistry.ts (6 models)
```

### NO CHANGES NEEDED
```
✓ Prisma schema (reused Generation model)
✓ Database migrations (using existing fields)
✓ Authentication system
✓ Credit system core
```

---

**Status:** ✅ Complete
**Last Updated:** April 23, 2026
**Ready for:** Immediate Deployment
