# AI Engine - Unified AI Model Integration System

> **A pluggable, extensible AI engine that lets you call ANY AI model (image, video, voice, editing) through one clean interface.**

## Overview

The AI Engine is a comprehensive system for managing and executing AI operations across multiple modalities and providers. It provides:

- ✅ **Unified Interface** - Call any AI API through one clean interface
- ✅ **Dynamic Provider Selection** - No hardcoded providers (factory pattern)
- ✅ **Tool Registry** - Discover and register available AI tools
- ✅ **Tool Executor** - Execute tools with automatic retry and error handling
- ✅ **API Key Management** - Centralized secure credential handling
- ✅ **Job Queue** - Support for long-running async operations
- ✅ **Multi-Modality** - Video, Image, Voice, Editing, Text generation

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                      AI Engine (Main)                   │
│  - Orchestrates all AI operations                       │
│  - Provides high-level helpers (video, image, voice)    │
│  - Manages configuration and providers                  │
└────────┬────────────────┬──────────────┬────────────────┘
         │                │              │
    ┌────▼────────┐  ┌───▼──────────┐  ┌▼────────────────┐
    │ Tool        │  │ Tool         │  │ API Key         │
    │ Registry    │  │ Executor     │  │ Manager         │
    │             │  │              │  │                 │
    │ - Register  │  │ - Execute    │  │ - Load keys     │
    │   tools     │  │   tools      │  │ - Validate      │
    │ - Discover  │  │ - Async jobs │  │ - Record usage  │
    │ - Filter    │  │ - Batch exec │  │ - Track stats   │
    └─────────────┘  └──────────────┘  └─────────────────┘
         │
    ┌────▼────────────────────────────────────┐
    │        AI Provider Implementations       │
    │  (StabilityAI, OpenAI, ElevenLabs, etc) │
    └─────────────────────────────────────────┘
```

## Quick Start

### 1. Execute a Tool Synchronously

```typescript
import { aiEngine } from '@/services/ai-engine';

// Wait for immediate result
const result = await aiEngine.executeSync('video-gen-standard', {
  prompt: 'A cinematic mountain landscape',
  duration: 5,
});

if (result.success) {
  console.log('Video generated:', result.output.videoUrl);
} else {
  console.error('Error:', result.error.message);
}
```

### 2. Execute Asynchronously (Long-running)

```typescript
// Submit job and get job ID
const { jobId } = await aiEngine.executeAsync('video-gen-standard', {
  prompt: 'A futuristic city at night',
  duration: 10,
},
'user-123'
);

// Check status later
const status = aiEngine.getJobStatus(jobId);
console.log(`Job progress: ${status.progress}%`);
```

### 3. Use High-Level Helpers

```typescript
// Generate video
const videoResult = await aiEngine.generateVideo('A sunset on Mars', {
  duration: 8,
  quality: 'high',
  userId: 'user-123',
});

// Generate image
const imageResult = await aiEngine.generateImage('A futuristic robot', {
  width: 1024,
  height: 1024,
  count: 4,
});

// Generate voice
const voiceResult = await aiEngine.generateVoice('Hello world! This is AI speaking.', {
  voice: 'female-calm',
  language: 'en',
});
```

### 4. Discover Available Tools

```typescript
// Get all tools
const allTools = aiEngine.getTools();

// Get video generation tools
const videoTools = aiEngine.getTools({ modality: 'video' });

// Get tools from a specific provider
const stabilityTools = aiEngine.getTools({ provider: 'stability-ai' });

// Get the best tool for a modality
const bestVideoTool = aiEngine.getBestToolFor('video');

// List all modalities
const modalities = aiEngine.getModalities(); // ['video', 'image', 'voice', 'editing']

