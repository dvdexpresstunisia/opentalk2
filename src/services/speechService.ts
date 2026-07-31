/**
 * Web Speech API Service for Text-To-Speech (SpeechSynthesis) and Voice Input (SpeechRecognition).
 * 100% Client-side, free and zero API key needed!
 */

// Speech Synthesis (Text to Speech)
export function speakText(
  text: string,
  langCode: string,
  onEnd?: () => void,
  onStart?: () => void
): boolean {
  if (!('speechSynthesis' in window)) {
    console.warn('SpeechSynthesis is not supported in this browser.');
    return false;
  }

  // Cancel any ongoing speech
  window.speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = langCode;
  utterance.rate = 0.95; // Slightly slower for language learners
  utterance.pitch = 1.0;

  // Find natural voice matching language code
  const voices = window.speechSynthesis.getVoices();
  const matchedVoice = voices.find(
    (v) => v.lang === langCode || v.lang.startsWith(langCode.substring(0, 2))
  );

  if (matchedVoice) {
    utterance.voice = matchedVoice;
  }

  if (onStart) utterance.onstart = onStart;
  if (onEnd) utterance.onend = onEnd;
  utterance.onerror = (e) => {
    console.error('Speech Synthesis Error:', e);
    if (onEnd) onEnd();
  };

  window.speechSynthesis.speak(utterance);
  return true;
}

export function stopSpeech(): void {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

// Speech Recognition (Voice Input)
export interface SpeechRecognitionHelper {
  start: () => void;
  stop: () => void;
  isSupported: boolean;
}

export function createSpeechRecognizer(
  langCode: string,
  onResult: (text: string, isFinal: boolean) => void,
  onError: (error: string) => void,
  onEnd: () => void
): SpeechRecognitionHelper {
  const SpeechRecognition =
    (window as unknown as Record<string, unknown>).SpeechRecognition ||
    (window as unknown as Record<string, unknown>).webkitSpeechRecognition;

  if (!SpeechRecognition) {
    return {
      start: () => onError('Speech Recognition unavailable in this browser'),
      stop: () => {},
      isSupported: false
    };
  }

  const recognizer = new (SpeechRecognition as new () => any)();
  recognizer.continuous = false;
  recognizer.interimResults = true;
  recognizer.lang = langCode;

  recognizer.onresult = (event: any) => {
    let transcript = '';
    let isFinal = false;

    for (let i = event.resultIndex; i < event.results.length; ++i) {
      transcript += event.results[i][0].transcript;
      if (event.results[i].isFinal) {
        isFinal = true;
      }
    }

    onResult(transcript, isFinal);
  };

  recognizer.onerror = (event: any) => {
    console.error('Speech recognition error:', event.error);
    onError(event.error || 'Erreur de reconnaissance vocale');
  };

  recognizer.onend = () => {
    onEnd();
  };

  return {
    start: () => {
      try {
        recognizer.start();
      } catch (err) {
        console.error('Failed to start recognizer', err);
      }
    },
    stop: () => {
      try {
        recognizer.stop();
      } catch (err) {
        console.error('Failed to stop recognizer', err);
      }
    },
    isSupported: true
  };
}
