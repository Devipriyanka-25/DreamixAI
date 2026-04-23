/**
 * AI Engine - Deployment & Configuration Guide
 */

// =============================================================================
// ENVIRONMENT VARIABLE CONFIGURATION
// =============================================================================

const ENV_CONFIGURATION = `
# .env.local or .env.production

# ===== ENVIRONMENT =====
NODE_ENV=production
ENVIRONMENT=production
REDIS_URL=redis://localhost:6379

# ===== PRIMARY VIDEO PROVIDER (No Hardcoding!) =====
# Options: stability-ai, openai, runwayml, mock
PRIMARY_VIDEO_PROVIDER=stability-ai
FALLBACK_VIDEO_PROVIDER=mock

# ===== STABILITY AI CREDENTIALS =====
STABILITY_AI_API_KEY=sk_live_...

# ===== OPENAI CREDENTIALS =====
# For image generation (DALL-E) and video generation (Sora - beta)
OPENAI_API_KEY=sk-...

# ===== ELEVENLABS CREDENTIALS =====
# For voice generation
ELEVENLABS_API_KEY=...

# ===== RUNWAYML CREDENTIALS =====
# For video editing operations
RUNWAYML_API_KEY=...

# ===== STORAGE CONFIGURATION =====
S3_ENDPOINT=https://s3.amazonaws.com
S3_REGION=us-east-1
S3_BUCKET=your-video-bucket
S3_ACCESS_KEY=...
S3_SECRET_KEY=...

# ===== STRIPE BILLING =====
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...

# ===== LOGGING =====
LOG_LEVEL=info
`;

// =============================================================================
// INSTALLATION STEPS
// =============================================================================

const INSTALLATION_STEPS = `
## Step 1: Install AI Engine

The AI Engine is now part of apps/api/src/services/ai-engine/

Files are:
- types.ts              (Type definitions)
- AIEngine.ts           (Main orchestrator)
- ToolRegistry.ts       (Tool management)
- ToolExecutor.ts       (Tool execution)
- APIKeyManager.ts      (API key management)
- index.ts              (Exports)
- README.md             (Documentation)
- EXAMPLES.md           (Usage examples)
- TESTING.md            (Testing guide)

## Step 2: Configure Environment Variables

Copy the configuration above to your .env file.

Required keys:
- PRIMARY_VIDEO_PROVIDER (determines which provider to use)
- API keys for enabled providers
- Redis URL for job queue

## Step 3: Update Your Service

Example: Update VideoGenerationService to use AI Engine

Before:
\`\`\`typescript
import { AIProviderFactory } from '../providers/AIProviderFactory';

const provider = AIProviderFactory.getPrimaryProvider();
const jobId = await provider.submitVideoGeneration(params);
\`\`\`

After:
\`\`\`typescript
import { aiEngine } from '@/services/ai-engine';

const { jobId } = await aiEngine.executeAsync('video-gen-standard', params);
\`\`\`

## Step 4: Initialize Engine

In your app startup (main.ts or app.ts):

\`\`\`typescript
import { aiEngine } from '@/services/ai-engine';

// Engine auto-initializes with auto-init flag
// Or manually:
await aiEngine.initialize();

console.log('AI Engine ready');
\`\`\`

## Step 5: Setup API Endpoints

Add the AI Engine API routes to your Express/Next app:

\`\`\`typescript
import aiRouter from '@/pages/api/ai';
app.use('/api/ai', aiRouter);
\`\`\`

## Step 6: Test

\`\`\`bash
# Check engine health
curl http://localhost:3000/api/ai/health

# List available tools
curl http://localhost:3000/api/ai/tools

# Generate a video
curl -X POST http://localhost:3000/api/ai/video/generate \\
  -H "Content-Type: application/json" \\
  -d '{"prompt": "A beautiful sunset"}'

# Get diagnostics
curl http://localhost:3000/api/ai/diagnostics
\`\`\`
`;

// =============================================================================
// CHECKLIST FOR DEPLOYMENT
// =============================================================================

