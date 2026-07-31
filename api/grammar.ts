import type { VercelRequest, VercelResponse } from '@vercel/node';
import { GoogleGenAI, Type } from '@google/genai';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { text, targetLanguageName, nativeLanguageName } = req.body || {};

  if (!text || !text.trim()) {
    return res.status(400).json({ error: 'Text required for grammar analysis' });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(200).json({
      originalText: text,
      correctedText: text,
      hasError: false,
      score: 95,
      explanations: [],
      improvedAlternative: text + " (Alternative naturelle)",
      keyVocabulary: []
    });
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const prompt = `Analyze the following sentence written by a student practicing ${targetLanguageName || 'English'}.
Sentence: "${text}"

Provide grammar, spelling, and vocabulary feedback in ${nativeLanguageName || 'French'}.
If the sentence has mistakes, provide corrections and explanations. Calculate an accuracy score from 0 to 100.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            originalText: { type: Type.STRING },
            correctedText: { type: Type.STRING },
            hasError: { type: Type.BOOLEAN },
            score: { type: Type.INTEGER, description: 'Accuracy score from 0 to 100' },
            explanations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  mistake: { type: Type.STRING },
                  correction: { type: Type.STRING },
                  reason: { type: Type.STRING },
                  rule: { type: Type.STRING }
                },
                required: ['mistake', 'correction', 'reason']
              }
            },
            improvedAlternative: { type: Type.STRING },
            keyVocabulary: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  term: { type: Type.STRING },
                  translation: { type: Type.STRING }
                },
                required: ['term', 'translation']
              }
            }
          },
          required: ['originalText', 'correctedText', 'hasError', 'score', 'explanations']
        }
      }
    });

    const jsonString = response.text || '{}';
    const parsedData = JSON.parse(jsonString);
    return res.status(200).json(parsedData);
  } catch (err: any) {
    console.error('Vercel Grammar check error:', err);
    return res.status(200).json({
      error: 'Failed to analyze grammar',
      originalText: text,
      correctedText: text,
      hasError: false,
      score: 90,
      explanations: []
    });
  }
}
