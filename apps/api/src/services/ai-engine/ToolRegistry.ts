/**
 * Tool Registry Service
 * Manages discovery and registration of all available AI tools
 */

import { AITool, AIModality, ProviderName } from './types';

export class ToolRegistry {
  private tools: Map<string, AITool> = new Map();
  private toolsByProvider: Map<ProviderName, AITool[]> = new Map();
  private toolsByModality: Map<AIModality, AITool[]> = new Map();

  constructor() {
    this.initializeDefaultTools();
  }

  /**
   * Initialize built-in tools
   */
  private initializeDefaultTools(): void {
    // ===== VIDEO GENERATION TOOLS =====
    this.register({
      id: 'video-gen-standard',
      name: 'Video Generation - Standard',
      provider: 'stability-ai',
      modality: 'video',
      description: 'Generate videos from text descriptions (Stability AI)',
      version: '1.0.0',
      status: 'active',
      inputSchema: {
        type: 'object',
        properties: {
          prompt: { type: 'string', description: 'Video description' },
          duration: { type: 'number', description: 'Duration in seconds (max 120)' },
          aspectRatio: { type: 'string', enum: ['16:9', '9:16', '1:1'] },
          quality: { type: 'string', enum: ['standard', 'high'] },
        },
        required: ['prompt'],
      },
      outputSchema: {
        type: 'object',
        properties: {
          videoUrl: { type: 'string' },
          duration: { type: 'number' },
          width: { type: 'number' },
          height: { type: 'number' },
          size: { type: 'number' },
        },
      },
      costPerUnit: 10,
      maxDuration: 120,
      supportedFormats: ['mp4', 'webm'],
      rateLimit: {
        requestsPerMinute: 5,
        requestsPerDay: 100,
      },
    });

    this.register({
      id: 'video-gen-premium',
      name: 'Video Generation - Premium (OpenAI Sora)',
      provider: 'openai',
      modality: 'video',
      description: 'Generate high-quality videos using OpenAI Sora (coming soon)',
      version: '1.0.0',
      status: 'beta',
      inputSchema: {
        type: 'object',
        properties: {
          prompt: { type: 'string', description: 'Detailed video description' },
          duration: { type: 'number', description: 'Duration in seconds' },
          quality: { type: 'string', enum: ['high', 'ultra'] },
        },
        required: ['prompt'],
      },
      outputSchema: {
        type: 'object',
        properties: {
          videoUrl: { type: 'string' },
          duration: { type: 'number' },
        },
      },
      costPerUnit: 25,
      rateLimit: {
        requestsPerMinute: 2,
        requestsPerDay: 50,
      },
    });

    // ===== NEW VIDEO GENERATION MODELS =====
    // 1. Runway Gen-2
    this.register({
      id: 'video-gen-runway-gen2',
      name: 'Runway Gen-2',
      provider: 'runway-gen2',
      modality: 'video',
      description: 'Professional video generation with motion, style consistency, and multi-shot capabilities',
      version: '2.0.0',
      status: 'active',
      inputSchema: {
        type: 'object',
        properties: {
          prompt: { type: 'string', description: 'Detailed video prompt' },
          duration: { type: 'number', description: 'Video duration in seconds (max 120)' },
          aspectRatio: { type: 'string', enum: ['16:9', '9:16', '1:1', '4:3'] },
          quality: { type: 'string', enum: ['standard', 'high', 'ultra'] },
          seed: { type: 'number', description: 'Reproducibility seed (optional)' },
        },
        required: ['prompt'],
      },
      outputSchema: {
        type: 'object',
        properties: {
          videoUrl: { type: 'string' },
          duration: { type: 'number' },
          width: { type: 'number' },
          height: { type: 'number' },
          fps: { type: 'number' },
          fileSize: { type: 'number' },
        },
      },
      costPerUnit: 15,
      maxDuration: 120,
      supportedFormats: ['mp4', 'webm'],
      rateLimit: {
        requestsPerMinute: 4,
        requestsPerDay: 80,
      },
    });

    // 2. Pika Labs
    this.register({
      id: 'video-gen-pika-labs',
      name: 'Pika Labs',
      provider: 'pika-labs',
      modality: 'video',
      description: 'Fast, creative video generation with adaptive motion and style transfer',
      version: '1.0.0',
      status: 'active',
      inputSchema: {
        type: 'object',
        properties: {
          prompt: { type: 'string', description: 'Creative video description' },
          duration: { type: 'number', description: 'Video duration in seconds (max 60)' },
          aspectRatio: { type: 'string', enum: ['16:9', '9:16', '1:1'] },
          style: { type: 'string', enum: ['realistic', 'anime', 'cinematic', '3d', 'comic'] },
          motionIntensity: { type: 'number', description: 'Motion intensity 0-1' },
        },
        required: ['prompt'],
      },
      outputSchema: {
        type: 'object',
        properties: {
          videoUrl: { type: 'string' },
          duration: { type: 'number' },
          thumbnailUrl: { type: 'string' },
        },
      },
      costPerUnit: 12,
      maxDuration: 60,
      supportedFormats: ['mp4'],
      rateLimit: {
        requestsPerMinute: 5,
        requestsPerDay: 100,
      },
    });

    // 3. Luma Dream Machine
    this.register({
      id: 'video-gen-luma-dream',
      name: 'Luma Dream Machine',
      provider: 'luma-ai',
      modality: 'video',
      description: 'Advanced physics-based video generation with realistic motion and lighting',
      version: '1.0.0',
      status: 'active',
      inputSchema: {
        type: 'object',
        properties: {
          prompt: { type: 'string', description: 'Detailed scene description' },
          duration: { type: 'number', description: 'Duration in seconds (max 120)' },
          cameraMotion: { type: 'string', enum: ['static', 'pan', 'zoom', 'dolly', 'orbit'] },
          lighting: { type: 'string', enum: ['natural', 'studio', 'dramatic', 'ambient'] },
          quality: { type: 'string', enum: ['standard', 'cinematic'] },
        },
        required: ['prompt'],
      },
      outputSchema: {
        type: 'object',
        properties: {
          videoUrl: { type: 'string' },
          duration: { type: 'number' },
          resolution: { type: 'string' },
        },
      },
      costPerUnit: 18,
      maxDuration: 120,
      supportedFormats: ['mp4', 'webm'],
      rateLimit: {
        requestsPerMinute: 3,
        requestsPerDay: 60,
      },
    });

    // 4. Kling Video
    this.register({
      id: 'video-gen-kling',
      name: 'Kling Video',
      provider: 'kling-video',
      modality: 'video',
      description: 'Ultra-fast Asian-optimized video generation with excellent motion synthesis',
      version: '1.0.0',
      status: 'active',
      inputSchema: {
        type: 'object',
        properties: {
          prompt: { type: 'string', description: 'Video prompt (English or Chinese)' },
          duration: { type: 'number', description: 'Duration in seconds (max 60)' },
          aspectRatio: { type: 'string', enum: ['16:9', '9:16', '1:1'] },
          mode: { type: 'string', enum: ['fast', 'balanced', 'quality'] },
          imagePrompt: { type: 'string', description: 'Optional: reference image URL' },
        },
        required: ['prompt'],
      },
      outputSchema: {
        type: 'object',
        properties: {
          videoUrl: { type: 'string' },
          duration: { type: 'number' },
          previewThumbnail: { type: 'string' },
        },
      },
      costPerUnit: 10,
      maxDuration: 60,
      supportedFormats: ['mp4'],
      rateLimit: {
        requestsPerMinute: 6,
        requestsPerDay: 120,
      },
    });

    // 5. Veo (Future - Google)
    this.register({
      id: 'video-gen-veo',
      name: 'Veo (by Google)',
      provider: 'veo-ai',
      modality: 'video',
      description: 'Next-generation Google video AI with superior photorealism (Coming Soon)',
      version: '1.0.0',
      status: 'beta',
      inputSchema: {
        type: 'object',
        properties: {
          prompt: { type: 'string', description: 'Detailed video description' },
          duration: { type: 'number', description: 'Duration in seconds (max 180)' },
          aspectRatio: { type: 'string', enum: ['16:9', '9:16', '1:1', '4:3', '21:9'] },
          quality: { type: 'string', enum: ['standard', 'high', 'ultra', '4k'] },
          imageReference: { type: 'string', description: 'Optional: reference image URL' },
        },
        required: ['prompt'],
      },
      outputSchema: {
        type: 'object',
        properties: {
          videoUrl: { type: 'string' },
          duration: { type: 'number' },
          resolution: { type: 'string' },
        },
      },
      costPerUnit: 20,
      maxDuration: 180,
      supportedFormats: ['mp4', 'webm'],
      rateLimit: {
        requestsPerMinute: 2,
        requestsPerDay: 40,
      },
    });

    // 6. Sora (Future - OpenAI)
    this.register({
      id: 'video-gen-sora',
      name: 'Sora',
      provider: 'sora',
      modality: 'video',
      description: 'OpenAI\'s flagship video model with Hollywood-quality output (Coming Soon)',
      version: '1.0.0',
      status: 'beta',
      inputSchema: {
        type: 'object',
        properties: {
          prompt: { type: 'string', description: 'Cinematic video description' },
          duration: { type: 'number', description: 'Duration in seconds (max 120)' },
          aspectRatio: { type: 'string', enum: ['16:9', '9:16', '1:1'] },
          quality: { type: 'string', enum: ['high', 'ultra', '4k', '8k'] },
          style: { type: 'string', description: 'Optional: film style inspiration' },
        },
        required: ['prompt'],
      },
      outputSchema: {
        type: 'object',
        properties: {
          videoUrl: { type: 'string' },
          duration: { type: 'number' },
          resolution: { type: 'string' },
          qualityMetrics: { type: 'object' },
        },
      },
      costPerUnit: 30,
      maxDuration: 120,
      supportedFormats: ['mp4', 'webm'],
      rateLimit: {
        requestsPerMinute: 1,
        requestsPerDay: 20,
      },
    });

    // ===== IMAGE GENERATION TOOLS =====
    // 1. Stable Diffusion 3
    this.register({
      id: 'image-gen-sd3',
      name: 'Stable Diffusion 3',
      provider: 'stability-ai',
      modality: 'image',
      description: 'Generate high-quality images using Stable Diffusion 3',
      version: '3.0.0',
      status: 'active',
      inputSchema: {
        type: 'object',
        properties: {
          prompt: { type: 'string' },
          width: { type: 'number', enum: [512, 576, 640, 704, 768, 832, 896, 960, 1024] },
          height: { type: 'number', enum: [512, 576, 640, 704, 768, 832, 896, 960, 1024] },
          aspect_ratio: { type: 'string', enum: ['1:1', '16:9', '9:16', '21:9', '9:21'] },
          style: { type: 'string' },
          quality: { type: 'string', enum: ['standard', 'high'] },
          count: { type: 'number', minimum: 1, maximum: 10 },
        },
        required: ['prompt'],
      },
      outputSchema: {
        type: 'object',
        properties: {
          images: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                url: { type: 'string' },
                width: { type: 'number' },
                height: { type: 'number' },
              },
            },
          },
        },
      },
      costPerUnit: 3,
      supportedFormats: ['png', 'jpg'],
      rateLimit: {
        requestsPerMinute: 10,
        requestsPerDay: 200,
      },
    });

    // 2. Flux
    this.register({
      id: 'image-gen-flux',
      name: 'Flux',
      provider: 'stability-ai',
      modality: 'image',
      description: 'Generate images using Flux model - faster and more efficient',
      version: '1.0.0',
      status: 'active',
      inputSchema: {
        type: 'object',
        properties: {
          prompt: { type: 'string' },
          width: { type: 'number', enum: [512, 576, 640, 704, 768, 832, 896, 960, 1024] },
          height: { type: 'number', enum: [512, 576, 640, 704, 768, 832, 896, 960, 1024] },
          seed: { type: 'number' },
          quality: { type: 'string', enum: ['standard', 'premium'] },
          count: { type: 'number', minimum: 1, maximum: 10 },
        },
        required: ['prompt'],
      },
      outputSchema: {
        type: 'object',
        properties: {
          images: { type: 'array' },
        },
      },
      costPerUnit: 2,
      supportedFormats: ['png', 'jpg'],
      rateLimit: {
        requestsPerMinute: 15,
        requestsPerDay: 300,
      },
    });

    // 3. Recraft
    this.register({
      id: 'image-gen-recraft',
      name: 'Recraft',
      provider: 'recraft',
      modality: 'image',
      description: 'Generate images using Recraft - specialized for design and branding',
      version: '1.0.0',
      status: 'active',
      inputSchema: {
        type: 'object',
        properties: {
          prompt: { type: 'string' },
          style: { type: 'string', enum: ['realistic', 'illustration', 'digital_illustration', 'icon'] },
          scale: { type: 'string', enum: ['1280x1280', '1024x1024', '512x512'] },
          count: { type: 'number', minimum: 1, maximum: 4 },
        },
        required: ['prompt'],
      },
      outputSchema: {
        type: 'object',
        properties: {
          images: { type: 'array' },
        },
      },
      costPerUnit: 4,
      supportedFormats: ['png', 'jpg'],
      rateLimit: {
        requestsPerMinute: 5,
        requestsPerDay: 100,
      },
    });

    // 4. DALL-E 3
    this.register({
      id: 'image-gen-dalle3',
      name: 'DALL-E 3',
      provider: 'openai',
      modality: 'image',
      description: 'Generate high-quality images using DALL-E 3 - premium quality',
      version: '3.0.0',
      status: 'active',
      inputSchema: {
        type: 'object',
        properties: {
          prompt: { type: 'string' },
          quality: { type: 'string', enum: ['standard', 'hd'] },
          size: { type: 'string', enum: ['1024x1024', '1792x1024', '1024x1792'] },
          style: { type: 'string', enum: ['vivid', 'natural'] },
          count: { type: 'number', minimum: 1, maximum: 4 },
        },
        required: ['prompt'],
      },
      outputSchema: {
        type: 'object',
        properties: {
          images: { type: 'array' },
        },
      },
      costPerUnit: 8,
      supportedFormats: ['png', 'jpg'],
      rateLimit: {
        requestsPerMinute: 5,
        requestsPerDay: 50,
      },
    });

    // 5. Ideogram
    this.register({
      id: 'image-gen-ideogram',
      name: 'Ideogram',
      provider: 'ideogram',
      modality: 'image',
      description: 'Generate images using Ideogram - excellent for text-heavy content',
      version: '1.0.0',
      status: 'active',
      inputSchema: {
        type: 'object',
        properties: {
          prompt: { type: 'string' },
          aspect_ratio: { type: 'string', enum: ['ASPECT_1_1', 'ASPECT_4_3', 'ASPECT_3_2', 'ASPECT_16_9', 'ASPECT_9_16'] },
          magic_prompt: { type: 'boolean' },
          style_type: { type: 'string', enum: ['AUTO', 'REALISTIC', 'ILLUSTRATION', 'DESIGN'] },
          count: { type: 'number', minimum: 1, maximum: 4 },
        },
        required: ['prompt'],
      },
      outputSchema: {
        type: 'object',
        properties: {
          images: { type: 'array' },
        },
      },
      costPerUnit: 3,
      supportedFormats: ['png', 'jpg'],
      rateLimit: {
        requestsPerMinute: 8,
        requestsPerDay: 150,
      },
    });

    // 6. Playground v2
    this.register({
      id: 'image-gen-playground',
      name: 'Playground v2',
      provider: 'playground',
      modality: 'image',
      description: 'Generate creative images using Playground v2 - fast and versatile',
      version: '2.0.0',
      status: 'active',
      inputSchema: {
        type: 'object',
        properties: {
          prompt: { type: 'string' },
          negative_prompt: { type: 'string' },
          width: { type: 'number', enum: [512, 768, 1024] },
          height: { type: 'number', enum: [512, 768, 1024] },
          steps: { type: 'number', minimum: 1, maximum: 50 },
          guidance_scale: { type: 'number', minimum: 1, maximum: 20 },
          count: { type: 'number', minimum: 1, maximum: 4 },
        },
        required: ['prompt'],
      },
      outputSchema: {
        type: 'object',
        properties: {
          images: { type: 'array' },
        },
      },
      costPerUnit: 2,
      supportedFormats: ['png', 'jpg'],
      rateLimit: {
        requestsPerMinute: 12,
        requestsPerDay: 250,
      },
    });

    // ===== VOICE GENERATION TOOLS =====
    this.register({
      id: 'voice-gen-elevenlabs',
      name: 'Voice Generation - ElevenLabs',
      provider: 'elevenlabs-tts',
      modality: 'voice',
      description: 'Premium natural-sounding voice synthesis with 29+ languages',
      version: '1.0.0',
      status: 'active',
      inputSchema: {
        type: 'object',
        properties: {
          text: { type: 'string', description: 'Text to convert to speech (max 5000 chars)' },
          voice: { type: 'string', description: 'Voice ID (Adam, Bella, Chris, etc.)' },
          language: { type: 'string', description: 'Language code (en, es, fr, etc.)' },
          speed: { type: 'number', minimum: 0.5, maximum: 2.0, description: 'Playback speed' },
          stability: { type: 'number', minimum: 0, maximum: 1, description: 'Voice stability (0-1)' },
          similarityBoost: { type: 'number', minimum: 0, maximum: 1, description: 'Voice similarity (0-1)' },
        },
        required: ['text', 'voice'],
      },
      outputSchema: {
        type: 'object',
        properties: {
          audioUrl: { type: 'string' },
          duration: { type: 'number' },
          format: { type: 'string' },
        },
      },
      costPerUnit: 3,
      supportedFormats: ['mp3', 'wav', 'm4a'],
      rateLimit: { requestsPerMinute: 30, requestsPerDay: 1000 },
    });

    this.register({
      id: 'voice-gen-openai',
      name: 'Voice Generation - OpenAI TTS',
      provider: 'openai-tts',
      modality: 'voice',
      description: 'OpenAI text-to-speech with natural speech patterns',
      version: '1.0.0',
      status: 'active',
      inputSchema: {
        type: 'object',
        properties: {
          text: { type: 'string', description: 'Text to convert (max 4096 chars)' },
          voice: { type: 'string', description: 'Voice (alloy, echo, fable, onyx, nova, shimmer)' },
          speed: { type: 'number', minimum: 0.25, maximum: 4.0, description: 'Playback speed' },
          model: { type: 'string', description: 'Model (tts-1 or tts-1-hd)' },
        },
        required: ['text', 'voice'],
      },
      outputSchema: {
        type: 'object',
        properties: {
          audioUrl: { type: 'string' },
          duration: { type: 'number' },
          format: { type: 'string' },
        },
      },
      costPerUnit: 2,
      supportedFormats: ['mp3', 'opus', 'aac', 'flac'],
      rateLimit: { requestsPerMinute: 20, requestsPerDay: 500 },
    });

    this.register({
      id: 'voice-gen-bark',
      name: 'Voice Generation - Bark',
      provider: 'bark',
      modality: 'voice',
      description: 'Open-source voice synthesis with diverse speaker support',
      version: '1.0.0',
      status: 'active',
      inputSchema: {
        type: 'object',
        properties: {
          text: { type: 'string', description: 'Text to convert to speech' },
          speaker: { type: 'string', description: 'Speaker preset (male, female, kid, etc.)' },
          language: { type: 'string', description: 'Language (en, de, es, etc.)' },
        },
        required: ['text', 'speaker'],
      },
      outputSchema: {
        type: 'object',
        properties: {
          audioUrl: { type: 'string' },
          duration: { type: 'number' },
          format: { type: 'string' },
        },
      },
      costPerUnit: 1,
      supportedFormats: ['wav', 'mp3'],
      rateLimit: { requestsPerMinute: 10, requestsPerDay: 200 },
    });

    this.register({
      id: 'voice-clone-rvc',
      name: 'Voice Cloning - RVC (Retrieval-based Voice Conversion)',
      provider: 'rvc',
      modality: 'voice-cloning',
      description: 'AI voice cloning with reference audio file',
      version: '1.0.0',
      status: 'active',
      inputSchema: {
        type: 'object',
        properties: {
          text: { type: 'string', description: 'Text to generate speech from' },
          voiceFileUrl: { type: 'string', description: 'URL to reference voice audio (30s-2m sample)' },
          voiceId: { type: 'string', description: 'Unique voice identifier for this clone' },
          quality: { type: 'string', description: 'Audio quality (standard, high, premium)' },
          speed: { type: 'number', minimum: 0.5, maximum: 2.0, description: 'Speech rate' },
        },
        required: ['text', 'voiceFileUrl'],
      },
      outputSchema: {
        type: 'object',
        properties: {
          audioUrl: { type: 'string' },
          duration: { type: 'number' },
          format: { type: 'string' },
          voiceId: { type: 'string' },
        },
      },
      costPerUnit: 5,
      maxFileSize: 120000000, // 120MB for voice upload
      supportedFormats: ['mp3', 'wav', 'flac'],
      rateLimit: { requestsPerMinute: 5, requestsPerDay: 100 },
    });

    // ===== VIDEO EDITING TOOLS =====
    this.register({
      id: 'video-edit-trim',
      name: 'Video Editing - Trim',
      provider: 'runwayml',
      modality: 'editing',
      description: 'Trim video to specified duration',
      version: '1.0.0',
      status: 'active',
      inputSchema: {
        type: 'object',
        properties: {
          videoUrl: { type: 'string' },
          startTime: { type: 'number' },
          endTime: { type: 'number' },
        },
        required: ['videoUrl', 'startTime', 'endTime'],
      },
      outputSchema: {
        type: 'object',
        properties: {
          videoUrl: { type: 'string' },
          duration: { type: 'number' },
        },
      },
      costPerUnit: 5,
    });

    this.register({
      id: 'video-edit-upscale',
      name: 'Video Editing - Upscale',
      provider: 'stability-ai',
      modality: 'editing',
      description: 'Upscale video to higher resolution',
      version: '1.0.0',
      status: 'active',
      inputSchema: {
        type: 'object',
        properties: {
          videoUrl: { type: 'string' },
          targetResolution: { type: 'string', enum: ['720p', '1080p', '1440p', '2160p'] },
        },
        required: ['videoUrl', 'targetResolution'],
      },
      outputSchema: {
        type: 'object',
        properties: {
          videoUrl: { type: 'string' },
          resolution: { type: 'string' },
        },
      },
      costPerUnit: 15,
    });

    // ===== IMAGE EDITING TOOLS =====
    // 1. Background Removal
    this.register({
      id: 'img-edit-bg-remove',
      name: 'Background Removal',
      provider: 'removal-ai',
      modality: 'image-editing',
      description: 'Remove background from images - transparent or custom color',
      version: '1.0.0',
      status: 'active',
      inputSchema: {
        type: 'object',
        properties: {
          imageUrl: { type: 'string' },
          outputFormat: { type: 'string', enum: ['png-transparent', 'jpg-white', 'jpg-custom'] },
          customColor: { type: 'string', description: 'Hex color for background (if jpg-custom)' },
        },
        required: ['imageUrl'],
      },
      outputSchema: {
        type: 'object',
        properties: {
          imageUrl: { type: 'string' },
          format: { type: 'string' },
        },
      },
      costPerUnit: 3,
      supportedFormats: ['png', 'jpg'],
      rateLimit: {
        requestsPerMinute: 10,
        requestsPerDay: 200,
      },
    });

    // 2. Upscale 4x/8x
    this.register({
      id: 'img-edit-upscale',
      name: 'Image Upscale (4x/8x)',
      provider: 'upscayl',
      modality: 'image-editing',
      description: 'Upscale images to 4x or 8x resolution with AI enhancement',
      version: '1.0.0',
      status: 'active',
      inputSchema: {
        type: 'object',
        properties: {
          imageUrl: { type: 'string' },
          scale: { type: 'string', enum: ['4x', '8x'] },
          model: { type: 'string', enum: ['realesrgan', 'upscayl', 'esrgan'] },
        },
        required: ['imageUrl', 'scale'],
      },
      outputSchema: {
        type: 'object',
        properties: {
          imageUrl: { type: 'string' },
          scale: { type: 'string' },
          originalSize: { type: 'object' },
          newSize: { type: 'object' },
        },
      },
      costPerUnit: 5,
      supportedFormats: ['png', 'jpg'],
      rateLimit: {
        requestsPerMinute: 5,
        requestsPerDay: 100,
      },
    });

    // 3. Face Enhancement
    this.register({
      id: 'img-edit-face-enhance',
      name: 'Face Enhancement',
      provider: 'faceapi',
      modality: 'image-editing',
      description: 'Enhance face clarity, smoothness, and details',
      version: '1.0.0',
      status: 'active',
      inputSchema: {
        type: 'object',
        properties: {
          imageUrl: { type: 'string' },
          strength: { type: 'number', minimum: 0.1, maximum: 1.0 },
          enhanceType: { type: 'string', enum: ['beauty', 'clarity', 'detail', 'all'] },
        },
        required: ['imageUrl'],
      },
      outputSchema: {
        type: 'object',
        properties: {
          imageUrl: { type: 'string' },
          detectedFaces: { type: 'number' },
          enhancementType: { type: 'string' },
        },
      },
      costPerUnit: 2,
      supportedFormats: ['png', 'jpg'],
      rateLimit: {
        requestsPerMinute: 15,
        requestsPerDay: 300,
      },
    });

    // 4. Object Removal
    this.register({
      id: 'img-edit-obj-remove',
      name: 'Object Removal',
      provider: 'stability-ai',
      modality: 'image-editing',
      description: 'Remove unwanted objects from images using AI inpainting',
      version: '1.0.0',
      status: 'active',
      inputSchema: {
        type: 'object',
        properties: {
          imageUrl: { type: 'string' },
          maskUrl: { type: 'string', description: 'Mask image showing area to remove' },
          prompt: { type: 'string', description: 'What to fill (optional)' },
          strength: { type: 'number', minimum: 0.5, maximum: 1.0 },
        },
        required: ['imageUrl', 'maskUrl'],
      },
      outputSchema: {
        type: 'object',
        properties: {
          imageUrl: { type: 'string' },
          objectsRemoved: { type: 'number' },
        },
      },
      costPerUnit: 4,
      supportedFormats: ['png', 'jpg'],
      rateLimit: {
        requestsPerMinute: 8,
        requestsPerDay: 150,
      },
    });

    // 5. Replace Background
    this.register({
      id: 'img-edit-bg-replace',
      name: 'Replace Background',
      provider: 'stability-ai',
      modality: 'image-editing',
      description: 'Replace background with custom image, color, or AI-generated background',
      version: '1.0.0',
      status: 'active',
      inputSchema: {
        type: 'object',
        properties: {
          imageUrl: { type: 'string' },
          backgroundType: { type: 'string', enum: ['color', 'image', 'ai-generated'] },
          backgroundValue: { type: 'string', description: 'Color hex, image URL, or AI prompt' },
        },
        required: ['imageUrl', 'backgroundType', 'backgroundValue'],
      },
      outputSchema: {
        type: 'object',
        properties: {
          imageUrl: { type: 'string' },
          backgroundType: { type: 'string' },
        },
      },
      costPerUnit: 4,
      supportedFormats: ['png', 'jpg'],
      rateLimit: {
        requestsPerMinute: 8,
        requestsPerDay: 150,
      },
    });

    // 6. Color Correction
    this.register({
      id: 'img-edit-color-correct',
      name: 'Color Correction',
      provider: 'adobe',
      modality: 'image-editing',
      description: 'Auto-correct white balance, exposure, contrast, and saturation',
      version: '1.0.0',
      status: 'active',
      inputSchema: {
        type: 'object',
        properties: {
          imageUrl: { type: 'string' },
          correctionType: { type: 'string', enum: ['auto', 'white-balance', 'exposure', 'contrast', 'vibrance'] },
          strength: { type: 'number', minimum: 0, maximum: 1.0 },
        },
        required: ['imageUrl'],
      },
      outputSchema: {
        type: 'object',
        properties: {
          imageUrl: { type: 'string' },
          corrections: { type: 'object' },
        },
      },
      costPerUnit: 2,
      supportedFormats: ['png', 'jpg'],
      rateLimit: {
        requestsPerMinute: 20,
        requestsPerDay: 500,
      },
    });

    // 7. Style Transfer
    this.register({
      id: 'img-edit-style-transfer',
      name: 'Style Transfer',
      provider: 'openai',
      modality: 'image-editing',
      description: 'Transfer artistic styles to images using AI',
      version: '1.0.0',
      status: 'active',
      inputSchema: {
        type: 'object',
        properties: {
          imageUrl: { type: 'string' },
          styleReferenceUrl: { type: 'string', description: 'Image to use as style reference' },
          styleOption: { type: 'string', enum: ['realistic', 'watercolor', 'oil-painting', 'sketch', 'anime', 'van-gogh', 'custom'] },
          strength: { type: 'number', minimum: 0, maximum: 1.0 },
        },
        required: ['imageUrl', 'styleOption'],
      },
      outputSchema: {
        type: 'object',
        properties: {
          imageUrl: { type: 'string' },
          style: { type: 'string' },
        },
      },
      costPerUnit: 5,
      supportedFormats: ['png', 'jpg'],
      rateLimit: {
        requestsPerMinute: 5,
        requestsPerDay: 100,
      },
    });

    // 8. Face Swap
    this.register({
      id: 'img-edit-face-swap',
      name: 'Face Swap',
      provider: 'faceapi',
      modality: 'image-editing',
      description: 'Swap faces between two images',
      version: '1.0.0',
      status: 'active',
      inputSchema: {
        type: 'object',
        properties: {
          sourceImageUrl: { type: 'string', description: 'Image with face to swap in' },
          targetImageUrl: { type: 'string', description: 'Image with face to replace' },
          quality: { type: 'string', enum: ['standard', 'high'] },
        },
        required: ['sourceImageUrl', 'targetImageUrl'],
      },
      outputSchema: {
        type: 'object',
        properties: {
          imageUrl: { type: 'string' },
          facesSwapped: { type: 'number' },
        },
      },
      costPerUnit: 6,
      supportedFormats: ['png', 'jpg'],
      rateLimit: {
        requestsPerMinute: 5,
        requestsPerDay: 80,
      },
    });
  }

  /**
   * Register a new tool
   */
  register(tool: AITool): void {
    this.tools.set(tool.id, tool);

    // Index by provider
    if (!this.toolsByProvider.has(tool.provider)) {
      this.toolsByProvider.set(tool.provider, []);
    }
    this.toolsByProvider.get(tool.provider)!.push(tool);

    // Index by modality
    if (!this.toolsByModality.has(tool.modality)) {
      this.toolsByModality.set(tool.modality, []);
    }
    this.toolsByModality.get(tool.modality)!.push(tool);
  }

  /**
   * Get tool by ID
   */
  getTool(toolId: string): AITool | null {
    return this.tools.get(toolId) || null;
  }

  /**
   * Get all tools
   */
  getAllTools(filter?: { provider?: ProviderName; modality?: AIModality; status?: string }): AITool[] {
    let result = Array.from(this.tools.values());

    if (filter?.provider) {
      result = result.filter((t) => t.provider === filter.provider);
    }

    if (filter?.modality) {
      result = result.filter((t) => t.modality === filter.modality);
    }

    if (filter?.status) {
      result = result.filter((t) => t.status === filter.status);
    }

    return result;
  }

  /**
   * Get tools for a specific provider
   */
  getToolsByProvider(provider: ProviderName): AITool[] {
    return this.toolsByProvider.get(provider) || [];
  }

  /**
   * Get tools for a specific modality
   */
  getToolsByModality(modality: AIModality): AITool[] {
    return this.toolsByModality.get(modality) || [];
  }

  /**
   * Get active tools for a modality
   */
  getActiveTool(modality: AIModality): AITool | null {
    const tools = this.getToolsByModality(modality).filter((t) => t.status === 'active');
    return tools.length > 0 ? tools[0] : null;
  }

  /**
   * List all available modalities
   */
  getAllModalities(): AIModality[] {
    return Array.from(this.toolsByModality.keys());
  }

  /**
   * List all registered providers
   */
  getAllProviders(): ProviderName[] {
    return Array.from(this.toolsByProvider.keys());
  }

  /**
   * Validate tool input against schema
   */
  validateToolInput(toolId: string, input: Record<string, unknown>): { valid: boolean; errors: string[] } {
    const tool = this.getTool(toolId);
    if (!tool) {
      return { valid: false, errors: ['Tool not found'] };
    }

    const errors: string[] = [];
    const schema = tool.inputSchema as any;

    if (schema.required) {
      for (const required of schema.required) {
        if (!(required in input)) {
          errors.push(`Missing required field: ${required}`);
        }
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Get tool registry summary
   */
  getSummary() {
    return {
      totalTools: this.tools.size,
      byModality: {
        video: this.toolsByModality.get('video')?.length || 0,
        image: this.toolsByModality.get('image')?.length || 0,
        voice: this.toolsByModality.get('voice')?.length || 0,
        editing: this.toolsByModality.get('editing')?.length || 0,
        text: this.toolsByModality.get('text')?.length || 0,
      },
      byProvider: Object.fromEntries(
        Array.from(this.toolsByProvider.entries()).map(([provider, tools]) => [
          provider,
          tools.length,
        ])
      ),
      activeTools: Array.from(this.tools.values()).filter((t) => t.status === 'active').length,
    };
  }
}

// Singleton instance
export const toolRegistry = new ToolRegistry();
