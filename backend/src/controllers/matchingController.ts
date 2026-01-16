import { Request, Response } from 'express';
import { getMatchesForUser } from '../services/matchingService';
import { Resume } from '../models/Resume';

export async function getJobMatches(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    // Check if user has resume
    const resume = await Resume.findOne({ userId });
    if (!resume) {
      return res.status(400).json({ error: 'No resume found. Please upload a resume first.' });
    }

    if (!resume.embedding) {
      return res.status(400).json({ error: 'Resume not yet processed. Please try again in a moment.' });
    }

    const limit = Math.min(parseInt(req.query.limit as string) || 20, 100);
    const skip = parseInt(req.query.skip as string) || 0;
    const sort = (req.query.sort as string) === 'date' ? 'date' : 'score';

    const { matches, total } = await getMatchesForUser(userId, { limit, skip, sort: sort as 'score' | 'date' });

    res.json({
      matches: matches.map((m: any) => ({
        matchId: m._id,
        jobId: m.jobId?._id,
        job: m.jobId,
        score: m.score,
        skillsMatch: m.skillsMatch,
        matchedAt: m.matchedAt,
        notified: m.notified,
      })),
      pagination: {
        total,
        limit,
        skip,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Get matches error:', error);
    res.status(500).json({ error: 'Failed to get matches' });
  }
}

export async function getMatchStats(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const resume = await Resume.findOne({ userId });
    if (!resume) {
      return res.status(400).json({ error: 'No resume found' });
    }

    const { matches, total } = await getMatchesForUser(userId, { limit: 1, skip: 0 });

    const bestScore = matches.length > 0 ? matches[0].score : 0;

    res.json({
      totalMatches: total,
      bestScore,
      resumeEmbedded: !!resume.embedding,
      resumeUpdatedAt: resume.updatedAt,
    });
  } catch (error) {
    console.error('Get match stats error:', error);
    res.status(500).json({ error: 'Failed to get stats' });
  }
}
