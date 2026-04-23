/**
 * Base Provider interface for AI video generation
 * All providers must implement this interface
 */

export interface VideoGenerationParams {
  title: string;
  prompt: string;
  duration: number; // seconds
  style?: string;
  aspectRatio?: string;
  quality?: 'standard' | 'high';
}

export interface GenerationStatus {
  status: 'queued' | 'processing' | 'completed' | 'failed';
  progress?: number;
  videoUrl?: string;
  errorMessage?: string;
  completedAt?: Date;
}

export interface AIVideoProvider {
  name: string;
  
  /**
   * Submit a video generation request to the provider
   * Returns external job ID
   */
  submitVideoGeneration(params: VideoGenerationParams): Promise<string>;

  /**
   * Check the status of a generation request
   */
  checkGenerationStatus(externalJobId: string): Promise<GenerationStatus>;

  /**
   * Download the generated video
   */
  downloadVideo(videoUrl: string): Promise<Buffer>;

  /**
   * Cancel a generation request
   */
  cancelGeneration?(externalJobId: string): Promise<void>;
}

/**
 * Base class with common functionality
 */
export abstract class BaseAIProvider implements AIVideoProvider {
  abstract name: string;

  abstract submitVideoGeneration(params: VideoGenerationParams): Promise<string>;
  abstract checkGenerationStatus(externalJobId: string): Promise<GenerationStatus>;
  abstract downloadVideo(videoUrl: string): Promise<Buffer>;

  /**
   * Download a file from URL and return as buffer
   */
  protected async downloadFromUrl(url: string): Promise<Buffer> {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to download: ${response.statusText}`);
      }
      return Buffer.from(await response.arrayBuffer());
    } catch (error) {
      throw new Error(`Download failed: ${error}`);
    }
  }

  /**
   * Sleep utility
   */
  protected async sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
