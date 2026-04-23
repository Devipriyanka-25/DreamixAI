# Phase 5: Video Generation - Quick Reference

## 🚀 Quick Start

Navigate to `/dashboard/generate-video` after logging in.

## The 6 Models at a Glance

| Model | Speed | Quality | Cost | Max | Best For |
|-------|-------|---------|------|-----|----------|
| ⚡ Kling | Ultra Fast | Good | 10 cr | 60s | Quick videos |
| 🎨 Pika | Very Fast | Excellent | 12 cr | 60s | Creative |
| 🎬 Runway | Fast | Professional | 15 cr | 120s | Commercial |
| 🏆 Luma | Moderate | Exceptional | 18 cr | 120s | Premium |
| 🚀 Veo | Coming | Outstanding | 20 cr | 180s | Soon |
| 🎬 Sora | Coming | Hollywood | 30 cr | 120s | Soon |

## Workflow

1. Write descriptive prompt (1000 chars max)
2. Select model and duration
3. Choose quality (standard → 8k)
4. View credit cost
5. Click Generate
6. Watch progress (polls every 3s)
7. Download when ready

## API Endpoints

### Generate
```bash
POST /api/videos/generate
{ "model", "prompt", "duration", "quality", "aspectRatio" }
Response: 202 Accepted with jobId
```

### Status
```bash
GET /api/videos/status?jobId=xxx
Response: { status, progress, output }
```

### Download
```bash
GET /api/videos/download?jobId=xxx
Response: Binary video file
```

## Credit Costs

### By Model
- Kling: 10 (cheapest)
- Pika: 12
- Runway: 15
- Luma: 18
- Veo: 20
- Sora: 30 (most expensive)

### Duration Multiplier
- ≤30s: 1x
- 30-60s: 1.25x
- 60-90s: 1.5x
- 90+s: 2x

### Quality Multiplier
- Standard: 1x
- High: 1.3x
- Ultra: 1.6x
- 4K: 2x
- 8K: 3x

## Examples

**Kling, 30s, Standard**
- 10 × 1.0 = 10 credits

**Runway, 60s, 4K**
- 15 × 1.25 × 2.0 = 37-38 credits

**Luma, 90s, Ultra**
- 18 × 1.5 × 1.6 = 43 credits

**Sora, 120s, 8K** (when available)
- 30 × 2.0 × 3.0 = 180 credits

## Feature Matrix

| Feature | Kling | Pika | Runway | Luma | Veo | Sora |
|---------|-------|------|--------|------|-----|------|
| Motion | ✅ | ✅ | ✅✅ | ✅✅ | ✅✅ | ✅✅ |
| Lighting | - | - | - | ✅ | ✅ | ✅ |
| Camera | - | - | - | ✅ | ✅ | - |
| Styles | - | ✅ (5) | - | - | - | - |
| Max 120s | - | - | ✅ | ✅ | - | ✅ |
| 4K Support | - | - | - | ✅ | ✅ | ✅ |
| 8K Support | - | - | - | - | ✅ | ✅ |

## Tips for Success

### Prompts
- Be specific about the scene
- Describe camera movement
- Mention lighting style
- Include emotional tone
- Specify any specific objects

### Timing
- Start with 30 seconds
- Kling/Pika good for quick drafts
- Runway/Luma for final quality
- Plan for 1-5 minute processing

### Budget
- Low budget: Use Kling
- Balanced: Use Pika or Runway
- Premium: Use Luma
- Save Veo/Sora for key moments

## Constants

```typescript
// From videoCreditsCalculator.ts

export const VIDEO_MODELS = {
  'kling-video': { baseCredits: 10, maxDuration: 60 },
  'pika-labs': { baseCredits: 12, maxDuration: 60 },
  'runway-gen2': { baseCredits: 15, maxDuration: 120 },
  'luma-dream': { baseCredits: 18, maxDuration: 120 },
  'veo': { baseCredits: 20, maxDuration: 180 },
  'sora': { baseCredits: 30, maxDuration: 120 },
};
```

## Error Codes

| Code | Meaning | Solution |
|------|---------|----------|
| 400 | Invalid input | Check prompt/model |
| 401 | Not logged in | Log in first |
| 402 | Insufficient credits | Buy more credits |
| 429 | Rate limited | Wait before retry |
| 500 | Server error | Try again |

## Key Files

- **Calculator**: `apps/web/src/lib/videoCreditsCalculator.ts`
- **Component**: `apps/web/src/components/dashboard/VideoGenerationWorkspace.tsx`
- **Page**: `apps/web/src/app/dashboard/generate-video/page.tsx`
- **API**: `apps/api/src/pages/api/videos/{generate,status,download}.ts`
- **Models**: `apps/api/src/services/ai-engine/ToolRegistry.ts`

## What's Coming

🔜 Veo (Google) - Next-gen photorealism  
🔜 Sora (OpenAI) - Hollywood-quality  

Early access available. Subscribe to be notified.

---

**Version**: Phase 5 - Complete  
**Models**: 6 (4 available, 2 coming soon)  
**Status**: ✅ Production Ready
