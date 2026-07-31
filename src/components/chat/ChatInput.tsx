import React, { useState, useEffect } from 'react';
import { Send, Mic, MicOff, Sparkles } from 'lucide-react';
import type { TargetLanguage } from '../../types';
import { createSpeechRecognizer } from '../../services/speechService';

interface ChatInputProps {
  onSendMessage: (text: string) => void;
  isLoading: boolean;
  targetLanguage: TargetLanguage;
  suggestedPhrases?: string[];
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSendMessage,
  isLoading,
  targetLanguage,
  suggestedPhrases = []
}) => {
  const [inputText, setInputText] = useState<string>('');
  const [isListening, setIsListening] = useState<boolean>(false);
  const [speechError, setSpeechError] = useState<string | null>(null);

  const [recognizer, setRecognizer] = useState<any>(null);

  useEffect(() => {
    const rec = createSpeechRecognizer(
      targetLanguage.voiceLang || targetLanguage.code,
      (text: string, isFinal: boolean) => {
        setInputText(text);
        if (isFinal) {
          setIsListening(false);
        }
      },
      (err: string) => {
        setSpeechError(err);
        setIsListening(false);
      },
      () => {
        setIsListening(false);
      }
    );
    setRecognizer(rec);
  }, [targetLanguage]);

  const toggleListening = () => {
    if (!recognizer || !recognizer.isSupported) {
      alert("La reconnaissance vocale n'est pas disponible sur ce navigateur.");
      return;
    }

    if (isListening) {
      recognizer.stop();
      setIsListening(false);
    } else {
      setSpeechError(null);
      setIsListening(true);
      recognizer.start();
    }
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || isLoading) return;

    onSendMessage(inputText.trim());
    setInputText('');
    if (isListening) {
      recognizer?.stop();
      setIsListening(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="bg-slate-900 border-t border-slate-800 p-4 space-y-3">
      {/* Suggested phrases pills */}
      {suggestedPhrases.length > 0 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider shrink-0 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-indigo-400" />
            Idées :
          </span>
          {suggestedPhrases.map((phrase, idx) => (
            <button
              key={idx}
              onClick={() => setInputText(phrase)}
              className="text-xs bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-700/60 rounded-full px-3 py-1 transition-colors whitespace-nowrap shrink-0"
            >
              {phrase}
            </button>
          ))}
        </div>
      )}

      {/* Speech Error Banner */}
      {speechError && (
        <div className="text-xs text-amber-400 bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-lg flex items-center justify-between">
          <span>{speechError}</span>
          <button onClick={() => setSpeechError(null)} className="text-amber-400 hover:underline">
            Fermer
          </button>
        </div>
      )}

      {/* Main Input Controls */}
      <form onSubmit={handleSubmit} className="relative flex items-end gap-2 bg-slate-950 border border-slate-800 focus-within:border-indigo-500/80 rounded-2xl p-2 transition-all shadow-inner">
        <textarea
          id="chat-input-textarea"
          rows={1}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={`Écrivez en ${targetLanguage.name} ou utilisez le micro...`}
          className="flex-1 bg-transparent text-slate-100 placeholder-slate-500 text-sm px-3 py-2 focus:outline-none resize-none max-h-32 min-h-[40px]"
        />

        {/* Dictation Microphone button */}
        <button
          type="button"
          id="voice-mic-btn"
          onClick={toggleListening}
          className={`p-2.5 rounded-xl transition-all ${
            isListening
              ? 'bg-red-500/20 text-red-400 animate-pulse border border-red-500/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
          }`}
          title={isListening ? 'Arrêter la dictée vocale' : 'Parler au micro'}
        >
          {isListening ? <MicOff className="w-5 h-5 text-red-400" /> : <Mic className="w-5 h-5" />}
        </button>

        {/* Send button */}
        <button
          type="submit"
          id="send-message-btn"
          disabled={!inputText.trim() || isLoading}
          className={`p-2.5 rounded-xl transition-all ${
            inputText.trim() && !isLoading
              ? 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/30'
              : 'bg-slate-850 text-slate-600 cursor-not-allowed'
          }`}
          title="Envoyer le message"
        >
          <Send className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
};