const DEPLOYMENT_CHECKLIST = `
## Pre-Deployment Checklist

### Environment Configuration
- [ ] Verify PRIMARY_VIDEO_PROVIDER is set (not hardcoded)
- [ ] All required API keys present in environment variables
- [ ] Redis is running and accessible
- [ ] Database is properly configured
- [ ] Storage (S3) is configured
- [ ] Stripe is configured for production
- [ ] LOG_LEVEL is set appropriately

### AI Engine Setup
- [ ] AI Engine files are in place
- [ ] Types.ts exports all required types
- [ ] APIKeyManager loads keys from environment
- [ ] ToolRegistry has all required tools registered
- [ ] ToolExecutor is ready for sync/async operations
- [ ] Mock provider is available as fallback

### Provider Configuration
Verify each enabled provider:

- [ ] Stability AI
  - API key present in STABILITY_AI_API_KEY
  - Validate via: apiKeyManager.validateProvider('stability-ai')
  - Check quota in provider dashboard

- [ ] OpenAI
  - API key present in OPENAI_API_KEY
  - Validate via: apiKeyManager.validateProvider('openai')
  - Request Sora beta access (if using video)

- [ ] ElevenLabs (for voice)
  - API key present in ELEVENLABS_API_KEY
  - Validate via: apiKeyManager.validateProvider('elevenlabs')
  - Test with voice generation

- [ ] RunwayML (for editing)
  - API key present in RUNWAYML_API_KEY
  - Validate via: apiKeyManager.validateProvider('runwayml')
  - Test with video editing

### Testing
- [ ] Run AI Engine test suite: npm run test:ai-engine
- [ ] Test each tool individually
- [ ] Test fallback to mock provider
- [ ] Test async job execution
- [ ] Test job status tracking
- [ ] Test error handling

### API Endpoints
- [ ] GET /api/ai/health returns 'healthy' status
- [ ] GET /api/ai/tools returns all tools
- [ ] GET /api/ai/providers returns provider status
- [ ] POST /api/ai/execute works with sync
- [ ] POST /api/ai/execute with async: true works
- [ ] GET /api/ai/jobs/:jobId returns status
- [ ] GET /api/ai/diagnostics works

### Monitoring
- [ ] Set up logging for AI operations
- [ ] Configure alerts for provider failures
- [ ] Monitor API key usage (via apiKeyManager.getMetadata())
- [ ] Track error rates per provider
- [ ] Monitor job queue depth
- [ ] Set up dashboard for AI Engine stats

### Security
- [ ] No API keys in logs ✅
- [ ] No provider names hardcoded ✅
- [ ] API keys only in environment variables ✅
- [ ] Admin endpoints require authentication
- [ ] Rate limiting configured
- [ ] Webhook signatures verified (Stripe)

### Documentation
- [ ] Team trained on AI Engine usage
- [ ] Documentation deployed
- [ ] API documentation updated
- [ ] Runbooks prepared for provider outages
- [ ] Fallback procedures documented

### Post-Deployment
- [ ] Monitor logs for first 24 hours
- [ ] Check provider quotas/usage
- [ ] Verify job queue is processing
- [ ] Test user video generation end-to-end
- [ ] Check billing/credit system
- [ ] Validate storage integration
`;

// =============================================================================
// TROUBLESHOOTING GUIDE
// =============================================================================

