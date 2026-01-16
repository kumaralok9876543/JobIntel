import express from 'express';
import { authenticateToken } from '../middleware/auth';
import {
  uploadResume,
  getResume,
  deleteResume,
  updateResumePreferences,
} from '../controllers/resumeController';
import {
  getJobMatches,
  getMatchStats,
} from '../controllers/matchingController';

const router = express.Router();

// Resume endpoints
router.post('/resume/upload', authenticateToken, uploadResume);
router.get('/resume', authenticateToken, getResume);
router.delete('/resume', authenticateToken, deleteResume);
router.put('/resume/preferences', authenticateToken, updateResumePreferences);

// Matching endpoints
router.get('/matches', authenticateToken, getJobMatches);
router.get('/matches/stats', authenticateToken, getMatchStats);

export default router;
