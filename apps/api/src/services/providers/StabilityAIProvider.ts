/**
 * Stability AI provider for real video generation
 * Uses Stable Video Diffusion API
 * 
 * API: https://platform.stability.ai/docs/api-reference#tag/Video
 * Pricing: ~$0.05-$0.10 per video
 */

import { BaseAIProvider, VideoGenerationParams, GenerationStatus } from './BaseProvider';

interface StabilityAIResponse {
  id: string;
  status: string;
  result?: {
    finished_at: string;
    seed: number;
    clip: {
      id: string;
      url: string;
    };
  };
  failure_reason?: string;
}

export class StabilityAIProvider extends BaseAIProvider {
  name = 'stability-ai';
  private apiKey: string;
  private apiUrl = 'https://api.stability.ai/v2beta';
  private engineId = 'stable-video-diffusion-1'; // or "stable-video-diffusion-1-svd"

  constructor() {
    super();
    this.apiKey = process.env.STABILITY_AI_API_KEY || '';

    if (!this.apiKey) {
      console.warn(
        '[StabilityAI] API key not configured. Set STABILITY_AI_API_KEY environment variable.'
      );
    }
  }

  /**
   * Submit video generation request to Stability AI
   */
  async submitVideoGeneration(params: VideoGenerationParams): Promise<string> {
    if (!this.apiKey) {
      throw new Error('Stability AI API key not configured');
    }

    try {
      const formData = new FormData();
      formData.append('prompt', params.prompt);
      formData.append('output_format', 'mp4');
      formData.append('cfg_scale', '7.5'); // Guidance scale for text adherence
      formData.append('motion_bucket_id', '127'); // Motion intensity (0-255)
      
      // Duration mapping (Stability AI supports 5-30 second videos)
      const duration = Math.min(Math.max(params.duration, 5), 30);
      formData.append('seconds', duration.toString());

      const response = await fetch(
        `${this.apiUrl}/video/video-to-video`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
          },
          body: formData,
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          `Stability AI error: ${response.status} - ${errorData.message || 'Unknown error'}`
        );
      }

      const data = (await response.json()) as StabilityAIResponse;

      if (!data.id) {
        throw new Error('No job ID returned from Stability AI');
      }

      console.log(`[Stability AI] Video generation submitted: ${data.id}`);
      return data.id;
    } catch (error) {
      console.error('[Stability AI] Submission failed:', error);
      throw error;
    }
  }

  /**
   * Check generation status
   */
  async checkGenerationStatus(externalJobId: string): Promise<GenerationStatus> {
    if (!this.apiKey) {
      throw new Error('Stability AI API key not configured');
    }

    try {
      const response = await fetch(
        `${this.apiUrl}/video/result/${externalJobId}`,
        {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
          },
        }
      );

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Job not found');
        }
        throw new Error(`Stability AI error: ${response.status}`);
      }

      const data = (await response.json()) as StabilityAIResponse;

      // Map Stability AI status to our status
      switch (data.status) {
        case 'in-progress':
          return {
            status: 'processing',
            progress: 50, // Stability AI doesn't provide progress percentage
          };

        case 'completed':
          if (!data.result?.clip?.url) {
            throw new Error('No video URL in completed response');
          }
          return {
            status: 'completed',
            progress: 100,
            videoUrl: data.result.clip.url,
            completedAt: data.result.finished_at
              ? new Date(data.result.finished_at)
              : new Date(),
          };

        case 'failed':
          return {
            status: 'failed',
            errorMessage: data.failure_reason || 'Generation failed',
          };

        default:
          return {
            status: 'processing',
            progress: 25,
          };
      }
    } catch (error) {
      console.error('[Stability AI] Status check failed:', error);
      throw error;
    }
  }

  /**
   * Download video from URL
   */
  async downloadVideo(videoUrl: string): Promise<Buffer> {
    try {
      const buffer = await this.downloadFromUrl(videoUrl);
      console.log(`[Stability AI] Downloaded video: ${buffer.length} bytes`);
      return buffer;
    } catch (error) {
      console.error('[Stability AI] Download failed:', error);
      throw error;
    }
  }

  /**
   * Cancel generation
   */
  async cancelGeneration(externalJobId: string): Promise<void> {
    if (!this.apiKey) {
      throw new Error('Stability AI API key not configured');
    }

    try {
      const response = await fetch(
        `${this.apiUrl}/video/result/${externalJobId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to cancel: ${response.status}`);
      }

      console.log(`[Stability AI] Generation cancelled: ${externalJobId}`);
    } catch (error) {
      console.error('[Stability AI] Cancellation failed:', error);
      throw error;
    }
  }
}
