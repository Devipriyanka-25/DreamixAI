'use client';

import { useState, useCallback } from 'axios';
import axios from 'axios';

export interface GenerateVideoParams {
  title: string;
  prompt: string;
  duration: number;
  style: 'cinematic' | 'casual' | 'professional';
  music: boolean;
  subtitles: boolean;
}

export interface JobStatus {
  jobId: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  progress: number;
  videoUrl?: string;
  errorMessage?: string;
  title: string;
  updatedAt: string;
}

export function useVideoGeneration() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPolling, setIsPolling] = useState(false);
  const [currentJob, setCurrentJob] = useState<JobStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  /**
   * Submit a video generation request
   */
  const submitRequest = useCallback(async (params: GenerateVideoParams) => {
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await axios.post('/api/videos/generate', params);
      const { jobId } = response.data;

      // Initialize job polling
      setCurrentJob({
        jobId,
        status: 'queued',
        progress: 0,
        title: params.title,
        updatedAt: new Date().toISOString(),
      });

      return { success: true, jobId };
    } catch (err: any) {
      const errorMsg =
        err.response?.data?.message || err.message || 'Failed to submit request';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  /**
   * Poll job status continuously
   */
  const pollJobStatus = useCallback(
    async (jobId: string, interval: number = 5000) => {
      setIsPolling(true);

      const poll = async () => {
        try {
          const response = await axios.get(`/api/videos/${jobId}/status`);
          const jobData = response.data;

          setCurrentJob(jobData);

          // Stop polling if job is complete or failed
          if (
            jobData.status === 'completed' ||
            jobData.status === 'failed'
          ) {
            setIsPolling(false);
            return;
          }

          // Schedule next poll
          setTimeout(poll, interval);
        } catch (err: any) {
          setError(err.response?.data?.message || 'Failed to fetch status');
          setIsPolling(false);
        }
      };

      poll();
    },
    []
  );

  /**
   * Get active jobs for user
   */
  const getActiveJobs = useCallback(async () => {
    try {
      const response = await axios.get('/api/videos/user/active');
      return response.data.jobs;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch jobs');
      return [];
    }
  }, []);

  /**
   * Get job status immediately
   */
  const getJobStatus = useCallback(async (jobId: string) => {
    try {
      const response = await axios.get(`/api/videos/${jobId}/status`);
      return response.data;
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch status');
      return null;
    }
  }, []);

  /**
   * Cancel an active job
   */
  const cancelJob = useCallback(async (jobId: string) => {
    try {
      await axios.delete(`/api/videos/${jobId}/cancel`);
      setCurrentJob(null);
      return { success: true };
    } catch (err: any) {
      const errorMsg =
        err.response?.data?.message || 'Failed to cancel job';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  }, []);

  return {
    // State
    isSubmitting,
    isPolling,
    currentJob,
    error,

    // Methods
    submitRequest,
    pollJobStatus,
    getActiveJobs,
    getJobStatus,
    cancelJob,

    // Setters
    setError,
    setCurrentJob,
  };
}