const TROUBLESHOOTING_GUIDE = `
## Troubleshooting Guide

### Issue: "No video tool available"
Cause: No providers have API keys configured
Solution:
1. Check if STABILITY_AI_API_KEY or OPENAI_API_KEY is set
2. Verify variables are in .env file
3. Restart server after adding keys
4. Check: apiKeyManager.validateProvider('stability-ai')

### Issue: "Provider not available"
Cause: API key is invalid or provider is down
Solution:
1. Verify API key is correct in environment
2. Test API key directly with provider
3. Check provider status page
4. Fallback to mock: PRIMARY_VIDEO_PROVIDER=mock

### Issue: "INVALID_INPUT" error
Cause: Tool input doesn't match schema
Solution:
1. Check tool's inputSchema: aiEngine.getTool(toolId)
2. Validate input matches required fields
3. Use toolRegistry.validateToolInput() to validate
4. See tool documentation for required format

### Issue: Jobs stuck in 'queued' status
Cause: Job queue not processing
Solution:
1. Verify Redis is running: redis-cli ping
2. Check job processor is running
3. Verify job timeout hasn't elapsed
4. Check logs for errors

### Issue: High error rate for provider
Cause: Provider issue or rate limiting
Solution:
1. Check provider status: aiEngine.getProviderStatus()
2. Check error count: apiKeyManager.getMetadata(provider)
3. Reduce requestsPerMinute in config
4. Check quota on provider dashboard

### Issue: Memory usage growing
Cause: Jobs not being cleaned up
Solution:
1. Call toolExecutor.cleanup() regularly
2. Implement job TTL in database
3. Check for memory leaks in providers
4. Monitor with: toolExecutor.getStats()

### Issue: Different results per provider
Cause: Different model capabilities
Solution:
1. This is expected behavior
2. Provide user choice of provider
3. Set default to most reliable provider
4. Document differences in UI

### Issue: Can't disable/change provider
Cause: Provider hardcoded or cached
Solution:
1. Verify PRIMARY_VIDEO_PROVIDER env var
2. Restart server after changing env vars
3. Check: aiEngine.getConfig()
4. Use aiEngine.setProviderEnabled()

## Debug Commands

# Check engine health
curl http://localhost:3000/api/ai/health

# Get all diagnostics
curl http://localhost:3000/api/ai/diagnostics

# List configured providers
curl http://localhost:3000/api/ai/providers

# Check specific tool
curl http://localhost:3000/api/ai/tools/video-gen-standard

# View provider usage stats (admin)
curl http://localhost:3000/api/ai/admin/usage-stats \\
  -H "Authorization: Bearer admin-token"

# In code:
import { aiEngine, apiKeyManager } from '@/services/ai-engine';

// Check engine status
console.log(await aiEngine.getDiagnostics());

// Check provider keys
console.log(apiKeyManager.getSummary());

// Validate provider
console.log(apiKeyManager.validateProvider('stability-ai'));

// Get provider metadata
console.log(apiKeyManager.getMetadata('stability-ai'));
`;

// =============================================================================
// PRODUCTION BEST PRACTICES
// =============================================================================

const BEST_PRACTICES = `
## Production Best Practices

### 1. Provider Selection Strategy
✅ DO:
- Use environment variables for provider selection
- Set PRIMARY_VIDEO_PROVIDER to most reliable provider
- Test all providers before deployment
- Have FALLBACK_VIDEO_PROVIDER = mock for safety

❌ DON'T:
- Hardcode provider names in code
- Switch providers without testing
- Use providers without valid API keys

### 2. API Key Management
✅ DO:
- Store all keys in environment variables
- Rotate keys regularly (quarterly minimum)
- Monitor API key usage
- Use different keys for dev/staging/prod

❌ DON'T:
- Commit keys to git
- Pass keys as function parameters
- Log API keys
- Store keys in database

### 3. Job Queue Management
✅ DO:
- Configure appropriate concurrency
- Set reasonable timeouts
- Implement job cleanup
- Monitor queue depth

❌ DON'T:
- Set concurrency too high
- Use infinite timeouts
- Leave completed jobs in memory
- Ignore queue errors

### 4. Error Handling
✅ DO:
- Catch specific error codes
- Implement retry logic
- Log errors with context
- Provide user feedback

❌ DON'T:
- Ignore errors silently
- Throw raw provider errors
- Log sensitive data
- Retry without exponential backoff

### 5. Monitoring
✅ DO:
- Monitor provider error rates
- Track job completion times
- Alert on high error rates
- Dashboard with AI Engine stats

❌ DON'T:
- Rely on logs alone
- Ignore slow providers
- Set alerts too high/low
- Monitor without dashboards

### 6. Scaling
✅ DO:
- Increase job queue workers with load
- Route to different providers
- Cache tool metadata
- Use connection pooling

❌ DON'T:
- Max out provider rate limits
- Create new providers per request
- Store large results in memory
- Ignore database connection limits

### 7. Testing
✅ DO:
- Test each provider independently
- Test provider switches
- Test error scenarios
- Load test with expected volume

❌ DON'T:
- Only test happy path
- Skip integration tests
- Deploy untested providers
- Use production keys in testing
`;