// List all providers
const providers = aiEngine.getProviders(); // ['stability-ai', 'openai', 'elevenlabs', 'runwayml', 'mock']
```

### 5. Check Provider Status

```typescript
// Get status of all configured providers
const status = aiEngine.getProviderStatus();
// [
//   { provider: 'stability-ai', configured: true, requestCount: 15, errorCount: 0, lastUsed: Date },
//   { provider: 'openai', configured: true, requestCount: 42, errorCount: 2, lastUsed: Date },
//   ...
// ]

// Get engine diagnostics
const diagnostics = await aiEngine.getDiagnostics();
console.log(diagnostics);
// {
//   initialized: true,
//   environment: 'production',
//   toolRegistry: { totalTools: 10, byModality: {...}, byProvider: {...} },
//   providers: [...],
//   executor: { totalJobsProcessed: 123, currentlyExecuting: 5, ... },
//   capabilities: { modalities: [...], providers: [...], totalTools: 10 }
// }
```

## Tool Registry

Tools are registered with metadata for discovery and validation:

### Example Tool Definition

```typescript
const tool: AITool = {
  id: 'video-gen-standard',
  name: 'Video Generation - Standard',
  provider: 'stability-ai',
  modality: 'video',
  description: 'Generate videos from text descriptions',
  version: '1.0.0',
  status: 'active', // 'active' | 'beta' | 'deprecated'
  
  // Input specification
  inputSchema: {
    type: 'object',
    properties: {
      prompt: { type: 'string' },
      duration: { type: 'number', maximum: 120 },
      quality: { type: 'string', enum: ['standard', 'high'] },
    },
    required: ['prompt'],
  },
  
  // Output specification
  outputSchema: {
    type: 'object',
    properties: {
      videoUrl: { type: 'string' },
      duration: { type: 'number' },
    },
  },
  
  // Cost in credits
  costPerUnit: 10,
  
  // Configuration
  maxDuration: 120,
  supportedFormats: ['mp4', 'webm'],
  rateLimit: {
    requestsPerMinute: 5,
    requestsPerDay: 100,
  },
};

// Register it
aiEngine.registerTool(tool);
```

### Built-in Tools

#### Video Generation
- `video-gen-standard` (Stability AI) - Fast, reliable video generation
- `video-gen-premium` (OpenAI Sora) - High-quality, coming soon

#### Image Generation
- `image-gen-standard` (Stability AI)
- `image-gen-premium` (OpenAI DALL-E 3)

#### Voice Generation
- `voice-gen-standard` (ElevenLabs)

#### Video Editing
- `video-edit-trim` (RunwayML)
- `video-edit-upscale` (Stability AI)

## API Key Management

### Configuration

API keys are loaded from environment variables:

```bash
# Stability AI
STABILITY_AI_API_KEY=sk_...

# OpenAI
OPENAI_API_KEY=sk-...

# ElevenLabs
ELEVENLABS_API_KEY=...

# RunwayML
RUNWAYML_API_KEY=...
```

### Usage

```typescript
import { apiKeyManager } from '@/services/ai-engine';

// Check if provider is configured
if (apiKeyManager.hasKeys('stability-ai')) {
  console.log('Stability AI is configured');
}

// Get a specific key
const apiKey = apiKeyManager.getKey('stability-ai', 'api_key');

// Validate provider configuration
const validation = apiKeyManager.validateProvider('openai');
if (!validation.valid) {
  console.error('Missing keys:', validation.missing);
}

// Get usage statistics
const meta = apiKeyManager.getMetadata('stability-ai');
console.log(`Requests: ${meta.requestCount}, Errors: ${meta.errorCount}`);

// Rotate keys (updates metadata)
await apiKeyManager.rotateKeys('stability-ai');

// Revoke keys
apiKeyManager.revokeKeys('stability-ai');
```

## Tool Executor

### Executing Tools

```typescript
import { toolExecutor } from '@/services/ai-engine';

// Execute a tool
const result = await toolExecutor.execute({
  toolId: 'video-gen-standard',
  input: {
    prompt: 'A beautiful sunset',
    duration: 5,
  },
  metadata: {
    userId: 'user-123',
    projectId: 'project-456',
  },
});

