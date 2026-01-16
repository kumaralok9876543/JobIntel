import { Resume } from '../models/Resume';
import { Job } from '../models/Job';
import { JobMatch } from '../models/JobMatch';
import { generateEmbedding } from './embeddingService';

const MATCH_THRESHOLD = 60; // Minimum score out of 100

export function calculateCosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    throw new Error('Vectors must have same dimensions');
  }

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }

  normA = Math.sqrt(normA);
  normB = Math.sqrt(normB);

  if (normA === 0 || normB === 0) {
    return 0;
  }

  return (dotProduct / (normA * normB)) * 100; // Scale to 0-100
}

export async function findMatchingJobsForUser(
  userId: string,
  options?: {
    limit?: number;
    threshold?: number;
  }
): Promise<any[]> {
  const threshold = options?.threshold || MATCH_THRESHOLD;

  // Get user's resume
  const resume = await Resume.findOne({ userId });
  if (!resume || !resume.embedding) {
    throw new Error('User resume not found or not embedded');
  }

  // Find all published jobs with embeddings
  const jobs = await Job.find({
    status: 'published',
    embedding: { $exists: true, $ne: null },
  });

  if (jobs.length === 0) {
    return [];
  }

  // Calculate similarity for each job
  const matches = [];
  for (const job of jobs) {
    if (!job.embedding) continue;

    try {
      const score = calculateCosineSimilarity(resume.embedding, job.embedding);

      if (score >= threshold) {
        // Extract skill matches
        const jobReqs = (job.requirements || []).map(r => r.toLowerCase());
        const resumeSkills = (resume.skills || []).map(s => s.toLowerCase());
        const skillsMatch = jobReqs.filter(req =>
          resumeSkills.some(skill => skill.includes(req) || req.includes(skill))
        );

        matches.push({
          jobId: job._id,
          job,
          score: Math.round(score * 10) / 10,
          skillsMatch,
        });
      }
    } catch (error) {
      console.warn(`Error calculating similarity for job ${job._id}:`, error);
      continue;
    }
  }

  // Sort by score descending
  matches.sort((a, b) => b.score - a.score);

  return matches;
}

export async function saveMatches(
  userId: string,
  matches: Array<{ jobId: string; score: number; skillsMatch: string[] }>
): Promise<number> {
  let savedCount = 0;

  for (const match of matches) {
    try {
      await JobMatch.findOneAndUpdate(
        { userId, jobId: match.jobId },
        {
          score: match.score,
          skillsMatch: match.skillsMatch,
          matchedAt: new Date(),
          notified: false,
        },
        { upsert: true, new: true }
      );
      savedCount++;
    } catch (error) {
      console.error(`Error saving match for job ${match.jobId}:`, error);
    }
  }

  return savedCount;
}

export async function getUnnotifiedMatches(userId: string): Promise<any[]> {
  return JobMatch.find({
    userId,
    notified: false,
    score: { $gte: MATCH_THRESHOLD },
  })
    .populate('jobId')
    .sort({ score: -1 })
    .lean();
}

export async function markMatchesNotified(matchIds: string[]): Promise<number> {
  const result = await JobMatch.updateMany(
    { _id: { $in: matchIds } },
    { notified: true, notifiedAt: new Date() }
  );
  return result.modifiedCount || 0;
}

export async function getMatchesForUser(
  userId: string,
  options?: {
    limit?: number;
    skip?: number;
    sort?: 'score' | 'date';
  }
): Promise<{ matches: any[]; total: number }> {
  const limit = options?.limit || 20;
  const skip = options?.skip || 0;
  const sortBy = options?.sort === 'date' ? { matchedAt: -1 } : { score: -1 };

  const [matches, total] = await Promise.all([
    JobMatch.find({ userId, score: { $gte: MATCH_THRESHOLD } })
      .populate('jobId')
      .sort(Object.entries(sortBy) as [string, 1 | -1][])
      .limit(limit)
      .skip(skip)
      .lean(),
    JobMatch.countDocuments({ userId, score: { $gte: MATCH_THRESHOLD } }),
  ]);

  return { matches, total };
}
