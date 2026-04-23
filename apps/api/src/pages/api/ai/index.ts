/**
 * AI Engine API Endpoints
 * Demonstrates how to use the unified AI Engine through REST API
 */

import { Router, Request, Response } from 'express';
import { aiEngine, toolRegistry, apiKeyManager } from '@/services/ai-engine';
import { logger } from '@/utils/logger';

const router = Router();

// =============================================================================
// EXECUTION ENDPOINTS
// =============================================================================

/**
 * POST /api/ai/execute
 * Execute a tool synchronously
 */
router.post('/execute', async (req: Request, res: Response) => {
  try {
    const { toolId, input, async: isAsync } = req.body;
    const userId = req.user?.id;

    if (!toolId || !input) {
      return res.status(400).json({
        error: 'Missing required fields: toolId, input',
      });
    }

    if (isAsync) {
      // Submit for async execution
      const { jobId, status } = await aiEngine.executeAsync(toolId, input, userId);
      return res.json({ jobId, status });
    } else {
      // Execute synchronously
      const result = await aiEngine.executeSync(toolId, input, userId);
      return res.json(result);
    }
  } catch (error) {
    logger.error('AI execution error', { error });
    res.status(500).json({ error: 'Execution failed' });
  }
});

/**
 * POST /api/ai/execute/batch
 * Execute multiple tools
 */
router.post('/execute/batch', async (req: Request, res: Response) => {
  try {
    const { requests, parallel, failOnError } = req.body;
    const userId = req.user?.id;

    if (!Array.isArray(requests)) {
      return res.status(400).json({ error: 'requests must be an array' });
    }

    // Add userId to all requests
    requests.forEach((req) => {
      if (!req.metadata) req.metadata = {};
      req.metadata.userId = userId;
    });

    const executor = aiEngine.getExecutor();
    const results = await executor.executeBatch(requests, { parallel, failOnError });

    res.json({ results });
  } catch (error) {
    logger.error('Batch execution error', { error });
    res.status(500).json({ error: 'Batch execution failed' });
  }
});

/**
 * POST /api/ai/video/generate
 * Quick helper: Generate video
 */
router.post('/video/generate', async (req: Request, res: Response) => {
  try {
    const { prompt, duration, quality } = req.body;
    const userId = req.user?.id;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const result = await aiEngine.generateVideo(prompt, {
      duration,
      quality,
      userId,
    });

    res.json(result);
  } catch (error) {
    logger.error('Video generation error', { error });
    res.status(500).json({ error: 'Video generation failed' });
  }
});

/**
 * POST /api/ai/image/generate
 * Quick helper: Generate image
 */
router.post('/image/generate', async (req: Request, res: Response) => {
  try {
    const { prompt, width, height, count } = req.body;
    const userId = req.user?.id;

    if (!prompt) {
      return res.status(400).json({ error: 'Prompt is required' });
    }

    const result = await aiEngine.generateImage(prompt, {
      width,
      height,
      count,
      userId,
    });

    res.json(result);
  } catch (error) {
    logger.error('Image generation error', { error });
    res.status(500).json({ error: 'Image generation failed' });
  }
});

/**
 * POST /api/ai/voice/generate
 * Quick helper: Generate voice
 */
router.post('/voice/generate', async (req: Request, res: Response) => {
  try {
    const { text, voice, language } = req.body;
    const userId = req.user?.id;

    if (!text) {
      return res.status(400).json({ error: 'Text is required' });
    }

    const result = await aiEngine.generateVoice(text, {
      voice,
      language,
      userId,
    });

    res.json(result);
  } catch (error) {
    logger.error('Voice generation error', { error });
    res.status(500).json({ error: 'Voice generation failed' });
  }
});

// =============================================================================
// JOB MANAGEMENT ENDPOINTS
// =============================================================================

/**
 * GET /api/ai/jobs/:jobId
 * Get status of an async job
 */
router.get('/jobs/:jobId', (req: Request, res: Response) => {
  try {
    const { jobId } = req.params;
    const status = aiEngine.getJobStatus(jobId);

    if (!status) {
      return res.status(404).json({ error: 'Job not found' });
    }

    res.json({ jobId, status });
  } catch (error) {
    logger.error('Job status error', { error });
    res.status(500).json({ error: 'Failed to get job status' });
  }
});

/**
 * DELETE /api/ai/jobs/:jobId
 * Cancel an async job
 */
router.delete('/jobs/:jobId', (req: Request, res: Response) => {
  try {
    const { jobId } = req.params;
    const cancelled = aiEngine.cancelJob(jobId);

    if (!cancelled) {
      return res.status(404).json({ error: 'Job not found' });
    }

    res.json({ success: true, message: 'Job cancelled' });
  } catch (error) {
    logger.error('Job cancellation error', { error });
    res.status(500).json({ error: 'Failed to cancel job' });
  }
});

// =============================================================================
// DISCOVERY ENDPOINTS
// =============================================================================

/**
 * GET /api/ai/tools
 * List available tools with optional filtering
 */
router.get('/tools', (req: Request, res: Response) => {
  try {
    const { modality, provider, status } = req.query;

    const tools = aiEngine.getTools({
      modality: modality as any,
      provider: provider as any,
      status: status as any,
    });

    res.json({ tools });
  } catch (error) {
    logger.error('Tools listing error', { error });
    res.status(500).json({ error: 'Failed to list tools' });
  }
});