if (result.success) {
  console.log('Success!', result.output);
  console.log('Cost used:', result.costUsed, 'credits');
  console.log('Execution time:', result.executionTime, 'ms');
} else {
  console.error('Error:', result.error.message);
}
```

### Async Execution

```typescript
// Submit for async execution
const { jobId, status } = await toolExecutor.submitAsync({
  toolId: 'video-gen-standard',
  input: { prompt: 'A mountain landscape' },
});

console.log('Job submitted:', jobId);

// Check status
const currentStatus = toolExecutor.getJobStatus(jobId);
console.log('Progress:', currentStatus.progress, '%');

// Cancel if needed
toolExecutor.cancelJob(jobId);
```

### Batch Execution

```typescript
// Execute multiple tools in sequence
const results = await toolExecutor.executeBatch([
  {
    toolId: 'image-gen-standard',
    input: { prompt: 'A beautiful landscape' },
  },
  {
    toolId: 'voice-gen-standard',
    input: { text: 'This image depicts a beautiful landscape' },
  },
]);

// Execute in parallel
const parallelResults = await toolExecutor.executeBatch(
  [/* ... */],
  { parallel: true, failOnError: false }
);
```

## Real-World Examples

### Example 1: Video Generation Pipeline

```typescript
// User requests a video
const result = await aiEngine.generateVideo(
  'A sci-fi spaceship flying through space',
  {
    duration: 10,
    quality: 'high',
    userId: 'user-123',
  }
);

if (result.success) {
  // Save result to database
  await db.video.create({
    userId: 'user-123',
    title: 'Spaceship Animation',
    videoUrl: result.output.videoUrl,
    creditsUsed: result.costUsed,
  });

  // Return to user
  return { success: true, videoUrl: result.output.videoUrl };
}
```

### Example 2: Multi-Modal Content Creation

```typescript
// Create a complete video with visuals + voice-over
async function createCompleteVideo() {
  // Step 1: Generate video
  const videoResult = await aiEngine.generateVideo('A futuristic city at sunset');

  // Step 2: Generate voice-over
  const voiceResult = await aiEngine.generateVoice(
    'Welcome to the city of tomorrow...'
  );

  // Step 3: Combine using editing tool
  const editResult = await toolExecutor.execute({
    toolId: 'video-edit-merge',
    input: {
      videoUrl: videoResult.output.videoUrl,
      audioUrl: voiceResult.output.audioUrl,
    },
  });

  return editResult.output.videoUrl;
}
```

### Example 3: Fallback and Retry Logic

```typescript
async function generateVideoWithFallback(prompt: string) {
  // Try premium tool first
  let result = await aiEngine.executeSync('video-gen-premium', { prompt });

  // Fall back to standard if premium fails
  if (!result.success) {
    result = await aiEngine.executeSync('video-gen-standard', { prompt });
  }

  // Fall back to mock if standard fails (development only)
  if (!result.success && aiEngine.getConfig().environment === 'development') {
    result = await aiEngine.executeSync('video-gen-mock', { prompt });
  }

  return result;
}
```

## Adding a New Provider

### Step 1: Create Provider Implementation

```typescript
// apps/api/src/services/providers/CustomProvider.ts
import { BaseAIProvider, AIVideoProvider, VideoGenerationParams } from '../ai-engine/types';

export class CustomProvider extends BaseAIProvider {
  name = 'custom' as const;

