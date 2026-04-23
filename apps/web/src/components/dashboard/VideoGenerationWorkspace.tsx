'use client';

import React, { useState, useRef } from 'react';
import { Upload, Download, Play, Loader, AlertCircle, CheckCircle, Zap } from 'lucide-react';
import { calculateVideoGenerationCreditsRequired, VIDEO_MODELS, getModelInfo, getEstimatedProcessingTime, isModelAvailable } from '@/lib/videoCreditsCalculator';
import type { VideoModel, VideoQuality } from '@/lib/videoCreditsCalculator';

interface VideoGenerationWorkspaceProps {
  userCredits: number;
  onCreditDeduction?: (credits: number) => void;
}

export const VideoGenerationWorkspace: React.FC<VideoGenerationWorkspaceProps> = ({
  userCredits,
  onCreditDeduction,
}) => {
  // Generation state
  const [selectedModel, setSelectedModel] = useState<VideoModel>('kling-video');
  const [prompt, setPrompt] = useState('');
  const [duration, setDuration] = useState(30);
  const [quality, setQuality] = useState<VideoQuality>('high');
  const [aspectRatio, setAspectRatio] = useState('16:9');

  // Processing state
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState<'idle' | 'processing' | 'completed' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [pollingInterval, setPollingInterval] = useState<NodeJS.Timeout | null>(null);
  const [processingProgress, setProcessingProgress] = useState(0);

  /**
   * Calculate credits for current parameters
   */
  const calculateCredits = (): number => {
    return calculateVideoGenerationCreditsRequired({
      model: selectedModel,
      durationSeconds: duration,
      quality,
    }).totalCredits;
  };

  const requiredCredits = calculateCredits();
  const hasEnoughCredits = userCredits >= requiredCredits;
  const modelInfo = getModelInfo(selectedModel);
  const estimatedTime = getEstimatedProcessingTime(selectedModel, duration);
  const modelAvailable = isModelAvailable(selectedModel);

  /**
   * Cleanup polling interval on unmount
   */
  React.useEffect(() => {
    return () => {
      if (pollingInterval) {
        clearInterval(pollingInterval);
      }
    };
  }, [pollingInterval]);

  /**
   * Poll job status
   */
  const pollJobStatus = async (pollJobId: string) => {
    try {
      const response = await fetch(`/api/videos/status?jobId=${pollJobId}`);
      
      if (!response.ok) {
        throw new Error('Failed to check status');
      }

      const job = await response.json();
      setProcessingProgress(job.progress || 0);

      if (job.status === 'completed') {
        setVideoUrl(job.output?.videoUrl);
        setProcessingStatus('completed');
        
        // Clear polling interval
        if (pollingInterval) {
          clearInterval(pollingInterval);
          setPollingInterval(null);
        }
      } else if (job.status === 'failed') {
        throw new Error(job.error || 'Processing failed');
      }
    } catch (error) {
      setProcessingStatus('error');
      setErrorMessage(error instanceof Error ? error.message : 'Failed to check status');
      if (pollingInterval) {
        clearInterval(pollingInterval);
        setPollingInterval(null);
      }
    }
  };

  /**
   * Generate video
   */
  const handleGenerateVideo = async () => {
    if (!prompt.trim() || !hasEnoughCredits || !modelAvailable) return;

    setIsProcessing(true);
    setProcessingStatus('processing');
    setErrorMessage(null);
    setJobId(null);
    setVideoUrl(null);
    setProcessingProgress(0);

    try {
      const response = await fetch('/api/videos/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: selectedModel,
          prompt: prompt.trim(),
          duration,
          quality,
          aspectRatio,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || error.error || 'Failed to generate video');
      }

      const result = await response.json();
      const newJobId = result.jobId;
      setJobId(newJobId);

      // Deduct credits
      if (onCreditDeduction) {
        onCreditDeduction(result.creditsDeducted);
      }

      // Start polling for job completion
      const interval = setInterval(() => pollJobStatus(newJobId), 3000);
      setPollingInterval(interval);
    } catch (error) {
      setIsProcessing(false);
      setProcessingStatus('error');
      setErrorMessage(error instanceof Error ? error.message : 'Failed to generate video');
    }
  };

  /**
   * Download video
   */
  const handleDownload = async () => {
    if (!jobId) return;

    try {
      const response = await fetch(`/api/videos/download?jobId=${jobId}`);
      if (!response.ok) {
        throw new Error('Failed to download video');
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `video-${selectedModel}-${Date.now()}.mp4`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      setErrorMessage('Failed to download video');
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Video Generation Studio</h1>
        <p className="text-slate-600">Create stunning AI videos with industry-leading models</p>
      </div>

      {/* Error Banner */}
      {errorMessage && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <div>
            <p className="font-medium text-red-900">{errorMessage}</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Preview / Video Display */}
        <div className="lg:col-span-2">
          {videoUrl ? (
            <div className="space-y-4">
              <div className="relative w-full bg-slate-900 rounded-lg overflow-hidden" style={{ aspectRatio: '16/9' }}>
                <video
                  src={videoUrl}
                  controls
                  className="w-full h-full"
                  poster="/video-placeholder.jpg"
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleDownload}
                  className="flex-1 py-3 px-4 rounded-lg font-medium bg-green-600 text-white hover:bg-green-700 transition flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download Video
                </button>
                <button
                  onClick={() => {
                    setVideoUrl(null);
                    setProcessingStatus('idle');
                    setPrompt('');
                  }}
                  className="flex-1 py-3 px-4 rounded-lg font-medium bg-slate-200 text-slate-700 hover:bg-slate-300 transition"
                >
                  Create Another
                </button>
              </div>
            </div>
          ) : processingStatus === 'processing' ? (
            <div className="relative w-full bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 rounded-lg overflow-hidden flex items-center justify-center" style={{ aspectRatio: '16/9' }}>
              <div className="text-center">
                <Loader className="w-12 h-12 animate-spin text-blue-400 mx-auto mb-4" />
                <p className="text-white font-medium mb-2">Generating Your Video</p>
                <p className="text-slate-400 text-sm mb-4">This usually takes {Math.round(estimatedTime / 60)}-{Math.round(estimatedTime / 60) + 1} minutes</p>
                <div className="w-full max-w-xs mx-auto bg-slate-700 rounded-full h-2">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-cyan-500 h-full rounded-full transition-all duration-300"
                    style={{ width: `${processingProgress}%` }}
                  />
                </div>
                <p className="text-slate-400 text-xs mt-2">{processingProgress}% complete</p>
              </div>
            </div>
          ) : (
            <div className="relative w-full bg-gradient-to-br from-slate-100 to-slate-50 rounded-lg border-2 border-dashed border-slate-300 flex items-center justify-center p-12" style={{ aspectRatio: '16/9' }}>
              <div className="text-center">
                <Play className="w-16 h-16 text-slate-400 mx-auto mb-4" />
                <p className="text-lg font-medium text-slate-900 mb-1">Ready to Create</p>
                <p className="text-sm text-slate-600">Enter your prompt and click Generate</p>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Credits */}
          <div className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg border border-blue-200">
            <p className="text-sm text-slate-600 mb-1">Available Credits</p>
            <p className="text-3xl font-bold text-blue-600 mb-3">{userCredits.toLocaleString()}</p>
            <div className="text-xs text-slate-600 space-y-1">
              <p>
                <span className="font-medium">Required:</span>{' '}
                <span className={requiredCredits > userCredits ? 'text-red-600 font-bold' : 'text-green-600 font-bold'}>
                  {requiredCredits}
                </span>
              </p>
              <p>
                <span className="font-medium">Est. Time:</span> ~{Math.round(estimatedTime / 60)}-{Math.round(estimatedTime / 60) + 1} min
              </p>
            </div>
          </div>

          {/* Model Selection */}
          <div>
            <label className="block text-sm font-medium text-slate-900 mb-3">Select Video Model</label>
            <div className="space-y-2">
              {Object.entries(VIDEO_MODELS).map(([modelId, modelInfo]) => {
                const available = isModelAvailable(modelId as VideoModel);
                const isSelected = selectedModel === modelId;
                
                return (
                  <button
                    key={modelId}
                    onClick={() => setSelectedModel(modelId as VideoModel)}
                    disabled={!available}
                    className={`w-full text-left p-3 rounded-lg border-2 transition ${
                      isSelected
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    } ${!available ? 'opacity-60 cursor-not-allowed' : ''}`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium text-slate-900 text-sm">{modelInfo.name}</p>
                        <p className="text-xs text-slate-600 mt-1">{modelInfo.description}</p>
                        <div className="flex gap-4 mt-2 text-xs">
                          <span className="text-slate-600">
                            💰 <strong>{modelInfo.baseCredits}</strong> credits
                          </span>
                          <span className="text-slate-600">
                            ⚡ {modelInfo.speed}
                          </span>
                          <span className="text-slate-600">
                            ✨ {modelInfo.quality}
                          </span>
                        </div>
                      </div>
                      {!available && (
                        <span className="text-xs font-medium text-amber-700 bg-amber-100 px-2 py-1 rounded whitespace-nowrap">
                          Coming Soon
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Prompt */}
          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">Video Prompt</label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the video you want to create..."
              maxLength={1000}
              rows={4}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
            <p className="text-xs text-slate-500 mt-1">
              {prompt.length}/1000 characters
            </p>
          </div>

          {/* Duration */}
          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">
              Duration: {duration}s
            </label>
            <input
              type="range"
              min="10"
              max={modelInfo.maxDuration}
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value))}
              className="w-full"
            />
            <p className="text-xs text-slate-600 mt-1">
              Max: {modelInfo.maxDuration} seconds
            </p>
          </div>

          {/* Quality */}
          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">Quality</label>
            <select
              value={quality}
              onChange={(e) => setQuality(e.target.value as VideoQuality)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="standard">Standard</option>
              <option value="high">High (1.3x cost)</option>
              <option value="ultra">Ultra (1.6x cost)</option>
              {selectedModel !== 'kling-video' && selectedModel !== 'pika-labs' && (
                <>
                  <option value="4k">4K (2x cost)</option>
                  <option value="8k">8K (3x cost)</option>
                </>
              )}
            </select>
          </div>

          {/* Aspect Ratio */}
          <div>
            <label className="block text-sm font-medium text-slate-900 mb-2">Aspect Ratio</label>
            <select
              value={aspectRatio}
              onChange={(e) => setAspectRatio(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="16:9">16:9 (Landscape)</option>
              <option value="9:16">9:16 (Portrait)</option>
              <option value="1:1">1:1 (Square)</option>
              <option value="4:3">4:3 (Standard)</option>
            </select>
          </div>

          {/* Generate Button */}
          <button
            onClick={handleGenerateVideo}
            disabled={isProcessing || !hasEnoughCredits || !prompt.trim() || !modelAvailable}
            className={`w-full py-3 px-4 rounded-lg font-medium flex items-center justify-center gap-2 transition ${
              hasEnoughCredits && !isProcessing && prompt.trim() && modelAvailable
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            {isProcessing ? (
              <>
                <Loader className="w-4 h-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Zap className="w-4 h-4" />
                Generate Video ({requiredCredits} credits)
              </>
            )}
          </button>

          {!hasEnoughCredits && (
            <p className="text-xs text-red-600 font-medium text-center">
              Insufficient credits. Need {requiredCredits - userCredits} more.
            </p>
          )}

          {!modelAvailable && (
            <p className="text-xs text-amber-600 font-medium text-center">
              This model is coming soon. Please subscribe to get early access.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
