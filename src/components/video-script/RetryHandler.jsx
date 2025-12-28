export class RetryHandler {
  
  /**
   * Execute function with retry logic
   * @template T
   * @param {() => Promise<T>} fn
   * @param {Object} options
   * @param {number} [options.maxRetries=3]
   * @param {number} [options.initialDelay=1000]
   * @param {number} [options.maxDelay=10000]
   * @param {(attempt: number, error: Error) => void} [options.onRetry]
   * @returns {Promise<T>}
   */
  async withRetry(fn, options = {}) {
    
    const {
      maxRetries = 3,
      initialDelay = 1000,
      maxDelay = 10000,
      onRetry
    } = options;
    
    let lastError = null;
    let delay = initialDelay;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error;
        
        if (attempt < maxRetries) {
          if (onRetry) {
            onRetry(attempt, lastError);
          }
          
          await this.sleep(delay);
          delay = Math.min(delay * 2, maxDelay); // Exponential backoff
        }
      }
    }
    
    throw new Error(
      `Failed after ${maxRetries} attempts. Last error: ${lastError?.message}`
    );
  }
  
  /**
   * Sleep helper
   * @private
   * @param {number} ms
   * @returns {Promise<void>}
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}