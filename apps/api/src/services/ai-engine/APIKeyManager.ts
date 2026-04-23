/**
 * API Key Management Service
 * Centralized secure handling of API keys for all providers
 */

import { env } from '@/utils/env';
import { APIKeyConfig, APIKeyMetadata, ProviderName } from './types';

interface StoredAPIKey {
  provider: ProviderName;
  keys: Record<string, string>;
  encryptedAt: Date;
  environment: string;
}

export class APIKeyManager {
  private keys: Map<string, StoredAPIKey> = new Map();
  private metadata: Map<string, APIKeyMetadata> = new Map();

  constructor() {
    this.loadKeysFromEnvironment();
  }

  /**
   * Load API keys from environment variables
   * Each provider should have its keys prefixed with its name in uppercase
   * Example: STABILITY_AI_KEY, OPENAI_API_KEY, etc.
   */
  private loadKeysFromEnvironment(): void {
    const providers: ProviderName[] = [
      'stability-ai',
      'openai',
      'elevenlabs',
      'runwayml',
    ];

    for (const provider of providers) {
      const keyConfig = this.extractProviderKeys(provider);
      if (Object.keys(keyConfig).length > 0) {
        this.keys.set(provider, {
          provider,
          keys: keyConfig,
          encryptedAt: new Date(),
          environment: env.environment || 'production',
        });

        // Initialize metadata
        if (!this.metadata.has(provider)) {
          this.metadata.set(provider, {
            provider,
            requestCount: 0,
            errorCount: 0,
          });
        }
      }
    }
  }

  /**
   * Extract all relevant keys for a provider from environment variables
   */
  private extractProviderKeys(provider: ProviderName): Record<string, string> {
    const keys: Record<string, string> = {};
    const envPrefix = provider.toUpperCase().replace(/-/g, '_');

    // Mapping of provider names to their environment variable patterns
    const keyPatterns: Record<ProviderName, string[]> = {
      'stability-ai': [`${envPrefix}_API_KEY`, 'STABILITY_AI_KEY', 'STABILITY_API_KEY'],
      'openai': [`${envPrefix}_API_KEY`, 'OPENAI_KEY'],
      'elevenlabs': [`${envPrefix}_API_KEY`, 'ELEVEN_LABS_KEY'],
      'runwayml': [`${envPrefix}_API_KEY`, 'RUNWAY_API_KEY'],
      'mock': [], // mock doesn't need keys
    };

    // Try different key patterns for this provider
    const patterns = keyPatterns[provider as keyof typeof keyPatterns] || [];
    
    for (const pattern of patterns) {
      const value = process.env[pattern];
      if (value) {
        // Extract the key name from pattern (e.g., "API_KEY", "KEY")
        const keyName = pattern.replace(envPrefix + '_', '').toLowerCase();
        keys[keyName] = value;
      }
    }

    return keys;
  }

  /**
   * Get API key for a specific provider
   */
  getKey(provider: ProviderName, keyName: string = 'api_key'): string | null {
    const storedKey = this.keys.get(provider);
    if (!storedKey) {
      return null;
    }
    return storedKey.keys[keyName] || null;
  }

  /**
   * Get all keys for a provider
   */
  getAllKeys(provider: ProviderName): Record<string, string> | null {
    const storedKey = this.keys.get(provider);
    return storedKey ? { ...storedKey.keys } : null;
  }

  /**
   * Set/update API keys for a provider
   * Note: In production, use environment variables instead of this method
   */
  setKeys(provider: ProviderName, keys: Record<string, string>, environment?: string): void {
    this.keys.set(provider, {
      provider,
      keys,
      encryptedAt: new Date(),
      environment: environment || 'production',
    });

    // Initialize metadata if not exists
    if (!this.metadata.has(provider)) {
      this.metadata.set(provider, {
        provider,
        requestCount: 0,
        errorCount: 0,
      });
    }
  }

  /**
   * Check if provider has valid API keys configured
   */
  hasKeys(provider: ProviderName): boolean {
    return this.keys.has(provider);
  }

  /**
   * List all configured providers
   */
  getConfiguredProviders(): ProviderName[] {
    return Array.from(this.keys.keys()) as ProviderName[];
  }

  /**
   * Validate that all required keys for a provider are present
   */
  validateProvider(provider: ProviderName): { valid: boolean; missing: string[] } {
    const requiredKeys: Record<ProviderName, string[]> = {
      'stability-ai': ['api_key'],
      'openai': ['api_key'],
      'elevenlabs': ['api_key'],
      'runwayml': ['api_key'],
      'mock': [],
    };

    const required = requiredKeys[provider as keyof typeof requiredKeys] || [];
    const stored = this.getAllKeys(provider);

    if (!stored) {
      return {
        valid: false,
        missing: required,
      };
    }

    const missing = required.filter((key) => !stored[key]);
    return {
      valid: missing.length === 0,
      missing,
    };
  }

  /**
   * Record a successful API request
   */
  recordSuccess(provider: ProviderName): void {
    const meta = this.metadata.get(provider);
    if (meta) {
      meta.requestCount += 1;
      meta.lastUsed = new Date();
    }
  }

  /**
   * Record a failed API request
   */
  recordError(provider: ProviderName): void {
    const meta = this.metadata.get(provider);
    if (meta) {
      meta.errorCount += 1;
      meta.lastUsed = new Date();
    }
  }

  /**
   * Get metadata for a provider
   */
  getMetadata(provider: ProviderName): APIKeyMetadata | null {
    return this.metadata.get(provider) || null;
  }

  /**
   * Get stats for all providers
   */
  getAllMetadata(): Record<string, APIKeyMetadata> {
    const result: Record<string, APIKeyMetadata> = {};
    for (const [provider, meta] of this.metadata.entries()) {
      result[provider as string] = meta;
    }
    return result;
  }

  /**
   * Rotate/refresh keys (would typically call provider's key rotation API)
   */
  async rotateKeys(provider: ProviderName): Promise<void> {
    // This would typically:
    // 1. Check provider's API for new keys
    // 2. Update stored keys
    // 3. Update metadata

    const stored = this.keys.get(provider);
    if (stored) {
      stored.encryptedAt = new Date();
      
      const meta = this.metadata.get(provider);
      if (meta) {
        meta.rotatedAt = new Date();
      }
    }
  }

  /**
   * Remove/revoke keys for a provider
   */
  revokeKeys(provider: ProviderName): void {
    this.keys.delete(provider);
  }

  /**
   * Get summary of all configured providers and their status
   */
  getSummary(): Array<{
    provider: ProviderName;
    configured: boolean;
    requestCount: number;
    errorCount: number;
    lastUsed?: Date;
  }> {
    const providers: ProviderName[] = [
      'stability-ai',
      'openai',
      'elevenlabs',
      'runwayml',
      'mock',
    ];

    return providers.map((provider) => {
      const meta = this.metadata.get(provider);
      return {
        provider,
        configured: this.hasKeys(provider),
        requestCount: meta?.requestCount || 0,
        errorCount: meta?.errorCount || 0,
        lastUsed: meta?.lastUsed,
      };
    });
  }
}

// Singleton instance
export const apiKeyManager = new APIKeyManager();
