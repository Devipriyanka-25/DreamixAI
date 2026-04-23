'use client';

import { useState } from 'react';
import axios from 'axios';
import { calculateCreditsRequired } from '@/lib/creditCalculator';

interface VideoGenerationFormProps {
  creditBalance: number;
  onSuccess?: () => void;
}

export function VideoGenerationForm({
  creditBalance,
  onSuccess,
}: VideoGenerationFormProps) {
  const [formData, setFormData] = useState({
    title: '',
    prompt: '',
    duration: 30,
    style: 'cinematic' as const,
    music: false,
    subtitles: false,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Calculate credits required
  const creditsRequired = calculateCreditsRequired({
    duration: formData.duration,
    music: formData.music,
    subtitles: formData.subtitles,
  });

  const canSubmit = creditBalance >= creditsRequired.totalCredits && formData.title.length >= 3 && formData.prompt.length >= 10;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;

    if (type === 'checkbox') {
      setFormData((prev) => ({
        ...prev,
        [name]: (e.target as HTMLInputElement).checked,
      }));
    } else if (type === 'range' || type === 'number') {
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
      const response = await axios.post('/api/videos/generate', {
        title: formData.title,
        prompt: formData.prompt,
        duration: formData.duration,
        style: formData.style,
        music: formData.music,
        subtitles: formData.subtitles,
      });

      setSuccess(`✅ Video generation started! Job ID: ${response.data.jobId}`);
      setFormData({
        title: '',
        prompt: '',
        duration: 30,
        style: 'cinematic',
        music: false,
        subtitles: false,
      });

      // Callback
      if (onSuccess) {
        setTimeout(() => onSuccess(), 1500);
      }
    } catch (err: any) {
      const errorMsg =
        err.response?.data?.message ||
        err.message ||
        'Failed to submit video generation request';
      setError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-gray-900 p-6 rounded-lg border border-gray-800">
      {/* Title Input */}
      <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-200 mb-2">
          Video Title
        </label>
        <input
          id="title"
          type="text"
          name="title"
          value={formData.title}
          onChange={handleChange}
          placeholder="Enter a descriptive title for your video"
          maxLength={200}
          className="w-full px-4 py-2 border border-gray-700 rounded-lg bg-gray-800 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition"
          required
        />
        <p className="text-xs text-gray-400 mt-1">{formData.title.length} / 200</p>
      </div>

      {/* Prompt Textarea */}
      <div>
        <label htmlFor="prompt" className="block text-sm font-medium text-gray-200 mb-2">
          Prompt
        </label>
        <textarea
          id="prompt"
          name="prompt"
          value={formData.prompt}
          onChange={handleChange}
          placeholder="Describe the video you want to generate in detail..."
          maxLength={500}
          rows={4}
          className="w-full px-4 py-2 border border-gray-700 rounded-lg bg-gray-800 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500 transition resize-none"
          required
        />
        <p className="text-xs text-gray-400 mt-1">{formData.prompt.length} / 500</p>
      </div>

      {/* Duration Slider */}
      <div>
        <label htmlFor="duration" className="block text-sm font-medium text-gray-200 mb-2">
          Duration: <span className="text-blue-400 font-semibold">{formData.duration}s</span>
        </label>
        <input
          id="duration"
          type="range"
          name="duration"
          min="5"
          max="180"
          step="5"
          value={formData.duration}
          onChange={handleChange}
          className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>5s</span>
          <span>180s (3 min)</span>
        </div>
      </div>

      {/* Style Selector */}
      <div>
        <label htmlFor="style" className="block text-sm font-medium text-gray-200 mb-2">
          Visual Style
        </label>
        <select
          id="style"
          name="style"
          value={formData.style}
          onChange={handleChange}
          className="w-full px-4 py-2 border border-gray-700 rounded-lg bg-gray-800 text-white focus:outline-none focus:border-blue-500 transition cursor-pointer"
        >
          <option value="cinematic">🎬 Cinematic (Professional, High-Quality)</option>
          <option value="casual">📱 Casual (Fun, Informal)</option>
          <option value="professional">💼 Professional (Business, Corporate)</option>
        </select>
      </div>

      {/* Options Checkboxes */}
      <div className="space-y-3 bg-gray-800 p-4 rounded-lg border border-gray-700">
        <label className="flex items-center cursor-pointer hover:bg-gray-700/50 p-2 rounded transition">
          <input
            type="checkbox"
            name="music"
            checked={formData.music}
            onChange={handleChange}
            className="w-4 h-4 accent-blue-500 cursor-pointer"
          />
          <span className="ml-3 text-sm text-gray-200">
            🎵 Include Background Music <span className="text-blue-400">+5</span>
          </span>
        </label>
        <label className="flex items-center cursor-pointer hover:bg-gray-700/50 p-2 rounded transition">
          <input
            type="checkbox"
            name="subtitles"
            checked={formData.subtitles}
            onChange={handleChange}
            className="w-4 h-4 accent-blue-500 cursor-pointer"
          />
          <span className="ml-3 text-sm text-gray-200">
            🎯 Add Subtitles <span className="text-blue-400">+3</span>
          </span>
        </label>
      </div>

      {/* Credits Display */}
      <div
        className={`p-4 rounded-lg border transition ${
          creditBalance >= creditsRequired.totalCredits
            ? 'bg-blue-900/20 border-blue-700'
            : 'bg-red-900/20 border-red-700'
        }`}
      >
        <div className="space-y-2">
          <p className="text-sm font-medium">
            <span className="text-gray-300">Credits Required:</span>{' '}
            <span className={creditBalance >= creditsRequired.totalCredits ? 'text-blue-400' : 'text-red-400'}>
              {creditsRequired.totalCredits}
            </span>
            <span className="text-gray-400"> / {creditBalance}</span>
          </p>
          <div className="text-xs text-gray-400 space-y-1">
            <p>Base: {creditsRequired.baseCredits}</p>
            {creditsRequired.durationCredits > 0 && (
              <p>Duration ({formData.duration}s): {creditsRequired.durationCredits}</p>
            )}
            {creditsRequired.musicCredits > 0 && <p>Music: {creditsRequired.musicCredits}</p>}
            {creditsRequired.subtitleCredits > 0 && <p>Subtitles: {creditsRequired.subtitleCredits}</p>}
          </div>
        </div>
      </div>

      {/* Error Display */}
      {error && (
        <div className="p-4 bg-red-900/20 border border-red-700 rounded-lg text-red-200 text-sm">
          ❌ {error}
        </div>
      )}

      {/* Success Display */}
      {success && (
        <div className="p-4 bg-green-900/20 border border-green-700 rounded-lg text-green-200 text-sm">
          {success}
        </div>
      )}

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isLoading || !canSubmit}
        className={`w-full py-3 px-4 rounded-lg font-semibold transition text-white ${
          isLoading || !canSubmit
            ? 'bg-gray-700 cursor-not-allowed opacity-50'
            : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 cursor-pointer'
        }`}
      >
        {isLoading ? (
          <span className="flex items-center justify-center">
            <svg
              className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Generating...
          </span>
        ) : (
          '🎬 Generate Video'
        )}
      </button>

      {!canSubmit && creditBalance < creditsRequired.totalCredits && (
        <p className="text-xs text-red-400 text-center">
          Insufficient credits. You need {creditsRequired.totalCredits} but only have {creditBalance}
        </p>
      )}
    </form>
  );
}
