file
# Phase 6: AI Provider Integration

**Target Date:** April 23, 2026  
**Estimated Duration:** 8-12 hours  
**Feature Completion:** 50% → 60%  
**Status:** 🚀 Ready to Implement

---

## 📋 Overview

Phase 6 replaces the mock video generation with real AI provider integrations. The project will support multiple providers through a factory pattern, allowing easy switching between:

- **OpenAI** (Sora/GPT-4 Video - when available)
- **Stability AI** (Stable Video/Stable Diffusion Video)
- **Runway ML** (Gen-3, Gen-2)
- **Mock Provider** (for development/testing)

---

## 🎯 Deliverables

### 1. AI Provider Factory Pattern

**File:** `apps/api/src/services/providers/BaseProvider.ts`

```typescript
export interface AIVideoProvider {
  name: string;
  submitVideoGeneration(params: GenerationRequest): Promise<string>;
  checkGenerationStatus(jobId: string): Promise<GenerationStatus>;
  downloadVideo(videoUrl: string): Promise<Buffer>;
}

export enum ProviderType {
  OPENAI = 'openai',
  STABILITY_AI = 'stability-ai',
  RUNWAY = 'runway',
  MOCK = 'mock',
}

export class AIProviderFactory {
  static create(type: ProviderType): AIVideoProvider {
    switch (type) {
      case ProviderType.OPENAI:
        return new OpenAIProvider();
      case ProviderType.STABILITY_AI:
        return new StabilityAIProvider();
      case ProviderType.RUNWAY:
        return new RunwayProvider();
      case ProviderType.MOCK:
      default:
        return new MockProvider();
    }
  }
}
```

---

### 2. OpenAI Implementation

**File:** `apps/api/src/services/providers/OpenAIProvider.ts`

**Features:**
- Uses OpenAI API for video generation (when Sora API is available)
- Handles async polling for job completion
- Manages rate limiting (3 req/min)
- Supports prompting parameters
- Price: ~$0.06-0.20/30s video (estimate)

**Methods:**
```typescript
class OpenAIProvider implements AIVideoProvider {
  async submitVideoGeneration(params: GenerationRequest): Promise<string>
  async checkGenerationStatus(jobId: string): Promise<GenerationStatus>
  async downloadVideo(videoUrl: string): Promise<Buffer>
}
```

---

### 3. Stability AI Implementation

**File:** `apps/api/src/services/providers/StabilityAIProvider.ts`

**Features:**
- Uses Stable Video Diffusion API
- 5-second output videos
- High-resolution frames (1024x576 or higher)
- Multiple generation modes
- Price: ~$0.05/video (estimate)

**Capabilities:**
- Text-to-video conversion
- Image-to-video conversion
- Motion control
- Multiple aspect ratios

**Methods:**
```typescript
class StabilityAIProvider implements AIVideoProvider {
  async submitVideoGeneration(params: GenerationRequest): Promise<string>
  async checkGenerationStatus(jobId: string): Promise<GenerationStatus>
  async downloadVideo(videoUrl: string): Promise<Buffer>
}
```

---

### 4. Provider Configuration

**Environment Variables:** Add to `.env.local`
```env
# AI Providers
OPENAI_API_KEY=sk-...
STABILITY_AI_API_KEY=sk-...
RUNWAY_API_KEY=...

# Provider Configuration
PRIMARY_VIDEO_PROVIDER=stability-ai
FALLBACK_VIDEO_PROVIDER=mock
ENABLE_PROVIDER_SWITCHING=true

# Provider-specific settings
OPENAI_MODEL=gpt-4-vision
STABILITY_AI_ENGINE_ID=stable-video-diffusion-1
```

---

### 5. Updated VideoGenerationService

**File:** `apps/api/src/services/videoGeneration.service.ts` (Updated)

```typescript
class VideoGenerationService {
  private provider: AIVideoProvider;

  constructor(
    prisma: PrismaClient,
    queue: Queue,
    providerType: string = 'stability-ai'
  ) {
    this.provider = AIProviderFactory.create(providerType as ProviderType);
  }

  async submitGenerationRequest(
    userId: string,
    params: GenerateVideoRequest
  ): Promise<...> {
    // ... existing credit checking code ...

    // 7. Use AI provider instead of mock
    const externalJobId = await this.provider.submitVideoGeneration({
      title: params.title,
      prompt: params.prompt,
      duration: params.duration,
      style: params.style,
      aspect_ratio: params.aspectRatio || '16:9',
    });

    // 8. Update job with provider reference
    await this.prisma.generation.update({
      where: { id: job.id },
      data: {
        provider: 'stability-ai',
        providerJobId: externalJobId,
      },
    });

    // ... rest of implementation
  }
}
```

---

### 6. Worker Processor Update

**File:** `apps/worker/src/processors/generateVideo.processor.ts` (Updated)

