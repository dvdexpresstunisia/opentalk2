import type { GrammarCorrection, Message } from '../types';
import { grammarAnalyzer } from './ai/GrammarAnalyzer';

export interface ChatStreamOptions {
  scenarioRole: string;
  userRole: string;
  scenarioPrompt: string;
  targetLanguageName: string;
  messages: Message[];
  userPrompt: string;
  onChunk: (chunk: string) => void;
  onError: (error: string) => void;
  onComplete: () => void;
}

export async function streamAIChatResponse({
  scenarioRole,
  userRole,
  scenarioPrompt,
  targetLanguageName,
  messages,
  userPrompt,
  onChunk,
  onError,
  onComplete
}: ChatStreamOptions): Promise<void> {
  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        scenarioRole,
        userRole,
        scenarioPrompt,
        targetLanguageName,
        messages: messages.map(m => ({ sender: m.sender, text: m.text })),
        userPrompt
      })
    });

    if (!response.ok || !response.body) {
      throw new Error(`HTTP error ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    while (true) {
      const { value, done } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          const dataStr = line.replace('data: ', '').trim();
          if (dataStr === '[DONE]') {
            onComplete();
            return;
          }
          try {
            const parsed = JSON.parse(dataStr);
            if (parsed.error) {
              onError(parsed.error);
            } else if (parsed.chunk) {
              onChunk(parsed.chunk);
            }
          } catch {
            // ignore JSON parse errors on partial chunks
          }
        }
      }
    }
    onComplete();
  } catch (err: any) {
    console.warn('AI Chat API error, using local fallback:', err);
    // Offline local simulation fallback
    const mockReply = `Thank you for sharing that! As your partner in this roleplay (${scenarioRole}), I understand you said: "${userPrompt}". What would you like to do next?`;
    for (const char of mockReply.split('')) {
      onChunk(char);
      await new Promise(r => setTimeout(r, 15));
    }
    onComplete();
  }
}

export async function fetchGrammarFeedback(
  text: string,
  targetLanguageName: string,
  nativeLanguageName: string = 'French'
): Promise<GrammarCorrection> {
  return grammarAnalyzer.analyze(text, targetLanguageName, nativeLanguageName);
}
