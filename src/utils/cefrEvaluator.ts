import type { QuizQuestion, QuizResult, CEFRLevel } from '../types';

export function evaluateQuizScore(questions: QuizQuestion[], userAnswers: Record<number, number>): QuizResult {
  let correctCount = 0;
  const categoryStats = {
    grammar: { correct: 0, total: 0 },
    vocabulary: { correct: 0, total: 0 },
    comprehension: { correct: 0, total: 0 }
  };

  questions.forEach((q) => {
    const isCorrect = userAnswers[q.id] === q.correctAnswer;
    if (isCorrect) correctCount++;

    if (categoryStats[q.category]) {
      categoryStats[q.category].total++;
      if (isCorrect) categoryStats[q.category].correct++;
    }
  });

  const total = questions.length;
  const percentage = Math.round((correctCount / total) * 100);

  // Evaluate CEFR level based on percentage threshold & highest level unlocked
  let evaluatedLevel: CEFRLevel = 'A1';
  let recommendation = 'Niveau Débutant (A1) : Nous recommandons de pratiquer des scénarios du quotidien comme la salutation et les commandes simples.';

  if (percentage >= 90) {
    evaluatedLevel = 'C2';
    recommendation = 'Niveau Maîtrise (C2) : Vous possédez une excellente aisance ! Entraînez-vous sur les négociations et débats complexes.';
  } else if (percentage >= 78) {
    evaluatedLevel = 'C1';
    recommendation = 'Niveau Autonome (C1) : Très bon niveau de précision. Concentrez-vous sur le registre professionnel et les nuances.';
  } else if (percentage >= 65) {
    evaluatedLevel = 'B2';
    recommendation = 'Niveau Avancé (B2) : Vous êtes capable d\'échanger avec aisance. Privilégiez les entretiens et discussions d\'affaires.';
  } else if (percentage >= 48) {
    evaluatedLevel = 'B1';
    recommendation = 'Niveau Intermédiaire (B1) : Bonnes bases. Pratiquez des conversations variées (hôtel, transports, sorties).';
  } else if (percentage >= 30) {
    evaluatedLevel = 'A2';
    recommendation = 'Niveau Élémentaire (A2) : Vos bases se consolident. Réalisez des scénarios simples au restaurant ou dans les magasins.';
  }

  const calcCatPct = (cat: { correct: number; total: number }) => 
    cat.total > 0 ? Math.round((cat.correct / cat.total) * 100) : 100;

  return {
    score: correctCount,
    totalQuestions: total,
    percentage,
    evaluatedLevel,
    recommendation,
    categoryBreakdown: {
      grammar: calcCatPct(categoryStats.grammar),
      vocabulary: calcCatPct(categoryStats.vocabulary),
      comprehension: calcCatPct(categoryStats.comprehension)
    }
  };
}
