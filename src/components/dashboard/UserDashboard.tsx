import React from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../../db';
import { 
  BarChart3, Clock, MessageSquare, Award, BookOpen, Trash2, 
  Sparkles, AlertTriangle, Lightbulb, PieChart 
} from 'lucide-react';

interface GrammarRuleStat {
  rule: string;
  count: number;
  percentage: number;
  examples: Array<{
    mistake: string;
    correction: string;
    reason: string;
  }>;
}

export const UserDashboard: React.FC = () => {
  // Live query from Dexie IndexedDB tables
  const progressRecords = useLiveQuery(() => db.progress.toArray());
  const sessions = useLiveQuery(() => db.sessions.toArray());
  const vocabulary = useLiveQuery(() => db.vocabulary.toArray());
  const messages = useLiveQuery(() => db.messages.toArray());
  const messagesCount = useLiveQuery(() => db.messages.count());

  const totalPracticeMinutes = progressRecords?.reduce((acc, r) => acc + r.practiceMinutes, 0) || 0;
  const totalConversations = sessions?.length || 0;
  const totalMessages = messagesCount || 0;
  const avgGrammarScore = progressRecords?.length
    ? Math.round(
        progressRecords.reduce((acc, r) => acc + (r.grammarScoreAvg || 90), 0) / progressRecords.length
      )
    : 94;

  // Aggregate grammatical errors from IndexedDB messages
  const userMessagesWithGrammar = (messages || []).filter(
    (m) => m.sender === 'user' && m.grammarCorrection && m.grammarCorrection.explanations.length > 0
  );

  const rawExplanations: Array<{ mistake: string; correction: string; reason: string; rule?: string }> = [];
  userMessagesWithGrammar.forEach((msg) => {
    if (msg.grammarCorrection?.explanations) {
      msg.grammarCorrection.explanations.forEach((exp) => {
        rawExplanations.push(exp);
      });
    }
  });

  const totalErrorsCount = rawExplanations.length;

  // Group by rule category
  const ruleGroups: Record<string, { count: number; examples: Array<{ mistake: string; correction: string; reason: string }> }> = {};

  rawExplanations.forEach((exp) => {
    const category = exp.rule || 'Grammaire générale';
    if (!ruleGroups[category]) {
      ruleGroups[category] = { count: 0, examples: [] };
    }
    ruleGroups[category].count += 1;
    if (ruleGroups[category].examples.length < 3) {
      const exists = ruleGroups[category].examples.some((e) => e.mistake === exp.mistake);
      if (!exists) {
        ruleGroups[category].examples.push({
          mistake: exp.mistake,
          correction: exp.correction,
          reason: exp.reason
        });
      }
    }
  });

  // Default sample dataset if no real error history exists yet in local DB
  const sampleRuleStats: GrammarRuleStat[] = [
    {
      rule: 'Articles indéfinis',
      count: 6,
      percentage: 40,
      examples: [
        { mistake: 'a apple', correction: 'an apple', reason: 'Utilisez "an" devant un mot commençant par une voyelle.' }
      ]
    },
    {
      rule: 'Conjugaison être (To Be)',
      count: 4,
      percentage: 27,
      examples: [
        { mistake: 'you is', correction: 'you are', reason: 'Avec "you", le verbe être au présent se conjugue "are".' }
      ]
    },
    {
      rule: 'Pronoms sujets',
      count: 3,
      percentage: 20,
      examples: [
        { mistake: '"i" en minuscule', correction: 'I', reason: 'Le pronom "I" s\'écrit toujours avec une majuscule.' }
      ]
    },
    {
      rule: 'Ponctuation de fin de phrase',
      count: 2,
      percentage: 13,
      examples: [
        { mistake: 'Ponctuation finale manquante', correction: 'Phrase.', reason: 'Terminez vos phrases par un point ou un signe de ponctuation.' }
      ]
    }
  ];

  const grammarStats: GrammarRuleStat[] = totalErrorsCount > 0
    ? Object.entries(ruleGroups)
        .map(([rule, data]) => ({
          rule,
          count: data.count,
          percentage: Math.round((data.count / totalErrorsCount) * 100),
          examples: data.examples
        }))
        .sort((a, b) => b.count - a.count)
    : sampleRuleStats;

  const topError = grammarStats.length > 0 ? grammarStats[0] : null;

  const handleClearData = async () => {
    if (confirm('Êtes-vous sûr de vouloir réinitialiser tout l\'historique et la progression stockée dans IndexedDB ?')) {
      await db.sessions.clear();
      await db.messages.clear();
      await db.progress.clear();
      await db.vocabulary.clear();
      alert('Toutes vos données locales ont été réinitialisées.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-8 space-y-4 sm:space-y-8">
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl p-4 sm:p-6">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 text-[11px] sm:text-xs font-semibold uppercase tracking-wider mb-1">
            <BarChart3 className="w-4 h-4 shrink-0" />
            <span>Tableau de bord local & Privacy-First</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white">Statistiques de progression</h1>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Vos progrès sont automatiquement sauvegardés localement dans votre navigateur (IndexedDB via Dexie.js).
          </p>
        </div>

        <button
          onClick={handleClearData}
          className="flex items-center gap-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 px-4 py-2 rounded-xl text-xs font-medium transition-colors self-start sm:self-auto"
        >
          <Trash2 className="w-4 h-4" />
          <span>Effacer les données locales</span>
        </button>
      </div>

      {/* KPI Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Metric 1 */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium block">Conversations actives</span>
            <span className="text-2xl font-extrabold text-white">{totalConversations}</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium block">Temps de pratique</span>
            <span className="text-2xl font-extrabold text-white">{totalPracticeMinutes} min</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium block">Précision grammaticale</span>
            <span className="text-2xl font-extrabold text-white">{avgGrammarScore}%</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium block">Vocabulaire appris</span>
            <span className="text-2xl font-extrabold text-white">{vocabulary?.length || 0} mots</span>
          </div>
        </div>
      </div>

      {/* Grammar Error Breakdown Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold uppercase tracking-wider">
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Analyse des Erreurs Grammaticales</span>
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-3">
              <span>Répartition des Erreurs Fréquentes</span>
              <span className="text-xs font-normal text-slate-400 bg-slate-800 px-3 py-1 rounded-xl border border-slate-700">
                {totalErrorsCount} erreur{totalErrorsCount > 1 ? 's' : ''} analysée{totalErrorsCount > 1 ? 's' : ''}
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              {totalErrorsCount > 0
                ? 'Agrégation en temps réel des erreurs identifiées par le moteur d\'analyse grammaticale.'
                : 'Aperçu indicatif basé sur les erreurs types des apprenants. Continuez vos dialogues avec l\'IA pour affiner vos statistiques en direct.'}
            </p>
          </div>

          {topError && (
            <div className="bg-slate-950 border border-slate-800 p-3.5 rounded-2xl flex items-center gap-3 shrink-0">
              <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                <PieChart className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-semibold text-slate-500 block">Erreur la plus fréquente</span>
                <span className="text-xs font-bold text-amber-300">{topError.rule} ({topError.percentage}%)</span>
              </div>
            </div>
          )}
        </div>

        {/* Global Progress Multi-Bar */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
            <span>Distribution des erreurs par catégorie</span>
            <span>{grammarStats.length} catégories identifiées</span>
          </div>
          <div className="h-4 w-full bg-slate-950 rounded-full overflow-hidden flex border border-slate-800 p-0.5">
            {grammarStats.map((stat, idx) => {
              const bgColors = [
                'bg-indigo-500',
                'bg-purple-500',
                'bg-amber-500',
                'bg-emerald-500',
                'bg-pink-500',
                'bg-cyan-500'
              ];
              const colorClass = bgColors[idx % bgColors.length];
              return (
                <div
                  key={stat.rule}
                  style={{ width: `${Math.max(8, stat.percentage)}%` }}
                  className={`${colorClass} h-full transition-all duration-500 border-r border-slate-900 last:border-r-0`}
                  title={`${stat.rule}: ${stat.percentage}% (${stat.count} fois)`}
                />
              );
            })}
          </div>
        </div>

        {/* Error Breakdown Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          {grammarStats.map((stat, idx) => {
            const barColors = [
              'bg-indigo-500',
              'bg-purple-500',
              'bg-amber-500',
              'bg-emerald-500',
              'bg-pink-500',
              'bg-cyan-500'
            ];
            const badgeColor = barColors[idx % barColors.length];

            return (
              <div
                key={stat.rule}
                className="bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 space-y-4 transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-full ${badgeColor} inline-block`} />
                    <h3 className="text-sm font-bold text-white">{stat.rule}</h3>
                  </div>
                  <span className="px-2.5 py-1 bg-slate-900 border border-slate-800 rounded-lg text-xs font-semibold text-slate-300">
                    {stat.count} occurrence{stat.count > 1 ? 's' : ''} ({stat.percentage}%)
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800/80">
                  <div
                    className={`h-full ${badgeColor} transition-all duration-500`}
                    style={{ width: `${stat.percentage}%` }}
                  />
                </div>

                {/* Example Mistakes & Corrections */}
                {stat.examples && stat.examples.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <span className="text-[11px] font-semibold text-slate-400 block uppercase tracking-wider">
                      Exemple relevé :
                    </span>
                    {stat.examples.map((ex, exIdx) => (
                      <div
                        key={exIdx}
                        className="bg-slate-900/90 border border-slate-800 p-3 rounded-xl space-y-1.5 text-xs"
                      >
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="line-through text-red-400 font-mono bg-red-500/10 px-2 py-0.5 rounded border border-red-500/20">
                            {ex.mistake}
                          </span>
                          <span className="text-slate-500">➔</span>
                          <span className="text-emerald-400 font-mono font-semibold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                            {ex.correction}
                          </span>
                        </div>
                        <p className="text-slate-400 text-[11px] leading-relaxed">
                          💡 {ex.reason}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* AI Pedagogical Tip Card */}
        {topError && (
          <div className="bg-gradient-to-r from-indigo-950/40 via-purple-950/30 to-slate-900 border border-indigo-500/20 rounded-2xl p-5 flex items-start gap-4">
            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 shrink-0 mt-0.5">
              <Lightbulb className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <span>Conseil de Révision Grammaticale</span>
                <span className="text-[10px] font-semibold bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full">
                  Focus Recommandé
                </span>
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Votre attention principale doit porter sur <strong>{topError.rule}</strong>. Relisez bien vos propositions avant de valider vos messages afin d'ancrer le bon réflexe linguistique.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Vocabulary Collection Section */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-bold text-white">Carnet de vocabulaire enregistré</h2>
          </div>
          <span className="text-xs text-slate-400 bg-slate-800 px-3 py-1 rounded-full border border-slate-700">
            {vocabulary?.length || 0} entrées
          </span>
        </div>

        {(!vocabulary || vocabulary.length === 0) ? (
          <div className="text-center py-12 text-slate-500 text-sm">
            <BookOpen className="w-10 h-10 mx-auto text-slate-700 mb-2" />
            <p>Aucun mot enregistré pour le moment.</p>
            <p className="text-xs text-slate-600 mt-1">
              Lors de vos sessions de chat, cliquez sur les mots suggérés dans l'analyse grammaticale pour les ajouter ici.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {vocabulary.map((item) => (
              <div key={item.id} className="bg-slate-950 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-white text-base">{item.word}</span>
                    <span className="text-[10px] text-indigo-400 font-semibold bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
                      {item.language}
                    </span>
                  </div>
                  <p className="text-slate-400 text-xs italic mb-2">"{item.translation}"</p>
                  {item.contextSentence && (
                    <p className="text-[11px] text-slate-500 bg-slate-900 p-2 rounded-lg line-clamp-2">
                      Contexte : {item.contextSentence}
                    </p>
                  )}
                </div>

                <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between">
                  <span className="text-[10px] text-slate-500">
                    Mastery Level : {item.mastery}/5
                  </span>
                  <button
                    onClick={() => item.id && db.vocabulary.delete(item.id)}
                    className="text-slate-500 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
