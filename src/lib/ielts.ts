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
