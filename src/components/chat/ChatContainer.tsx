import React, { useState, useEffect } from 'react';
import type { Scenario, TargetLanguage, Message, ChatSession, PronunciationResult } from '../../types';
import { db, recordPracticeActivity } from '../../db';
import { streamAIChatResponse, fetchGrammarFeedback } from '../../services/aiService';
import { ChatMessageList } from './ChatMessageList';
import { VoiceInterface } from '../voice/VoiceInterface';
import { GrammarFeedbackModal } from './GrammarFeedbackModal';
import { ArrowLeft, RotateCcw, Sparkles, MessageSquare, Mic, AlertCircle, CheckCircle2 } from 'lucide-react';

interface ChatContainerProps {
  scenario: Scenario;
  targetLanguage: TargetLanguage;
  onBackToScenarios: () => void;
}

export const ChatContainer: React.FC<ChatContainerProps> = ({
  scenario,
  targetLanguage,
  onBackToScenarios
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [session, setSession] = useState<ChatSession | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [selectedGrammarMessage, setSelectedGrammarMessage] = useState<Message | null>(null);
  const [isSpeakingId, setIsSpeakingId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'voice' | 'history'>('voice');

  // Initialize or resume session from Dexie IndexedDB
  useEffect(() => {
    async function initSession() {
      const sessionId = `session-${scenario.id}-${targetLanguage.id}`;
      
      let existingSession = await db.sessions.get(sessionId);
      if (!existingSession) {
        existingSession = {
          id: sessionId,
          scenarioId: scenario.id,
          scenarioTitle: scenario.title,
          targetLanguage: targetLanguage.id,
          nativeLanguage: 'fr',
          createdAt: Date.now(),
          updatedAt: Date.now(),
          messageCount: 0,
          difficulty: scenario.difficulty
        };
        await db.sessions.put(existingSession);
      }
      setSession(existingSession);

      // Load existing messages for this session
      const existingMessages = await db.messages
        .where('sessionId')
        .equals(sessionId)
        .sortBy('timestamp');

      if (existingMessages.length > 0) {
        setMessages(existingMessages);
      } else {
        // Create initial scenario greeting
        const initialText =
          scenario.initialMessage[targetLanguage.id] ||
          scenario.initialMessage['en'] ||
          Object.values(scenario.initialMessage)[0];

        const firstMessage: Message = {
          id: `msg-initial-${Date.now()}`,
          sessionId,
          sender: 'assistant',
          text: initialText,
          timestamp: Date.now()
        };

        await db.messages.add(firstMessage);
        setMessages([firstMessage]);
      }
    }

    initSession();

    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch (_) {}
      }
    };
  }, [scenario, targetLanguage]);

  const latestAIMessage = [...messages].reverse().find(m => m.sender === 'assistant' && !m.isStreaming)?.text;
  const latestUserMessage = [...messages].reverse().find(m => m.sender === 'user');

  // Restart chat session
  const handleRestartSession = async () => {
    if (!session) return;
    if (!confirm('Voulez-vous vraiment réinitialiser cette conversation ?')) return;

    await db.messages.where('sessionId').equals(session.id).delete();

    const initialText =
      scenario.initialMessage[targetLanguage.id] ||
      scenario.initialMessage['en'] ||
      Object.values(scenario.initialMessage)[0];

    const firstMessage: Message = {
      id: `msg-initial-${Date.now()}`,
      sessionId: session.id,
      sender: 'assistant',
      text: initialText,
      timestamp: Date.now()
    };

    await db.messages.add(firstMessage);
    setMessages([firstMessage]);
  };

  // Send message & trigger AI response stream + Grammar analysis + Pronunciation scoring
  const handleSendMessage = async (userText: string, pronunciation?: PronunciationResult) => {
    if (!session || isLoading) return;

    const userMsgId = `msg-user-${Date.now()}`;
    const newUserMessage: Message = {
      id: userMsgId,
      sessionId: session.id,
      sender: 'user',
      text: userText,
      timestamp: Date.now(),
      pronunciationResult: pronunciation
    };

    // 1. Optimistic UI update & Dexie save
    const updatedMessages = [...messages, newUserMessage];
    setMessages(updatedMessages);
    await db.messages.add(newUserMessage);

    setIsLoading(true);

    // 2. Trigger async Grammar Check for user message
    fetchGrammarFeedback(userText, targetLanguage.name, 'French').then(async (correction) => {
      const updatedUserMsg = { ...newUserMessage, grammarCorrection: correction };
      await db.messages.put(updatedUserMsg);

      setMessages((prev) =>
        prev.map((m) => (m.id === userMsgId ? updatedUserMsg : m))
      );

      // Record stats in IndexedDB
      recordPracticeActivity(1, 1, correction.score, pronunciation?.score);
    });

    // 3. Prepare streaming assistant message placeholder
    const assistantMsgId = `msg-ai-${Date.now()}`;
    const initialAssistantMessage: Message = {
      id: assistantMsgId,
      sessionId: session.id,
      sender: 'assistant',
      text: '',
      timestamp: Date.now(),
      isStreaming: true
    };

    setMessages((prev) => [...prev, initialAssistantMessage]);

    // 4. Stream AI Response chunks
    let accumulatedText = '';

    await streamAIChatResponse({
      scenarioRole: scenario.role,
      userRole: scenario.userRole,
      scenarioPrompt: scenario.prompt,
      targetLanguageName: targetLanguage.name,
      messages: updatedMessages,
      userPrompt: userText,
      onChunk: (chunk: string) => {
        accumulatedText += chunk;
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? { ...m, text: accumulatedText, isStreaming: true }
              : m
          )
        );
      },
      onError: (err: string) => {
        console.error('Chat stream error:', err);
      },
      onComplete: async () => {
        const finalAssistantMessage: Message = {
          id: assistantMsgId,
          sessionId: session.id,
          sender: 'assistant',
          text: accumulatedText || '...',
          timestamp: Date.now(),
          isStreaming: false
        };

        await db.messages.add(finalAssistantMessage);

        setMessages((prev) =>
          prev.map((m) => (m.id === assistantMsgId ? finalAssistantMessage : m))
        );

        setIsLoading(false);
      }
    });
  };

  return (
    <div className="max-w-5xl mx-auto w-full h-full flex-1 min-h-0 flex flex-col bg-slate-900 shadow-2xl overflow-hidden sm:border-x border-slate-800">
      {/* Active Scenario Header Bar */}
      <div className="bg-slate-950 px-2.5 sm:px-6 py-2 sm:py-3 border-b border-slate-800 flex items-center justify-between gap-1.5 sm:gap-3 shrink-0">
        <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
          <button
            onClick={onBackToScenarios}
            className="p-1 sm:p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
            title="Retour aux scénarios"
          >
            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-1 sm:gap-2">
              <h2 className="font-bold text-white text-xs sm:text-base tracking-tight truncate max-w-[120px] xs:max-w-[180px] sm:max-w-none">
                {scenario.title}
              </h2>
              <span className="text-sm sm:text-base shrink-0">{targetLanguage.flag}</span>
              <span className="hidden xs:inline-block px-1.5 py-0.5 text-[10px] font-bold bg-slate-800 text-indigo-400 border border-slate-700 rounded-md shrink-0">
                {scenario.difficulty}
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block truncate">
              Rôle IA: <span className="text-slate-300 font-medium">{scenario.role}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* View Mode Switcher */}
          <div className="bg-slate-900 border border-slate-800 p-0.5 sm:p-1 rounded-xl flex items-center gap-0.5 sm:gap-1">
            <button
              onClick={() => setViewMode('voice')}
              className={`flex items-center gap-1 px-2 sm:px-3 py-1 rounded-lg text-[11px] sm:text-xs font-semibold transition-all cursor-pointer ${
                viewMode === 'voice'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Mic className="w-3.5 h-3.5 shrink-0" />
              <span>Vocal</span>
            </button>
            <button
              onClick={() => setViewMode('history')}
              className={`flex items-center gap-1 px-2 sm:px-3 py-1 rounded-lg text-[11px] sm:text-xs font-semibold transition-all cursor-pointer ${
                viewMode === 'history'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden xs:inline">Historique</span>
              <span className="text-[10px] bg-slate-800 px-1 py-0.5 rounded-full font-bold">
                {messages.length}
              </span>
            </button>
          </div>

          <button
            onClick={handleRestartSession}
            className="p-1.5 sm:p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-750 border border-slate-700 rounded-xl transition-colors shrink-0 cursor-pointer"
            title="Recommencer cette session"
          >
            <RotateCcw className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>
      </div>

      {/* Main Container Content with Dynamic Viewport & Flexbox layout */}
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden relative">
        {viewMode === 'history' ? (
          <ChatMessageList
            messages={messages}
            targetLanguage={targetLanguage}
            onOpenGrammarModal={(msg) => setSelectedGrammarMessage(msg)}
            isSpeakingId={isSpeakingId}
            setIsSpeakingId={setIsSpeakingId}
          />
        ) : (
          <div className="flex-1 flex flex-col justify-between min-h-0 overflow-hidden">
            {/* Scrollable Conversation Preview & Feedback Area */}
            <div className="flex-1 min-h-0 overflow-y-auto p-3 sm:p-6 space-y-3 sm:space-y-4">
              {/* Last Assistant message preview */}
              <div className="bg-slate-950/80 border border-slate-800 p-3.5 sm:p-5 rounded-2xl shadow-lg space-y-1.5 sm:space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-400 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" />
                    <span>IA - {scenario.role}</span>
                  </span>
                  <span className="text-[10px] text-slate-500">{targetLanguage.name}</span>
                </div>
                <p className="text-sm sm:text-base text-white leading-relaxed font-medium">
                  {latestAIMessage || "Initialisation du rôle..."}
                </p>
              </div>

              {/* Latest User Message Grammar Feedback & Underlined Correction Bubbles */}
              {latestUserMessage && latestUserMessage.grammarCorrection && (
                <div className="bg-slate-950/80 border border-amber-500/30 p-3 sm:p-4 rounded-2xl shadow-lg space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>Correction Grammaticale (Votre message)</span>
                    </span>
                    <button
                      onClick={() => setSelectedGrammarMessage(latestUserMessage)}
                      className="text-xs bg-amber-500/20 hover:bg-amber-500/35 text-amber-200 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-lg font-semibold transition-colors cursor-pointer flex items-center gap-1 shrink-0"
                    >
                      <Sparkles className="w-3 h-3 text-amber-300" />
                      <span>Détails & Règles</span>
                    </button>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-300 font-medium italic bg-slate-900/80 p-2 rounded-xl border border-slate-800">
                    "{latestUserMessage.text}"
                  </p>

                  {latestUserMessage.grammarCorrection.hasError && latestUserMessage.grammarCorrection.explanations.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {latestUserMessage.grammarCorrection.explanations.map((exp, idx) => (
                        <button
                          key={idx}
                          onClick={() => setSelectedGrammarMessage(latestUserMessage)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-500/20 hover:bg-amber-500/35 border border-amber-500/40 text-amber-100 text-xs transition-all cursor-pointer text-left shadow-sm"
                          title="Cliquer pour afficher la fiche explicative complète"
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
                  ) : (
                    <p className="text-xs text-emerald-300 font-medium flex items-center gap-1.5 pt-0.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Excellente grammaire ! Aucune erreur détectée.</span>
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Fixed-bottom Voice Control Area with Safe-Area adjustments */}
            <div className="shrink-0 w-full p-2 sm:p-4 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))] bg-slate-900/95 backdrop-blur-md border-t border-slate-800/80 shadow-xl z-10">
              <VoiceInterface
                targetLanguage={targetLanguage}
                onSendMessage={handleSendMessage}
                isLoadingAI={isLoading}
                latestAIMessage={latestAIMessage}
                autoPlayTTS={true}
              />
            </div>
          </div>
        )}
      </div>

      {/* Grammar Feedback Modal */}
      {selectedGrammarMessage && (
        <GrammarFeedbackModal
          message={selectedGrammarMessage}
          onClose={() => setSelectedGrammarMessage(null)}
          targetLanguageName={targetLanguage.name}
        />
      )}
    </div>
  );
};
