import { db } from '../db';
import type { VocabularyWord } from '../types';

type VocabularyListener = () => void;

class VocabularyStore {
  private listeners: Set<VocabularyListener> = new Set();

  public subscribe(listener: VocabularyListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach((listener) => listener());
  }

  /**
   * Add a new word to IndexedDB
   */
  public async addWord(wordData: {
    word: string;
    translation: string;
    language: string;
    contextSentence?: string;
    mastery?: number;
  }): Promise<VocabularyWord> {
    const cleanWord = wordData.word.trim();
    if (!cleanWord) throw new Error('Le mot ne peut pas être vide');

    // Check if word already exists for this language
    const existing = await db.vocabulary
      .where('language')
      .equals(wordData.language)
      .and((item) => item.word.toLowerCase() === cleanWord.toLowerCase())
      .first();

    if (existing && existing.id) {
      // Update existing entry date and context if provided
      const updated: VocabularyWord = {
        ...existing,
        translation: wordData.translation || existing.translation,
        contextSentence: wordData.contextSentence || existing.contextSentence,
        dateAdded: Date.now()
      };
      await db.vocabulary.put(updated);
      this.notify();
      return updated;
    }

    const newEntry: VocabularyWord = {
      word: cleanWord,
      translation: wordData.translation.trim(),
      language: wordData.language,
      contextSentence: wordData.contextSentence?.trim(),
      dateAdded: Date.now(),
      mastery: wordData.mastery || 1
    };

    const id = await db.vocabulary.add(newEntry);
    const result = { ...newEntry, id };

    // Increment words learned count in progress statistics
    const today = new Date().toISOString().split('T')[0];
    const todayProgress = await db.progress.where('date').equals(today).first();
    if (todayProgress && todayProgress.id) {
      await db.progress.update(todayProgress.id, {
        wordsLearnedCount: (todayProgress.wordsLearnedCount || 0) + 1
      });
    }

    this.notify();
    return result;
  }

  /**
   * Get all vocabulary words with optional language filter
   */
  public async getAll(languageFilter?: string): Promise<VocabularyWord[]> {
    let items: VocabularyWord[];
    if (languageFilter && languageFilter !== 'all') {
      items = await db.vocabulary
        .where('language')
        .equals(languageFilter)
        .reverse()
        .sortBy('dateAdded');
    } else {
      items = await db.vocabulary.orderBy('dateAdded').reverse().toArray();
    }
    return items;
  }

  /**
   * Check if a word is already saved in IndexedDB
   */
  public async isWordSaved(word: string, language: string): Promise<boolean> {
    const clean = word.trim().toLowerCase();
    const count = await db.vocabulary
      .where('language')
      .equals(language)
      .and((item) => item.word.toLowerCase() === clean)
      .count();
    return count > 0;
  }

  /**
   * Delete a vocabulary word by ID
   */
  public async deleteWord(id: number): Promise<void> {
    await db.vocabulary.delete(id);
    this.notify();
  }

  /**
   * Update word mastery (1 to 5)
   */
  public async updateMastery(id: number, mastery: number): Promise<void> {
    const clamped = Math.max(1, Math.min(5, mastery));
    await db.vocabulary.update(id, { mastery: clamped });
    this.notify();
  }
}

export const vocabularyStore = new VocabularyStore();
