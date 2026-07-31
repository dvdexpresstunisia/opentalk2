import React from 'react';
import { Mic, MicOff, Volume2, Square, Loader2 } from 'lucide-react';

interface MicrophoneButtonProps {
  isListening: boolean;
  isInitializing?: boolean;
  isAISpeaking: boolean;
  onStartListening: () => void;
  onStopListening: () => void;
  onStopTTS?: () => void;
  disabled?: boolean;
}

export const MicrophoneButton: React.FC<MicrophoneButtonProps> = ({
  isListening,
  isInitializing = false,
  isAISpeaking,
  onStartListening,
  onStopListening,
  onStopTTS,
  disabled
}) => {
  if (isInitializing) {
    return (
      <button
        id="voice-mic-initializing"
        disabled
        className="w-16 h-16 xs:w-20 xs:h-20 sm:w-24 sm:h-24 rounded-full bg-indigo-900/60 border border-indigo-500/50 text-indigo-200 flex flex-col items-center justify-center gap-0.5 shadow-xl cursor-wait shrink-0"
        title="Initialisation du microphone..."
      >
        <Loader2 className="w-6 h-6 sm:w-8 sm:h-8 animate-spin text-indigo-400" />
        <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider">Accès...</span>
      </button>
    );
  }
  if (isAISpeaking) {
    return (
      <button
        id="voice-mic-stop-tts"
        onClick={onStopTTS}
        className="w-16 h-16 xs:w-20 xs:h-20 sm:w-24 sm:h-24 rounded-full bg-purple-600 hover:bg-purple-700 text-white flex flex-col items-center justify-center gap-0.5 shadow-xl shadow-purple-500/40 animate-pulse transition-transform hover:scale-105 cursor-pointer shrink-0"
        title="Interrompre la réponse vocale"
      >
        <Volume2 className="w-6 h-6 sm:w-8 sm:h-8 animate-bounce" />
        <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider">Stop</span>
      </button>
    );
  }

  if (isListening) {
    return (
      <button
        id="voice-mic-stop-recording"
        onClick={onStopListening}
        className="w-16 h-16 xs:w-20 xs:h-20 sm:w-24 sm:h-24 rounded-full bg-red-600 hover:bg-red-700 text-white flex flex-col items-center justify-center gap-0.5 shadow-xl shadow-red-500/40 animate-pulse transition-transform hover:scale-105 cursor-pointer shrink-0"
        title="Arrêter l'enregistrement"
      >
        <Square className="w-5 h-5 sm:w-7 sm:h-7 fill-current" />
        <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider">Envoyer</span>
      </button>
    );
  }

  return (
    <button
      id="voice-mic-start-recording"
      onClick={onStartListening}
      disabled={disabled}
      className={`w-16 h-16 xs:w-20 xs:h-20 sm:w-24 sm:h-24 rounded-full flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer shrink-0 ${
        disabled
          ? 'bg-slate-800 text-slate-600 cursor-not-allowed border border-slate-700'
          : 'bg-gradient-to-tr from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white shadow-xl shadow-indigo-500/35 hover:scale-105 active:scale-95'
      }`}
      title="Appuyez pour parler à l'IA"
    >
      <Mic className="w-6 h-6 sm:w-8 sm:h-8" />
      <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider">Parler</span>
    </button>
  );
};