  async submitVideoGeneration(params: VideoGenerationParams): Promise<string> {
    // Call custom provider API
    const response = await fetch('https://api.customprovider.com/video', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.getApiKey()}`,
      },
      body: JSON.stringify(params),
    });

    const data = await response.json();
    return data.jobId;
  }

  async checkGenerationStatus(jobId: string) {
    // Poll job status
    // ...
  }

  async downloadVideo(videoUrl: string): Promise<Buffer> {
    return this.downloadFromUrl(videoUrl);
  }

  private getApiKey(): string {
    return process.env.CUSTOM_PROVIDER_API_KEY || '';
  }
}
```

### Step 2: Register in AIProviderFactory

```typescript
// apps/api/src/services/providers/AIProviderFactory.ts
import { CustomProvider } from './CustomProvider';

export class AIProviderFactory {
  static getProvider(type: ProviderType): AIProvider | null {
    switch (type) {
      case 'custom':
        return new CustomProvider();
      // ... other providers
    }
  }
}
```

### Step 3: Register Tools

```typescript
// In tool registry initialization
toolRegistry.register({
  id: 'video-gen-custom',
  name: 'Video Generation - Custom',
  provider: 'custom',
  modality: 'video',
  description: 'Custom provider video generation',
  // ... other properties
});
```

## Performance & Cost

### Complexity Scoring

Tools are scored based on complexity for billing:

```typescript
const score = toolExecutor.calculateComplexityScore('video-gen-premium');
// Score factors: base cost × provider complexity × modality complexity
```

### Rate Limiting

Each tool has rate limits:

```typescript
const tool = toolRegistry.getTool('video-gen-standard');
console.log(tool.rateLimit);
// { requestsPerMinute: 5, requestsPerDay: 100 }
```

### Job Queue

For long-running operations, jobs are queued:

```typescript
const stats = toolExecutor.getStats();
console.log(`Currently executing: ${stats.currentlyExecuting} jobs`);
```

## Error Handling

```typescript
const result = await aiEngine.executeSync('video-gen-standard', { prompt });

if (!result.success) {
  const error = result.error;
  console.error(`Error [${error.code}]: ${error.message}`);
  
  // Handle specific errors
  switch (error.code) {
    case 'TOOL_NOT_FOUND':
      // Tool doesn't exist
      break;
    case 'INVALID_INPUT':
      // Input validation failed
      console.error('Issues:', error.details);
      break;
    case 'MISSING_CREDENTIALS':
      // API keys not configured
      break;
    case 'PROVIDER_NOT_AVAILABLE':
      // Provider down or not available
      break;
    case 'EXECUTION_ERROR':
      // Tool execution failed
      break;
  }
}
```

## API Endpoints

### Execute Tool

```
POST /api/ai/execute
{
  "toolId": "video-gen-standard",
  "input": {
    "prompt": "A beautiful sunset",
    "duration": 5
  }
}
```

### Check Job Status

```
GET /api/ai/jobs/:jobId
```

### List Available Tools

```
GET /api/ai/tools?modality=video&status=active
```

### Get Engine Diagnostics

```
GET /api/ai/diagnostics
```

## Testing

### Mock Provider

For development/testing, use the mock provider:

```typescript
const result = await aiEngine.executeSync('video-gen-mock', {
  prompt: 'test prompt',
});
// Returns instantly with mock data
```

### Environment

Set environment to use mock by default:

```bash
PRIMARY_VIDEO_PROVIDER=mock
```

## Security

- API keys are loaded from environment variables only
- Keys are never logged or exposed
- All API calls go through the APIKeyManager
- Usage is tracked for security monitoring

## Summary

The AI Engine provides:

✅ **One clean interface** to call ANY AI model
✅ **Dynamic provider selection** - no hardcoded providers
✅ **Tool discovery** - find what's available
✅ **Automatic retry & fallback** - robust error handling
✅ **Usage tracking** - monitor and bill API calls
✅ **Multi-modality support** - video, image, voice, editing, text
✅ **Extensible architecture** - add new providers easily
✅ **Production-ready** - tested, documented, secure

Start using it:

```typescript
import { aiEngine } from '@/services/ai-engine';

// Generate video
const result = await aiEngine.generateVideo('Your prompt here');
```

That's it! The engine handles the rest.
