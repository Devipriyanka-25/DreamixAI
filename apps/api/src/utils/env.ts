/**
 * Environment configuration
 * @description Centralized environment variable management with validation
 */

const requiredEnvVars = [
  'DATABASE_URL',
  'REDIS_URL',
  'NEXTAUTH_SECRET',
  'JWT_SECRET',
];

function validateEnv() {
  const missing = requiredEnvVars.filter((envVar) => !process.env[envVar]);

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}

if (process.env.NODE_ENV === 'production') {
  validateEnv();
}

export const env = {
  // App
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',

  // Database
  databaseUrl: process.env.DATABASE_URL!,

  // Redis
  redisUrl: process.env.REDIS_URL!,

  // Auth
  nextAuthUrl: process.env.NEXTAUTH_URL || 'http://localhost:3000',
  nextAuthSecret: process.env.NEXTAUTH_SECRET!,
  jwtSecret: process.env.JWT_SECRET!,

  // Stripe
  stripeSecretKey: process.env.STRIPE_SECRET_KEY,
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET,

  // Storage
  s3Endpoint: process.env.S3_ENDPOINT || 'http://localhost:9000',
  s3Bucket: process.env.S3_BUCKET || 'videos',
  s3Region: process.env.S3_REGION || 'us-east-1',
  s3AccessKey: process.env.S3_ACCESS_KEY || 'minioadmin',
  s3SecretKey: process.env.S3_SECRET_KEY || 'minioadmin',
  s3PublicUrl: process.env.NEXT_PUBLIC_S3_PUBLIC_URL || 'http://localhost:9000',

  // Email
  sendgridApiKey: process.env.SENDGRID_API_KEY,
  fromEmail: process.env.FROM_EMAIL || 'noreply@aividstudio.com',

  // AI Providers
  openaiApiKey: process.env.OPENAI_API_KEY,
  stabilityAiApiKey: process.env.STABILITY_AI_API_KEY,
  primaryVideoProvider: process.env.PRIMARY_VIDEO_PROVIDER || 'mock',
  fallbackVideoProvider: process.env.FALLBACK_VIDEO_PROVIDER || 'mock',

  // URLs
  apiUrl: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
  appUrl: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',

  // Monitoring
  sentryDsn: process.env.SENTRY_DSN,

  // Feature flags
  enableMockProvider: process.env.ENABLE_MOCK_PROVIDER === 'true',
  enableStripe: process.env.ENABLE_STRIPE === 'true',
};

export default env;
