import { Queue } from 'bullmq';
import IORedis from 'ioredis';

const connection = process.env.REDIS_URL ? new IORedis(process.env.REDIS_URL) : null;

let matchingQueue: Queue | null = null;

if (connection) {
  matchingQueue = new Queue('ai-matching', { connection });
}

export async function enqueueMatchingJob(data: {
  jobId?: string;
  userId?: string;
  type: 'job_published' | 'resume_uploaded';
}) {
  if (!matchingQueue) {
    console.warn('Matching queue not available, skipping job');
    return { queued: false };
  }

  try {
    await matchingQueue.add(
      'process-match',
      data,
      {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
        removeOnComplete: { age: 3600 }, // Keep completed jobs for 1 hour
      }
    );
    return { queued: true };
  } catch (error) {
    console.error('Error enqueueing matching job:', error);
    return { queued: false, error: String(error) };
  }
}

export async function enqueueResumeEmbedding(resumeId: string, userId: string) {
  if (!matchingQueue) {
    console.warn('Matching queue not available, skipping resume embedding');
    return { queued: false };
  }

  try {
    await matchingQueue.add(
      'embed-resume',
      { resumeId, userId },
      {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 1000,
        },
      }
    );
    return { queued: true };
  } catch (error) {
    console.error('Error enqueueing resume embedding:', error);
    return { queued: false, error: String(error) };
  }
}

export default matchingQueue;
