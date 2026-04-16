'use client';

/**
 * Custom hook for authentication
 * Manages user session, login, signup, and logout
 */

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'user' | 'admin' | 'moderator';
  emailVerified: boolean;
  credits: number;
  avatarUrl?: string;
}

export interface UseAuthReturn {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signup: (data: {
    email: string;
    name: string;
    password: string;
    confirmPassword: string;
  }) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  error: string | null;
  clearError: () => void;
}

export function useAuth(): UseAuthReturn {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  // Fetch current user on mount
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await axios.get('/api/users/profile');
        setUser(response.data.data);
      } catch (err) {
        // User not authenticated
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, []);

  const signup = useCallback(
    async (data: {
      email: string;
      name: string;
      password: string;
      confirmPassword: string;
    }) => {
      try {
        setError(null);
        setIsLoading(true);

        const response = await axios.post('/api/auth/signup', data);
        setUser(response.data.data);

        // Redirect to dashboard
        router.push('/dashboard');
      } catch (err: any) {
        const message =
          err.response?.data?.error?.message ||
          'Failed to create account. Please try again.';
        setError(message);
        throw new Error(message);
      } finally {
        setIsLoading(false);
      }
    },
    [router]
  );

  const login = useCallback(
    async (email: string, password: string) => {
      try {
        setError(null);
        setIsLoading(true);

        await axios.post('/api/auth/login', { email, password });
        const sessionResponse = await axios.get('/api/auth/session');
        setUser(sessionResponse.data.data);

        // Redirect to dashboard
        router.push('/dashboard');
      } catch (err: any) {
        const message =
          err.response?.data?.error?.message ||
          'Failed to login. Please check your credentials.';
        setError(message);
        throw new Error(message);
      } finally {
        setIsLoading(false);
      }
    },
    [router]
  );

  const logout = useCallback(async () => {
    try {
      setIsLoading(true);
      await axios.post('/api/auth/logout');
      setUser(null);
      router.push('/');
    } catch (err: any) {
      const message = 'Failed to logout. Please try again.';
      setError(message);
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    signup,
    login,
    logout,
    error,
    clearError,
  };
}
