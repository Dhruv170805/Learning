export interface ProgressSnapshot {
  totalMinutes: number;
  streakDays: number;
  totalSpeaks: number;
  totalJournals: number;
  masteredCards: number;
  totalBridges: number;
}

export interface MilestoneItem {
  id: string;
  title: string;
  reward: string;
  targetLabel: string;
  current: number;
  target: number;
  unlocked: boolean;
}

export interface CertificateTier {
  id: string;
  title: string;
  levelLabel: string;
  requirement: string;
  unlocked: boolean;
  progressPct: number;
}

export function evaluateMilestones(s: ProgressSnapshot): MilestoneItem[] {
  return [
    {
      id: 'first-voice',
      title: 'First Voice',
      reward: 'Clarity Starter Badge',
      targetLabel: '1 speaking session',
      current: Math.min(s.totalSpeaks, 1),
      target: 1,
      unlocked: s.totalSpeaks >= 1,
    },
    {
      id: 'writer-10',
      title: 'Daily Scribe',
      reward: '10-Journal Ribbon',
      targetLabel: '10 journal entries',
      current: Math.min(s.totalJournals, 10),
      target: 10,
      unlocked: s.totalJournals >= 10,
    },
    {
      id: 'thought-10',
      title: 'Direct Thinker',
      reward: 'No-Translate Seal',
      targetLabel: '10 mastered cards',
      current: Math.min(s.masteredCards, 10),
      target: 10,
      unlocked: s.masteredCards >= 10,
    },
    {
      id: 'streak-7',
      title: '7-Day Cadence',
      reward: 'Weekly Consistency Crest',
      targetLabel: '7-day streak',
      current: Math.min(s.streakDays, 7),
      target: 7,
      unlocked: s.streakDays >= 7,
    },
    {
      id: 'bridge-5',
      title: 'Trilingual Switcher',
      reward: 'EN · FR · DE Bridge Mark',
      targetLabel: '5 trilingual bridges',
      current: Math.min(s.totalBridges, 5),
      target: 5,
      unlocked: s.totalBridges >= 5,
    },
    {
      id: 'hours-10',
      title: '10-Hour Studio',
      reward: 'Mastery Laurel',
      targetLabel: '600 total minutes',
      current: Math.min(s.totalMinutes, 600),
      target: 600,
      unlocked: s.totalMinutes >= 600,
    },
  ];
}

export function evaluateCertificates(s: ProgressSnapshot): CertificateTier[] {
  const outputCount = s.totalSpeaks + s.totalJournals;
  return [
    {
      id: 'foundation',
      title: 'Certificate of Foundation & Daily Rhythm',
      levelLabel: 'A1–A2 Foundation',
      requirement: '60 minutes practiced & 3 speaking/writing outputs',
      unlocked: s.totalMinutes >= 60 && outputCount >= 3,
      progressPct: Math.min(
        100,
        Math.round(((Math.min(s.totalMinutes, 60) / 60 + Math.min(outputCount, 3) / 3) / 2) * 100)
      ),
    },
    {
      id: 'fluency',
      title: 'Certificate of Speaking Clarity & Thought Fluency',
      levelLabel: 'B1–B2 Fluency',
      requirement: '300 minutes practiced & 15 speaking/writing outputs',
      unlocked: s.totalMinutes >= 300 && outputCount >= 15,
      progressPct: Math.min(
        100,
        Math.round(((Math.min(s.totalMinutes, 300) / 300 + Math.min(outputCount, 15) / 15) / 2) * 100)
      ),
    },
    {
      id: 'mastery',
      title: 'Certificate of Trilingual Mastery (EN · FR · DE)',
      levelLabel: 'C1 Mastery',
      requirement: '600 minutes practiced & 30 speaking/writing outputs',
      unlocked: s.totalMinutes >= 600 && outputCount >= 30,
      progressPct: Math.min(
        100,
        Math.round(((Math.min(s.totalMinutes, 600) / 600 + Math.min(outputCount, 30) / 30) / 2) * 100)
      ),
    },
  ];
}
