# 🖼️ Image Generation - Quick Reference

## 🚀 Quick Start (30 seconds)

1. **Navigate to:** `/dashboard/generate-image`
2. **Enter image title** (min 3 characters)
3. **Write prompt** (min 10 characters, up to 1000)
4. **Pick a model** from dropdown (default: Stable Diffusion 3)
5. **Click "Generate Images"** → Done!

Results auto-save to `/gallery`

---

## 📊 Model Comparison at a Glance

| Model | Cost | Speed | Quality | Best For |
|-------|------|-------|---------|----------|
| **Flux** | 2 ⭐ | ⚡⚡⚡ | ⭐⭐⭐ | Speed & value |
| **Playground v2** | 2 ⭐ | ⚡⚡⚡ | ⭐⭐⭐ | Fast iterations |
| **Stable Diffusion 3** | 3 ⭐ | ⚡⚡ | ⭐⭐⭐⭐ | All-rounder |
| **Ideogram** | 3 ⭐ | ⚡⚡ | ⭐⭐⭐ | Text in images |
| **Recraft** | 4 ⭐ | ⚡⚡ | ⭐⭐⭐⭐ | Design & branding |
| **DALL-E 3** | 8 ⭐ | ⚡ | ⭐⭐⭐⭐⭐ | Premium quality |

---

## 💳 Credit Costs Quick Reference

### Base Costs (1 image, standard quality)
- Flux: **2 credits** ✨ CHEAPEST
- Playground: **2 credits** ✨
- Stable Diffusion 3: **3 credits**
- Ideogram: **3 credits**
- Recraft: **4 credits**
- DALL-E 3: **8 credits** 👑 PREMIUM

### Modifiers
- Quality boost: +25-50% extra
- Large resolution (1792×1024): +50-100% extra
- Bulk generation (4 images): -20% each

### Examples
- 1 × Flux, 1024×1024: **2 credits**
- 4 × SD3, 1024×1024: **~10 credits** (discount applied)
- 1 × DALL-E 3 HD, 1792×1024: **~18 credits**

---

## 🎨 Aspect Ratio Quick Select

App includes 6 preset buttons:
- **1:1** → 1024×1024 (square)
- **16:9** → 1280×720 (landscape)
- **9:16** → 720×1280 (portrait)
- **4:3** → 1024×768
- **3:4** → 768×1024
- **21:9** → 1512×648 (ultra-wide)

Or use sliders for custom dimensions (512-1792px).

---

## 🎯 Model Recommendations

**Need it FAST and CHEAP?**
→ Use **Flux** or **Playground v2** (2 credits, 15 seconds)

**Best Quality?**
→ Use **DALL-E 3** (8 credits, premium results)

**For Design/Branding?**
→ Use **Recraft** (4 credits, professional output)

**Text in Images?**
→ Use **Ideogram** (3 credits, excellent typography)

**Don't know? Use Default**
→ **Stable Diffusion 3** (3 credits, balanced choice)

---

## 💬 Prompt Tips

### Good Prompts ✅
```
"A sleek silver motorcycle on a desert highway at sunset, 
neon lights, cinematic lighting, 8K, highly detailed"
```

### Bad Prompts ❌
```
"motorcycle"
```

### Prompt Formula 🚀
```
[Subject] + [Setting/Scene] + [Style/Mood] + [Quality/Details]

Example:
"A cozy coffee shop interior with warm lighting, wooden tables, 
plants everywhere, afternoon sunlight through big windows, 
hygge aesthetic, cozy, inviting, 8K quality"
```

### Negative Prompts (Optional)
Use for less desirable elements:
```
"blurry, low quality, distorted, ugly, bad, watermark"
```

---

## 📍 Where to Find Generated Images

**Public View:**
- `/gallery` → Browse all user-generated images

**Your Private Gallery:**
- `/dashboard/history` → Your images only, with stats

**Quick View:**
- `/dashboard/jobs` → See processing status

---

## ⚙️ API Endpoints (for Developers)

### Generate Image
```bash
POST /api/images/generate

{
  "title": "My Image",
  "prompt": "A beautiful sunset...",
  "model": "sd3",
  "quality": "standard",
  "width": 1024,
  "height": 1024,
  "count": 1
}
```

### Get Gallery
```bash
GET /api/images/gallery?limit=50&offset=0
```

### Get Your History
```bash
GET /api/images/history?limit=20&offset=0
```

---

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| "Insufficient credits" | Buy credits in Settings |
| "Rate limit exceeded" | Wait 60 seconds, try again |
| "Image failed to generate" | Try simpler prompt, different model |
| "Image never appears" | Check `/dashboard/history` for status |
| "Can't find image" | Refresh page, check `/gallery` |

---

## ⚡ Pro Tips

1. **Batch generation = savings!** Generate 3-4 images at once to unlock 15-20% bulk discount

2. **Quality matters (sometimes).** High quality adds 25%, HD adds 50%, but default quality is usually great

3. **Test with fast models first.** Use Flux (2 credits, 15s) to test prompts before upgrading to DALL-E 3

4. **Specific details = better results.** Instead of "a cat", try "a fluffy white tabby cat sitting on a sunlit windowsill, photorealistic, 8K"

5. **Use negative prompts wisely.** For model versions that support it (Flux, SD3, Playground)

6. **Resolution matters!** Larger images cost more. Sweet spot: 1024×1024

7. **Save favorites!** All images auto-save to gallery. Can't lose them.

8. **Share your best** Generate multiple versions, pick the best one from gallery

---

## 📈 Credit Usage Strategy

| Budget | Best Approach |
|--------|---------------|
| First 10 credits | Use Flux (2 cr each) to experiment |
| 10-50 credits | Mix Flux + Stable Diffusion 3 |
| 50+ credits | Can afford DALL-E 3 premium quality |

---

## 🔗 Related Pages

- 📊 [Dashboard](/dashboard) - Main hub
- 💳 [Settings](/dashboard/settings) - Buy more credits
- 📸 [Gallery](/gallery) - Browse all images
- 📝 [History](/dashboard/history) - Your generations
- 🎥 [Video Generation](/dashboard/generate) - Like this but for videos!

---

**Last Updated:** April 23, 2026
**Status:** ✅ Ready for Production
