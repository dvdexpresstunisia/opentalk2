import React from 'react';
import type { PronunciationResult } from '../../types';
import { Award, Volume2, CheckCircle, AlertTriangle, XCircle, X } from 'lucide-react';

interface PronunciationFeedbackCardProps {
  result: PronunciationResult;
  onClose?: () => void;
}

export const PronunciationFeedbackCard: React.FC<PronunciationFeedbackCardProps> = ({
  result,
  onClose
}) => {
  const scoreColor =
    result.score >= 80
      ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30'
      : result.score >= 60
      ? 'text-amber-400 bg-amber-500/10 border-amber-500/30'
      : 'text-red-400 bg-red-500/10 border-red-500/30';

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 shadow-xl space-y-4 relative">
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-3 right-3 text-slate-400 hover:text-white p-1"
        >
          <X className="w-4 h-4" />
        </button>
      )}

      {/* Header score badge */}
      <div className="flex items-center gap-3">
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center border font-extrabold text-lg ${scoreColor}`}>
          {result.score}%
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h4 className="font-bold text-white text-sm">Score de Prononciation</h4>
            <span className={`px-2 py-0.5 text-[10px] font-bold rounded-md border uppercase ${scoreColor}`}>
              {result.accuracyGrade}
            </span>
          </div>
          <p className="text-xs text-slate-400">
            Analyse comparative de l'enregistrement vocal
          </p>
        </div>
      </div>

      {/* Word-by-Word Breakdown */}
      {result.wordAnalysis.length > 0 && (
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold text-slate-300 uppercase tracking-wider block">
            Analyse des mots prononcés :
          </span>
          <div className="flex flex-wrap gap-1.5 bg-slate-950 p-3 rounded-xl border border-slate-800">
            {result.wordAnalysis.map((w, idx) => (
              <span
                key={idx}
                className={`px-2 py-1 text-xs font-semibold rounded-lg border flex items-center gap-1 ${
                  w.isCorrect
                    ? 'bg-emerald-950/40 text-emerald-300 border-emerald-800/60'
                    : 'bg-red-950/40 text-red-300 border-red-800/60'
                }`}
                title={w.tip || undefined}
              >
                {w.isCorrect ? (
                  <CheckCircle className="w-3 h-3 text-emerald-400 shrink-0" />
                ) : (
                  <XCircle className="w-3 h-3 text-red-400 shrink-0" />
                )}
                <span>{w.word}</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Phonetic Tips */}
      {result.phoneticTips.length > 0 && (
        <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
          <span className="text-xs font-bold text-amber-400 flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Conseils Phonétiques</span>
          </span>
          {result.phoneticTips.map((tip, idx) => (
            <p key={idx} className="text-xs text-slate-300 leading-relaxed">
              • {tip}
            </p>
          ))}
        </div>
      )}
    </div>
  );
};
