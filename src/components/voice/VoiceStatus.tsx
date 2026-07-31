import React from 'react';
import { Mic, Volume2, Sparkles, AlertCircle, Loader2 } from 'lucide-react';

interface VoiceStatusProps {
  isListening: boolean;
  isInitializing?: boolean;
  isAISpeaking: boolean;
  isProcessing: boolean;
  error?: string | null;
}

export const VoiceStatus: React.FC<VoiceStatusProps> = ({
  isListening,
  isInitializing = false,
  isAISpeaking,
  isProcessing,
  error
}) => {
  if (error) {
    return (
      <div className="flex items-center gap-2 px-3.5 py-2 bg-red-500/10 border border-red-500/25 text-red-300 rounded-2xl text-[11px] sm:text-xs font-medium max-w-lg text-center shadow-lg">
        <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
        <span className="leading-snug">{error}</span>
      </div>
    );
  }

  if (isInitializing) {
    return (
      <div className="flex items-center gap-2 px-4 py-2 bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 rounded-full text-xs font-bold animate-pulse">
        <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
        <span>Initialisation du microphone...</span>
      </div>
    );
  }

  if (isListening) {
    return (
      <div className="flex items-center gap-2 px-4 py-2 bg-red-500/15 border border-red-500/30 text-red-400 rounded-full text-xs font-extrabold animate-pulse">
        <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
        <Mic className="w-4 h-4" />
        <span>Enregistrement en cours... (Parlez maintenant)</span>
      </div>
    );
  }

  if (isAISpeaking) {
    return (
      <div className="flex items-center gap-2 px-4 py-2 bg-purple-500/15 border border-purple-500/30 text-purple-300 rounded-full text-xs font-extrabold">
        <Volume2 className="w-4 h-4 animate-bounce" />
        <span>L'IA vous répond en direct (TTS)...</span>
      </div>
    );
  }

  if (isProcessing) {
    return (
      <div className="flex items-center gap-2 px-4 py-2 bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 rounded-full text-xs font-extrabold">
        <Sparkles className="w-4 h-4 animate-spin" />
        <span>Traitement de la réponse...</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-slate-800/80 border border-slate-700 text-slate-300 rounded-full text-xs font-semibold">
      <Mic className="w-4 h-4 text-indigo-400" />
      <span>À vous de parler (Appuyez sur le micro)</span>
    </div>
  );
};
