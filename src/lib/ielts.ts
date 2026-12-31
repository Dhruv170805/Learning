export type IeltsSpeakingPart = 'part1' | 'part2' | 'part3';
export type IeltsWritingTask = 'task1' | 'task2';

export interface IeltsPromptItem {
  id: string;
  label: string;
  prompt: string;
  followUp?: string[];
  prepSeconds?: number;
  targetSeconds?: number;
}

export interface IeltsWritingPrompt {
  id: string;
  task: IeltsWritingTask;
  title: string;
  prompt: string;
  minWords: number;
  recommendedMinutes: number;
}

/**
 * Original IELTS-style prompts (no third-party copyrighted exam content).
 */
export const IELTS_SPEAKING_PROMPTS: Record<IeltsSpeakingPart, IeltsPromptItem[]> = {
  part1: [
    {
      id: 'p1-daily',
      label: 'Part 1 • Daily Routine',
      prompt: 'What part of your daily routine do you enjoy the most, and why?',
      targetSeconds: 45,
    },
    {
      id: 'p1-learning',
      label: 'Part 1 • Learning Languages',
      prompt: 'Do you think it is better to learn a language alone or in a group?',
      targetSeconds: 45,
    },
    {
      id: 'p1-tech',
      label: 'Part 1 • Technology',
      prompt: 'How has technology changed the way you read or take notes?',
      targetSeconds: 45,
    },
  ],
  part2: [
    {
      id: 'p2-skill',
      label: 'Part 2 • Cue Card (Skill)',
      prompt: 'Describe a useful skill you learned outside school or work.',
      followUp: [
        'What the skill is',
        'How and why you decided to learn it',
        'How often you use it today',
        'And explain why it is important to you',
      ],
      prepSeconds: 60,
      targetSeconds: 120,
    },
    {
      id: 'p2-place',
      label: 'Part 2 • Cue Card (Quiet Place)',
      prompt: 'Describe a quiet place where you like to think, read, or work.',
      followUp: [
        'Where this place is',
        'How often you go there',
        'What you usually do there',
        'And explain why you find it peaceful',
      ],
      prepSeconds: 60,
      targetSeconds: 120,
    },
    {
      id: 'p2-decision',
      label: 'Part 2 • Cue Card (Decision)',
      prompt: 'Describe an important decision that changed your daily habits.',
      followUp: [
        'What the decision was',
        'When you made it',
        'What challenges you faced at first',
        'And explain how it improved your life',
      ],
      prepSeconds: 60,
      targetSeconds: 120,
    },
  ],
  part3: [
    {
      id: 'p3-communication',
      label: 'Part 3 • Discussion',
      prompt: 'Why do some people find it harder to express complex ideas clearly in a second language?',
      targetSeconds: 60,
    },
    {
      id: 'p3-reading',
      label: 'Part 3 • Discussion',
      prompt: 'How might artificial intelligence affect the way students practice writing in the next decade?',
      targetSeconds: 60,
    },
    {
      id: 'p3-habits',
      label: 'Part 3 • Discussion',
      prompt: 'Do you think short daily study sessions are more effective than long weekend classes?',
      targetSeconds: 60,
    },
  ],
};

export const IELTS_WRITING_PROMPTS: IeltsWritingPrompt[] = [
  {
    id: 'w1-summary',
    task: 'task1',
    title: 'Task 1 • Process Summary (Original)',
    prompt:
      'Summarize the main stages of building a daily language habit: planning a fixed time block, practicing active speaking aloud, reviewing spaced-repetition vocabulary, and writing a short daily reflection. Write at least 150 words in a clear, formal tone.',
    minWords: 150,
    recommendedMinutes: 20,
  },
  {
    id: 'w1-compare',
    task: 'task1',
    title: 'Task 1 • Comparative Report (Original)',
    prompt:
      'Compare two ways people study foreign languages today: mobile apps used for 15 minutes daily versus traditional classroom courses held twice a week. Highlight the key strengths and limitations of each method. Write at least 150 words.',
    minWords: 150,
    recommendedMinutes: 20,
  },
  {
    id: 'w2-consistency',
    task: 'task2',
    title: 'Task 2 • Opinion Essay',
    prompt:
      'Some people believe speaking slowly and clearly is more important than having an extensive vocabulary. To what extent do you agree or disagree? Give reasons and examples from your experience. Write at least 250 words.',
    minWords: 250,
    recommendedMinutes: 40,
  },
  {
    id: 'w2-multilingual',
    task: 'task2',
    title: 'Task 2 • Discussion Essay',
    prompt:
      'In an increasingly connected world, some argue everyone should focus on one global language, while others believe learning multiple languages brings greater cognitive and cultural benefits. Discuss both views and give your own opinion. Write at least 250 words.',
    minWords: 250,
    recommendedMinutes: 40,
  },
];

