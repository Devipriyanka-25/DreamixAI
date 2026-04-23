'use client';

import { useState } from 'react';
import axios from 'axios';
import {
  calculateImageCreditsRequired,
  IMAGE_MODELS,
  ImageCreditParams,
} from '@/lib/imageCreditsCalculator';

interface ImageGenerationFormProps {
  creditBalance: number;
  onSuccess?: () => void;
}

type ImageModel = 'sd3' | 'flux' | 'dalle3' | 'recraft' | 'ideogram' | 'playground';
type ImageQuality = 'standard' | 'high' | 'hd' | 'premium';

export function ImageGenerationForm({
  creditBalance,
  onSuccess,
}: ImageGenerationFormProps) {
  const [formData, setFormData] = useState({
    title: '',
    prompt: '',
    model: 'sd3' as ImageModel,
    quality: 'standard' as ImageQuality,
    width: 1024,
    height: 1024,
    count: 1,
    negativePrompt: '',
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  // Calculate credits required
  const creditParams: ImageCreditParams = {
    model: formData.model,
    quality: formData.quality as 'standard' | 'high' | 'hd' | 'premium',
    count: formData.count,
    width: formData.width,
    height: formData.height,
  };

  const creditsInfo = calculateImageCreditsRequired(creditParams);
  const canSubmit =
    creditBalance >= creditsInfo.totalCredits &&
    formData.title.length >= 3 &&
    formData.prompt.length >= 10 &&
    formData.count > 0;

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;

    if (type === 'number') {
      setFormData((prev) => ({
        ...prev,
        [name]: Number(value),
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }

    // Clear errors when user starts typing
    setError(null);
    setSuccess(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await axios.post('/api/images/generate', {
        title: formData.title,
        prompt: formData.prompt,
        model: formData.model,
        quality: formData.quality,
        width: formData.width,
        height: formData.height,
        count: formData.count,
        negativePrompt: formData.negativePrompt,
      });

      setSuccess(
        `✅ Image generation started! Job ID: ${response.data.jobId}\nEstimated time: ${response.data.estimatedTime}s`
      );
      setFormData({
        title: '',
        prompt: '',
        model: 'sd3',
        quality: 'standard',
        width: 1024,
        height: 1024,
        count: 1,
        negativePrompt: '',
      });
      setPreview(null);

      // Callback
      if (onSuccess) {
        setTimeout(() => onSuccess(), 1500);
      }
    } catch (err: any) {
      const errorMsg =
        err.response?.data?.message ||
        err.message ||
        'Failed to submit image generation request';
      setError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  const aspectRatios = [
    { label: '1:1', width: 1024, height: 1024 },
    { label: '16:9', width: 1280, height: 720 },
    { label: '9:16', width: 720, height: 1280 },
    { label: '4:3', width: 1024, height: 768 },
    { label: '3:4', width: 768, height: 1024 },
    { label: '21:9', width: 1512, height: 648 },
  ];

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 bg-gray-900 p-6 rounded-lg border border-gray-800"
    >
      {/* Title Input */}
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-200 mb-2">
          Image Title
        </label>
        <input
          id="title"
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder="Enter a descriptive title for your image"
          maxLength={200}
          className="w-full px-4 py-2 border border-gray-700 rounded-lg bg-gray-800 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition"
          required
        />
        <p className="text-xs text-gray-400 mt-1">
          {formData.title.length} / 200
        </p>
      </div>

      {/* Prompt Textarea */}
      <div>
        <label
          htmlFor="prompt"
          className="block text-sm font-medium text-gray-200 mb-2"
        >
          Prompt <span className="text-gray-400 text-xs">(What to generate)</span>
        </label>
        <textarea
          id="prompt"
          name="prompt"
          value={formData.prompt}
          onChange={handleChange}
          placeholder="Describe the image you want in detail... (e.g., 'A serene mountain landscape with snow-capped peaks at sunset')"
          maxLength={1000}
          rows={4}
          className="w-full px-4 py-2 border border-gray-700 rounded-lg bg-gray-800 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition resize-none"
          required
        />
        <p className="text-xs text-gray-400 mt-1">
          {formData.prompt.length} / 1000
        </p>
      </div>

      {/* Model Selection */}
      <div>
        <label htmlFor="model" className="block text-sm font-medium text-gray-200 mb-2">
          AI Model
        </label>
        <select
          id="model"
          name="model"
          value={formData.model}
          onChange={handleChange}
          className="w-full px-4 py-2 border border-gray-700 rounded-lg bg-gray-800 text-white focus:outline-none focus:border-blue-500 transition"
        >
          <option value="sd3">
            Stable Diffusion 3 - Balanced (3 credits/image)
          </option>
          <option value="flux">Flux - Fast (2 credits/image)</option>
          <option value="dalle3">DALL-E 3 - Premium (8 credits/image)</option>
          <option value="recraft">Recraft - Design (4 credits/image)</option>
          <option value="ideogram">Ideogram - Text-Friendly (3 credits/image)</option>
          <option value="playground">
            Playground v2 - Versatile (2 credits/image)
          </option>
        </select>
        <p className="text-xs text-gray-400 mt-2">
          {
            IMAGE_MODELS[formData.model as ImageModel]?.description
          }
        </p>
      </div>

      {/* Quality Selection */}
      <div>
        <label htmlFor="quality" className="block text-sm font-medium text-gray-200 mb-2">
          Quality
        </label>
        <select
          id="quality"
          name="quality"
          value={formData.quality}
          onChange={handleChange}
          className="w-full px-4 py-2 border border-gray-700 rounded-lg bg-gray-800 text-white focus:outline-none focus:border-blue-500 transition"
        >
          <option value="standard">Standard (+0%)</option>
          <option value="high">High Quality (+25%)</option>
          {formData.model === 'dalle3' && (
            <option value="hd">HD Quality (+50%)</option>
          )}
          {formData.model === 'flux' && (
            <option value="premium">Premium (+50%)</option>
          )}
        </select>
      </div>

      {/* Aspect Ratio Quick Select */}
      <div>
        <label className="block text-sm font-medium text-gray-200 mb-3">
          Aspect Ratio
        </label>
        <div className="grid grid-cols-3 gap-2 mb-3">
          {aspectRatios.map((ratio) => (
            <button
              key={ratio.label}
              type="button"
              onClick={() =>
                setFormData((prev) => ({
                  ...prev,
                  width: ratio.width,
                  height: ratio.height,
                }))
              }
              className={`py-2 px-3 rounded border text-sm font-medium transition ${
                formData.width === ratio.width && formData.height === ratio.height
                  ? 'bg-blue-600 border-blue-500 text-white'
                  : 'bg-gray-800 border-gray-700 text-gray-300 hover:border-gray-500'
              }`}
            >
              {ratio.label}
            </button>
          ))}
        </div>
      </div>

      {/* Dimensions Display */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="width" className="block text-sm font-medium text-gray-200 mb-2">
            Width: <span className="text-blue-400">{formData.width}px</span>
          </label>
          <input
            id="width"
            type="range"
            name="width"
            min="512"
            max="1792"
            step="128"
            value={formData.width}
            onChange={handleChange}
            className="w-full"
          />
        </div>
        <div>
          <label htmlFor="height" className="block text-sm font-medium text-gray-200 mb-2">
            Height: <span className="text-blue-400">{formData.height}px</span>
          </label>
          <input
            id="height"
            type="range"
            name="height"
            min="512"
            max="1792"
            step="128"
            value={formData.height}
            onChange={handleChange}
            className="w-full"
          />
        </div>
      </div>

      {/* Count Selection */}
      <div>
        <label htmlFor="count" className="block text-sm font-medium text-gray-200 mb-2">
          Generate <span className="text-blue-400 font-semibold">{formData.count}</span> Image
          {formData.count > 1 ? 's' : ''}
        </label>
        <input
          id="count"
          type="range"
          name="count"
          min="1"
          max="4"
          value={formData.count}
          onChange={handleChange}
          className="w-full"
        />
        <p className="text-xs text-gray-400 mt-1">
          💡 Generating multiple images gives a 10-20% discount per image
        </p>
      </div>

      {/* Negative Prompt (for some models) */}
      {['playground', 'sd3', 'flux'].includes(formData.model) && (
        <div>
          <label
            htmlFor="negativePrompt"
            className="block text-sm font-medium text-gray-200 mb-2"
          >
            Negative Prompt <span className="text-xs text-gray-400">(Optional: what to avoid)</span>
          </label>
          <textarea
            id="negativePrompt"
            name="negativePrompt"
            value={formData.negativePrompt}
            onChange={handleChange}
            placeholder="e.g., 'blurry, low quality, distorted'"
            maxLength={500}
            rows={2}
            className="w-full px-4 py-2 border border-gray-700 rounded-lg bg-gray-800 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition resize-none"
          />
        </div>
      )}

      {/* Credit Breakdown */}
      <div className="p-4 bg-gray-800/50 border border-gray-700 rounded-lg">
        <h4 className="font-semibold text-white mb-3">💳 Credit Estimate</h4>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between text-gray-300">
            <span>Base ({formData.model.toUpperCase()}):</span>
            <span>{creditsInfo.baseCredits} credits</span>
          </div>
          {creditsInfo.qualityCredits > 0 && (
            <div className="flex justify-between text-gray-300">
              <span>Quality Boost:</span>
              <span>+{creditsInfo.qualityCredits} credits</span>
            </div>
          )}
          {creditsInfo.resolutionCredits > 0 && (
            <div className="flex justify-between text-gray-300">
              <span>Resolution ({formData.width}x{formData.height}):</span>
              <span>+{creditsInfo.resolutionCredits} credits</span>
            </div>
          )}
          {creditsInfo.countCredits > 0 && (
            <div className="flex justify-between text-gray-300">
              <span>Bulk Generation (×{formData.count}):</span>
              <span>{creditsInfo.countCredits} credits (discounted)</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-blue-400 border-t border-gray-600 pt-2">
            <span>Total:</span>
            <span>{creditsInfo.totalCredits} credits</span>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-900/20 border border-red-700/30 rounded text-red-400 text-sm">
          ❌ {error}
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div className="p-4 bg-green-900/20 border border-green-700/30 rounded text-green-400 text-sm whitespace-pre-wrap">
          {success}
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={!canSubmit || isLoading}
        className={`w-full py-3 px-4 rounded-lg font-semibold transition ${
          canSubmit && !isLoading
            ? 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer'
            : 'bg-gray-700 text-gray-400 cursor-not-allowed'
        }`}
      >
        {isLoading ? (
          <span className="flex items-center justify-center gap-2">
            <span className="loading loading-spinner loading-sm"></span>
            Generating Images...
          </span>
        ) : !canSubmit ? (
          <span>
            {creditBalance < creditsInfo.totalCredits
              ? `Insufficient Credits (need ${creditsInfo.totalCredits - creditBalance} more)`
              : 'Complete form to generate'}
          </span>
        ) : (
          `Generate Images (${creditsInfo.totalCredits} credits)`
        )}
      </button>

      {/* Info Message */}
      {creditBalance < creditsInfo.totalCredits && (
        <div className="p-3 bg-yellow-900/20 border border-yellow-700/30 rounded text-yellow-400 text-xs">
          ⚠️ Need {creditsInfo.totalCredits - creditBalance} more credits to generate. Visit settings to buy credits.
        </div>
      )}
    </form>
  );
}
