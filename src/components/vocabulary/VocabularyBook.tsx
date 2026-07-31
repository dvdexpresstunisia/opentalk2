import React, { useState, useEffect } from 'react';
import type { VocabularyWord, TargetLanguage } from '../../types';
import { vocabularyStore } from '../../services/vocabularyStore';
import { speakText } from '../../services/speechService';
import { SUPPORTED_LANGUAGES } from '../../data/languages';
import { 
  BookOpen, 
  Search, 
  Plus, 
  Volume2, 
  Trash2, 
  Star, 
  Filter, 
  ArrowUpDown, 
  X, 
  Sparkles, 
  CheckCircle2, 
  BookMarked 
} from 'lucide-react';

interface VocabularyBookProps {
  selectedLanguage?: TargetLanguage;
}

export const VocabularyBook: React.FC<VocabularyBookProps> = ({ selectedLanguage }) => {
  const [words, setWords] = useState<VocabularyWord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedLangFilter, setSelectedLangFilter] = useState<string>(selectedLanguage?.name || 'all');
  const [sortBy, setSortBy] = useState<'date' | 'alpha' | 'mastery'>('date');
  
  // Modal state for adding a word manually
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [newWord, setNewWord] = useState<string>('');
  const [newTranslation, setNewTranslation] = useState<string>('');
  const [newLanguage, setNewLanguage] = useState<string>(selectedLanguage?.name || 'Anglais (US)');
  const [newContext, setNewContext] = useState<string>('');
  const [addSuccessMsg, setAddSuccessMsg] = useState<string | null>(null);

  // Load words from IndexedDB via VocabularyStore
  const loadVocabulary = async () => {
    setLoading(true);
    const data = await vocabularyStore.getAll(selectedLangFilter);
    setWords(data);
    setLoading(false);
  };

  useEffect(() => {
    loadVocabulary();
    const unsubscribe = vocabularyStore.subscribe(() => {
      loadVocabulary();
    });
    return () => unsubscribe();
  }, [selectedLangFilter]);

  // Filter & Sort logic
  const filteredWords = words.filter((item) => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;
    return (
      item.word.toLowerCase().includes(query) ||
      item.translation.toLowerCase().includes(query) ||
      (item.contextSentence && item.contextSentence.toLowerCase().includes(query))
    );
  }).sort((a, b) => {
    if (sortBy === 'alpha') {
      return a.word.localeCompare(b.word);
    }
    if (sortBy === 'mastery') {
      return b.mastery - a.mastery;
    }
    return b.dateAdded - a.dateAdded; // default: newest first
  });

  const handleDelete = async (id?: number) => {
    if (!id) return;
    if (confirm('Voulez-vous supprimer ce mot de votre carnet ?')) {
      await vocabularyStore.deleteWord(id);
    }
  };

  const handleUpdateMastery = async (id: number | undefined, currentMastery: number, newLevel: number) => {
    if (!id) return;
    const finalLevel = currentMastery === newLevel ? newLevel - 1 : newLevel;
    await vocabularyStore.updateMastery(id, Math.max(1, finalLevel));
  };

  const handleAudioSpeak = (text: string, langName: string) => {
    const langObj = SUPPORTED_LANGUAGES.find((l) => l.name === langName) || selectedLanguage || SUPPORTED_LANGUAGES[0];
    speakText(text, langObj.voiceLang);
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWord.trim() || !newTranslation.trim()) return;

    try {
      await vocabularyStore.addWord({
        word: newWord.trim(),
        translation: newTranslation.trim(),
        language: newLanguage,
        contextSentence: newContext.trim() || undefined,
        mastery: 1
      });

      setAddSuccessMsg(`"${newWord}" a été ajouté avec succès !`);
      setTimeout(() => setAddSuccessMsg(null), 3000);

      setNewWord('');
      setNewTranslation('');
      setNewContext('');
      setIsAddModalOpen(false);
    } catch (err: any) {
      alert(err.message || 'Erreur lors de l\'ajout du mot');
    }
  };

  const masteredCount = words.filter((w) => w.mastery >= 4).length;

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 w-full space-y-4 sm:space-y-8">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl p-4 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6">
        <div className="space-y-1.5 sm:space-y-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-[11px] sm:text-xs font-semibold uppercase tracking-wider">
            <BookMarked className="w-3.5 h-3.5 shrink-0" />
            <span>IndexedDB Persistant</span>
          </div>
          <h1 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2 sm:gap-3 flex-wrap">
            <span>Carnet de Vocabulaire</span>
            <span className="text-xs sm:text-base font-normal text-slate-400 bg-slate-800/80 px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-xl border border-slate-700">
              {words.length} mot{words.length > 1 ? 's' : ''}
            </span>
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
            Consultez, écoutez et maîtrisez le vocabulaire extrait de vos conversations interactives avec l'IA.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="bg-slate-950/80 border border-slate-800 px-4 py-3 rounded-2xl flex items-center gap-3 text-xs">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold">
              ✓
            </div>
            <div>
              <div className="font-bold text-white text-sm">{masteredCount} / {words.length}</div>
              <div className="text-slate-400">Mots Maitrisés</div>
            </div>
          </div>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-sm font-semibold rounded-2xl shadow-lg shadow-indigo-600/25 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Ajouter un mot</span>
          </button>
        </div>
      </div>

      {addSuccessMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 p-4 rounded-2xl text-emerald-300 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{addSuccessMsg}</span>
        </div>
      )}

      {/* Controls: Search, Filters & Sorting */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-slate-900/60 p-4 rounded-2xl border border-slate-800">
        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher un mot, traduction..."
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-9 py-2 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-indigo-500"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Language Tabs & Sorting */}
        <div className="flex flex-wrap items-center justify-between w-full md:w-auto gap-3">
          {/* Language filter buttons */}
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 overflow-x-auto">
            <button
              onClick={() => setSelectedLangFilter('all')}
              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                selectedLangFilter === 'all'
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Tous
            </button>
            {SUPPORTED_LANGUAGES.map((lang) => (
              <button
                key={lang.id}
                onClick={() => setSelectedLangFilter(lang.name)}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  selectedLangFilter === lang.name
                    ? 'bg-indigo-600 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <span>{lang.flag}</span>
                <span className="hidden sm:inline">{lang.name.split(' ')[0]}</span>
              </button>
            ))}
          </div>

          {/* Sort selector */}
          <div className="flex items-center gap-2 text-xs text-slate-400 shrink-0">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-slate-950 text-slate-200 border border-slate-800 rounded-xl px-3 py-1.5 focus:outline-none focus:border-indigo-500 cursor-pointer"
            >
              <option value="date">Plus récents</option>
              <option value="alpha">Ordre alphabétique</option>
              <option value="mastery">Niveau de maîtrise</option>
            </select>
          </div>
        </div>
      </div>

      {/* Vocabulary Cards List / Grid */}
      {loading ? (
        <div className="py-16 text-center space-y-3">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-400">Chargement de votre carnet IndexedDB...</p>
        </div>
      ) : filteredWords.length === 0 ? (
        <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-12 text-center space-y-4 max-w-lg mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mx-auto text-indigo-400">
            <BookOpen className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">Aucun mot enregistré</h3>
            <p className="text-xs text-slate-400">
              {searchQuery
                ? `Aucun résultat pour "${searchQuery}"`
                : 'Enregistrez les mots suggérés lors des sessions de chat IA ou ajoutez des termes manuellement.'}
            </p>
          </div>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Ajouter votre premier mot</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredWords.map((item) => {
            const langObj = SUPPORTED_LANGUAGES.find((l) => l.name === item.language);
            return (
              <div
                key={item.id}
                className="bg-slate-900/80 border border-slate-800 hover:border-indigo-500/50 rounded-2xl p-5 space-y-4 transition-all hover:shadow-xl group flex flex-col justify-between"
              >
                <div className="space-y-3">
                  {/* Top Header: Language Tag + Audio + Delete */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950 text-slate-300 text-xs border border-slate-800 font-medium">
                      <span>{langObj?.flag || '🌐'}</span>
                      <span>{item.language}</span>
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleAudioSpeak(item.word, item.language)}
                        className="p-1.5 text-slate-400 hover:text-indigo-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                        title="Écouter la prononciation"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                        title="Supprimer du carnet"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Word & Translation */}
                  <div>
                    <h3 className="text-xl font-bold text-white tracking-tight group-hover:text-indigo-300 transition-colors">
                      {item.word}
                    </h3>
                    <p className="text-sm font-medium text-slate-300">
                      {item.translation}
                    </p>
                  </div>

                  {/* Context Sentence */}
                  {item.contextSentence && (
                    <div className="bg-slate-950/60 border border-slate-800/80 p-2.5 rounded-xl text-xs text-slate-400 italic">
                      "{item.contextSentence}"
                    </div>
                  )}
                </div>

                {/* Bottom Mastery Rating */}
                <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400 font-medium">Niveau de maîtrise :</span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((starIndex) => (
                      <button
                        key={starIndex}
                        onClick={() => handleUpdateMastery(item.id, item.mastery, starIndex)}
                        className="p-0.5 hover:scale-110 transition-transform cursor-pointer"
                        title={`Définir la maîtrise à ${starIndex}/5`}
                      >
                        <Star
                          className={`w-4 h-4 ${
                            starIndex <= item.mastery
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-slate-700 hover:text-amber-400/50'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Word Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-400" />
                <h3 className="text-lg font-bold text-white">Ajouter un nouveau mot</h3>
              </div>
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Mot / Expression *
                </label>
                <input
                  type="text"
                  required
                  value={newWord}
                  onChange={(e) => setNewWord(e.target.value)}
                  placeholder="ex: Sustainable"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Traduction *
                </label>
                <input
                  type="text"
                  required
                  value={newTranslation}
                  onChange={(e) => setNewTranslation(e.target.value)}
                  placeholder="ex: Durable, Écoresponsable"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Langue cible *
                </label>
                <select
                  value={newLanguage}
                  onChange={(e) => setNewLanguage(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                >
                  {SUPPORTED_LANGUAGES.map((lang) => (
                    <option key={lang.id} value={lang.name}>
                      {lang.flag} {lang.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Exemple de contexte (Optionnel)
                </label>
                <textarea
                  rows={2}
                  value={newContext}
                  onChange={(e) => setNewContext(e.target.value)}
                  placeholder="ex: We need to adopt sustainable energy solutions."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold rounded-xl"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-xl shadow-md"
                >
                  Enregistrer dans IndexedDB
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
