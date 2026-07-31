import Dexie, { type Table } from 'dexie';
import type { ChatSession, Message, UserProgressStats, VocabularyWord, AppSettings, UserProfile } from '../types';

export class OpenTalkDatabase extends Dexie {
  sessions!: Table<ChatSession, string>;
  messages!: Table<Message, string>;
  progress!: Table<UserProgressStats, number>;
  vocabulary!: Table<VocabularyWord, number>;
  settings!: Table<AppSettings, number>;
  userProfile!: Table<UserProfile, number>;

  constructor() {
    super('OpenTalkDB');
    this.version(2).stores({
      sessions: 'id, scenarioId, targetLanguage, updatedAt, createdAt',
      messages: 'id, sessionId, timestamp, sender',
      progress: '++id, date',
      vocabulary: '++id, word, language, dateAdded',
      settings: '++id',
      userProfile: '++id'
    });
  }
}

export const db = new OpenTalkDatabase();

// Helper to get or create initial user profile
export async function getUserProfile(): Promise<UserProfile> {
  const profiles = await db.userProfile.toArray();
  if (profiles.length > 0) {
    return profiles[0];
  }
  const defaultProfile: UserProfile = {
    hasCompletedPlacementQuiz: false,
    evaluatedLevel: 'A1',
    speechRate: 0.95,
    nativeLanguage: 'fr',
    targetLanguage: 'en'
  };
  const id = await db.userProfile.add(defaultProfile);
  return { ...defaultProfile, id };
}

// Helper to update user profile after placement quiz
export async function updateUserPlacementQuiz(evaluatedLevel: UserProfile['evaluatedLevel'], score: number): Promise<UserProfile> {
  const profile = await getUserProfile();
  const updated: UserProfile = {
    ...profile,
    hasCompletedPlacementQuiz: true,
    evaluatedLevel,
    quizScore: score,
    quizDate: Date.now()
  };
  if (profile.id) {
    await db.userProfile.put(updated);
  } else {
    await db.userProfile.add(updated);
  }
  return updated;
}

// Helper to seed default settings
export async function ensureDefaultSettings(): Promise<AppSettings> {
  const count = await db.settings.count();
  if (count === 0) {
    const defaultSettings: AppSettings = {
      nativeLanguage: 'fr',
      defaultTargetLanguage: 'en',
      autoAudioPlayback: true,
      autoGrammarCheck: true,
      speechRate: 0.95,
      aiProvider: 'gemini-server',
      theme: 'dark'
    };
    const id = await db.settings.add(defaultSettings);
    return { ...defaultSettings, id };
  }
  const settings = await db.settings.toArray();
  return settings[0];
}

// Helper to log user activity statistics locally
export async function recordPracticeActivity(
  messagesCount: number,
  durationMinutes: number,
  grammarScore?: number,
  pronunciationScore?: number
) {
  const today = new Date().toISOString().split('T')[0];
  const existing = await db.progress.where('date').equals(today).first();

  if (existing && existing.id) {
    const newGrammar = grammarScore !== undefined 
      ? Math.round((existing.grammarScoreAvg + grammarScore) / 2) 
      : existing.grammarScoreAvg;
    const newPronun = pronunciationScore !== undefined
      ? Math.round((existing.pronunciationScoreAvg + pronunciationScore) / 2)
      : existing.pronunciationScoreAvg;
    
    await db.progress.update(existing.id, {
      messagesSent: existing.messagesSent + messagesCount,
      practiceMinutes: existing.practiceMinutes + durationMinutes,
      grammarScoreAvg: newGrammar,
      pronunciationScoreAvg: newPronun
    });
  } else {
    await db.progress.add({
      date: today,
      conversationsCompleted: 1,
      messagesSent: messagesCount,
      practiceMinutes: durationMinutes,
      grammarScoreAvg: grammarScore ?? 90,
      pronunciationScoreAvg: pronunciationScore ?? 85,
      wordsLearnedCount: 0
    });
  }
}
