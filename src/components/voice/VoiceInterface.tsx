import React, { useState, useEffect } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db';
import { useSpeechRecognition } from '../../hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '../../hooks/useSpeechSynthesis';
import { evaluatePronunciation } from '../../utils/pronunciationScorer';
import { AudioVisualizer } from './AudioVisualizer';
import { MicrophoneButton } from './MicrophoneButton';
import { VoiceStatus } from './VoiceStatus';
import { PronunciationFeedbackCard } from './PronunciationFeedbackCard';
import { AudioSetupGuide } from './AudioSetupGuide';
import type { TargetLanguage, PronunciationResult } from '../../types';
import { Volume2, Mic, AlertCircle, Sparkles, SlidersHorizontal, Keyboard, Settings2 } from 'lucide-react';

interface VoiceInterfaceProps {
  targetLanguage: TargetLanguage;
  onSendMessage: (userText: string, pronunciation?: PronunciationResult) => void;
  isLoadingAI: boolean;
  latestAIMessage?: string;
  expectedPracticePhrase?: string;
  autoPlayTTS?: boolean;
}

export const VoiceInterface: React.FC<VoiceInterfaceProps> = ({
  targetLanguage,
  onSendMessage,
  isLoadingAI,
  latestAIMessage,
  expectedPracticePhrase,
  autoPlayTTS = true
}) => {
  const settings = useLiveQuery(() => db.settings.toArray().then((s) => s[0]));
  const [speechSpeed, setSpeechSpeed] = useState<number>(1.0);
  const [manualText, setManualText] = useState<string>('');
  const [showTextInput, setShowTextInput] = useState<boolean>(false);
  const [showAudioSetup, setShowAudioSetup] = useState<boolean>(false);
  const [lastPronunciation, setLastPronunciation] = useState<PronunciationResult | null>(null);

  // Sync speechSpeed with settings stored in IndexedDB
  useEffect(() => {
    if (settings?.speechRate) {
      setSpeechSpeed(settings.speechRate);
    }
  }, [settings?.speechRate]);

  const handleSpeedChange = async (newRate: number) => {
    setSpeechSpeed(newRate);
    if (settings && settings.id) {
      await db.settings.put({ ...settings, speechRate: newRate });
    }
  };

  const {
    isListening,
    isInitializing,
    transcript,
    interimTranscript,
    error: speechError,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
    requestMicPermission,
    clearError
  } = useSpeechRecognition(targetLanguage.code);

  const { isSpeaking, speak, stop: stopTTS } = useSpeechSynthesis();

  // Automatically read AI message when it completes streaming if autoPlayTTS is enabled
  useEffect(() => {
    if (latestAIMessage && autoPlayTTS && !isLoadingAI) {
      speak(latestAIMessage, targetLanguage.voiceLang, speechSpeed);
    }
  }, [latestAIMessage, autoPlayTTS, isLoadingAI, speechSpeed, targetLanguage.voiceLang, speak]);

  // Auto-open keyboard text input if speech recognition encounters an error or isn't supported
  useEffect(() => {
    if (speechError || !isSupported) {
      setShowTextInput(true);
    }
  }, [speechError, isSupported]);

  const handleStartRecording = () => {
    stopTTS();
    setLastPronunciation(null);
    startListening();
  };

  const handleStopRecordingAndSend = () => {
    stopListening();
    const fullText = (transcript + ' ' + interimTranscript).trim();

    if (fullText) {
      // Calculate pronunciation score if expected practice phrase exists
      let pronunResult: PronunciationResult | undefined = undefined;
      if (expectedPracticePhrase) {
        pronunResult = evaluatePronunciation(expectedPracticePhrase, fullText);
        setLastPronunciation(pronunResult);
      } else {
        pronunResult = evaluatePronunciation(fullText, fullText);
        setLastPronunciation(pronunResult);
      }

      onSendMessage(fullText, pronunResult);
      resetTranscript();
    }
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualText.trim() || isLoadingAI) return;
    onSendMessage(manualText.trim());
    setManualText('');
  };

  const currentDisplaySpeech = (transcript + ' ' + interimTranscript).trim();

  return (
    <div className="w-full flex flex-col items-center space-y-2 sm:space-y-4">
      {/* Speech Status Bar */}
      <VoiceStatus
        isListening={isListening}
        isInitializing={isInitializing}
        isAISpeaking={isSpeaking}
        isProcessing={isLoadingAI}
        error={speechError}
      />

      {/* Audio Waveform Animation */}
      <AudioVisualizer
        isActive={isListening || isSpeaking}
        mode={isListening ? 'recording' : isSpeaking ? 'speaking' : 'idle'}
      />

      {/* Realtime STT Transcript Display Box */}
      {currentDisplaySpeech && (
        <div className="w-full max-w-lg bg-slate-950/90 border border-slate-800 p-2 sm:p-3 rounded-xl text-center space-y-0.5">
          <span className="text-[9px] text-slate-500 uppercase tracking-widest font-bold">Transcription en direct</span>
          <p className="text-xs sm:text-sm font-semibold text-white leading-snug">
            "{currentDisplaySpeech}"
          </p>
        </div>
      )}

      {/* GIANT CENTRAL MICROPHONE BUTTON */}
      <div className="py-0.5 flex justify-center">
        <MicrophoneButton
          isListening={isListening}
          isInitializing={isInitializing}
          isAISpeaking={isSpeaking}
          onStartListening={handleStartRecording}
          onStopListening={handleStopRecordingAndSend}
          onStopTTS={stopTTS}
          disabled={!isSupported || isLoadingAI}
        />
      </div>

      {/* Speech Controls & Speed Adjustment */}
      <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-3 text-[11px] sm:text-xs w-full max-w-lg">
        <div className="flex items-center gap-1 bg-slate-950/90 px-2 sm:px-3 py-1 rounded-full border border-slate-800 text-slate-400">
          <SlidersHorizontal className="w-3 h-3 text-indigo-400 shrink-0" />
          <span className="font-medium text-slate-300 text-[10px] sm:text-xs hidden xs:inline">Vitesse :</span>
          {[
            { rate: 0.75, shortLabel: '0.75x', label: 'Lent (0.75x)' },
            { rate: 1.0, shortLabel: '1.0x', label: 'Normal (1.0x)' },
            { rate: 1.25, shortLabel: '1.25x', label: 'Rapide (1.25x)' }
          ].map(({ rate: s, shortLabel, label }) => (
            <button
              key={s}
              onClick={() => handleSpeedChange(s)}
              className={`px-1.5 sm:px-2 py-0.5 rounded-lg font-semibold transition-all cursor-pointer text-[10px] sm:text-xs ${
                speechSpeed === s
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'hover:text-white text-slate-400 hover:bg-slate-800'
              }`}
              title={`Vitesse de synthèse vocale : ${label}`}
            >
              {shortLabel}
            </button>
          ))}
        </div>

        <button
          onClick={() => setShowAudioSetup(true)}
          className="flex items-center gap-1 bg-slate-950/90 hover:bg-slate-800 border border-slate-800 text-indigo-300 px-2.5 py-1 rounded-full transition-colors text-[10px] sm:text-xs shrink-0 cursor-pointer"
          title="Guide & Test du microphone"
        >
          <Settings2 className="w-3 h-3 text-indigo-400 shrink-0" />
          <span>Test Audio</span>
        </button>

        <button
          onClick={() => setShowTextInput(!showTextInput)}
          className="flex items-center gap-1 bg-slate-950/90 hover:bg-slate-800 border border-slate-800 text-slate-300 px-2.5 py-1 rounded-full transition-colors text-[10px] sm:text-xs shrink-0 cursor-pointer"
        >
          <Keyboard className="w-3 h-3 text-slate-400 shrink-0" />
          <span>{showTextInput ? 'Masquer' : 'Clavier'}</span>
        </button>
      </div>

      {/* Fallback Text Input */}
      {showTextInput && (
        <form onSubmit={handleManualSubmit} className="w-full max-w-lg flex gap-1.5 sm:gap-2 pt-2 border-t border-slate-800">
          <input
            type="text"
            value={manualText}
            onChange={(e) => setManualText(e.target.value)}
            placeholder={`Écrivez un message en ${targetLanguage.name}...`}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 sm:py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
          <button
            type="submit"
            disabled={!manualText.trim() || isLoadingAI}
            className="bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white text-xs font-bold px-3 py-1.5 sm:py-2 rounded-xl transition-colors cursor-pointer shrink-0"
          >
            Envoyer
          </button>
        </form>
      )}

      {/* Pronunciation Feedback overlay card */}
      {lastPronunciation && (
        <div className="w-full max-w-lg pt-1">
          <PronunciationFeedbackCard
            result={lastPronunciation}
            onClose={() => setLastPronunciation(null)}
          />
        </div>
      )}

      {/* Audio Setup Guide Modal */}
      {showAudioSetup && (
        <AudioSetupGuide
          targetLanguage={targetLanguage}
          onClose={() => setShowAudioSetup(false)}
        />
      )}
    </div>
  );
};
