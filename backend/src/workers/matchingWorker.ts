import { Worker, Job } from 'bullmq';
import IORedis from 'ioredis';
import { Resume } from '../models/Resume';
import { User } from '../models/User';
import { generateEmbedding, generateSkillsAndSummary } from '../services/embeddingService';
import { findMatchingJobsForUser, saveMatches, getUnnotifiedMatches, markMatchesNotified } from '../services/matchingService';
import { enqueueNotification } from '../queues/notificationQueue';

const connection = process.env.REDIS_URL ? new IORedis(process.env.REDIS_URL) : null;

let matchingWorker: Worker | null = null;

if (connection) {
  matchingWorker = new Worker('ai-matching', processMatchingJob, { connection });
  
  matchingWorker.on('completed', (job) => {
    console.log(`✓ Matching job ${job.id} completed`);
  });

  matchingWorker.on('failed', (job, error) => {
    console.error(`✗ Matching job ${job?.id} failed:`, error);
  });
}

async function processMatchingJob(job: Job) {
  const { jobId, userId, type } = job.data;

  try {
    if (type === 'resume_uploaded' && userId) {
      // User uploaded/updated resume - find all matching jobs
      await matchResumeToAllJobs(userId);
    } else if (type === 'job_published' && jobId) {
      // New job published - find all matching resumes
      await matchJobToAllUsers(jobId);
    }
  } catch (error) {
    console.error(`Error processing matching job:`, error);
    throw error; // BullMQ will retry
  }
}

async function matchResumeToAllJobs(userId: string): Promise<void> {
  try {
    const user = await User.findById(userId);
    if (!user || !user.resumeId) {
      return;
    }

    const matches = await findMatchingJobsForUser(userId);
    if (matches.length === 0) {
      return;
    }

    // Save all matches
    const matchData = matches.map(m => ({
      jobId: m.jobId.toString(),
      score: m.score,
      skillsMatch: m.skillsMatch,
    }));

    await saveMatches(userId, matchData);

    // Notify user about unnotified matches
    await notifyUserAboutMatches(userId);

    // Update user's last matched time
    await User.updateOne(
      { _id: userId },
      { 'aiMatching.lastMatchedAt': new Date() }
    );
  } catch (error) {
    console.error(`Error matching resume to jobs for user ${userId}:`, error);
    throw error;
  }
}

async function matchJobToAllUsers(jobId: string): Promise<void> {
  try {
    // Get all users with resumes
    const users = await User.find({
      resumeId: { $exists: true, $ne: null },
      'aiMatching.enabled': true,
    });

    for (const user of users) {
      try {
        const matches = await findMatchingJobsForUser(user._id.toString());
        if (matches.length === 0) {
          continue;
        }

        // Check if this job is in the matches
        const jobMatch = matches.find(m => m.jobId.toString() === jobId);
        if (!jobMatch) {
          continue;
        }

        // Save match
        await saveMatches(user._id.toString(), [
          {
            jobId: jobMatch.jobId.toString(),
            score: jobMatch.score,
            skillsMatch: jobMatch.skillsMatch,
          },
        ]);
      } catch (error) {
        console.warn(`Error matching job for user ${user._id}:`, error);
      }
    }
  } catch (error) {
    console.error(`Error matching job to users for job ${jobId}:`, error);
    throw error;
  }
}

async function notifyUserAboutMatches(userId: string): Promise<void> {
  try {
    const unnotified = await getUnnotifiedMatches(userId);
    if (unnotified.length === 0) {
      return;
    }

    const user = await User.findById(userId);
    if (!user) {
      return;
    }

    // Group matches by score range for better notification
    const topMatches = unnotified.slice(0, 5);
    const matchIds = unnotified.map(m => m._id.toString());

    // Create notification payload
    const notificationPayload = {
      userId: userId,
      channel: 'email', // Primary channel
      type: 'job_matches',
      title: `${topMatches.length} New Job Match${topMatches.length > 1 ? 'es' : ''}!`,
      body: `We found ${unnotified.length} job${unnotified.length > 1 ? 's' : ''} that match your resume. Top match: ${topMatches[0]?.jobId?.title || 'Check matches'}`,
      data: {
        matches: topMatches.map(m => ({
          jobId: m.jobId._id,
          title: m.jobId.title,
          score: m.score,
        })),
      },
      actionUrl: '/jobs/matches',
    };

    // Send notification
    await enqueueNotification(notificationPayload);

    // Mark as notified
    await markMatchesNotified(matchIds);
  } catch (error) {
    console.error(`Error notifying user ${userId} about matches:`, error);
    // Don't throw - notification failure shouldn't block matching
  }
}

export async function startMatchingWorker() {
  if (matchingWorker) {
    console.log('✓ AI Matching worker started');
    return matchingWorker;
  }
  console.warn('⚠ Redis not available - AI Matching worker not started');
  return null;
}

export { matchingWorker };
