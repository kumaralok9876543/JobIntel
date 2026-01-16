import { Request, Response } from 'express';
import { Resume } from '../models/Resume';
import { User } from '../models/User';
import { generateEmbedding, generateSkillsAndSummary } from '../services/embeddingService';
import { enqueueResumeEmbedding } from '../queues/matchingQueue';

/**
 * Extract text from various file types
 * In production, use libraries like pdf-parse, pdfjs, or docx-parser
 */
async function extractTextFromFile(fileBuffer: Buffer, mimeType: string, fileName: string): Promise<string> {
  try {
    // For now, return file info
    // In production, implement proper parsing:
    // - PDF: use pdf-parse or pdfjs-dist
    // - DOCX: use docx or mammoth
    // - DOC: use textract
    
    if (mimeType === 'application/pdf') {
      // TODO: Implement PDF text extraction
      return `PDF Resume: ${fileName}\n[Extract PDF text using pdf-parse or similar]`;
    } else if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      // TODO: Implement DOCX text extraction
      return `DOCX Resume: ${fileName}\n[Extract DOCX text using mammoth or similar]`;
    } else if (mimeType === 'text/plain') {
      return fileBuffer.toString('utf-8');
    }
    
    return `Resume: ${fileName}`;
  } catch (error) {
    console.error('Error extracting text from file:', error);
    throw new Error('Could not extract text from file');
  }
}

export async function uploadResume(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    let resumeText = '';
    let fileName = 'resume.pdf';
    
    // Handle JSON body with base64 content (from frontend)
    if (req.body.resumeText) {
      resumeText = req.body.resumeText;
      fileName = req.body.fileName || 'resume.pdf';
    }
    // Handle multipart file upload
    else if ((req as any).file) {
      const file = (req as any).file;
      fileName = file.originalname;
      resumeText = await extractTextFromFile(file.buffer, file.mimetype, fileName);
    }
    
    if (!resumeText) {
      return res.status(400).json({ error: 'Resume text or file required' });
    }

    // Validate resume text isn't too large (for API token limits)
    if (resumeText.length > 50000) {
      return res.status(400).json({ error: 'Resume text too large (max 50KB)' });
    }

    // Check if resume exists
    let resume = await Resume.findOne({ userId });

    if (resume) {
      // Update existing
      resume.text = resumeText;
      resume.fileName = fileName;
      resume.embedding = null; // Reset embedding to trigger reprocessing
      resume.skills = [];
      resume.summary = '';
    } else {
      // Create new
      resume = new Resume({
        userId,
        text: resumeText,
        fileName,
        fileUrl: '',
      });
    }

    await resume.save();

    // Update user reference
    await User.updateOne({ _id: userId }, { resumeId: resume._id });

    // Enqueue embedding job for background processing
    await enqueueResumeEmbedding(resume._id.toString(), userId);

    res.json({
      resumeId: resume._id,
      fileName: resume.fileName,
      status: 'processing',
      message: 'Resume uploaded successfully. Processing started.',
    });
  } catch (error) {
    console.error('Resume upload error:', error);
    res.status(500).json({ error: 'Failed to upload resume' });
  }
}

export async function getResume(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const resume = await Resume.findOne({ userId });
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    res.json({
      resumeId: resume._id,
      fileName: resume.fileName,
      fileUrl: resume.fileUrl,
      skills: resume.skills,
      summary: resume.summary,
      experience: resume.experience,
      education: resume.education,
      embedded: !!resume.embedding,
      updatedAt: resume.updatedAt,
    });
  } catch (error) {
    console.error('Get resume error:', error);
    res.status(500).json({ error: 'Failed to get resume' });
  }
}

export async function deleteResume(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const result = await Resume.deleteOne({ userId });
    await User.updateOne({ _id: userId }, { resumeId: null });

    if (result.deletedCount === 0) {
      return res.status(404).json({ error: 'Resume not found' });
    }

    res.json({ message: 'Resume deleted' });
  } catch (error) {
    console.error('Delete resume error:', error);
    res.status(500).json({ error: 'Failed to delete resume' });
  }
}

export async function updateResumePreferences(req: Request, res: Response) {
  try {
    const userId = (req as any).user?.id;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { preferredRoles, experienceYears, aiMatchingEnabled } = req.body;

    const updateData: any = {};
    if (preferredRoles) updateData.preferredRoles = preferredRoles;
    if (experienceYears !== undefined) updateData.experienceYears = experienceYears;
    if (aiMatchingEnabled !== undefined) updateData['aiMatching.enabled'] = aiMatchingEnabled;

    const user = await User.findByIdAndUpdate(userId, updateData, { new: true });

    res.json({
      preferredRoles: user?.preferredRoles,
      experienceYears: user?.experienceYears,
      aiMatchingEnabled: user?.aiMatching?.enabled,
    });
  } catch (error) {
    console.error('Update preferences error:', error);
    res.status(500).json({ error: 'Failed to update preferences' });
  }
}
