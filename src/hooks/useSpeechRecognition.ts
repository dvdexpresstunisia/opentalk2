import { useState, useEffect, useRef, useCallback } from 'react';

// Declaration for Web Speech API window extension
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export interface UseSpeechRecognitionReturn {
  isListening: boolean;
  isInitializing: boolean;
  transcript: string;
  interimTranscript: string;
  error: string | null;
  isSupported: boolean;
  hasPermission: boolean | null;
  startListening: () => Promise<void>;
  stopListening: () => void;
  resetTranscript: () => void;
  requestMicPermission: () => Promise<boolean>;
  clearError: () => void;
}

export function useSpeechRecognition(langCode: string = 'en-US'): UseSpeechRecognitionReturn {
  const [isListening, setIsListening] = useState<boolean>(false);
  const [isInitializing, setIsInitializing] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>('');
  const [interimTranscript, setInterimTranscript] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isSupported, setIsSupported] = useState<boolean>(true);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  const recognitionRef = useRef<any>(null);
  const watchdogTimerRef = useRef<NodeJS.Timeout | null>(null);
  const shouldKeepListeningRef = useRef<boolean>(false);
  const lastErrorRef = useRef<string | null>(null);

  const clearWatchdog = useCallback(() => {
    if (watchdogTimerRef.current) {
      clearTimeout(watchdogTimerRef.current);
      watchdogTimerRef.current = null;
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Helper to create and configure a fresh SpeechRecognition instance
  const createRecognitionInstance = useCallback(() => {
    const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognitionClass) {
      setIsSupported(false);
      setError("Reconnaissance vocale non supportée par ce navigateur (ex: Firefox/Brave). Veuillez utiliser Chrome, Safari ou Edge, ou la saisie clavier.");
      return null;
    }

    try {
      const recognition = new SpeechRecognitionClass();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = langCode;

      recognition.onstart = () => {
        clearWatchdog();
        setIsListening(true);
        setIsInitializing(false);
        setError(null);
      };

      recognition.onresult = (event: any) => {
        let finalStr = '';
        let interimStr = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalStr += event.results[i][0].transcript;
          } else {
            interimStr += event.results[i][0].transcript;
          }
        }

        if (finalStr) {
          setTranscript((prev) => (prev ? `${prev} ${finalStr}` : finalStr));
        }
        setInterimTranscript(interimStr);
      };

      recognition.onerror = (event: any) => {
        clearWatchdog();
        console.warn('Speech recognition error event:', event.error);
        lastErrorRef.current = event.error;

        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          shouldKeepListeningRef.current = false;
          setHasPermission(false);
          setIsListening(false);
          setIsInitializing(false);
          setError("Accès au microphone refusé. Cliquez sur le cadenas dans la barre d'adresse pour l'autoriser.");
        } else if (event.error === 'audio-capture') {
          shouldKeepListeningRef.current = false;
          setIsListening(false);
          setIsInitializing(false);
          setError("Aucun microphone détecté ou le micro est utilisé par une autre application.");
        } else if (event.error === 'network') {
          shouldKeepListeningRef.current = false;
          setIsListening(false);
          setIsInitializing(false);
          setError("Erreur de connexion avec le service vocal. Vérifiez votre réseau.");
        } else if (event.error === 'no-speech') {
          // no-speech is expected in continuous mode; onend will auto-restart
          // if the user is still listening. Keep isListening true so the UI
          // stays in recording mode and the mic remains active.
        } else {
          setIsListening(false);
          setIsInitializing(false);
          setError(`Erreur de reconnaissance vocale : ${event.error}`);
        }
      };

      recognition.onend = () => {
        clearWatchdog();
        // Auto-restart in continuous mode if the user is still listening
        // and the last error was non-fatal (e.g. no-speech timeout).
        const fatalErrors = ['not-allowed', 'service-not-allowed', 'audio-capture'];
        if (shouldKeepListeningRef.current && !fatalErrors.includes(lastErrorRef.current || '')) {
          lastErrorRef.current = null;
          try {
            recognition.start();
          } catch (e) {
            console.warn('Auto-restart after no-speech failed:', e);
            setIsListening(false);
            setIsInitializing(false);
          }
        } else {
          lastErrorRef.current = null;
          setIsListening(false);
          setIsInitializing(false);
        }
      };

      return recognition;
    } catch (e: any) {
      console.error('Failed to create SpeechRecognition instance:', e);
      setIsInitializing(false);
      setIsListening(false);
      setError("Erreur d'initialisation de la reconnaissance vocale.");
      return null;
    }
  }, [langCode, clearWatchdog]);

  useEffect(() => {
    const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognitionClass) {
      setIsSupported(false);
      setError("Reconnaissance vocale non supportée par ce navigateur. Utilisez Chrome, Safari ou Edge, ou la saisie clavier.");
    } else {
      setIsSupported(true);
      recognitionRef.current = createRecognitionInstance();
    }

    return () => {
      clearWatchdog();
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (_) {}
        recognitionRef.current = null;
      }
    };
  }, [langCode, createRecognitionInstance, clearWatchdog]);

  // Request explicit microphone access via getUserMedia (essential for Vercel/HTTPS permission prompt)
  const requestMicPermission = useCallback(async (): Promise<boolean> => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      return true;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Stop tracks immediately to free hardware handle for SpeechRecognition
      stream.getTracks().forEach((track) => track.stop());
      setHasPermission(true);
      setError(null);
      return true;
    } catch (err: any) {
      console.warn('getUserMedia permission error:', err);
      setHasPermission(false);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setError("Permission micro refusée dans le navigateur. Autorisez le microphone dans la barre d'adresse.");
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setError("Aucun microphone trouvé sur cet appareil.");
      } else {
        setError("Impossible d'accéder au microphone.");
      }
      return false;
    }
  }, []);

  const startListening = useCallback(async () => {
    setTranscript('');
    setInterimTranscript('');
    setError(null);
    setIsInitializing(true);

    // 1. Request microphone permission explicitly via getUserMedia (HTTPS/Vercel support)
    const granted = await requestMicPermission();
    if (!granted) {
      setIsInitializing(false);
      setIsListening(false);
      return;
    }

    // 2. Abort any previous running instance to avoid state locks
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch (_) {}
      recognitionRef.current = null;
    }

    // 3. Create fresh recognition instance
    const recognition = createRecognitionInstance();
    if (!recognition) {
      setIsInitializing(false);
      setIsListening(false);
      return;
    }
    recognitionRef.current = recognition;

    // 4. Watchdog timer: If onstart hasn't fired within 6s, abort gracefully
    clearWatchdog();
    watchdogTimerRef.current = setTimeout(() => {
      console.warn('SpeechRecognition start timeout watchdog triggered');
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (_) {}
      }
      setIsListening(false);
      setIsInitializing(false);
      setError("Le microphone ne répond pas (délai dépassé). Veuillez réautoriser le micro ou saisir votre message.");
    }, 6000);

    shouldKeepListeningRef.current = true;
    try {
      recognition.start();
    } catch (e: any) {
      clearWatchdog();
      console.warn('Recognition start exception:', e);
      setIsListening(false);
      setIsInitializing(false);
      setError("Erreur au démarrage du microphone. Veuillez réessayer ou utiliser la saisie clavier.");
    }
  }, [createRecognitionInstance, requestMicPermission, clearWatchdog]);

  const stopListening = useCallback(() => {
    shouldKeepListeningRef.current = false;
    clearWatchdog();
    setIsInitializing(false);
    if (!recognitionRef.current) return;
    try {
      recognitionRef.current.stop();
    } catch (e) {
      try {
        recognitionRef.current.abort();
      } catch (_) {}
    }
    setIsListening(false);
  }, [clearWatchdog]);

  const resetTranscript = useCallback(() => {
    setTranscript('');
    setInterimTranscript('');
  }, []);

  return {
    isListening,
    isInitializing,
    transcript,
    interimTranscript,
    error,
    isSupported,
    hasPermission,
    startListening,
    stopListening,
    resetTranscript,
    requestMicPermission,
    clearError
  };
}

