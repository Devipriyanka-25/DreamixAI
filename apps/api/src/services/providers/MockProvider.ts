/**
 * Mock provider for development and testing
 * Simulates video generation without using real API calls
 */

import { BaseAIProvider, VideoGenerationParams, GenerationStatus } from './BaseProvider';

export class MockProvider extends BaseAIProvider {
  name = 'mock';

  /**
   * Mock video generation - immediately returns success
   */
  async submitVideoGeneration(params: VideoGenerationParams): Promise<string> {
    // Generate a fake job ID
    const jobId = `mock-job-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

    console.log(`[Mock Provider] Video generation submitted: ${jobId}`);
    console.log(`  Title: ${params.title}`);
    console.log(`  Prompt: ${params.prompt}`);
    console.log(`  Duration: ${params.duration}s`);

    return jobId;
  }

  /**
   * Mock status check - simulates progress then completion
   */
  async checkGenerationStatus(externalJobId: string): Promise<GenerationStatus> {
    // In a real scenario, we'd query the external provider's API
    // For mock, we'll simulate progress based on timing

    const jobAge = Date.now() - parseInt(externalJobId.split('-')[2]);
    const totalDuration = 30000; // 30 seconds simulation
    
    if (jobAge < 5000) {
      // First 5 seconds: processing
      return {
        status: 'processing',
        progress: Math.floor((jobAge / 5000) * 30),
      };
    } else if (jobAge < 15000) {
      // Next 10 seconds: more processing
      return {
        status: 'processing',
        progress: Math.floor(30 + ((jobAge - 5000) / 10000) * 50),
      };
    } else if (jobAge < totalDuration) {
      // Final phase
      return {
        status: 'processing',
        progress: Math.floor(80 + ((jobAge - 15000) / (totalDuration - 15000)) * 20),
      };
    } else {
      // Completed
      return {
        status: 'completed',
        progress: 100,
        videoUrl: 'https://example.com/mock-video.mp4',
        completedAt: new Date(),
      };
    }
  }

  /**
   * Mock video download - returns a small dummy video buffer
   */
  async downloadVideo(videoUrl: string): Promise<Buffer> {
    // Create a minimal MP4 buffer for testing
    // This is just for demonstration - real videos would be much larger
    const dummyMp4 = Buffer.from([
      0x00, 0x00, 0x00, 0x20, 0x66, 0x74, 0x79, 0x70, // ftyp
      0x69, 0x73, 0x6f, 0x6d, 0x00, 0x00, 0x00, 0x00,
      0x69, 0x73, 0x6f, 0x6d, 0x69, 0x73, 0x6f, 0x32,
      0x6d, 0x70, 0x34, 0x31, 0x69, 0x73, 0x6f, 0x70,
    ]);

    console.log(`[Mock Provider] Downloaded mock video: ${dummyMp4.length} bytes`);
    return dummyMp4;
  }

  /**
   * Mock cancel - just logs the request
   */
  async cancelGeneration(externalJobId: string): Promise<void> {
    console.log(`[Mock Provider] Video generation cancelled: ${externalJobId}`);
  }
}
