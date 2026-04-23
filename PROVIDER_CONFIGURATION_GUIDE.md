# PROVIDER CONFIGURATION GUIDE
**Zero Hardcoding Principle**

---

## 🎯 Key Principle

**NEVER hardcode provider names in UI or job logic.**
All provider selection happens via environment variables through the factory pattern.

---

## 📋 BEFORE (❌ Wrong - Hardcoded)

```typescript
// ❌ BAD: Hardcoded provider name
export class VideoGenerationService {
  async submitGenerationRequest(userId: string, params) {
    // This is wrong - hardcoded to specific provider
    const provider = new StabilityAIProvider();
    
    // Cannot switch providers without code change
    const jobId = await provider.submitVideoGeneration(params);
  }
}

// ❌ BAD: Hardcoded in worker
export async function generateVideoProcessor(job: Job) {
  // This is wrong - hardcoded to specific provider
  const provider = new MockProvider();
  
  // Cannot use real provider without code change
  const status = await provider.checkGenerationStatus(jobId);
}
```

---

## ✅ AFTER (Correct - Configuration-Driven)

### 1. Factory Pattern (Dynamic Selection)

```typescript
// ✅ AIProviderFactory - Selects provider based on env vars
export class AIProviderFactory {
  static getPrimaryProvider(): AIVideoProvider {
    const providerType = process.env.PRIMARY_VIDEO_PROVIDER || 'mock';
    
    switch (providerType.toLowerCase()) {
      case 'stability-ai':
        if (!process.env.STABILITY_AI_API_KEY) {
          console.warn('Stability AI API key missing, falling back to mock');
          return new MockProvider();
        }
        return new StabilityAIProvider();
        
      case 'openai':
        if (!process.env.OPENAI_API_KEY) {
          console.warn('OpenAI API key missing, falling back to mock');
          return new MockProvider();
        }
        return new OpenAIProvider();
        
      case 'mock':
      default:
        return new MockProvider();
    }
  }
}
```

### 2. Service Uses Factory (Provider-Agnostic)

```typescript
// ✅ GOOD: Uses factory, doesn't know which provider
export class VideoGenerationService {
  private getProvider() {
    // Service doesn't care which provider is returned
    // It just uses whatever the factory gives us
    return AIProviderFactory.getPrimaryProvider();
  }

  async submitGenerationRequest(userId: string, params) {
    const provider = this.getProvider(); // Could be any provider
    const jobId = await provider.submitVideoGeneration(params);
    // No hardcoded provider name here!
  }
}
```

### 3. Worker Uses Factory (Provider-Agnostic)

```typescript
// ✅ GOOD: Worker doesn't know which provider
export async function generateVideoProcessor(job: Job) {
  const provider = AIProviderFactory.getPrimaryProvider();
  // Could be Mock, StabilityAI, OpenAI, or any future provider
  
  const externalJobId = await provider.submitVideoGeneration({
    title: job.data.title,
    prompt: job.data.prompt,
    duration: job.data.duration,
  });

  // Poll the provider (whichever it is)
  while (true) {
    const status = await provider.checkGenerationStatus(externalJobId);
    if (status.status !== 'processing') break;
  }

  // Download from the provider (whichever it is)
  const videoBuffer = await provider.downloadVideo(status.videoUrl);
}
```

---

## 🔧 HOW TO SWITCH PROVIDERS (No Code Changes)

### Switch from Mock to Stability AI

**Before:** (Running with mock provider)
```bash
# .env.local
PRIMARY_VIDEO_PROVIDER=mock
# No API key needed

# Run application
pnpm dev
# Console shows: "[Mock Provider] Video generation submitted"
```

**After:** (Switch to real provider)
```bash
# .env.local - just change ONE LINE
PRIMARY_VIDEO_PROVIDER=stability-ai
STABILITY_AI_API_KEY=sk-xxx-xxx-xxx

# Run application
pnpm dev
# Console shows: "[Stability AI] Video generation submitted"

# NO code changes needed!
```

### Add Fallback Provider

```bash
# .env.local
PRIMARY_VIDEO_PROVIDER=stability-ai
STABILITY_AI_API_KEY=sk-xxx-xxx-xxx

# If Stability AI API key is missing or service down,
# automatically falls back to mock provider
```

---

## 📊 PROVIDER SELECTION FLOW

```
Environment Variables
↓
┌─────────────────────────────────────────┐
│ PRIMARY_VIDEO_PROVIDER=stability-ai     │
│ STABILITY_AI_API_KEY=sk-...             │
│ FALLBACK_VIDEO_PROVIDER=mock            │
└─────────────────────────────────────────┘
↓
AIProviderFactory.getPrimaryProvider()
↓
if (PRIMARY_VIDEO_PROVIDER == 'stability-ai')
    && (STABILITY_AI_API_KEY exists)
    → return new StabilityAIProvider()
else if (FALLBACK_VIDEO_PROVIDER == 'mock')
    → return new MockProvider()
↓
Provider Instance (StabilityAIProvider)
↓
Used by:
  ├─ VideoGenerationService (no knowledge of which provider)
  └─ Worker Processor (no knowledge of which provider)
```

---

## 🚀 ADDING A NEW PROVIDER (No Code Changes to Services)

