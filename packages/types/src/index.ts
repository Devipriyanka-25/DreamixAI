/**
 * Type definitions - Core types used across the platform
 */

// User types
export interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin' | 'moderator';
  credits: number;
  createdAt: Date;
  updatedAt: Date;
}

// Generation types
export type GenerationStatus = 'pending' | 'processing' | 'completed' | 'failed';
export type StylePreset = 'cinematic' | 'cartoon' | 'realistic' | 'abstract';
export type Duration = '15s' | '30s' | '60s';
export type AspectRatio = '16:9' | '9:16' | '1:1';
export type Resolution = '720p' | '1080p';

export interface Generation {
  id: string;
  projectId: string;
  userId: string;
  prompt: string;
  imageUrl?: string;
  stylePreset: StylePreset;
  duration: Duration;
  aspectRatio: AspectRatio;
  resolution: Resolution;
  status: GenerationStatus;
  creditsCost: number;
  outputVideoUrl?: string;
  errorMessage?: string;
  retryCount: number;
  createdAt: Date;
  updatedAt: Date;
}

// Project types
export interface Project {
  id: string;
  userId: string;
  title: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Credit types
export interface Credit {
  id: string;
  userId: string;
  amount: number;
  type: 'purchase' | 'generation' | 'refund' | 'bonus';
  createdAt: Date;
}

// API Response types
export interface ApiResponse<T> {
  data?: T;
  error?: {
    code: string;
    message: string;
  };
}

// Pagination types
export interface PaginationParams {
  page: number;
  limit: number;
  sort?: string;
  order?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}
