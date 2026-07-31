import type { VercelRequest, VercelResponse } from '@vercel/node';
import { GoogleGenAI } from '@google/genai';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { scenarioRole, userRole, scenarioPrompt, targetLanguageName, messages, userPrompt } = req.body || {};

  if (!userPrompt) {
    return res.status(400).json({ error: 'User prompt is required' });
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    const fallbackResponse = `[Mode déconnecté / local Vercel] En tant que ${scenarioRole || 'votre tuteur'}, j'ai reçu: "${userPrompt}". Continuez à pratiquer en ${targetLanguageName || 'votre langue cible'} !`;
    for (const char of fallbackResponse.split('')) {
      res.write(`data: ${JSON.stringify({ chunk: char })}\n\n`);
      await new Promise((r) => setTimeout(r, 20));
    }
    res.write('data: [DONE]\n\n');
    return res.end();
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const systemInstruction = `You are playing the role of "${scenarioRole || 'an AI language tutor'}" in a language learning conversation with a student playing "${userRole || 'a student'}".
The target language being practiced is: ${targetLanguageName || 'English'}.
System context/scenario: ${scenarioPrompt || 'Engage in helpful conversation.'}

CRITICAL RULES:
1. Always respond naturally in the target language (${targetLanguageName}).
2. Keep responses realistic, conversational, and tailored to language learners (clear sentences, rich vocabulary, high encouragement).
3. Do not break character unless giving brief helpful hints.
4. Keep answers concise (1-3 sentences) to maintain fluid dialogue.`;

    const formattedContents = (messages || []).map((m: { sender: string; text: string }) => ({
      role: m.sender === 'user' ? 'user' : 'model',
      parts: [{ text: m.text }]
    }));

    formattedContents.push({
      role: 'user',
      parts: [{ text: userPrompt }]
    });

    const responseStream = await ai.models.generateContentStream({
      model: 'gemini-3.6-flash',
      contents: formattedContents,
      config: {
        systemInstruction,
        temperature: 0.7,
      }
    });

    for await (const chunk of responseStream) {
      if (chunk.text) {
        res.write(`data: ${JSON.stringify({ chunk: chunk.text })}\n\n`);
      }
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (err: any) {
    console.error('Vercel Gemini streaming error:', err);
    res.write(`data: ${JSON.stringify({ error: err.message || 'Stream error occurred' })}\n\n`);
    res.write('data: [DONE]\n\n');
    res.end();
  }
}
