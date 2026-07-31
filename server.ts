import express from 'express';
import path from 'path';
import http from 'http';
import https from 'https';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import selfsigned from 'selfsigned';

async function startServer() {
  const app = express();
  const PORT = 3000;
  const HTTPS_PORT = 3443;

  app.use(express.json());

  // Initialize Gemini AI client server-side safely
  let ai: GoogleGenAI | null = null;
  if (process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  }

  // API Route: Healthcheck
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', hasGeminiKey: !!process.env.GEMINI_API_KEY });
  });

  // Helper: Try Gemini with fallback models if rate-limited / quota-exhausted (429)
  const GEMINI_MODELS = ['gemini-3.6-flash', 'gemini-flash-latest', 'gemini-3.1-flash-lite'];

  // Local fallback response generator for chat when Gemini API is unavailable or quota exceeded
  function getLocalFallbackChatResponse(scenarioRole: string, targetLanguageName: string, userPrompt: string): string {
    const isEn = (targetLanguageName || '').toLowerCase().includes('english') || (targetLanguageName || '').toLowerCase().includes('anglais');
    const isEs = (targetLanguageName || '').toLowerCase().includes('spanish') || (targetLanguageName || '').toLowerCase().includes('espagnol');
    const isDe = (targetLanguageName || '').toLowerCase().includes('german') || (targetLanguageName || '').toLowerCase().includes('allemand');

    if (isEn) {
      return `That sounds interesting! As your practice partner (${scenarioRole || 'Tutor'}), I completely understand. Could you tell me more about that?`;
    } else if (isEs) {
      return `¡Suena muy interesante! Como tu compañero de conversación (${scenarioRole || 'Tutor'}), lo entiendo perfectamente. ¿Podrías contarme más sobre eso?`;
    } else if (isDe) {
      return `Das klingt sehr interessant! Als dein Gesprächspartner (${scenarioRole || 'Tutor'}) verstehe ich das gut. Kannst du mir mehr darüber erzählen?`;
    }
    return `Merci pour votre message ! En tant que ${scenarioRole || 'votre partenaire'}, j'ai bien reçu votre réponse: "${userPrompt}". Continuons de pratiquer en ${targetLanguageName || 'langue cible'} !`;
  }

  // Local fallback grammar analyzer when Gemini API is unavailable or quota exceeded
  function analyzeGrammarLocally(text: string, targetLanguageName: string = 'English') {
    const original = (text || '').trim();
    const explanations: Array<{ mistake: string; correction: string; reason: string; rule: string }> = [];
    let corrected = original;

    if (/\s{2,}/.test(corrected)) {
      explanations.push({
        mistake: 'Espaces consécutifs multiples',
        correction: 'Espace unique',
        reason: 'Utilisez un seul espace entre les mots.',
        rule: 'Ponctuation'
      });
      corrected = corrected.replace(/\s+/g, ' ');
    }

    if (/^[a-z]/.test(corrected)) {
      const firstChar = corrected.charAt(0);
      const upperChar = firstChar.toUpperCase();
      explanations.push({
        mistake: `"${firstChar}" en début de phrase`,
        correction: upperChar,
        reason: 'Toute phrase doit commencer par une majuscule.',
        rule: 'Majuscule'
      });
      corrected = upperChar + corrected.slice(1);
    }

    if (corrected && !/[.!?]$/.test(corrected)) {
      explanations.push({
        mistake: 'Ponctuation finale manquante',
        correction: corrected + '.',
        reason: 'Ajoutez un point (.) à la fin de votre phrase.',
        rule: 'Ponctuation'
      });
      corrected = corrected + '.';
    }

    if ((targetLanguageName || '').toLowerCase().includes('anglais') || (targetLanguageName || '').toLowerCase().includes('english')) {
      if (/\bi\b/.test(corrected)) {
        explanations.push({
          mistake: '"i" minuscule',
          correction: 'I',
          reason: 'Le pronom "I" prend toujours une majuscule en anglais.',
          rule: 'Pronoms'
        });
        corrected = corrected.replace(/\bi\b/g, 'I');
      }
    }

    const hasError = explanations.length > 0;
    const score = Math.max(60, 100 - explanations.length * 15);

    return {
      originalText: original,
      correctedText: corrected,
      hasError,
      score,
      explanations,
      improvedAlternative: hasError ? `Alternative: "${corrected}"` : `Excellente phrase !`,
      keyVocabulary: []
    };
  }

  // API Route: AI Chat (Streaming)
  app.post('/api/chat', async (req, res) => {
    const { scenarioRole, userRole, scenarioPrompt, targetLanguageName, messages, userPrompt } = req.body;

    if (!userPrompt) {
      return res.status(400).json({ error: 'User prompt is required' });
    }

    // Set Server-Sent Events headers for fluid streaming
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    if (!ai) {
      // Offline / Local Simulation Fallback if API key is not present
      const fallbackResponse = getLocalFallbackChatResponse(scenarioRole, targetLanguageName, userPrompt);
      for (const char of fallbackResponse.split('')) {
        res.write(`data: ${JSON.stringify({ chunk: char })}\n\n`);
        await new Promise(r => setTimeout(r, 15));
      }
      res.write('data: [DONE]\n\n');
      return res.end();
    }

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

    let streamSuccess = false;

    // Try primary and fallback models
    for (const modelName of GEMINI_MODELS) {
      try {
        const responseStream = await ai.models.generateContentStream({
          model: modelName,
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
        streamSuccess = true;
        break; // Successfully streamed using modelName
      } catch (err: any) {
        console.warn(`Gemini model ${modelName} streaming error:`, err?.status || err?.message);
        // Continue to fallback model if 429 or quota limit
      }
    }

    if (!streamSuccess) {
      // If all models hit quota limits (429), gracefully fallback to local AI response
      console.warn('All Gemini models rate limited/exhausted. Using graceful local fallback streaming.');
      const localResponse = getLocalFallbackChatResponse(scenarioRole, targetLanguageName, userPrompt);
      for (const char of localResponse.split('')) {
        res.write(`data: ${JSON.stringify({ chunk: char })}\n\n`);
        await new Promise(r => setTimeout(r, 15));
      }
    }

    res.write('data: [DONE]\n\n');
    res.end();
  });

  // API Route: Real-time Grammar Feedback System
  app.post('/api/grammar', async (req, res) => {
    const { text, targetLanguageName, nativeLanguageName } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({ error: 'Text required for grammar analysis' });
    }

    if (!ai) {
      return res.json(analyzeGrammarLocally(text, targetLanguageName));
    }

    const prompt = `Analyze the following sentence written by a student practicing ${targetLanguageName || 'English'}.
Sentence: "${text}"

Provide grammar, spelling, and vocabulary feedback in ${nativeLanguageName || 'French'}.
If the sentence has mistakes, provide corrections and explanations. Calculate an accuracy score from 0 to 100.`;

    for (const modelName of GEMINI_MODELS) {
      try {
        const response = await ai.models.generateContent({
          model: modelName,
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
        return res.json(parsedData);
      } catch (err: any) {
        console.warn(`Grammar check error on model ${modelName}:`, err?.status || err?.message);
        // Continue to fallback model if 429 or quota limit
      }
    }

    // Fallback to local rule-based grammar analysis if all Gemini API calls hit rate limit
    return res.json(analyzeGrammarLocally(text, targetLanguageName));
  });

  // Vite Middleware integration for development vs static build production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // HTTP server (port 3000) - for general access
  const httpServer = http.createServer(app);
  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`OpenTalk AI Server (HTTP) listening on http://0.0.0.0:${PORT}`);
  });

  // HTTPS server (port 3443) - required for Web Speech API on non-localhost origins
  const { cert, private: key } = await selfsigned.generate(
    [{ name: 'commonName', value: 'localhost' }],
    {
      keySize: 2048,
      algorithm: 'sha256',
    }
  );

  const httpsServer = https.createServer({ cert, key }, app);
  httpsServer.listen(HTTPS_PORT, '0.0.0.0', () => {
    console.log(`OpenTalk AI Server (HTTPS) listening on https://0.0.0.0:${HTTPS_PORT}`);
  });
}

startServer();
