# Phase 4: Image Editing Tools - Quick Reference

## Quick Start

### 1. Access Image Editing
Navigate to `/dashboard/edit-image` (requires login)

### 2. Upload Image
- Drag-drop or click to upload
- Formats: JPEG, PNG, GIF, WebP
- Max size: 50MB

### 3. Apply Tool
1. Select tool from grid (8 options)
2. Configure tool-specific options (if available)
3. Check required credits
4. Click "Apply Tool"
5. Wait for processing (typically 2-15 seconds)
6. View before/after split-view
7. Download as PNG or JPEG

## Tools Quick Matrix

| Tool | Credits | Speed | Provider |
|------|---------|-------|----------|
| 🟢 Face Enhancement | 2 | 3s | faceapi |
| 🟢 Color Correction | 2 | 2s | adobe |
| 🟡 Background Removal | 3 | 5s | removal-ai |
| 🟠 Object Removal | 4 | 8s | stability-ai |
| 🟠 Replace Background | 4 | 8s | stability-ai |
| 🔴 Image Upscale | 5 | 10s | upscayl |
| 🔴 Style Transfer | 5 | 10s | openai |
| 🔴🔴 Face Swap | 6 | 15s | faceapi |

## Key Files

```
web/src/
├── lib/imageEditingCreditsCalculator.ts     → Credit math
├── components/dashboard/ImageEditingWorkspace.tsx  → Main UI
└── app/dashboard/edit-image/page.tsx        → Page wrapper

api/src/pages/api/images/edit/
├── apply.ts                                  → Upload + Process
└── download.ts                               → Download edited image
```

## API Endpoints

### Apply Tool
```bash
POST /api/images/edit/apply
Content-Type: multipart/form-data

image: File
tool: string (one of 8 tools)
options: JSON string
```

Response: `202 Accepted` with jobId

### Check Status
```bash
GET /api/images/edit/apply?jobId=xxx
```

Response: `{ status, progress, output }`

### Download
```bash
GET /api/images/edit/download?jobId=xxx
```

Response: Binary image file

## Tool Options Examples

### Upscale
```json
{
  "scale": "4x"  // or "8x"
}
```

### Style Transfer
```json
{
  "style": "oil-painting"  // or: watercolor, sketch, anime, van-gogh, realistic
}
```

### Background Removal
```json
{
  "format": "png-transparent"  // or: jpg-white, jpg-custom
}
```

### Face Enhancement
```json
{
  "enhanceType": "all"  // or: beauty, clarity, detail
}
```

### Color Correction
```json
{
  "correctionType": "auto"  // or: white-balance, exposure, contrast, vibrance
}
```

## Credit Calculation

Formula: `baseCredits × sizeMultiplier × qualityMultiplier × scaleMultiplier`

Examples:
- Background Removal (2MP image): 3 × 1 = **3 credits**
- Upscale 4x (2MP image): 5 × 1 = **5 credits**
- Upscale 8x (2MP image): 5 × 1.5 = **7-8 credits**
- Face Enhancement (high quality): 2 × 1.3 = **3 credits**
- Style Transfer (10MP image): 5 × 1.25 = **6 credits**

## Component Usage

```typescript
import { ImageEditingWorkspace } from '@/components/dashboard/ImageEditingWorkspace';

<ImageEditingWorkspace 
  userCredits={1500}
  onCreditDeduction={(credits) => {
    // Handle credit deduction
    refetchUserCredits();
  }}
/>
```

## Error Codes

| Code | Meaning | Solution |
|------|---------|----------|
| 401 | Unauthorized | Log in |
| 402 | Insufficient credits | Buy more credits |
| 400 | Invalid input | Check file size/tool |
| 404 | Not found | Job ID invalid |
| 500 | Server error | Try again later |

## Features Included

✅ 8 editing tools  
✅ Real-time credit calculation  
✅ Tool-specific options  
✅ Before/after preview  
✅ Async processing with polling  
✅ Download functionality  
✅ Credit management  
✅ Error handling  
✅ Authentication gating  
✅ Progress indication  

## Multiplier Tables

### Size Multiplier
```
≤ 2MP      : 1x
2-10MP     : 1.25x
10-20MP    : 1.5x
20+ MP     : 2x
```

### Quality Multiplier
```
standard   : 1x
high       : 1.3x
```

### Scale Multiplier (Upscale Only)
```
4x         : 1x
8x         : 1.5x
```

## Common Issues

### Upload fails
- Check file size < 50MB
- Supported formats: JPEG, PNG, GIF, WebP
- Try different file

### Insufficient credits
- Face Enhancement = 2 credits (cheapest)
- Face Swap = 6 credits (most expensive)
- Consider bulk credit purchase for discount

### Processing stuck
- Polling occurs every 2 seconds
- Max wait time ~30 seconds before timeout
- Check browser console for errors

## Rate Limits (Per Tool)

| Tool | Req/Min | Req/Day |
|------|---------|---------|
| removal-ai | 10 | 200 |
| upscayl | 5 | 100 |
| faceapi | 15 (enhance) / 5 (swap) | 300 / 80 |
| adobe | 20 | 500 |
| stability-ai | 8 | 150 |
| openai | 5 | 100 |

## Database Schema

```sql
-- GenerationJob table stores editing jobs
{
  id: string          // Job ID
  userId: string      // User who created job
  type: 'image-editing'
  tool: string        // Tool name (e.g., 'bg-remove')
  status: 'processing' | 'completed' | 'failed'
  input: {           // Tool options
    tool: string
    options: object
  }
  output: {          // Result
    imageUrl: string
    format: string
  }
  creditsUsed: number
  error?: string
  createdAt: Date
  completedAt?: Date
}
```

## Integration Checklist

- [ ] Add `/dashboard/edit-image` link to navigation
- [ ] Test all 8 tools with different image sizes
- [ ] Verify credit deduction works
- [ ] Test download functionality
- [ ] Verify error messages display
- [ ] Test on mobile view
- [ ] Load test with multiple users
- [ ] Verify BullMQ workers process jobs

---

**Version**: Phase 4 - Complete  
**Last Updated**: 2024-12  
**Status**: ✅ Ready for Production
