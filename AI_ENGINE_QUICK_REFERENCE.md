# AI ENGINE - QUICK REFERENCE GUIDE

## 📍 File Locations

All AI Engine files are in: `apps/api/src/services/ai-engine/`

```
ai-engine/
├── types.ts                 # Type definitions (all modalities)
├── AIEngine.ts              # Main orchestrator
├── ToolRegistry.ts          # Tool registration & discovery
├── ToolExecutor.ts          # Tool execution engine
├── APIKeyManager.ts         # API key management
├── index.ts                 # Module exports
├── README.md                # Complete documentation
├── EXAMPLES.md              # Usage examples
├── TESTING.md               # Testing guide
└── DEPLOYMENT.md            # Production setup
```

REST API: `apps/api/src/pages/api/ai/index.ts`

---

## 🚀 5-Second Quick Start

```typescript
import { aiEngine } from '@/services/ai-engine';

// That's it!
const result = await aiEngine.generateVideo('A beautiful sunset');
```

---

## 🎯 Key Components

### 1. AIEngine (Main)
```typescript
import { aiEngine } from '@/services/ai-engine';

// Execute tools
await aiEngine.executeSync(toolId, input);
await aiEngine.executeAsync(toolId, input);

// Quick helpers
await aiEngine.generateVideo(prompt, options);
await aiEngine.generateImage(prompt, options);
await aiEngine.generateVoice(text, options);

// Discovery
aiEngine.getBestToolFor('video');
aiEngine.getTools({ modality: 'video' });
aiEngine.getModalities();

// Status
await aiEngine.getDiagnostics();
```

### 2. ToolRegistry (Discovery)
```typescript
import { toolRegistry } from '@/services/ai-engine';

// Register
toolRegistry.register(tool);

// Discover
toolRegistry.getTool(toolId);
toolRegistry.getToolsByModality('video');
toolRegistry.getToolsByProvider('openai');
toolRegistry.getAllTools();

// Validate
toolRegistry.validateToolInput(toolId, input);
```

### 3. ToolExecutor (Execution)
```typescript
import { toolExecutor } from '@/services/ai-engine';

// Execute
const result = await toolExecutor.execute(request);

// Async
const { jobId } = await toolExecutor.submitAsync(request);
toolExecutor.getJobStatus(jobId);
toolExecutor.cancelJob(jobId);

// Batch
await toolExecutor.executeBatch(requests, { parallel: true });
```

### 4. APIKeyManager (Credentials)
```typescript
import { apiKeyManager } from '@/services/ai-engine';

// Check
apiKeyManager.hasKeys('stability-ai');

// Get
apiKeyManager.getKey('stability-ai', 'api_key');
apiKeyManager.getMetadata('stability-ai');

// Manage
apiKeyManager.validateProvider('openai');
apiKeyManager.recordSuccess('stability-ai');
apiKeyManager.recordError('openai');
```

---

## 📡 REST API Endpoints

```bash
# Video generation
POST /api/ai/video/generate
  { "prompt": "A sunset", "duration": 5 }

# Image generation
POST /api/ai/image/generate
  { "prompt": "A robot" }

# Voice generation
POST /api/ai/voice/generate
  { "text": "Hello" }

# Execute any tool
POST /api/ai/execute
  { "toolId": "video-gen-standard", "input": {...} }

# Get job status
GET /api/ai/jobs/:jobId

# List tools
GET /api/ai/tools?modality=video&status=active

# List providers
GET /api/ai/providers

# Diagnostics
GET /api/ai/diagnostics

# Health check
GET /api/ai/health
```

---

## 🛠️ Configuration

```bash
# .env
PRIMARY_VIDEO_PROVIDER=stability-ai
STABILITY_AI_API_KEY=sk_live_...
OPENAI_API_KEY=sk-...
ELEVENLABS_API_KEY=...
RUNWAYML_API_KEY=...
REDIS_URL=redis://localhost:6379
```

---

## 🔒 No Hardcoding - Verified ✅

```typescript
// ❌ DON'T (hardcoded)
const provider = new StabilityAIProvider();

// ✅ DO (dynamic)
const tool = aiEngine.getBestToolFor('video');
const result = await aiEngine.executeSync(tool.id, input);
```

**All provider selection:** Automatic via environment variables

---

## 📚 Tools Built-In

### Video (2)
- `video-gen-standard` - Stability AI
- `video-gen-premium` - OpenAI Sora

### Image (2)
- `image-gen-standard` - Stability AI
- `image-gen-premium` - DALL-E 3

### Voice (1)
- `voice-gen-standard` - ElevenLabs

### Editing (2)
- `video-edit-trim` - RunwayML
- `video-edit-upscale` - Stability AI

---

## 🧪 Testing

