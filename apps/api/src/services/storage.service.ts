/**
 * Storage service for video upload/download and management
 * Supports S3-compatible storage (MinIO for dev, AWS S3 for prod)
 */

import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  ListObjectsV2Command,
  HeadObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { env } from '@/utils/env';

export interface StorageUploadResult {
  key: string; // S3 object key
  url: string; // Signed URL for access
  publicUrl: string; // Public CDN URL
  size: number;
}

export interface VideoMetadata {
  size: number;
  contentType: string;
  lastModified?: Date;
  duration?: number;
  resolution?: string;
  codec?: string;
}

export class StorageService {
  private s3Client: S3Client;
  private bucket: string;

  constructor() {
    this.s3Client = new S3Client({
      region: env.s3Region,
      credentials: {
        accessKeyId: env.s3AccessKey,
        secretAccessKey: env.s3SecretKey,
      },
      // For MinIO, we need to override the endpoint
      endpoint: env.s3Endpoint,
      forcePathStyle: true, // Important for MinIO
    } as any);

    this.bucket = env.s3Bucket;
  }

  /**
   * Upload video buffer to S3
   */
  async uploadVideo(
    videoBuffer: Buffer,
    fileName: string,
    metadata?: Partial<VideoMetadata>
  ): Promise<StorageUploadResult> {
    const key = `videos/${Date.now()}-${fileName}`;

    try {
      const command = new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: videoBuffer,
        ContentType: metadata?.contentType || 'video/mp4',
        Metadata: {
          'upload-date': new Date().toISOString(),
          'duration': metadata?.duration?.toString() || '0',
        },
        // Public read for development
        // In production, use ACL: 'private' and signed URLs only
        ACL: env.isProduction ? 'private' : 'public-read',
      });

      await this.s3Client.send(command);

      // Generate signed URL (valid for 7 days)
      const signedUrl = await this.getSignedUrl(key, 7 * 24 * 60 * 60);

      // Public URL
      const publicUrl = env.isProduction
        ? signedUrl // Use signed URL in production
        : `${env.s3PublicUrl}/${key}`; // Use public URL in dev

      console.log(`[Storage] Video uploaded: ${key} (${videoBuffer.length} bytes)`);

      return {
        key,
        url: signedUrl,
        publicUrl,
        size: videoBuffer.length,
      };
    } catch (error) {
      console.error('[Storage] Upload failed:', error);
      throw new Error(`Failed to upload video: ${error}`);
    }
  }

  /**
   * Generate signed download URL (valid for specified duration)
   */
  async getSignedUrl(
    key: string,
    expirationSeconds: number = 3600 // 1 hour default
  ): Promise<string> {
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
      });

      const url = await getSignedUrl(this.s3Client, command, {
        expiresIn: expirationSeconds,
      });

      return url;
    } catch (error) {
      console.error('[Storage] Failed to generate signed URL:', error);
      throw error;
    }
  }

  /**
   * Delete video from storage
   */
  async deleteVideo(key: string): Promise<void> {
    try {
      const command = new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key,
      });

      await this.s3Client.send(command);
      console.log(`[Storage] Video deleted: ${key}`);
    } catch (error) {
      console.error('[Storage] Delete failed:', error);
      throw error;
    }
  }

  /**
   * Get video metadata
   */
  async getVideoMetadata(key: string): Promise<VideoMetadata> {
    try {
      const command = new HeadObjectCommand({
        Bucket: this.bucket,
        Key: key,
      });

      const response = await this.s3Client.send(command);

      return {
        size: response.ContentLength || 0,
        contentType: response.ContentType || 'video/mp4',
        lastModified: response.LastModified,
        duration: response.Metadata?.['duration']
          ? parseInt(response.Metadata['duration'])
          : undefined,
      };
    } catch (error) {
      console.error('[Storage] Failed to get metadata:', error);
      throw error;
    }
  }

  /**
   * List videos with prefix
   */
  async listVideos(prefix: string = '', maxKeys: number = 100): Promise<string[]> {
    try {
      const command = new ListObjectsV2Command({
        Bucket: this.bucket,
        Prefix: prefix,
        MaxKeys: maxKeys,
      });

      const response = await this.s3Client.send(command);

      return (response.Contents || []).map((item) => item.Key || '');
    } catch (error) {
      console.error('[Storage] List failed:', error);
      throw error;
    }
  }

  /**
   * Calculate total storage size
   */
  async calculateTotalSize(prefix: string = ''): Promise<number> {
    try {
      const command = new ListObjectsV2Command({
        Bucket: this.bucket,
        Prefix: prefix,
      });

      let totalSize = 0;
      let continuationToken: string | undefined;

      // Handle pagination
      for (;;) {
        const response = await this.s3Client.send(command);

        for (const item of response.Contents || []) {
          totalSize += item.Size || 0;
        }

        if (!response.IsTruncated) {
          break;
        }

        continuationToken = response.NextContinuationToken;
      }

      return totalSize;
    } catch (error) {
      console.error('[Storage] Calculate size failed:', error);
      throw error;
    }
  }

  /**
   * Download video to buffer
   */
  async downloadVideo(key: string): Promise<Buffer> {
    try {
      const command = new GetObjectCommand({
        Bucket: this.bucket,
        Key: key,
      });

      const response = await this.s3Client.send(command);

      if (!response.Body) {
        throw new Error('No body in response');
      }

      // Convert stream to buffer
      const chunks: Uint8Array[] = [];
      const bodyChunks = response.Body as any;

      for await (const chunk of bodyChunks) {
        chunks.push(chunk);
      }

      const buffer = Buffer.concat(chunks.map((c) => Buffer.from(c)));
      console.log(`[Storage] Video downloaded: ${key} (${buffer.length} bytes)`);

      return buffer;
    } catch (error) {
      console.error('[Storage] Download failed:', error);
      throw error;
    }
  }

  /**
   * Check if object exists
   */
  async exists(key: string): Promise<boolean> {
    try {
      const command = new HeadObjectCommand({
        Bucket: this.bucket,
        Key: key,
      });

      await this.s3Client.send(command);
      return true;
    } catch (error: any) {
      if (error.name === 'NotFound') {
        return false;
      }
      throw error;
    }
  }
}

// Export singleton instance
export const storageService = new StorageService();
