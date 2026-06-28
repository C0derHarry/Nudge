import { Store } from '../data/mmkv/store';
import type { AnalyticsEvent, AnalyticsPayload } from '../types';

// Replace with your actual PostHog/Amplitude key via environment variable
const ANALYTICS_ENABLED = false; // flip to true once a real key is configured
const MAX_QUEUE_SIZE = 200;

export const AnalyticsService = {
  track(event: AnalyticsEvent, props?: AnalyticsPayload['props']): void {
    const payload: AnalyticsPayload = {
      event,
      props,
      timestamp: new Date().toISOString(),
    };

    enqueue(payload);

    if (ANALYTICS_ENABLED) {
      flush().catch(() => {
        // Flush failed — events stay queued for next attempt
      });
    }
  },

  async flush(): Promise<void> {
    return flush();
  },
};

function enqueue(payload: AnalyticsPayload): void {
  const queue = readQueue();
  queue.push(payload);

  // Drop oldest events if queue is too large
  if (queue.length > MAX_QUEUE_SIZE) {
    queue.splice(0, queue.length - MAX_QUEUE_SIZE);
  }

  Store.setAnalyticsQueue(JSON.stringify(queue));
}

function readQueue(): AnalyticsPayload[] {
  try {
    return JSON.parse(Store.getAnalyticsQueue()) as AnalyticsPayload[];
  } catch {
    return [];
  }
}

async function flush(): Promise<void> {
  if (!ANALYTICS_ENABLED) return;

  const queue = readQueue();
  if (queue.length === 0) return;

  // TODO: POST queue to PostHog/Amplitude batch endpoint
  // On success, clear the queue:
  // Store.setAnalyticsQueue('[]');
}
