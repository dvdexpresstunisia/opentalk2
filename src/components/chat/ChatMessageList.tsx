import React, { useRef, useEffect } from 'react';
import type { Message, TargetLanguage } from '../../types';
import { Volume2, VolumeX, Sparkles, AlertCircle, CheckCircle2, User, Bot } from 'lucide-react';
import { speakText, stopSpeech } from '../../services/speechService';

interface ChatMessageListProps {
  messages: Message[];
  targetLanguage: TargetLanguage;
  onOpenGrammarModal: (message: Message) => void;
  isSpeakingId: string | null;
  setIsSpeakingId: (id: string | null) => void;
}

export const ChatMessageList: React.FC<ChatMessageListProps> = ({
  messages,
  targetLanguage,
  onOpenGrammarModal,
  isSpeakingId,
  setIsSpeakingId
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handlePlayAudio = (message: Message) => {
    if (isSpeakingId === message.id) {
      stopSpeech();
      setIsSpeakingId(null);
      return;
    }

    setIsSpeakingId(message.id);
    speakText(
      message.text,
      targetLanguage.voiceLang || targetLanguage.code,
      () => setIsSpeakingId(null),
      () => setIsSpeakingId(message.id)
    );
  };

  return (
    <div
      ref={scrollRef}
      className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6 scroll-smooth"
    >
      {messages.length === 0 && (
        <div className="flex flex-col items-center justify-center h-full text-center py-12 text-slate-400">
          <div className="w-12 h-12 rounded-full bg-slate-800/80 border border-slate-700 flex items-center justify-center mb-3">
            <Sparkles className="w-6 h-6 text-indigo-400" />
          </div>
          <p className="text-sm font-medium text-slate-300">Aucun message pour l'instant</p>
          <p className="text-xs text-slate-500 max-w-sm mt-1">
            Envoyez un premier message ou choisissez une suggestion ci-dessous pour lancer la conversation.
          </p>
        </div>
      )}

      {messages.map((message) => {
        const isUser = message.sender === 'user';
        const isSystem = message.sender === 'system';
        const isSpeaking = isSpeakingId === message.id;
        const hasGrammarInfo = !!message.grammarCorrection;

        if (isSystem) {
          return (
            <div key={message.id} className="flex justify-center my-2">
              <div className="bg-slate-800/60 border border-slate-700/50 text-slate-400 text-xs px-3 py-1.5 rounded-full">
                {message.text}
              </div>
            </div>
          );
        }

        return (
          <div
            key={message.id}
            id={`chat-message-${message.id}`}
            className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
          >
            {/* Avatar */}
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-md ${
                isUser
                  ? 'bg-gradient-to-tr from-indigo-600 to-purple-600 text-white'
                  : 'bg-slate-800 border border-slate-700 text-indigo-400'
              }`}
            >
              {isUser ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
            </div>

            {/* Bubble Content */}
            <div
              className={`group relative max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 shadow-sm ${
                isUser
                  ? 'bg-indigo-600 text-white rounded-tr-none'
                  : 'bg-slate-800/90 border border-slate-700/80 text-slate-100 rounded-tl-none'
              }`}
            >
              {/* Message Header / Status */}
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-[10px] font-semibold opacity-75">
                  {isUser ? 'Vous' : 'IA Partner'}
                </span>

                <div className="flex items-center gap-1.5">
                  {/* Speech synthesis play button */}
                  <button
                    onClick={() => handlePlayAudio(message)}
                    className={`p-1 rounded-md transition-colors ${
                      isSpeaking
                        ? 'bg-indigo-500 text-white'
                        : isUser
                        ? 'text-indigo-200 hover:text-white hover:bg-indigo-500/30'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700'
                    }`}
                    title="Écouter la prononciation"
                  >
                    {isSpeaking ? (
                      <VolumeX className="w-3.5 h-3.5 animate-pulse" />
                    ) : (
                      <Volume2 className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Message Body Text */}
              <div className="text-sm sm:text-[15px] leading-relaxed whitespace-pre-wrap break-words">
                {message.text}
                {message.isStreaming && (
                  <span className="inline-block w-2 h-4 ml-1 bg-indigo-400 animate-pulse align-middle" />
                )}
              </div>

              {/* User Message Grammar Underlined Bubbles */}
              {isUser && hasGrammarInfo && (
                <div className="mt-2.5 pt-2 border-t border-indigo-500/30 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    {message.grammarCorrection?.hasError ? (
                      <span className="flex items-center gap-1 text-amber-200 font-medium">
                        <AlertCircle className="w-3.5 h-3.5 text-amber-300" />
                        <span>Corrections grammaticales détectées ({message.grammarCorrection.score}%)</span>
                      </span>
                    ) : (
                      <span className="flex items-center gap-1 text-emerald-200 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                        <span>Grammaire parfaite ({message.grammarCorrection?.score}%)</span>
                      </span>
                    )}

                    <button
                      onClick={() => onOpenGrammarModal(message)}
                      className="text-xs bg-indigo-500/20 hover:bg-indigo-500/40 text-white font-semibold px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      <Sparkles className="w-3 h-3 text-indigo-300" />
                      <span>Explications</span>
                    </button>
                  </div>

                  {/* Underlined Interactive Correction Bubbles */}
                  {message.grammarCorrection?.hasError && message.grammarCorrection.explanations.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {message.grammarCorrection.explanations.map((exp, idx) => (
                        <button
                          key={idx}
                          onClick={() => onOpenGrammarModal(message)}
                          className="group/pill inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-500/40 text-amber-100 text-xs transition-all cursor-pointer text-left shadow-sm"
                          title="Cliquez pour voir l'explication complète"
                        >
                          <span className="underline decoration-wavy decoration-amber-400 underline-offset-4 font-bold text-amber-200">
                            {exp.mistake}
                          </span>
                          <span className="text-amber-400 font-extrabold">→</span>
                          <span className="font-bold text-emerald-300 bg-emerald-950/60 px-1.5 py-0.5 rounded border border-emerald-500/30">
                            {exp.correction}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
