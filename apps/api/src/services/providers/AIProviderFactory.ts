/**
 * Factory pattern for creating AI video providers
 * Allows easy switching between different providers
 */

import { AIVideoProvider } from './BaseProvider';
import { OpenAIProvider } from './OpenAIProvider';
import { StabilityAIProvider } from './StabilityAIProvider';
import { MockProvider } from './MockProvider';

export enum ProviderType {
  OPENAI = 'openai',
  STABILITY_AI = 'stability-ai',
  MOCK = 'mock',
}

export class AIProviderFactory {
  /**
   * Create an AI provider instance
   */
  static create(providerType: string = 'mock'): AIVideoProvider {
    const type = providerType.toLowerCase();

    switch (type) {
      case ProviderType.OPENAI:
      case 'openai':
        return new OpenAIProvider();

      case ProviderType.STABILITY_AI:
      case 'stability-ai':
      case 'stabilityai':
        return new StabilityAIProvider();

      case ProviderType.MOCK:
      case 'mock':
      default:
        return new MockProvider();
    }
  }

  /**
   * Get list of available providers
   */
  static getAvailableProviders(): string[] {
    return Object.values(ProviderType);
  }

  /**
   * Check if a provider is available (API key configured)
   */
  static isProviderAvailable(providerType: string): boolean {
    const type = providerType.toLowerCase();

    switch (type) {
      case ProviderType.OPENAI:
        return !!process.env.OPENAI_API_KEY;

      case ProviderType.STABILITY_AI:
        return !!process.env.STABILITY_AI_API_KEY;

      case ProviderType.MOCK:
        return true; // Always available

      default:
        return false;
    }
  }

  /**
   * Get primary provider (or fallback to mock)
   */
  static getPrimaryProvider(): AIVideoProvider {
    const primaryProvider = process.env.PRIMARY_VIDEO_PROVIDER || 'mock';

    if (this.isProviderAvailable(primaryProvider)) {
      return this.create(primaryProvider);
    }

    // Fallback to mock if primary is not available
    console.warn(
      `Primary provider "${primaryProvider}" not available, using mock provider`
    );
    return this.create('mock');
  }
}