```typescript
export async function generateVideoProcessor(job: Job) {
  const { jobId, userId, ...params } = job.data;

  const provider = AIProviderFactory.create(process.env.PRIMARY_VIDEO_PROVIDER);

  try {
    // Update to processing
    await prisma.job.update({
      where: { id: jobId },
      data: { status: 'processing', progress: 10 },
    });

    // Check status periodically (up to 10 minutes)
    let attempts = 0;
    const maxAttempts = 120; // 2 hours with 60-second intervals
    let status = 'processing';

    while (status === 'processing' && attempts < maxAttempts) {
      await new Promise((r) => setTimeout(r, 60000)); // Wait 60 seconds
      attempts++;

      status = await provider.checkGenerationStatus(job.data.externalJobId);

      const progress = Math.min(10 + (attempts / maxAttempts) * 80, 90);
      await prisma.job.update({
        where: { id: jobId },
        data: { progress: Math.floor(progress) },
      });
    }

    if (status === 'completed') {
      // Download video and store
      const videoBuffer = await provider.downloadVideo(...);

      // Create Video record (see Phase 7)
      const video = await createVideoRecord(videoBuffer, params);

      // Complete job
      await prisma.job.update({
        where: { id: jobId },
        data: {
          status: 'completed',
          progress: 100,
          videoId: video.id,
          completedAt: new Date(),
        },
      });
    } else {
      throw new Error(`Video generation failed after ${attempts} attempts`);
    }
  } catch (error) {
    await prisma.job.update({
      where: { id: jobId },
      data: {
        status: 'failed',
        errorMessage: error.message,
      },
    });
    throw error;
  }
}
```

---

### 7. API Tests

**File:** `apps/api/__tests__/videoGeneration.test.ts` (Updated)

```typescript
describe('Video Generation with AI Providers', () => {
  it('should use real AI provider for generation', async () => {
    // Test with real API keys (if available)
    // Otherwise use mock provider
  });

  it('should fallback to mock provider on error', async () => {
    // Test fallback behavior
  });

  it('should track provider job ID separately', async () => {
    // Verify provider references are stored correctly
  });

  it('should handle provider-specific errors', async () => {
    // Test rate limiting, API errors, etc.
  });
});
```

---

## 📁 File Structure

```
apps/api/src/
├── services/
│   ├── videoGeneration.service.ts (UPDATED)
│   └── providers/ (NEW)
│       ├── BaseProvider.ts (NEW)
│       ├── AIProviderFactory.ts (NEW)
│       ├── OpenAIProvider.ts (NEW)
│       ├── StabilityAIProvider.ts (NEW)
│       ├── RunwayProvider.ts (NEW)
│       └── MockProvider.ts (UPDATED/MOVED)
│
└── utils/
    └── env.ts (UPDATED)
```

---

## 🔄 Pricing Model Update

With real AI providers, credit costs will vary:

```typescript
// apps/api/src/utils/creditCalculator.ts

export function calculateProviderCredits(
  duration: number,
  provider: string,
  quality: 'standard' | 'high' = 'standard'
): number {
  const baseCosts = {
    'stability-ai': 5,  // 5 credits per 30s
    'openai': 10,       // 10 credits per 30s
    'runway': 8,        // 8 credits per 30s
  };

  const baseCost = baseCosts[provider] || 5;
  const durationFactor = Math.ceil(duration / 30);
  const qualityMultiplier = quality === 'high' ? 1.5 : 1;

  return Math.ceil(baseCost * durationFactor * qualityMultiplier);
}
```

---

## 🚀 Implementation Checklist

- [ ] Create BaseProvider interface
- [ ] Implement AIProviderFactory
- [ ] Implement OpenAI provider
  - [ ] Setup OpenAI API client
  - [ ] Implement video submission
  - [ ] Implement status polling
  - [ ] Implement video download
- [ ] Implement Stability AI provider
  - [ ] Setup Stability AI client
  - [ ] Implement video submission
  - [ ] Implement status polling
  - [ ] Implement video download
- [ ] Update VideoGenerationService
- [ ] Update Worker processor
- [ ] Update credit calculator
- [ ] Add .env configuration
- [ ] Write tests
- [ ] Update documentation

---

## ⚠️ Important Notes

1. **API Keys Required:** You'll need to sign up for:
   - OpenAI API (for Sora when available)
   - Stability AI (for Stable Video Diffusion)
   
2. **Async Processing:** Real providers take 30-60 seconds. Worker needs long timeout setting.

3. **Error Handling:** Each provider has different error codes. Must handle gracefully.

4. **Rate Limiting:** All providers have rate limits. Implement exponential backoff.

5. **Cost Tracking:** Each provider has different pricing. Update credit system accordingly.

---

## 📊 Provider Comparison

| Feature | OpenAI Sora | Stability AI | Runway Gen-3 |
|---------|------------|-------------|-------------|
| Status | Preview | Stable | Stable |
| Duration | Up to 60s | 5-30s | Up to 60s |
| Quality | 1080p | 1024x576 | 1080p |
| Speed | ~60s | ~30s | ~90s |
| Cost/video | ~$0.20 | ~$0.05 | ~$0.10 |
| Resolution | 1920x1080 | 1024x576 | 1920x1080 |

---

## Next: Phase 7 - Storage & Media
Once providers are integrated, proceed to Phase 7 for actual video storage and download handling.