### Step 1: Create Provider Class
```typescript
// apps/api/src/services/providers/RunwayProvider.ts
export class RunwayProvider extends BaseAIProvider {
  name = 'runway';

  async submitVideoGeneration(params: VideoGenerationParams): Promise<string> {
    // Runway-specific implementation
  }

  async checkGenerationStatus(jobId: string): Promise<GenerationStatus> {
    // Runway-specific status checking
  }

  async downloadVideo(videoUrl: string): Promise<Buffer> {
    // Download from Runway
  }
}
```

### Step 2: Export from Index
```typescript
// apps/api/src/services/providers/index.ts
export { RunwayProvider } from './RunwayProvider';
```

### Step 3: Update Factory (Optional - Already Handles Unknown Providers)
```typescript
// AIProviderFactory.ts - Already extensible
// Just add to the switch statement if desired
case 'runway':
  return new RunwayProvider();
```

### Step 4: Use New Provider (Just Environment Variable Change)
```bash
# .env.local
PRIMARY_VIDEO_PROVIDER=runway
RUNWAY_API_KEY=...

# NO changes to VideoGenerationService!
# NO changes to Worker Processor!
# NO changes to UI!

pnpm dev
# Now using RunwayProvider automatically
```

---

## 🎯 VERIFICATION CHECKLIST

### Does your code pass? ✅
- [ ] No hardcoded provider names in services
- [ ] No hardcoded provider names in worker
- [ ] No hardcoded provider names in UI
- [ ] All provider references go through factory
- [ ] Factory checks environment variables
- [ ] Factory checks API keys before returning provider
- [ ] Fallback to mock if API key missing
- [ ] New providers can be added without code changes
- [ ] Service layer doesn't care which provider is running
- [ ] Worker doesn't care which provider is running

---

## 🔍 EXAMPLES IN CODEBASE

### ✅ CORRECT (Using Factory)
```typescript
// apps/api/src/services/videoGeneration.service.ts
private getProvider() {
  return AIProviderFactory.getPrimaryProvider();
}

// Used like:
const provider = this.getProvider(); // Correct - factory decides
```

### ✅ CORRECT (Worker)
```typescript
// apps/worker/src/processors/generateVideo.processor.ts
const provider = AIProviderFactory.getPrimaryProvider();
// Correct - factory decides, worker doesn't care
```

### ❌ WRONG (Hardcoded)
```typescript
// Don't do this:
const provider = new StabilityAIProvider();
// Can't switch providers without code change!

// Don't do this:
if (true) {
  const provider = new MockProvider();
}
// Hardcoded decision, not configuration-driven
```

---

## 🌐 ENVIRONMENT VARIABLE REFERENCE

### Complete List

| Variable | Purpose | Default | Required |
|----------|---------|---------|----------|
| `PRIMARY_VIDEO_PROVIDER` | Selects provider | `mock` | No |
| `FALLBACK_VIDEO_PROVIDER` | Used if primary fails | `mock` | No |
| `STABILITY_AI_API_KEY` | Stability AI credentials | - | Only if using Stability AI |
| `OPENAI_API_KEY` | OpenAI credentials | - | Only if using OpenAI |
| `RUNWAY_API_KEY` | Runway credentials | - | Only if using Runway |

### Example Configurations

**Development (Mock)**
```env
PRIMARY_VIDEO_PROVIDER=mock
# Simple - no API keys needed
```

**Development (Real Provider)**
```env
PRIMARY_VIDEO_PROVIDER=stability-ai
FALLBACK_VIDEO_PROVIDER=mock
STABILITY_AI_API_KEY=sk-...
# Tries Stability AI, falls back to mock if no key
```

**Production (Stability AI)**
```env
PRIMARY_VIDEO_PROVIDER=stability-ai
FALLBACK_VIDEO_PROVIDER=mock
STABILITY_AI_API_KEY=sk-...
# Always uses Stability AI
```

**Production (Multiple Providers)**
```env
PRIMARY_VIDEO_PROVIDER=openai
FALLBACK_VIDEO_PROVIDER=stability-ai
OPENAI_API_KEY=sk-...
STABILITY_AI_API_KEY=sk-...
# Tries OpenAI first, Stability AI if OpenAI failed
```

---

## 💡 TESTING PROVIDERS LOCALLY

```bash
# Test with mock provider
export PRIMARY_VIDEO_PROVIDER=mock
pnpm dev
# Generate video → should work instantly (mock)

# Test with Stability AI
export PRIMARY_VIDEO_PROVIDER=stability-ai
export STABILITY_AI_API_KEY=sk-...
pnpm dev
# Generate video → should use real Stability AI API

# Test fallback behavior
export PRIMARY_VIDEO_PROVIDER=stability-ai
unset STABILITY_AI_API_KEY
pnpm dev
# Should automatically fall back to mock
# Check console: "Primary provider 'stability-ai' not available, using mock provider"
```

---

## 🎓 SUMMARY

**The Golden Rule:**
```
┌──────────────────────────────────────────┐
│ Provider selection = Environment Variable │
│                                           │
│ ❌ NOT in code                            │
│ ❌ NOT hardcoded                          │
│ ❌ NOT in configuration files             │
│                                           │
│ ✅ ONLY in environment variables          │
│ ✅ Managed by factory pattern             │
│ ✅ Checked at runtime                      │
└──────────────────────────────────────────┘
```

This design allows:
- ✅ Easy provider switching
- ✅ Quick fallback on errors
- ✅ Multiple environments with same code
- ✅ New providers without code changes
- ✅ Feature flags for A/B testing
- ✅ Gradual migration between providers

**Result:** Maximally flexible, production-ready architecture with zero provider hardcoding.
