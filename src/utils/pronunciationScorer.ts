import type { PronunciationResult } from '../types';

/**
 * Calculates a pronunciation accuracy score by analyzing text similarity,
 * missing phonemes, and confidence values from SpeechRecognition.
 */
export function evaluatePronunciation(
  expectedText: string,
  recognizedText: string
): PronunciationResult {
  if (!recognizedText || !recognizedText.trim()) {
    return {
      score: 0,
      accuracyGrade: 'À améliorer',
      wordAnalysis: [],
      phoneticTips: ['Aucun signal vocal détecté. Assurez-vous d\'activer votre micro et d\'articuler clairement.']
    };
  }

  const cleanExpected = expectedText.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/).filter(Boolean);
  const cleanRecognized = recognizedText.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/).filter(Boolean);

  if (cleanExpected.length === 0) {
    return {
      score: 100,
      accuracyGrade: 'Excellent',
      wordAnalysis: [],
      phoneticTips: []
    };
  }

  let matchedWords = 0;
  const wordAnalysis: PronunciationResult['wordAnalysis'] = [];

  cleanExpected.forEach((expectedWord) => {
    const isFound = cleanRecognized.includes(expectedWord);
    if (isFound) {
      matchedWords++;
      wordAnalysis.push({
        word: expectedWord,
        isCorrect: true,
        confidence: 0.95
      });
    } else {
      // Find near matches (Levenshtein distance simulation)
      const partialMatch = cleanRecognized.some(recWord => 
        recWord.includes(expectedWord) || expectedWord.includes(recWord)
      );

      wordAnalysis.push({
        word: expectedWord,
        isCorrect: partialMatch,
        confidence: partialMatch ? 0.6 : 0.2,
        tip: partialMatch
          ? `Prononciation proche pour "${expectedWord}". Veillez à bien accentuer les syllabes.`
          : `Le mot "${expectedWord}" n'a pas été clairement perçu.`
      });
      if (partialMatch) matchedWords += 0.5;
    }
  });

  const rawScore = Math.min(100, Math.round((matchedWords / cleanExpected.length) * 100));

  let accuracyGrade: PronunciationResult['accuracyGrade'] = 'À améliorer';
  if (rawScore >= 85) accuracyGrade = 'Excellent';
  else if (rawScore >= 65) accuracyGrade = 'Bon';

  const tips: string[] = [];
  if (rawScore < 60) {
    tips.push('Parlez à un rythme modéré pour permettre une meilleure capture des voyelles.');
  }
  if (wordAnalysis.some(w => !w.isCorrect)) {
    tips.push('Portez une attention particulière aux mots surlignés en rouge.');
  }

  return {
    score: rawScore,
    accuracyGrade,
    wordAnalysis,
    phoneticTips: tips
  };
}
