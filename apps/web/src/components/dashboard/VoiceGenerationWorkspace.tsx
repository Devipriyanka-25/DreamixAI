'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import {
  calculateVoiceGenerationCreditsRequired,
  estimateAudioDuration,
  getAvailableVoices,
  VoiceModel,
  VoiceQuality,
  VOICE_MODELS,
} from '@/lib/voiceCreditsCalculator';

// =============================================================================
// Types
// =============================================================================

interface VoiceGenerationState {
  selectedModel: VoiceModel;
  text: string;
  selectedVoice: string;
  quality: VoiceQuality;
  speedMultiplier: number;
  isProcessing: boolean;
  audioUrl: string | null;
  jobId: string | null;
  processingStatus: string;
  error: string | null;
  pollingInterval: NodeJS.Timeout | null;
}

interface VoiceCloneState {
  voiceFile: File | null;
  voiceFileName: string;
  isUploading: boolean;
  uploadProgress: number;
  error: string | null;
}

// =============================================================================
// VoiceGenerationWorkspace Component
// =============================================================================

export default function VoiceGenerationWorkspace() {
  const { user } = useAuth();
  const audioRef = useRef<HTMLAudioElement>(null);

  // Speech generation state
  const [state, setState] = useState<VoiceGenerationState>({
    selectedModel: 'elevenlabs',
    text: '',
    selectedVoice: 'Adam',
    quality: 'standard',
    speedMultiplier: 1.0,
    isProcessing: false,
    audioUrl: null,
    jobId: null,
    processingStatus: '',
    error: null,
    pollingInterval: null,
  });

  // Voice cloning state
  const [cloningMode, setCloningMode] = useState(false);
  const [cloneState, setCloneState] = useState<VoiceCloneState>({
    voiceFile: null,
    voiceFileName: '',
    isUploading: false,
    uploadProgress: 0,
    error: null,
  });

  // Calculate credits in real-time
  const calculateCredits = (): number => {
    if (!user || !state.text) return 0;
    try {
      const calc = calculateVoiceGenerationCreditsRequired({
        model: state.selectedModel,
        textLength: state.text.length,
        quality: state.quality,
        isCloning: cloningMode && !!cloneState.voiceFile,
        voiceUploadSize: cloneState.voiceFile?.size || 0,
      });
      return calc.totalCredits;
    } catch {
      return 0;
    }
  };

  const estimatedCredits = calculateCredits();
  const estimatedDuration = estimateAudioDuration(state.text.length);
  const availableVoices = getAvailableVoices(state.selectedModel);

  // Cleanup polling interval on unmount
  useEffect(() => {
    return () => {
      if (state.pollingInterval) {
        clearInterval(state.pollingInterval);
      }
    };
  }, [state.pollingInterval]);

  // Poll job status
  const pollJobStatus = async (jobId: string) => {
    try {
      const response = await fetch(`/api/voice/status?jobId=${jobId}`);
      if (!response.ok) throw new Error('Failed to get job status');

      const job = await response.json();

      if (job.status === 'completed') {
        setState((prev) => ({
          ...prev,
          audioUrl: job.output?.audioUrl,
          processingStatus: 'completed',
          isProcessing: false,
        }));
        if (state.pollingInterval) {
          clearInterval(state.pollingInterval);
        }
      } else if (job.status === 'failed') {
        setState((prev) => ({
          ...prev,
          error: job.error || 'Generation failed',
          isProcessing: false,
        }));
        if (state.pollingInterval) {
          clearInterval(state.pollingInterval);
        }
      } else {
        setState((prev) => ({
          ...prev,
          processingStatus: `${job.status}... ${Math.round(job.progress || 0)}%`,
        }));
      }
    } catch (error) {
      console.error('Polling error:', error);
    }
  };

  // Handle voice generation
  const handleGenerateVoice = async () => {
    if (!user || !state.text.trim()) {
      setState((prev) => ({ ...prev, error: 'Please enter text' }));
      return;
    }

    // Check credits
    if (estimatedCredits > user.credits) {
      setState((prev) => ({ ...prev, error: 'Insufficient credits' }));
      return;
    }

    setState((prev) => ({
      ...prev,
      isProcessing: true,
      error: null,
      processingStatus: 'Submitting request...',
    }));

    try {
      const payload = {
        model: state.selectedModel,
        text: state.text,
        voice: state.selectedVoice,
        quality: state.quality,
        speed: state.speedMultiplier,
        isCloning: cloningMode,
        voiceFileUrl: cloningMode && cloneState.voiceFile ? 'uploaded' : undefined,
      };

      const response = await fetch('/api/voice/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error('Failed to generate voice');
      }

      const { jobId } = await response.json();
      setState((prev) => ({
        ...prev,
        jobId,
        processingStatus: 'Queued...',
      }));

      // Start polling
      const interval = setInterval(() => pollJobStatus(jobId), 3000);
      setState((prev) => ({ ...prev, pollingInterval: interval }));
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Generation failed',
        isProcessing: false,
      }));
    }
  };

  // Handle voice file upload for cloning
  const handleVoiceFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file
    const maxSize = 120 * 1024 * 1024; // 120MB
    if (file.size > maxSize) {
      setCloneState((prev) => ({
        ...prev,
        error: 'File too large (max 120MB)',
      }));
      return;
    }

    const validFormats = ['audio/mpeg', 'audio/wav', 'audio/flac'];
    if (!validFormats.includes(file.type)) {
      setCloneState((prev) => ({
        ...prev,
        error: 'Invalid audio format (use MP3, WAV, or FLAC)',
      }));
      return;
    }

    setCloneState((prev) => ({
      ...prev,
      voiceFile: file,
      voiceFileName: file.name,
      error: null,
    }));
  };

  // Handle download
  const handleDownload = async () => {
    if (!state.jobId) return;
    try {
      const response = await fetch(`/api/voice/download?jobId=${state.jobId}`);
      if (!response.ok) throw new Error('Download failed');

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `voice-${state.selectedModel}-${Date.now()}.mp3`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      setState((prev) => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Download failed',
      }));
    }
  };

  // Get model info
  const modelInfo = VOICE_MODELS[state.selectedModel];

  return (
    <div className="space-y-6">
      {/* Mode Selection */}
      <div className="grid grid-cols-2 gap-4">
        <button
          onClick={() => setCloningMode(false)}
          className={`p-4 rounded-lg border-2 transition ${
            !cloningMode
              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
              : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
          }`}
        >
          <div className="font-semibold">Text to Speech</div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Generate voice from text</div>
        </button>

        <button
          onClick={() => setCloningMode(true)}
          className={`p-4 rounded-lg border-2 transition ${
            cloningMode
              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
              : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
          }`}
        >
          <div className="font-semibold">Voice Clone (RVC)</div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Clone with reference audio</div>
        </button>
      </div>

      {/* Model Selection */}
      <div>
        <h3 className="font-semibold mb-3">Select Model</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {Object.entries(VOICE_MODELS).map(([key, model]) => (
            <button
              key={key}
              onClick={() => {
                setState((prev) => ({ ...prev, selectedModel: key as VoiceModel }));
                if (availableVoices.length > 0) {
                  setState((prev) => ({ ...prev, selectedVoice: availableVoices[0] }));
                }
              }}
              className={`p-4 rounded-lg border-2 text-left transition ${
                state.selectedModel === key
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                  : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
              }`}
            >
              <div className="font-semibold">{model.name}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                {model.baseCredits} credits • {model.speed}
              </div>
              <div className="text-xs text-gray-500 mt-2">{model.description}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Text Input */}
      <div>
        <label className="block font-semibold mb-2">
          Text to Generate ({state.text.length}/{modelInfo?.maxCharacters || 5000})
        </label>
        <textarea
          value={state.text}
          onChange={(e) => {
            const text = e.target.value.slice(0, modelInfo?.maxCharacters || 5000);
            setState((prev) => ({ ...prev, text, error: null }));
          }}
          placeholder="Enter text to convert to speech..."
          className="w-full h-48 p-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
        />
        <p className="text-xs text-gray-500 mt-1">
          Estimated duration: {estimatedDuration}s
        </p>
      </div>

      {/* Voice Selection */}
      <div>
        <label className="block font-semibold mb-2">Voice</label>
        <select
          value={state.selectedVoice}
          onChange={(e) => setState((prev) => ({ ...prev, selectedVoice: e.target.value }))}
          className="w-full p-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
        >
          {availableVoices.map((voice) => (
            <option key={voice} value={voice}>
              {voice}
            </option>
          ))}
        </select>
      </div>

      {/* Quality */}
      <div>
        <label className="block font-semibold mb-2">Quality</label>
        <div className="grid grid-cols-3 gap-2">
          {(['standard', 'high', 'premium'] as const).map((q) => (
            <button
              key={q}
              onClick={() => setState((prev) => ({ ...prev, quality: q }))}
              className={`p-3 rounded-lg border-2 text-sm transition ${
                state.quality === q
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                  : 'border-gray-300 dark:border-gray-600'
              }`}
            >
              {q.charAt(0).toUpperCase() + q.slice(1)}
              <div className="text-xs text-gray-500">
                {q === 'standard' && '1x'}
                {q === 'high' && '1.5x'}
                {q === 'premium' && '2x'}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Speed Multiplier */}
      <div>
        <label className="block font-semibold mb-2">
          Speed: {state.speedMultiplier.toFixed(1)}x
        </label>
        <input
          type="range"
          min="0.5"
          max="2"
          step="0.1"
          value={state.speedMultiplier}
          onChange={(e) =>
            setState((prev) => ({ ...prev, speedMultiplier: parseFloat(e.target.value) }))
          }
          className="w-full"
        />
      </div>

      {/* Voice Clone Upload */}
      {cloningMode && (
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
          <h4 className="font-semibold mb-3">Upload Reference Voice</h4>
          <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center">
            <input
              type="file"
              accept="audio/*"
              onChange={handleVoiceFileChange}
              className="hidden"
              id="voice-upload"
            />
            <label
              htmlFor="voice-upload"
              className="cursor-pointer block text-blue-600 dark:text-blue-400 hover:underline"
            >
              {cloneState.voiceFile
                ? `✓ ${cloneState.voiceFileName} (${(cloneState.voiceFile.size / 1024 / 1024).toFixed(1)}MB)`
                : 'Click to upload reference audio (30s-2m, max 120MB)'}
            </label>
          </div>
          {cloneState.error && <p className="text-red-500 mt-2 text-sm">{cloneState.error}</p>}
        </div>
      )}

      {/* Credit Display */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-800">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Estimated Cost</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {estimatedCredits} credits
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600 dark:text-gray-400">Your Balance</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">
              {user?.credits || 0} credits
            </p>
          </div>
        </div>
      </div>

      {/* Error Display */}
      {state.error && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-800 dark:text-red-200 p-4 rounded-lg">
          {state.error}
        </div>
      )}

      {/* Generate Button */}
      <button
        onClick={handleGenerateVoice}
        disabled={
          state.isProcessing ||
          !state.text.trim() ||
          estimatedCredits > (user?.credits || 0) ||
          (cloningMode && !cloneState.voiceFile)
        }
        className="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-lg hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
      >
        {state.isProcessing ? `Generating... (${state.processingStatus})` : 'Generate Voice'}
      </button>

      {/* Audio Player & Download */}
      {state.audioUrl && (
        <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg space-y-3">
          <p className="font-semibold">Generated Audio</p>
          <audio
            ref={audioRef}
            src={state.audioUrl}
            controls
            className="w-full"
          />
          <button
            onClick={handleDownload}
            className="w-full py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition"
          >
            Download Audio
          </button>
        </div>
      )}

      {/* Processing Indicator */}
      {state.isProcessing && (
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
          <div className="flex items-center space-x-3">
            <div className="animate-spin rounded-full h-6 w-6 border-2 border-blue-600 border-t-transparent"></div>
            <div>
              <p className="font-semibold text-blue-900 dark:text-blue-200">{state.processingStatus}</p>
              <p className="text-sm text-blue-700 dark:text-blue-300">
                {state.jobId && `Job ID: ${state.jobId.slice(-8)}`}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