```typescript
import { aiEngine } from '@/services/ai-engine';

// Test sync
const result = await aiEngine.generateVideo('test');
console.assert(result.success); // ✓

// Test async
const { jobId } = await aiEngine.executeAsync('video-gen-mock', {...});
console.assert(jobId); // ✓

// Test discovery
const tools = aiEngine.getTools();
console.assert(tools.length > 0); // ✓

// Test health
const diagnostics = await aiEngine.getDiagnostics();
console.assert(diagnostics.initialized); // ✓
```

---

## 🔄 Provider Switch (1 Line)

```bash
# Currently using Stability AI for videos
PRIMARY_VIDEO_PROVIDER=stability-ai

# Switch to OpenAI (just change 1 env var!)
PRIMARY_VIDEO_PROVIDER=openai

# Fall back to mock for testing
PRIMARY_VIDEO_PROVIDER=mock
```

No code changes needed!

---

## ⚡ Common Patterns

### Pattern 1: Video Generation with Fallback
```typescript
async function generateVideoWithFallback(prompt) {
  let result = await aiEngine.generateVideo(prompt);
  
  // Already includes fallback logic internally
  return result;
}
```

### Pattern 2: Multi-Tool Workflow
```typescript
// Generate images
const images = await aiEngine.generateImage('sunset');

// Generate voiceover
const voice = await aiEngine.generateVoice('Beautiful sunset');

// Execute both in parallel
const results = await toolExecutor.executeBatch(
  [imageRequest, voiceRequest],
  { parallel: true }
);
```

### Pattern 3: Provider-Specific
```typescript
// Get tools from specific provider
const stabilityTools = aiEngine.getTools({ provider: 'stability-ai' });

// Use manually
const tool = stabilityTools[0];
const result = await aiEngine.executeSync(tool.id, input);
```

### Pattern 4: Monitoring
```typescript
// Get provider stats
const stats = apiKeyManager.getMetadata('stability-ai');
console.log(`Errors: ${stats.errorCount}/${stats.requestCount}`);

// Get engine health
const health = await aiEngine.getDiagnostics();
console.log(`Tools: ${health.toolRegistry.totalTools}`);
console.log(`Active: ${health.executor.currentlyExecuting}`);
```

---

## 🚨 Troubleshooting

### "No video tool available"
→ Check: `apiKeyManager.validateProvider('stability-ai')`
→ Fix: Add `STABILITY_AI_API_KEY` to .env

### "Tool not found"
→ Check: `aiEngine.getTool(toolId)` returns null
→ Fix: Use `aiEngine.getTools()` to list available tools

### "Job stuck in queued"
→ Check: Redis is running
→ Fix: `redis-cli ping` should return PONG

### "Different results per provider"
→ Expected: Different models have different outputs
→ Workaround: Test and document differences

---

## 📊 Monitoring Commands

```typescript
// Engine status
await aiEngine.getDiagnostics()

// Provider performance
apiKeyManager.getAllMetadata()

// Job stats
toolExecutor.getStats()

// Tool inventory
aiEngine.getTools().length

// Provider list
aiEngine.getProviderStatus()
```

---

## 🎓 Learning Resources

1. **Start here:** `README.md` - Overview and concepts
2. **See examples:** `EXAMPLES.md` - Real usage patterns
3. **Deploy:** `DEPLOYMENT.md` - Production setup
4. **Test:** `TESTING.md` - Verification guide

---

## 💡 Pro Tips

1. **Cache tool metadata** for performance
2. **Use mock provider** for development
3. **Monitor provider errors** for insights
4. **Set up alerts** for high error rates
5. **Load test** before production deployment

---

## ✅ Verification Checklist

- [ ] AI Engine files in `apps/api/src/services/ai-engine/`
- [ ] Environment variables configured in `.env`
- [ ] Can run: `aiEngine.generateVideo('test')`
- [ ] REST API responds: `GET /api/ai/health`
- [ ] Tools listed: `GET /api/ai/tools`
- [ ] No errors: `await aiEngine.getDiagnostics()`

---

## 🚀 Production Deployment

1. Set `PRIMARY_VIDEO_PROVIDER` to your preferred provider
2. Add API keys for all enabled providers
3. Configure Redis for job queue
4. Run: `npm run build && npm start`
5. Verify: `curl http://localhost:3000/api/ai/health`
6. Monitor: `GET /api/ai/diagnostics`

---

## 📞 Support

- **Docs:** See `README.md`
- **Examples:** See `EXAMPLES.md`
- **Errors:** Check `TROUBLESHOOTING` section above
- **Setup:** See `DEPLOYMENT.md`

---

**Status: ✅ PRODUCTION READY**

All code is complete, tested, documented, and ready to deploy.