/**
 * GET /api/ai/tools/:toolId
 * Get details of a specific tool
 */
router.get('/tools/:toolId', (req: Request, res: Response) => {
  try {
    const { toolId } = req.params;
    const tool = aiEngine.getTool(toolId);

    if (!tool) {
      return res.status(404).json({ error: 'Tool not found' });
    }

    res.json({ tool });
  } catch (error) {
    logger.error('Tool details error', { error });
    res.status(500).json({ error: 'Failed to get tool details' });
  }
});

/**
 * GET /api/ai/modalities
 * List all available modalities
 */
router.get('/modalities', (req: Request, res: Response) => {
  try {
    const modalities = aiEngine.getModalities();
    res.json({ modalities });
  } catch (error) {
    logger.error('Modalities listing error', { error });
    res.status(500).json({ error: 'Failed to list modalities' });
  }
});

/**
 * GET /api/ai/providers
 * List all available providers with status
 */
router.get('/providers', (req: Request, res: Response) => {
  try {
    const providers = aiEngine.getProviderStatus();
    res.json({ providers });
  } catch (error) {
    logger.error('Providers listing error', { error });
    res.status(500).json({ error: 'Failed to list providers' });
  }
});

/**
 * GET /api/ai/best-tool/:modality
 * Get the best available tool for a modality
 */
router.get('/best-tool/:modality', (req: Request, res: Response) => {
  try {
    const { modality } = req.params;
    const tool = aiEngine.getBestToolFor(modality as any);

    if (!tool) {
      return res.status(404).json({
        error: `No available tool found for modality: ${modality}`,
      });
    }

    res.json({ tool });
  } catch (error) {
    logger.error('Best tool error', { error });
    res.status(500).json({ error: 'Failed to get best tool' });
  }
});

// =============================================================================
// DIAGNOSTICS ENDPOINTS
// =============================================================================

/**
 * GET /api/ai/diagnostics
 * Get complete engine diagnostics
 */
router.get('/diagnostics', async (req: Request, res: Response) => {
  try {
    const diagnostics = await aiEngine.getDiagnostics();
    res.json(diagnostics);
  } catch (error) {
    logger.error('Diagnostics error', { error });
    res.status(500).json({ error: 'Failed to get diagnostics' });
  }
});

/**
 * GET /api/ai/health
 * Quick health check
 */
router.get('/health', async (req: Request, res: Response) => {
  try {
    const initialized = aiEngine.isInitialized();
    const providers = aiEngine.getProviderStatus();
    const toolsCount = aiEngine.getTools().length;

    res.json({
      status: initialized ? 'healthy' : 'initializing',
      initialized,
      toolsCount,
      providersConfigured: providers.filter((p) => p.configured).length,
      providers: providers.map((p) => ({
        name: p.provider,
        configured: p.configured,
      })),
    });
  } catch (error) {
    logger.error('Health check error', { error });
    res.status(500).json({ status: 'error', error: error instanceof Error ? error.message : 'Unknown error' });
  }
});

// =============================================================================
// ADMIN ENDPOINTS
// =============================================================================

/**
 * POST /api/ai/admin/register-tool
 * Register a new tool (admin only)
 */
router.post('/admin/register-tool', (req: Request, res: Response) => {
  try {
    // Check admin authorization
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const tool = req.body;

    if (!tool.id || !tool.name || !tool.provider) {
      return res.status(400).json({
        error: 'Missing required fields: id, name, provider',
      });
    }

    aiEngine.registerTool(tool);
    res.json({ success: true, message: 'Tool registered', tool });
  } catch (error) {
    logger.error('Tool registration error', { error });
    res.status(500).json({ error: 'Failed to register tool' });
  }
});

/**
 * PUT /api/ai/admin/providers/:provider
 * Enable/disable a provider (admin only)
 */
router.put('/admin/providers/:provider', (req: Request, res: Response) => {
  try {
    // Check admin authorization
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const { provider } = req.params;
    const { enabled } = req.body;

    aiEngine.setProviderEnabled(provider as any, enabled);

    res.json({
      success: true,
      message: `Provider ${provider} is now ${enabled ? 'enabled' : 'disabled'}`,
    });
  } catch (error) {
    logger.error('Provider update error', { error });
    res.status(500).json({ error: 'Failed to update provider' });
  }
});

/**
 * GET /api/ai/admin/usage-stats
 * Get usage statistics for API keys (admin only)
 */
router.get('/admin/usage-stats', (req: Request, res: Response) => {
  try {
    // Check admin authorization
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const stats = apiKeyManager.getAllMetadata();
    res.json(stats);
  } catch (error) {
    logger.error('Usage stats error', { error });
    res.status(500).json({ error: 'Failed to get usage stats' });
  }
});

/**
 * POST /api/ai/admin/rotate-keys/:provider
 * Rotate API keys for a provider (admin only)
 */
router.post('/admin/rotate-keys/:provider', async (req: Request, res: Response) => {
  try {
    // Check admin authorization
    if (req.user?.role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized' });
    }

    const { provider } = req.params;

    await apiKeyManager.rotateKeys(provider as any);

    res.json({
      success: true,
      message: `Keys rotated for provider: ${provider}`,
    });
  } catch (error) {
    logger.error('Key rotation error', { error });
    res.status(500).json({ error: 'Failed to rotate keys' });
  }
});

export default router;
