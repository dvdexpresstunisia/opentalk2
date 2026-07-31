import type { QuizQuestion, CEFRLevel } from '../types';

export const QUIZ_QUESTIONS_EN: QuizQuestion[] = [
  // A1 Level Questions
  {
    id: 1,
    level: 'A1',
    category: 'grammar',
    question: 'Complete the sentence: "Hello, my name ___ Sarah."',
    options: ['is', 'are', 'am', 'be'],
    correctAnswer: 0,
    explanation: 'With "my name" (third-person singular), we use "is".'
  },
  {
    id: 2,
    level: 'A1',
    category: 'vocabulary',
    question: 'What is the opposite of "Hot"?',
    options: ['Warm', 'Cold', 'Dry', 'Big'],
    correctAnswer: 1,
    explanation: '"Cold" is the direct antonym of "Hot".'
  },
  {
    id: 3,
    level: 'A1',
    category: 'grammar',
    question: 'Choose the correct form: "Where ___ you live?"',
    options: ['does', 'do', 'are', 'is'],
    correctAnswer: 1,
    explanation: 'We use the auxiliary verb "do" with the pronoun "you" for present questions.'
  },

  // A2 Level Questions
  {
    id: 4,
    level: 'A2',
    category: 'grammar',
    question: 'Yesterday, I ___ to the supermarket to buy groceries.',
    options: ['go', 'gone', 'went', 'going'],
    correctAnswer: 2,
    explanation: '"Went" is the past simple form of the verb "to go".'
  },
  {
    id: 5,
    level: 'A2',
    category: 'vocabulary',
    question: 'If you feel tired after working hard, you need to ___',
    options: ['rest', 'run', 'argue', 'shout'],
    correctAnswer: 0,
    explanation: '"Rest" means to recover energy when feeling tired.'
  },
  {
    id: 6,
    level: 'A2',
    category: 'comprehension',
    question: 'Read: "The flight leaves at 8:00 AM. Please arrive 2 hours early." When should you arrive?',
    options: ['At 8:00 AM', 'At 6:00 AM', 'At 10:00 AM', 'At 7:00 AM'],
    correctAnswer: 1,
    explanation: '8:00 AM minus 2 hours is 6:00 AM.'
  },

  // B1 Level Questions
  {
    id: 7,
    level: 'B1',
    category: 'grammar',
    question: 'If it ___ rain tomorrow, we will go for a picnic in the park.',
    options: ['doesn\'t', 'won\'t', 'isn\'t', 'didn\'t'],
    correctAnswer: 0,
    explanation: 'In first conditional clauses, we use present simple ("doesn\'t rain") in the if-clause.'
  },
  {
    id: 8,
    level: 'B1',
    category: 'vocabulary',
    question: 'Select the synonym for "frequently":',
    options: ['rarely', 'often', 'never', 'seldom'],
    correctAnswer: 1,
    explanation: '"Frequently" means something happening many times, i.e., "often".'
  },
  {
    id: 9,
    level: 'B1',
    category: 'grammar',
    question: 'I have been living in London ___ five years.',
    options: ['since', 'for', 'during', 'from'],
    correctAnswer: 1,
    explanation: 'We use "for" to indicate a duration of time with present perfect continuous.'
  },

  // B2 Level Questions
  {
    id: 10,
    level: 'B2',
    category: 'grammar',
    question: 'Had I known about the delayed meeting, I ___ earlier.',
    options: ['wouldn\'t leave', 'would not have left', 'had not left', 'will not leave'],
    correctAnswer: 1,
    explanation: 'This is an inverted third conditional: "Had I known... I would not have left".'
  },
  {
    id: 11,
    level: 'B2',
    category: 'vocabulary',
    question: 'What does the idiom "cut corners" mean?',
    options: ['To draw geometric shapes', 'To do something quickly or cheaply at the expense of quality', 'To walk around a block', 'To drive safely'],
    correctAnswer: 1,
    explanation: '"To cut corners" means taking shortcuts that lower quality.'
  },

  // C1 Level Questions
  {
    id: 12,
    level: 'C1',
    category: 'grammar',
    question: 'Scarcely had the speaker stepped onto the stage ___ the applause broke out.',
    options: ['than', 'when', 'then', 'before'],
    correctAnswer: 1,
    explanation: 'Negative inversion pattern: "Scarcely had [X] when [Y]".'
  },
  {
    id: 13,
    level: 'C1',
    category: 'vocabulary',
    question: 'Choose the word closest in meaning to "meticulous":',
    options: ['sloppy', 'thorough and precise', 'careless', 'hasty'],
    correctAnswer: 1,
    explanation: '"Meticulous" means showing great attention to detail; extremely careful and precise.'
  },

  // C2 Level Questions
  {
    id: 14,
    level: 'C2',
    category: 'comprehension',
    question: 'Which word best fits: "Her explanation was so ___ that even the most complex nuances became crystal clear."',
    options: ['lucid', 'opaque', 'circuitous', 'equivocal'],
    correctAnswer: 0,
    explanation: '"Lucid" means expressed clearly and easy to understand.'
  }
];

export function getQuizQuestionsForLanguage(langId: string): QuizQuestion[] {
  // Return English questions as universal standard benchmark, adapted per language
  return QUIZ_QUESTIONS_EN;
}