// =============================================================================
// MIGRATION GUIDE
// =============================================================================

const MIGRATION_GUIDE = `
## Migrating from Old Provider System to AI Engine

### Before (Old System)
\`\`\`typescript
import { AIProviderFactory } from '../providers/AIProviderFactory';

const provider = AIProviderFactory.getPrimaryProvider();
const jobId = await provider.submitVideoGeneration({
  title: 'My Video',
  prompt: 'A sunset',
  duration: 5,
});

// Poll for status
let status = await provider.checkGenerationStatus(jobId);
while (status.status !== 'completed') {
  await sleep(5000);
  status = await provider.checkGenerationStatus(jobId);
}
\`\`\`

### After (AI Engine)
\`\`\`typescript
import { aiEngine } from '@/services/ai-engine';

// Simpler async interface
const { jobId } = await aiEngine.executeAsync('video-gen-standard', {
  prompt: 'A sunset',
  duration: 5,
});

// Or quick helper
const result = await aiEngine.generateVideo('A sunset', { duration: 5 });
if (result.success) {
  console.log('Video URL:', result.output.videoUrl);
}
\`\`\`

### Migration Checklist
- [ ] Replace AIProviderFactory calls with aiEngine methods
- [ ] Update API routes to use new endpoints
- [ ] Update database models if needed
- [ ] Update tests to use new interface
- [ ] Update documentation
- [ ] Gradual migration (old and new side-by-side initially)

### Backward Compatibility
The old systems can coexist:
- Old provider factory still works
- New AI Engine uses same providers internally
- Gradual migration is safe

### Deprecation Timeline
- Phase 1: AI Engine available alongside old system
- Phase 2 (Month 1): Encourage migration, document deprecation
- Phase 3 (Month 3): Mark old system as deprecated
- Phase 4 (Month 6): Remove old provider factory
`;

// =============================================================================
// COMPLETE SETUP SCRIPT
// =============================================================================

const SETUP_SCRIPT = `
#!/bin/bash
# AI Engine Setup Script

echo "🚀 AI Engine Setup"

# 1. Check environment
echo "✓ Checking environment..."
if [ -z "$PRIMARY_VIDEO_PROVIDER" ]; then
  echo "⚠ PRIMARY_VIDEO_PROVIDER not set, using mock"
  export PRIMARY_VIDEO_PROVIDER=mock
fi

# 2. Validate Redis
echo "✓ Checking Redis..."
if ! redis-cli ping > /dev/null 2>&1; then
  echo "⚠ Redis not running. Starting..."
  redis-server --daemonize yes
fi

# 3. Load environment
echo "✓ Loading environment..."
if [ -f .env.local ]; then
  export \$(cat .env.local | xargs)
fi

# 4. Validate providers
echo "✓ Validating providers..."
node -e "
const { apiKeyManager } = require('./dist/services/ai-engine');
const providers = ['stability-ai', 'openai', 'elevenlabs', 'runwayml'];
providers.forEach(p => {
  const valid = apiKeyManager.validateProvider(p);
  console.log(\`  \${valid.valid ? '✓' : '✗'} \${p}\`);
});
"

# 5. Initialize database
echo "✓ Initializing database..."
npm run db:migrate

# 6. Start service
echo "✓ Starting service..."
npm run dev

echo "✅ AI Engine setup complete!"
`;

// =============================================================================
// EXPORT ALL GUIDES
// =============================================================================

export const DeploymentGuides = {
  environmentConfiguration: ENV_CONFIGURATION,
  installationSteps: INSTALLATION_STEPS,
  deploymentChecklist: DEPLOYMENT_CHECKLIST,
  troubleshootingGuide: TROUBLESHOOTING_GUIDE,
  bestPractices: BEST_PRACTICES,
  migrationGuide: MIGRATION_GUIDE,
  setupScript: SETUP_SCRIPT,
};

console.log(`
✅ DEPLOYMENT READY

All guides available in DeploymentGuides object.

Next: 
1. Copy deployment guide to docs/
2. Update .env with your API keys
3. Run setup script
4. Deploy to production
5. Monitor: curl http://localhost:3000/api/ai/health
`);
