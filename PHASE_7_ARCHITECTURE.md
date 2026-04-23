# Phase 7: Storage & Media Management

**Target Date:** April 23, 2026  
**Estimated Duration:** 6-8 hours  
**Feature Completion:** 60% → 72%  
**Status:** 🚀 Ready to Implement

---

## 📋 Overview

Phase 7 handles video storage, retrieval, and media management. The system uses S3-compatible storage (MinIO for dev, AWS S3 or Supabase Storage for prod) to store generated videos and provide secure download links.

**Key Components:**
- Video upload/storage service
- Secure download endpoint
- Video URL generation
- Storage cleanup and quotas
- CDN integration (for production)

---

## 🎯 Deliverables

### 1. Storage Service

**File:** `apps/api/src/services/storage.service.ts` (NEW)

```typescript
export class StorageService {
  private s3Client: S3Client;
  private bucket: string = 'videos';

  constructor() {
    this.s3Client = new S3Client({
      region: env.s3Region,
      credentials: {
        accessKeyId: env.s3AccessKey,
        secretAccessKey: env.s3SecretKey,
      },
      endpoint: env.s3Endpoint,
    });
  }

  /**
   * Upload video buffer to S3
   */
  async uploadVideo(
    videoBuffer: Buffer,
    fileName: string,
    mimeType: string = 'video/mp4'
  ): Promise<{
    key: string;
    url: string;
    publicUrl: string;
  }> {
    const key = `videos/${Date.now()}-${fileName}`;

    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      Body: videoBuffer,
      ContentType: mimeType,
      ACL: 'private',
      Metadata: {
        'upload-date': new Date().toISOString(),
      },
    });

    await this.s3Client.send(command);

    // Generate signed URL (valid for 7 days)
    const url = await this.getSignedUrl(key, 7 * 24 * 60 * 60);

    // Public URL (for CDN)
    const publicUrl = `${env.s3PublicUrl}/${key}`;

    return { key, url, publicUrl };
  }

  /**
   * Generate signed download URL
   */
  async getSignedUrl(
    key: string,
    expirationSeconds: number = 3600
  ): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: key,
    });

    return await getSignedUrl(this.s3Client, command, {
      expiresIn: expirationSeconds,
    });
  }

  /**
   * Delete video from storage
   */
  async deleteVideo(key: string): Promise<void> {
    const command = new DeleteObjectCommand({
      Bucket: this.bucket,
      Key: key,
    });

    await this.s3Client.send(command);
  }

  /**
   * Get video metadata
   */
  async getVideoMetadata(key: string): Promise<any> {
    const command = new HeadObjectCommand({
      Bucket: this.bucket,
      Key: key,
    });

    const response = await this.s3Client.send(command);

    return {
      size: response.ContentLength,
      contentType: response.ContentType,
      lastModified: response.LastModified,
      metadata: response.Metadata,
    };
  }

  /**
   * List user's videos
   */
  async listUserVideos(userId: string, prefix: string = ''): Promise<any[]> {
    const keyPrefix = `videos/${prefix}`;

    const command = new ListObjectsV2Command({
      Bucket: this.bucket,
      Prefix: keyPrefix,
      MaxKeys: 100,
    });

    const response = await this.s3Client.send(command);

    return (response.Contents || []).map((item) => ({
      key: item.Key,
      size: item.Size,
      lastModified: item.LastModified,
    }));
  }

  /**
   * Calculate storage usage
   */
  async calculateStorageUsage(userId: string): Promise<number> {
    const videos = await this.listUserVideos(userId);
    return videos.reduce((total, video) => total + (video.size || 0), 0);
  }
}
```

---

### 2. Video Download Endpoint

**File:** `apps/api/src/pages/api/videos/[jobId]/download.ts` (NEW)

```typescript
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { jobId } = req.query;
  const session = await getServerSession(req, res, authOptions);

  if (!session?.user?.id) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    // Get job
    const job = await prisma.job.findUnique({
      where: { id: jobId as string },
      include: { video: true },
    });

    if (!job || job.userId !== session.user.id) {
      return res.status(404).json({ error: 'Video not found' });
    }

    if (job.status !== 'completed' || !job.video) {
      return res.status(400).json({ error: 'Video not ready for download' });
    }

    // Get signed URL from storage
    const storageService = new StorageService();
    const signedUrl = await storageService.getSignedUrl(
      job.video.storagePath,
      60 * 60 // 1 hour expiration
    );

    // For direct download, redirect to signed URL
    return res.status(200).json({
      downloadUrl: signedUrl,
      fileName: `${job.title}.mp4`,
      size: job.video.fileSizeBytes,
    });
  } catch (error) {
    logger.error('Download error:', error);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
```

---

### 3. Generation Model Update

**File:** `apps/api/prisma/schema.prisma` (Updated)

```prisma
model Generation {
  // ... existing fields ...

  // Phase 7: Storage fields
  storagePath       String?           // S3 key/path
  storageBucket     String?           // Which bucket
  fileSizeBytes     BigInt?           // Video file size
  duration          Int?              // Actual video duration
  metadata          Json?             // Frame rate, resolution, codec
  
  // Playback
  playbackUrl       String?           // CDN URL
  thumbnailUrl      String?           // Preview thumbnail
  transcodeStatus   String?           // pending, processing, completed
  
  // Cleanup
  deleteScheduledAt DateTime?         // When to delete video
  deleteRetries     Int @default(0)

  @@index([storagePath])
  @@index([deleteScheduledAt])
}
```

---

### 4. Updated Worker Processor

**File:** `apps/worker/src/processors/generateVideo.processor.ts` (Updated)

