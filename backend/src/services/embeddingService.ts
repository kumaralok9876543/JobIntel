import fetch from 'node-fetch';
import dotenv from 'dotenv';

dotenv.config();

const OPENAI_KEY = process.env.OPENAI_API_KEY || '';
const EMBEDDING_MODEL = 'text-embedding-3-large';
const EMBEDDING_URL = 'https://api.openai.com/v1/embeddings';

export async function generateEmbedding(text: string): Promise<number[]> {
  if (!text || text.trim().length === 0) {
    throw new Error('Text cannot be empty');
  }

  if (!OPENAI_KEY) {
    throw new Error('OPENAI_API_KEY not configured');
  }

  try {
    const payload = {
      model: EMBEDDING_MODEL,
      input: text.substring(0, 8192), // OpenAI token limit
    };

    const response = await fetch(EMBEDDING_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENAI_KEY}`,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`OpenAI error ${response.status}: ${error}`);
    }

    const data = (await response.json()) as any;
    const embedding = data?.data?.[0]?.embedding;

    if (!embedding || !Array.isArray(embedding)) {
      throw new Error('Invalid embedding response from OpenAI');
    }

    return embedding;
  } catch (error) {
    console.error('Embedding generation error:', error);
    throw error;
  }
}

export async function generateSkillsAndSummary(resumeText: string): Promise<{
  skills: string[];
  summary: string;
  experience?: { title?: string; company?: string; years?: number };
  education?: string[];
}> {
  if (!OPENAI_KEY) {
    throw new Error('OPENAI_API_KEY not configured');
  }

  try {
    const payload = {
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are an expert resume parser. Extract and return a JSON object with:
          - skills: array of technical and soft skills
          - summary: a 2-3 sentence professional summary
          - experience: object with title, company, years (most recent role)
          - education: array of degrees/certifications
          
          Return ONLY valid JSON.`,
        },
        {
          role: 'user',
          content: `Parse this resume:\n\n${resumeText.substring(0, 2000)}`,
        },
      ],
      temperature: 0.3,
      max_tokens: 500,
    };

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENAI_KEY}`,
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`OpenAI error ${response.status}: ${error}`);
    }

    const data = (await response.json()) as any;
    const content = data?.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error('Empty response from OpenAI');
    }

    const parsed = JSON.parse(content);
    return {
      skills: parsed.skills || [],
      summary: parsed.summary || '',
      experience: parsed.experience,
      education: parsed.education || [],
    };
  } catch (error) {
    console.error('Resume parsing error:', error);
    throw error;
  }
}
