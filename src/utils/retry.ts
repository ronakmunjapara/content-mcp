import { logger } from './logger.js';

interface RetryOptions {
  maxAttempts: number;
  delayMs: number;
  backoffMultiplier?: number;
  maxDelayMs?: number;
  retryableErrors?: ((error: unknown) => boolean);
}

const defaultRetryableErrors = (error: unknown): boolean => {
  if (error instanceof Error) {
    const message = error.message.toLowerCase();
    return message.includes('network') || 
           message.includes('timeout') || 
           message.includes('rate limit') ||
           message.includes('429') ||
           message.includes('500');
  }
  return false;
};

async function retry<T>(
  fn: () => Promise<T>,
  options: RetryOptions
): Promise<T> {
  const {
    maxAttempts,
    delayMs,
    backoffMultiplier = 2,
    maxDelayMs = 30000,
    retryableErrors = defaultRetryableErrors,
  } = options;

  let lastError: unknown;
  let currentDelay = delayMs;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      if (attempt === maxAttempts) {
        break;
      }

      if (!retryableErrors(error)) {
        throw error;
      }

      logger.warn(`Retry attempt ${attempt}/${maxAttempts}`, {
        error: error instanceof Error ? error.message : String(error),
        nextDelay: currentDelay,
      });

      await new Promise(resolve => setTimeout(resolve, currentDelay));
      currentDelay = Math.min(currentDelay * backoffMultiplier, maxDelayMs);
    }
  }

  logger.error('All retry attempts exhausted', { attempts: maxAttempts });
  throw lastError;
}

export { retry, type RetryOptions };