```typescript
export async function generateVideoProcessor(job: Job) {
  const { jobId, userId, ...params } = job.data;

  const provider = AIProviderFactory.create(process.env.PRIMARY_VIDEO_PROVIDER);
  const storage = new StorageService();

  try {
    // ... AI generation code (from Phase 6) ...

    if (status === 'completed') {
      // Download video from AI provider
      const videoBuffer = await provider.downloadVideo(
        job.data.externalJobUrl
      );

      // Upload to S3
      const { key, url, publicUrl } = await storage.uploadVideo(
        videoBuffer,
        `${jobId}.mp4`,
        'video/mp4'
      );

      // Get video metadata
      const metadata = await getVideoMetadata(videoBuffer);

      // Create Video record with storage info
      const video = await prisma.generation.create({
        data: {
          projectId: job.data.projectId,
          userId,
          prompt: params.prompt,
          style: params.style,
          duration: params.duration,
          subtitlesIncluded: params.subtitles,
          musicIncluded: params.music,
          status: 'completed',
          creditsCost: params.creditsRequired,
          outputVideoUrl: publicUrl,
          playbackUrl: publicUrl,
          storagePath: key,
          fileSizeBytes: videoBuffer.length,
          metadata: metadata,
          completedAt: new Date(),
        },
      });

      // Update job
      await prisma.job.update({
        where: { id: jobId },
        data: {
          status: 'completed',
          progress: 100,
          videoId: video.id,
          completedAt: new Date(),
        },
      });
    }
  } catch (error) {
    // ... error handling ...
  }
}
```

---

### 5. Video Cleanup Service

**File:** `apps/api/src/services/videoCleanup.service.ts` (NEW)

```typescript
export class VideoCleanupService {
  /**
   * Delete old videos (older than 90 days)
   * Run periodically via cron job
   */
  async cleanupOldVideos(): Promise<void> {
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

    const oldVideos = await prisma.generation.findMany({
      where: {
        completedAt: { lt: ninetyDaysAgo },
        deleteScheduledAt: { equals: null },
      },
      select: { id: true, storagePath: true },
    });

    for (const video of oldVideos) {
      try {
        // Delete from S3
        if (video.storagePath) {
          const storage = new StorageService();
          await storage.deleteVideo(video.storagePath);
        }

        // Update record
        await prisma.generation.update({
          where: { id: video.id },
          data: { deleteScheduledAt: new Date() },
        });
      } catch (error) {
        logger.error(`Failed to delete video ${video.id}:`, error);
        // Retry next cleanup cycle
      }
    }
  }

  /**
   * Calculate user's storage usage
   */
  async getUserStorageUsage(userId: string): Promise<{
    totalBytes: number;
    videoCount: number;
    percentage: number;
  }> {
    const videos = await prisma.generation.findMany({
      where: { userId },
      select: { fileSizeBytes: true },
    });

    const totalBytes = videos.reduce(
      (sum, v) => sum + (BigInt(v.fileSizeBytes || 0)),
      0n
    );

    const quotaBytes = BigInt(100 * 1024 * 1024 * 1024); // 100GB
    const percentage = (Number(totalBytes) / Number(quotaBytes)) * 100;

    return {
      totalBytes: Number(totalBytes),
      videoCount: videos.length,
      percentage,
    };
  }
}
```

---

### 6. API Endpoint: Upload Direct

**File:** `apps/api/src/pages/api/videos/upload.ts` (NEW)

For future: Allow users to upload source videos for processing.

```typescript
export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // Handle multipart file upload
  // Store in S3
  // Create Generation record
}
```

---

## 📁 Database Location Options

### Development
- **MinIO** (Docker) - Local S3-compatible storage
- Configuration: `S3_ENDPOINT=http://localhost:9000`

### Production Options

**Option 1: AWS S3** (Most flexible)
```env
S3_ENDPOINT=https://s3.amazonaws.com
S3_REGION=us-east-1
S3_ACCESS_KEY=AKIAIOSFODNN7EXAMPLE
S3_SECRET_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
S3_BUCKET=aividstudio-videos
```

**Option 2: Supabase Storage** (PostgreSQL-native)
```env
S3_ENDPOINT=https://xyzxyzxyz.supabase.co/storage/v1
S3_BUCKET=videos
# Uses service role key instead of keys
```

**Option 3: Cloudflare R2** (Lower cost)
```env
S3_ENDPOINT=https://xyz.r2.cloudflarestorage.com
S3_REGION=auto
S3_BUCKET=videos
```

---

## 🚀 Implementation Checklist

- [ ] Install AWS SDK: `pnpm add @aws-sdk/client-s3`
- [ ] Create StorageService class
- [ ] Implement upload functionality
- [ ] Implement download endpoint
- [ ] Update Generation model with storage fields
- [ ] Update worker processor with storage integration
- [ ] Create cleanup service
- [ ] Add cron job for periodic cleanup
- [ ] Write tests for storage operations
- [ ] Test with MinIO locally
- [ ] Test with real S3 (if available)
- [ ] Update environment configuration
- [ ] Create storage documentation

---

## 📊 Storage Quotas

| Plan | Free | Pro | Enterprise |
|------|------|-----|-----------|
| Storage | 1 GB | 100 GB | 1 TB |
| Videos | ~50 | ~500 | Unlimited |
| Retention | 30 days | 90 days | Unlimited |
| Download Speed | 1 Mbps | 10 Mbps | Unlimited |

---

## 🚀 CDN Integration (Future)

For production, add CloudFlare or Cloudfront in front of S3:
- Faster downloads globally
- Caching of popular videos
- Lower S3 bandwidth costs

---

## Next: Phase 8 - Billing & Credits
Once storage is implemented, proceed to Phase 8 for Stripe integration and credit system.
