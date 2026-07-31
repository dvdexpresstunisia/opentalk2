export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export interface TargetLanguage {
  id: string;
  code: string; // e.g. 'en-US', 'es-ES', 'de-DE'
  name: string; // e.g. 'Anglais (US)'
  nativeName: string; // e.g. 'English'
  flag: string; // emoji
  voiceLang: string;
}

export interface QuizQuestion {
  id: number;
  level: CEFRLevel;
  category: 'grammar' | 'vocabulary' | 'comprehension';
  question: string;
  options: string[];
  correctAnswer: number; // index 0..3
  explanation: string;
}

export interface QuizResult {
  score: number; // total correct
  totalQuestions: number;
  percentage: number;
  evaluatedLevel: CEFRLevel;
  recommendation: string;
  categoryBreakdown: {
    grammar: number;
    vocabulary: number;
    comprehension: number;
  };
}

export interface Scenario {
  id: string;
  title: string;
  description: string;
  category: 'daily' | 'work' | 'travel' | 'social';
  difficulty: CEFRLevel;
  icon: string;
  role: string;
  userRole: string;
  prompt: string;
  initialMessage: Record<string, string>;
  suggestedPhrases: string[];
  estimatedDuration?: string;
}

export interface PronunciationResult {
  score: number; // 0..100
  accuracyGrade: 'Excellent' | 'Bon' | 'À améliorer';
  wordAnalysis: {
    word: string;
    isCorrect: boolean;
    confidence: number;
    tip?: string;
  }[];
  phoneticTips: string[];
}

export interface GrammarCorrection {
  originalText: string;
  correctedText: string;
  hasError: boolean;
  score: number; // 0..100
  explanations: {
    mistake: string;
    correction: string;
    reason: string;
    rule?: string;
  }[];
  improvedAlternative?: string;
  keyVocabulary?: {
    term: string;
    translation: string;
  }[];
}

export interface Message {
  id: string;
  sessionId: string;
  sender: 'user' | 'assistant' | 'system';
  text: string;
  timestamp: number;
  grammarCorrection?: GrammarCorrection;
  pronunciationResult?: PronunciationResult;
  isStreaming?: boolean;
  error?: string;
}

export interface ChatSession {
  id: string;
  scenarioId: string;
  scenarioTitle: string;
  targetLanguage: string;
  nativeLanguage: string;
  createdAt: number;
  updatedAt: number;
  messageCount: number;
  lastMessageText?: string;
  difficulty: CEFRLevel;
  audioDurationSeconds?: number;
}

export interface UserProfile {
  id?: number;
  hasCompletedPlacementQuiz: boolean;
  evaluatedLevel: CEFRLevel;
  quizScore?: number;
  quizDate?: number;
  speechRate: number; // 0.75, 1.0, 1.25
  nativeLanguage: string;
  targetLanguage: string;
}

export interface UserProgressStats {
  id?: number;
  date: string; // YYYY-MM-DD
  conversationsCompleted: number;
  messagesSent: number;
  practiceMinutes: number;
  grammarScoreAvg: number;
  pronunciationScoreAvg: number;
  wordsLearnedCount: number;
}

export interface VocabularyWord {
  id?: number;
  word: string;
  translation: string;
  language: string;
  contextSentence?: string;
  dateAdded: number;
  mastery: number; // 1 to 5
}

export interface AppSettings {
  id?: number;
  nativeLanguage: string;
  defaultTargetLanguage: string;
  autoAudioPlayback: boolean;
  autoGrammarCheck: boolean;
  speechRate: number;
  aiProvider: 'gemini-server' | 'webllm-local' | 'custom-api';
  theme: 'dark' | 'light';
}