const FILLER_WORDS = ['um', 'uh', 'er', 'ah', 'like', 'actually', 'basically', 'literally'];

export function countWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).length;
}

export function countFillerWords(text: string): number {
  const lower = text.toLowerCase();
  if (!lower.trim()) return 0;
  let total = 0;
  for (const filler of FILLER_WORDS) {
    const matches = lower.match(new RegExp(`\\b${filler}\\b`, 'g'));
    if (matches) total += matches.length;
  }
  return total;
}

export function estimateWpm(wordCount: number, durationSec: number): number {
  if (wordCount <= 0 || durationSec <= 0) return 0;
  return Math.round((wordCount / durationSec) * 60);
}

export function evaluateWritingTarget(wordCount: number, minWords: number) {
  const remaining = Math.max(0, minWords - wordCount);
  const progressPct = Math.min(100, Math.round((wordCount / Math.max(1, minWords)) * 100));
  return {
    met: wordCount >= minWords,
    remaining,
    progressPct,
  };
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface IeltsPassageTest {
  id: string;
  title: string;
  passage: string;
  questions: QuizQuestion[];
}

export const IELTS_READING_TESTS: IeltsPassageTest[] = [
  {
    id: 'read-1',
    title: 'Reading 1 • The Power of Slow Speaking',
    passage:
      'Many language learners assume that fluency means speaking as quickly as possible. However, communication researchers observe that listeners actually prefer moderate pacing with intentional pauses between clauses. Pausing for half a second after a main idea gives both the speaker time to select accurate vocabulary and the listener time to absorb the message. Over time, speakers who deliberately slow down by roughly fifteen percent report fewer filler words and greater confidence during interviews and presentations.',
    questions: [
      {
        id: 'r1-q1',
        question: 'What common assumption do many language learners make?',
        options: [
          'Grammar rules are unnecessary for speaking',
          'Fluency means speaking as quickly as possible',
          'Listening is harder than reading',
          'Pauses confuse most listeners',
        ],
        correctIndex: 1,
        explanation: 'The first sentence states learners often assume fluency equals maximum speed.',
      },
      {
        id: 'r1-q2',
        question: 'What is a key benefit of pausing after a main idea?',
        options: [
          'It ends the conversation faster',
          'It hides pronunciation errors completely',
          'It helps both the speaker choose words and the listener absorb the message',
          'It eliminates the need to practice vocabulary',
        ],
        correctIndex: 2,
        explanation: 'Pauses help speakers select accurate words and listeners process the idea.',
      },
      {
        id: 'r1-q3',
        question: 'By roughly what amount do speakers in the passage slow down?',
        options: ['5%', '15%', '40%', '50%'],
        correctIndex: 1,
        explanation: 'The final sentence mentions slowing down by roughly fifteen percent.',
      },
    ],
  },
  {
    id: 'read-2',
    title: 'Reading 2 • Thinking Directly in a Second Language',
    passage:
      'Mental translation creates a noticeable delay in everyday conversation because the brain must map a concept to the native language first, then convert that phrase into the target language. Direct association bypasses this extra step by linking objects, feelings, and actions immediately to their target-language sounds. Practicing brief inner narration—quietly describing simple tasks such as preparing breakfast or planning an evening walk—builds this reflex far more effectively than memorizing isolated translation tables.',
    questions: [
      {
        id: 'r2-q1',
        question: 'Why does mental translation cause a delay?',
        options: [
          'It adds an extra step through the native language',
          'It requires reading out loud',
          'It uses too much phone battery',
          'It prevents people from hearing accents',
        ],
        correctIndex: 0,
        explanation: 'Mapping through the native language before converting adds an extra processing step.',
      },
      {
        id: 'r2-q2',
        question: 'Which habit does the passage recommend over isolated translation tables?',
        options: [
          'Watching silent films',
          'Writing only once a month',
          'Practicing brief inner narration of daily tasks',
          'Avoiding speaking until reaching C1 level',
        ],
        correctIndex: 2,
        explanation: 'Inner narration of simple routine tasks builds direct association.',
      },
    ],
  },
];

export const IELTS_LISTENING_TESTS: IeltsPassageTest[] = [
  {
    id: 'listen-1',
    title: 'Listening 1 • Study Group Schedule',
    passage:
      'Good morning everyone. Just a quick reminder that our weekly speaking practice session has moved from Tuesday evening to Thursday at six thirty in the quiet room on the second floor. Please bring one short news article you read this week so we can discuss the main idea for ten minutes each. We will finish promptly at seven forty-five.',
    questions: [
      {
        id: 'l1-q1',
        question: 'When will the speaking practice session take place now?',
        options: [
          'Tuesday evening',
          'Thursday at 6:30',
          'Friday morning at 8:00',
          'Thursday at 7:45',
        ],
        correctIndex: 1,
        explanation: 'It moved from Tuesday evening to Thursday at six thirty.',
      },
      {
        id: 'l1-q2',
        question: 'What should participants bring with them?',
        options: [
          'A printed dictionary',
          'Two essays from last month',
          'One short news article read this week',
          'A laptop charger',
        ],
        correctIndex: 2,
        explanation: 'The speaker asks everyone to bring one short news article.',
      },
      {
        id: 'l1-q3',
        question: 'Where is the session held?',
        options: [
          'Main lobby',
          'Third floor café',
          'Quiet room on the second floor',
          'Online video call',
        ],
        correctIndex: 2,
        explanation: 'It is in the quiet room on the second floor.',
      },
    ],
  },
  {
    id: 'listen-2',
    title: 'Listening 2 • Library Membership Update',
    passage:
      'Welcome to the City Language Library. Starting next Monday, members can borrow up to four audio books for three weeks instead of two weeks. If you need extra time, you can renew your items once through the mobile app before the due date. Remember that quiet study desks on the ground floor do not require a reservation.',
    questions: [
      {
        id: 'l2-q1',
        question: 'How long can members now borrow audio books?',
        options: ['One week', 'Two weeks', 'Three weeks', 'One month'],
        correctIndex: 2,
        explanation: 'Loan duration increased from two weeks to three weeks.',
      },
      {
        id: 'l2-q2',
        question: 'How can members renew their borrowed items?',
        options: [
          'By mailing a postcard',
          'Once through the mobile app before the due date',
          'Only in person at the desk',
          'Renewals are not allowed',
        ],
        correctIndex: 1,
        explanation: 'Items can be renewed once via the mobile app before the due date.',
      },
    ],
  },
];

export function scoreQuiz(questions: QuizQuestion[], answers: Record<string, number>) {
  let correct = 0;
  for (const q of questions) {
    if (answers[q.id] === q.correctIndex) correct += 1;
  }
  const total = questions.length;
  const pct = total > 0 ? Math.round((correct / total) * 100) : 0;
  return { correct, total, pct };
}

/**
 * Estimates an unofficial practice band equivalent (4.0–9.0) from percentage accuracy.
 * Practice estimate only — not an official IELTS result.
 */
export function estimatePracticeBand(pct: number): number {
  const clamped = Math.max(0, Math.min(100, pct));
  if (clamped >= 95) return 9.0;
  if (clamped >= 88) return 8.5;
  if (clamped >= 80) return 8.0;
  if (clamped >= 73) return 7.5;
  if (clamped >= 65) return 7.0;
  if (clamped >= 58) return 6.5;
  if (clamped >= 50) return 6.0;
  if (clamped >= 40) return 5.5;
  if (clamped >= 30) return 5.0;
  if (clamped >= 20) return 4.5;
  return 4.0;
}
