// Sequential, bounded retries for transient failures only.
export async function loadWithRetry(request, signal, delay = 1500) {
  for (let attempt = 0; ; attempt++) {
    signal.throwIfAborted();
    try {
      return await request();
    } catch (error) {
      signal.throwIfAborted();
      const status = error.response?.status;
      if (attempt >= 2 || (status && status < 500 && status !== 429)) throw error;
      await new Promise((resolve, reject) => {
        const onAbort = () => {
          clearTimeout(timer);
          reject(signal.reason);
        };
        const timer = setTimeout(() => {
          signal.removeEventListener('abort', onAbort);
          resolve();
        }, delay);
        signal.addEventListener('abort', onAbort, { once: true });
      });
    }
  }
}
