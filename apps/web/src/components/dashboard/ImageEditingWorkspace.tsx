'use client';

import React, { useState, useRef } from 'react';
import Image from 'next/image';
import { Upload, Download, Settings, Loader, AlertCircle, CheckCircle } from 'lucide-react';
import { calculateImageEditingCreditsRequired, IMAGE_EDITING_TOOLS, estimateMegapixels, getEstimatedTime } from '@/lib/imageEditingCreditsCalculator';
import type { ImageEditingTool, ImageEditingCreditParams } from '@/lib/imageEditingCreditsCalculator';

interface ImageEditingWorkspaceProps {
  userCredits: number;
  onCreditDeduction?: (credits: number) => void;
}

export const ImageEditingWorkspace: React.FC<ImageEditingWorkspaceProps> = ({
  userCredits,
  onCreditDeduction,
}) => {
  // Upload state
  const [originalImage, setOriginalImage] = useState<{
    url: string;
    width: number;
    height: number;
    file: File;
  } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Tool selection state
  const [selectedTool, setSelectedTool] = useState<ImageEditingTool>('bg-remove');
  const [toolOptions, setToolOptions] = useState<Record<string, string | number>>({});

  // Processing state
  const [isProcessing, setIsProcessing] = useState(false);
  const [processedImage, setProcessedImage] = useState<string | null>(null);
  const [processingStatus, setProcessingStatus] = useState<'idle' | 'processing' | 'completed' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [pollingInterval, setPollingInterval] = useState<NodeJS.Timeout | null>(null);

  const [showSplitView, setShowSplitView] = useState(false);

  /**
   * Calculate credits for current tool/image
   */
  const calculateCredits = (): number => {
    if (!originalImage) return 0;

    const params: ImageEditingCreditParams = {
      tool: selectedTool,
      megapixels: estimateMegapixels(originalImage.width, originalImage.height),
      scale: toolOptions.scale as '4x' | '8x' | undefined,
      quality: toolOptions.quality as 'standard' | 'high' | undefined,
    };

    return calculateImageEditingCreditsRequired(params).totalCredits;
  };

  const requiredCredits = calculateCredits();
  const hasEnoughCredits = userCredits >= requiredCredits;
  const estimatedTime = originalImage ? getEstimatedTime(selectedTool, estimateMegapixels(originalImage.width, originalImage.height)) : 0;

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
   * Handle image upload
   */
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(file.type)) {
      setErrorMessage('Please upload a valid image file (JPEG, PNG, GIF, or WebP)');
      return;
    }

    // Validate file size (max 50MB)
    if (file.size > 50 * 1024 * 1024) {
      setErrorMessage('Image size must be less than 50MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new window.Image();
      img.onload = () => {
        setOriginalImage({
          url: event.target?.result as string,
          width: img.width,
          height: img.height,
          file,
        });
        setProcessedImage(null);
        setProcessingStatus('idle');
        setErrorMessage(null);
        setShowSplitView(false);
      };
      img.onerror = () => {
        setErrorMessage('Failed to load image');
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  /**
   * Poll job status
   */
  const pollJobStatus = async (pollJobId: string) => {
    try {
      const response = await fetch(`/api/images/edit/apply?jobId=${pollJobId}`);
      
      if (!response.ok) {
        throw new Error('Failed to check status');
      }

      const job = await response.json();

      if (job.status === 'completed') {
        const output = job.output as any;
        if (output?.imageUrl) {
          setProcessedImage(output.imageUrl);
          setProcessingStatus('completed');
          setShowSplitView(true);
          
          // Clear polling interval
          if (pollingInterval) {
            clearInterval(pollingInterval);
            setPollingInterval(null);
          }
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
   * Apply tool to image
   */
  const handleApplyTool = async () => {
    if (!originalImage || !hasEnoughCredits) return;

    setIsProcessing(true);
    setProcessingStatus('processing');
    setErrorMessage(null);
    setJobId(null);

    try {
      // Call API endpoint
      const formData = new FormData();
      formData.append('image', originalImage.file);
      formData.append('tool', selectedTool);
      formData.append('options', JSON.stringify(toolOptions));

      const response = await fetch('/api/images/edit/apply', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        const message = error.error || error.message || 'Failed to process image';
        throw new Error(message);
      }

      const result = await response.json();
      const newJobId = result.jobId;
      setJobId(newJobId);

      // Deduct credits
      if (onCreditDeduction) {
        onCreditDeduction(result.creditsDeducted);
      }

      // Start polling for job completion
      const interval = setInterval(() => pollJobStatus(newJobId), 2000);
      setPollingInterval(interval);
    } catch (error) {
      setIsProcessing(false);
      setProcessingStatus('error');
      setErrorMessage(error instanceof Error ? error.message : 'Failed to process image');
    }
  };

  /**
   * Download processed image
   */
  const handleDownload = async () => {
    if (!jobId) return;

    try {
      const response = await fetch(`/api/images/edit/download?jobId=${jobId}`);
      if (!response.ok) {
        throw new Error('Failed to download image');
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `edited-${selectedTool}-${Date.now()}.${response.headers.get('content-type')?.includes('jpeg') ? 'jpg' : 'png'}`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      setErrorMessage('Failed to download image');
    }
  };

  /**
   * Render tool-specific options
   */
  const renderToolOptions = () => {
    switch (selectedTool) {
      case 'upscale':
        return (
          <div className="mt-4 p-4 bg-slate-50 rounded-lg space-y-3">
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Scale</span>
              <select
                value={toolOptions.scale || '4x'}
                onChange={(e) => setToolOptions({ ...toolOptions, scale: e.target.value })}
                className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="4x">4x Enhancement</option>
                <option value="8x">8x Enhancement</option>
              </select>
            </label>
            {toolOptions.scale === '8x' && (
              <p className="text-xs text-amber-600">⚠️ 8x upscaling costs 50% more credits</p>
            )}
          </div>
        );

      case 'style-transfer':
        return (
          <div className="mt-4 p-4 bg-slate-50 rounded-lg space-y-3">
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Style</span>
              <select
                value={toolOptions.style || 'realistic'}
                onChange={(e) => setToolOptions({ ...toolOptions, style: e.target.value })}
                className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="realistic">Realistic</option>
                <option value="watercolor">Watercolor</option>
                <option value="oil-painting">Oil Painting</option>
                <option value="sketch">Sketch</option>
                <option value="anime">Anime</option>
                <option value="van-gogh">Van Gogh</option>
              </select>
            </label>
          </div>
        );

      case 'bg-remove':
        return (
          <div className="mt-4 p-4 bg-slate-50 rounded-lg space-y-3">
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Output Format</span>
              <select
                value={toolOptions.format || 'png-transparent'}
                onChange={(e) => setToolOptions({ ...toolOptions, format: e.target.value })}
                className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="png-transparent">PNG (Transparent)</option>
                <option value="jpg-white">JPEG (White Background)</option>
                <option value="jpg-custom">JPEG (Custom Color)</option>
              </select>
            </label>
          </div>
        );

      case 'face-enhance':
        return (
          <div className="mt-4 p-4 bg-slate-50 rounded-lg space-y-3">
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Enhancement Type</span>
              <select
                value={toolOptions.enhanceType || 'all'}
                onChange={(e) => setToolOptions({ ...toolOptions, enhanceType: e.target.value })}
                className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="beauty">Beauty</option>
                <option value="clarity">Clarity</option>
                <option value="detail">Detail</option>
                <option value="all">All (Recommended)</option>
              </select>
            </label>
          </div>
        );

      case 'color-correct':
        return (
          <div className="mt-4 p-4 bg-slate-50 rounded-lg space-y-3">
            <label className="block">
              <span className="text-sm font-medium text-slate-700">Correction Type</span>
              <select
                value={toolOptions.correctionType || 'auto'}
                onChange={(e) => setToolOptions({ ...toolOptions, correctionType: e.target.value })}
                className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="auto">Auto Correct</option>
                <option value="white-balance">White Balance</option>
                <option value="exposure">Exposure</option>
                <option value="contrast">Contrast</option>
                <option value="vibrance">Vibrance</option>
              </select>
            </label>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Image Editing Studio</h1>
        <p className="text-slate-600">Upload an image and apply powerful AI editing tools</p>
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
        {/* Main Content */}
        <div className="lg:col-span-2">
          {/* Upload Area / Preview */}
          {!originalImage ? (
            <div
              className="border-2 border-dashed border-slate-300 rounded-lg p-12 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="w-12 h-12 text-slate-400 mx-auto mb-4" />
              <p className="text-lg font-medium text-slate-900 mb-1">Upload an image</p>
              <p className="text-sm text-slate-600 mb-4">
                Drag and drop or click to browse (JPEG, PNG, GIF, WebP up to 50MB)
              </p>
              <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
                Select Image
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
            </div>
          ) : (
            <div className="space-y-4">
              {/* Split View Toggle */}
              {processedImage && (
                <div className="flex items-center justify-between mb-4 p-3 bg-slate-50 rounded-lg">
                  <span className="text-sm font-medium text-slate-700">Before/After View</span>
                  <button
                    onClick={() => setShowSplitView(!showSplitView)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                      showSplitView
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                    }`}
                  >
                    {showSplitView ? 'Split View' : 'View Result'}
                  </button>
                </div>
              )}

              {/* Image Display */}
              {showSplitView && processedImage ? (
                <div className="relative w-full bg-slate-100 rounded-lg overflow-hidden" style={{ height: '500px' }}>
                  <div className="absolute inset-0 flex">
                    {/* Original */}
                    <div className="relative flex-1">
                      <Image
                        src={originalImage.url}
                        alt="Original"
                        fill
                        className="object-contain"
                      />
                    </div>
                    {/* Processed */}
                    <div className="relative flex-1 border-l-2 border-white">
                      <Image
                        src={processedImage}
                        alt="Processed"
                        fill
                        className="object-contain"
                      />
                    </div>
                  </div>
                  <p className="absolute top-2 left-2 text-xs bg-black/50 text-white px-2 py-1 rounded">
                    Original
                  </p>
                  <p className="absolute top-2 right-2 text-xs bg-black/50 text-white px-2 py-1 rounded">
                    Edited
                  </p>
                </div>
              ) : (
                <div className="relative w-full bg-slate-100 rounded-lg overflow-hidden" style={{ height: '500px' }}>
                  <Image
                    src={processedImage || originalImage.url}
                    alt={processedImage ? 'Processed' : 'Original'}
                    fill
                    className="object-contain"
                  />
                </div>
              )}

              {/* Image Info */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-600">Dimensions</p>
                  <p className="text-sm font-medium text-slate-900">
                    {originalImage.width} × {originalImage.height}
                  </p>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-600">File Size</p>
                  <p className="text-sm font-medium text-slate-900">
                    {(originalImage.file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-600">Megapixels</p>
                  <p className="text-sm font-medium text-slate-900">
                    {(estimateMegapixels(originalImage.width, originalImage.height)).toFixed(1)} MP
                  </p>
                </div>
              </div>

              {/* Upload new button */}
              <button
                onClick={() => {
                  fileInputRef.current?.click();
                  setProcessedImage(null);
                  setProcessingStatus('idle');
                }}
                className="w-full px-4 py-2 text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition text-sm font-medium"
              >
                Upload Different Image
              </button>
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
              {estimatedTime > 0 && (
                <p>
                  <span className="font-medium">Est. Time:</span> ~{estimatedTime}s
                </p>
              )}
            </div>
          </div>

          {originalImage && (
            <>
              {/* Tool Selection */}
              <div>
                <label className="block text-sm font-medium text-slate-900 mb-3">Select Tool</label>
                <div className="space-y-2">
                  {Object.entries(IMAGE_EDITING_TOOLS).map(([toolKey, toolInfo]) => (
                    <button
                      key={toolKey}
                      onClick={() => {
                        setSelectedTool(toolKey as ImageEditingTool);
                        setToolOptions({});
                      }}
                      className={`w-full text-left p-3 rounded-lg border-2 transition ${
                        selectedTool === toolKey
                          ? 'border-blue-600 bg-blue-50'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <p className="font-medium text-slate-900 text-sm">{toolInfo.name}</p>
                      <p className="text-xs text-slate-600">{toolInfo.baseCredits} credits</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Tool Options */}
              {renderToolOptions()}

              {/* Apply Button */}
              <button
                onClick={handleApplyTool}
                disabled={isProcessing || !hasEnoughCredits}
                className={`w-full py-3 px-4 rounded-lg font-medium flex items-center justify-center gap-2 transition ${
                  hasEnoughCredits && !isProcessing
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                {isProcessing ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Settings className="w-4 h-4" />
                    Apply {IMAGE_EDITING_TOOLS[selectedTool].name}
                  </>
                )}
              </button>

              {!hasEnoughCredits && (
                <p className="text-xs text-red-600 font-medium text-center">
                  Insufficient credits. Need {requiredCredits - userCredits} more.
                </p>
              )}

              {/* Download Button */}
              {processedImage && processingStatus === 'completed' && (
                <button
                  onClick={handleDownload}
                  className="w-full py-3 px-4 rounded-lg font-medium bg-green-600 text-white hover:bg-green-700 transition flex items-center justify-center gap-2"
                >
                  <Download className="w-4 h-4" />
                  Download Edited Image
                </button>
              )}

              {/* Processing Status */}
              {processingStatus === 'completed' && (
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <p className="text-sm text-green-900 font-medium">Processing complete!</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
