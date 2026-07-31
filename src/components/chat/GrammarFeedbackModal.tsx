import React from 'react';
import type { Message } from '../../types';
import { vocabularyStore } from '../../services/vocabularyStore';
import { CheckCircle2, AlertTriangle, Lightbulb, BookmarkPlus, X, Award } from 'lucide-react';

interface GrammarFeedbackModalProps {
  message: Message;
  onClose: () => void;
  targetLanguageName: string;
}

export const GrammarFeedbackModal: React.FC<GrammarFeedbackModalProps> = ({
  message,
  onClose,
  targetLanguageName
}) => {
  const correction = message.grammarCorrection;

  if (!correction) return null;

  const handleSaveVocabulary = async (term: string, translation: string) => {
    try {
      await vocabularyStore.addWord({
        word: term,
        translation,
        language: targetLanguageName,
        contextSentence: message.text,
        mastery: 1
      });
      alert(`Terme "${term}" enregistré dans votre carnet de vocabulaire !`);
    } catch (err: any) {
      console.error('Failed to save vocabulary', err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">Analyse Grammaticale</h3>
              <p className="text-xs text-slate-400">Tuteur IA personnel en {targetLanguageName}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Accuracy Score Banner */}
          <div className="flex items-center justify-between bg-slate-950/70 border border-slate-800 rounded-2xl p-4">
            <div>
              <span className="text-xs text-slate-400 block mb-0.5">Score de précision</span>
              <span className="text-2xl font-black text-white">{correction.score}%</span>
            </div>

            <div
              className={`px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1.5 border ${
                correction.hasError
                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                  : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
              }`}
            >
              {correction.hasError ? (
                <>
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Ajustements suggérés</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Grammaire impeccable</span>
                </>
              )}
            </div>
          </div>

          {/* Original vs Corrected Text */}
          <div className="space-y-3">
            <div className="bg-slate-950/40 border border-slate-800/80 rounded-xl p-3.5">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                Votre phrase originale
              </span>
              <p className="text-sm text-slate-300 italic">"{correction.originalText}"</p>
            </div>

            {correction.correctedText && (
              <div className="bg-emerald-950/20 border border-emerald-500/20 rounded-xl p-3.5">
                <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider block mb-1">
                  Version optimale corrigée
                </span>
                <p className="text-sm font-medium text-emerald-200">"{correction.correctedText}"</p>
              </div>
            )}
          </div>

          {/* Detailed Explanations */}
          {correction.explanations && correction.explanations.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Lightbulb className="w-4 h-4 text-amber-400" />
                Explications & Règles de syntaxe
              </h4>

              <div className="space-y-2.5">
                {correction.explanations.map((exp, idx) => (
                  <div key={idx} className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 text-xs space-y-1.5">
                    <div className="flex items-center gap-2 text-slate-300">
                      <span className="line-through text-red-400 font-mono">{exp.mistake}</span>
                      <span className="text-slate-500">➔</span>
                      <span className="text-emerald-400 font-semibold font-mono">{exp.correction}</span>
                    </div>
                    <p className="text-slate-400 leading-relaxed">{exp.reason}</p>
                    {exp.rule && (
                      <div className="text-[11px] text-indigo-300 bg-indigo-500/10 px-2.5 py-1 rounded-md mt-1">
                        💡 Règle : {exp.rule}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Improved Alternative */}
          {correction.improvedAlternative && (
            <div className="bg-indigo-950/20 border border-indigo-500/20 rounded-xl p-3.5">
              <span className="text-[11px] font-semibold text-indigo-400 uppercase tracking-wider block mb-1">
                Expression plus naturelle (Niveau natif)
              </span>
              <p className="text-sm text-indigo-200">{correction.improvedAlternative}</p>
            </div>
          )}

          {/* Vocabulary items to save */}
          {correction.keyVocabulary && correction.keyVocabulary.length > 0 && (
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Vocabulaire clé identifié
              </h4>
              <div className="flex flex-wrap gap-2">
                {correction.keyVocabulary.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSaveVocabulary(item.term, item.translation)}
                    className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-750 border border-slate-700 text-xs px-2.5 py-1.5 rounded-lg transition-colors group text-left"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5 text-indigo-400 group-hover:scale-110 transition-transform" />
                    <span className="text-slate-200 font-medium">{item.term}</span>
                    <span className="text-slate-400 text-[11px]">({item.translation})</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-950 p-4 border-t border-slate-800 text-right">
          <button
            onClick={onClose}
            className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium text-xs px-5 py-2.5 rounded-xl shadow-md"
          >
            Continuer la pratique
          </button>
        </div>
      </div>
    </div>
  );
};
