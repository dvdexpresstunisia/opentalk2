import type { GrammarCorrection } from '../../types';

export class GrammarAnalyzer {
  /**
   * Analyzes a user message in the target language and produces structured
   * grammar feedback, error corrections, and vocabulary insights.
   */
  public async analyze(
    text: string,
    targetLanguageName: string = 'English',
    nativeLanguageName: string = 'French'
  ): Promise<GrammarCorrection> {
    if (!text || !text.trim()) {
      return this.emptyResult(text);
    }

    try {
      const response = await fetch('/api/grammar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: text.trim(),
          targetLanguageName,
          nativeLanguageName
        })
      });

      if (!response.ok) {
        throw new Error(`Grammar API responded with status ${response.status}`);
      }

      const data: GrammarCorrection = await response.json();
      return data;
    } catch (err) {
      console.warn('Grammar API endpoint unreachable. Falling back to local GrammarAnalyzer engine:', err);
      return this.analyzeLocally(text, targetLanguageName);
    }
  }

  /**
   * Intelligent offline rule-based fallback analyzer that inspects common grammar,
   * capitalization, punctuation, and vocabulary patterns locally.
   */
  public analyzeLocally(text: string, targetLanguageName: string): GrammarCorrection {
    const original = text.trim();
    const explanations: GrammarCorrection['explanations'] = [];
    let corrected = original;

    // 1. Spacing check (multiple spaces)
    if (/\s{2,}/.test(corrected)) {
      explanations.push({
        mistake: 'Espaces consécutifs multiples',
        correction: 'Espace unique',
        reason: 'Utilisez un seul espace entre les mots.',
        rule: 'Ponctuation & Formatage'
      });
      corrected = corrected.replace(/\s+/g, ' ');
    }

    // 2. Capitalization check (first letter lowercase)
    if (/^[a-z]/.test(corrected)) {
      const firstChar = corrected.charAt(0);
      const upperChar = firstChar.toUpperCase();
      explanations.push({
        mistake: `"${firstChar}" en début de phrase`,
        correction: `"${upperChar}"`,
        reason: 'Toute phrase doit commencer par une majuscule.',
        rule: 'Majuscule initiale'
      });
      corrected = upperChar + corrected.slice(1);
    }

    // 3. Ending punctuation check
    if (!/[.!?]$/.test(corrected)) {
      explanations.push({
        mistake: 'Ponctuation finale manquante',
        correction: corrected + '.',
        reason: 'Ajoutez un point (.), point d\'interrogation (?) ou d\'exclamation (!) à la fin.',
        rule: 'Ponctuation de fin de phrase'
      });
      corrected = corrected + '.';
    }

    // 4. Common English grammar mistakes (if target is English)
    if (targetLanguageName.toLowerCase().includes('anglais') || targetLanguageName.toLowerCase().includes('english')) {
      // "i " -> "I "
      if (/\bi\b/.test(corrected)) {
        explanations.push({
          mistake: '"i" en minuscule',
          correction: 'I',
          reason: 'Le pronom personnel sujet "I" prend toujours une majuscule en anglais.',
          rule: 'Pronoms sujets'
        });
        corrected = corrected.replace(/\bi\b/g, 'I');
      }

      // "a apple" -> "an apple"
      if (/\ba\s+[aeiouAEIOU]/i.test(corrected)) {
        const match = corrected.match(/\b(a)\s+([aeiouAEIOU]\w+)/i);
        if (match) {
          explanations.push({
            mistake: `${match[1]} ${match[2]}`,
            correction: `an ${match[2]}`,
            reason: 'Devant un mot commençant par une voyelle phonétique, utilisez "an" au lieu de "a".',
            rule: 'Articles indéfinis'
          });
          corrected = corrected.replace(/\ba\s+([aeiouAEIOU])/gi, 'an $1');
        }
      }

      // "you is" -> "you are"
      if (/\byou\s+is\b/i.test(corrected)) {
        explanations.push({
          mistake: 'you is',
          correction: 'you are',
          reason: 'Avec "you", le verbe être au présent se conjugue "are".',
          rule: 'Conjugaison être (To Be)'
        });
        corrected = corrected.replace(/\byou\s+is\b/gi, 'you are');
      }

      // "he go" / "she go" -> "he goes" / "she goes"
      if (/\b(he|she|it)\s+go\b/i.test(corrected)) {
        const match = corrected.match(/\b(he|she|it)\s+go\b/i);
        if (match) {
          explanations.push({
            mistake: `${match[1]} go`,
            correction: `${match[1]} goes`,
            reason: 'À la 3ème personne du singulier au présent simple, ajoutez "-es" au verbe "go".',
            rule: 'Présent simple 3e personne'
          });
          corrected = corrected.replace(/\b(he|she|it)\s+go\b/gi, '$1 goes');
        }
      }
    }

    const hasError = explanations.length > 0;
    const score = Math.max(50, 100 - explanations.length * 15);

    // Extract key vocabulary from corrected sentence
    const words = corrected.replace(/[^\w\s]/g, '').split(/\s+/).filter(w => w.length > 4);
    const keyVocab = Array.from(new Set(words)).slice(0, 2).map(w => ({
      term: w,
      translation: `Vocabulaire (${targetLanguageName})`
    }));

    return {
      originalText: original,
      correctedText: corrected,
      hasError,
      score,
      explanations,
      improvedAlternative: hasError
        ? `Alternative suggérée: "${corrected}"`
        : `Votre phrase "${original}" est très bien construite !`,
      keyVocabulary: keyVocab
    };
  }

  private emptyResult(text: string): GrammarCorrection {
    return {
      originalText: text,
      correctedText: text,
      hasError: false,
      score: 100,
      explanations: [],
      improvedAlternative: text,
      keyVocabulary: []
    };
  }
}

export const grammarAnalyzer = new GrammarAnalyzer();

export async function fetchGrammarFeedback(
  text: string,
  targetLanguageName: string,
  nativeLanguageName: string = 'French'
): Promise<GrammarCorrection> {
  return grammarAnalyzer.analyze(text, targetLanguageName, nativeLanguageName);
}
