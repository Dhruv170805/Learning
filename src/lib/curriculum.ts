import type { Language } from './schemas';

export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';

export interface LessonLine {
  target: string;
  subtitle: string;
  clarityTip: string;
}

export interface CurriculumLesson {
  id: string;
  lang: Language;
  level: CefrLevel;
  title: string;
  focus: string;
  lines: LessonLine[];
}

export const LEVEL_LABELS: Record<CefrLevel, string> = {
  A1: 'A1 • Basic',
  A2: 'A2 • Elementary',
  B1: 'B1 • Intermediate',
  B2: 'B2 • Upper-Int',
  C1: 'C1 • Advanced',
};

export const CURRICULUM: CurriculumLesson[] = [
  // ENGLISH (A1 -> C1)
  {
    id: 'en-a1-1',
    lang: 'en',
    level: 'A1',
    title: 'Clear Daily Introductions & Pacing',
    focus: 'Final consonants (-t, -d, -s) and calm 15% slower pacing.',
    lines: [
      {
        target: 'Good morning. I am starting my day with a calm mind.',
        subtitle: 'Simple present continuous for what is happening right now.',
        clarityTip: 'Crisp "d" in "Good" and "mind"; clear "t" in "starting".',
      },
      {
        target: 'I work on my goals for twenty minutes every morning.',
        subtitle: 'Habitual routine using simple present tense.',
        clarityTip: 'Pronounce "twen-ty" clearly; do not drop the "-s" in "minutes".',
      },
      {
        target: 'Could you please speak a little slower?',
        subtitle: 'Polite everyday request for clarity.',
        clarityTip: 'Smooth link between "Could_you" and crisp "r" in "slower".',
      },
    ],
  },
  {
    id: 'en-a2-1',
    lang: 'en',
    level: 'A2',
    title: 'Describing Your Day & Decisions',
    focus: 'Past simple vs. present perfect and natural connectors.',
    lines: [
      {
        target: 'Earlier today, I finished my main task before lunch.',
        subtitle: 'Completed past action with a specific time marker.',
        clarityTip: 'Clear "-ed" ending (/t/ sound) on "finished".',
      },
      {
        target: 'I have noticed that speaking slowly makes me sound more confident.',
        subtitle: 'Present perfect for a recent ongoing realization.',
        clarityTip: 'Stress "NO-ticed" and "CON-fi-dent".',
      },
      {
        target: 'After that, I decided to take a short walk outside.',
        subtitle: 'Sequencing events smoothly with "After that".',
        clarityTip: 'Clear "d" in "decided"; avoid rushing "short walk".',
      },
    ],
  },
  {
    id: 'en-b1-1',
    lang: 'en',
    level: 'B1',
    title: 'Thinking Out Loud & Phrasal Verbs',
    focus: 'Natural conversational phrasing without textbook stiffness.',
    lines: [
      {
        target: 'I used to translate in my head, which slowed me down.',
        subtitle: 'Past habit ("used to") + relative clause ("which...").',
        clarityTip: 'Pronounce "used to" as "yoo-stuh" smoothly.',
      },
      {
        target: 'Now I try to figure out how to say things using simpler words.',
        subtitle: 'Phrasal verb "figure out" = understand or solve.',
        clarityTip: 'Link "figure_out" cleanly.',
      },
      {
        target: 'Even if I forget a word, I can still get my point across.',
        subtitle: 'Phrasal verb "get across" = communicate clearly.',
        clarityTip: 'Crisp "t" in "point" before "across".',
      },
    ],
  },
  {
    id: 'en-b2-1',
    lang: 'en',
    level: 'B2',
    title: 'Expressing Nuanced Opinions',
    focus: 'Framing arguments clearly and calmly.',
    lines: [
      {
        target: 'From my perspective, consistency matters far more than intensity.',
        subtitle: 'Polite framing ("From my perspective") + emphasis ("far more").',
        clarityTip: 'Pause briefly after "perspective".',
      },
      {
        target: 'On the one hand, fast progress feels exciting; on the other hand, steady habits last.',
        subtitle: 'Balanced contrast structure.',
        clarityTip: 'Keep even rhythm across both clauses.',
      },
    ],
  },
  {
    id: 'en-c1-1',
    lang: 'en',
    level: 'C1',
    title: 'Executive Clarity & Persuasion',
    focus: 'Concise, high-impact phrasing with zero filler words.',
    lines: [
      {
        target: 'The crux of the issue is not a lack of effort, but a lack of structure.',
        subtitle: '"The crux of the issue" = the central point.',
        clarityTip: 'Strong downward intonation on "effort" and "structure".',
      },
      {
        target: 'Were we to simplify the process, everyone would adopt it effortlessly.',
        subtitle: 'Inverted conditional ("Were we to...") for polished style.',
        clarityTip: 'Crisp articulation on "ef-fort-less-ly".',
      },
    ],
  },

  // FRENCH (A1 -> C1)
  {
    id: 'fr-a1-1',
    lang: 'fr',
    level: 'A1',
    title: 'Salutations & Rhythm Basics',
    focus: 'Even syllable stress, silent final consonants, and nasal vowels.',
    lines: [
      {
        target: 'Bonjour, je m’appelle… et j’apprends le français chaque jour.',
        subtitle: 'Hello, my name is… and I learn French every day.',
        clarityTip: 'Silent "-s" in "français"; nasal "an" in "apprends".',
      },
      {
        target: 'Je prends un café le matin avant de travailler.',
        subtitle: 'I have a coffee in the morning before working.',
        clarityTip: 'Silent "-ds" in "prends"; clean nasal "in" in "matin".',
      },
      {
        target: 'Pouvez-vous parler un peu plus lentement, s’il vous plaît ?',
        subtitle: 'Could you speak a little more slowly, please?',
        clarityTip: 'Distinct "u" in "plus" (lips rounded) vs "ou" in "vous".',
      },
    ],
  },
  {
    id: 'fr-a2-1',
    lang: 'fr',
    level: 'A2',
    title: 'Passé Composé & Daily Stories',
    focus: 'Talking about what you did yesterday or earlier today.',
    lines: [
      {
        target: 'Ce matin, j’ai écouté un podcast en français pendant dix minutes.',
        subtitle: 'This morning, I listened to a French podcast for ten minutes.',
        clarityTip: 'Smooth liaison: "j’ai_écouté"; "dix" sounds like "dee" before consonant.',
      },
      {
        target: 'Ensuite, je suis allé marcher pour prendre l’air.',
        subtitle: 'Then, I went for a walk to get some fresh air.',
        clarityTip: '"suis_allé" links with a soft /z/ sound.',
      },
    ],
  },
  {
    id: 'fr-b1-1',
    lang: 'fr',
    level: 'B1',
    title: 'Thinking Directly & Connectors',
    focus: 'Linking ideas with "parce que", "cependant", and "en fait".',
    lines: [
      {
        target: 'En fait, je préfère penser directement en français sans traduire.',
        subtitle: 'Actually, I prefer thinking directly in French without translating.',
        clarityTip: 'Pronounce the final "t" in "En fait" for emphasis.',
      },
      {
        target: 'Même si je fais des erreurs, je continue à parler calmement.',
        subtitle: 'Even if I make mistakes, I keep speaking calmly.',
        clarityTip: 'Liaison in "des_erreurs" (/z/).',
      },
    ],
  },
  {
    id: 'fr-b2-1',
    lang: 'fr',
    level: 'B2',
    title: 'Subjunctive & Nuanced Opinions',
    focus: 'Natural opinion structures ("Il faut que", "Bien que").',
    lines: [
      {
        target: 'Il est essentiel que je pratique un peu chaque jour.',
        subtitle: 'It is essential that I practice a little every day.',
        clarityTip: 'Smooth flow across "Il est_essentiel".',
      },
      {
        target: 'À mon avis, la clarté est plus importante que la vitesse.',
        subtitle: 'In my opinion, clarity is more important than speed.',
        clarityTip: 'Crisp "t" in "clarté" and "vitesse".',
      },
    ],
  },
  {
    id: 'fr-c1-1',
    lang: 'fr',
    level: 'C1',
    title: 'Precision & Idiomatic Flow',
    focus: 'Refined connectors ("Force est de constater", "Autrement dit").',
    lines: [
      {
        target: 'Autrement dit, la régularité finit toujours par payer.',
        subtitle: 'In other words, consistency always pays off in the end.',
        clarityTip: 'Clean French "r" in "régularité" and "toujours".',
      },
    ],
  },

  // GERMAN (A1 -> C1)
  {
    id: 'de-a1-1',
    lang: 'de',
    level: 'A1',
    title: 'V2 Word Order & Crisp Pronunciation',
    focus: 'The conjugated verb always sits in position 2 in main clauses.',
    lines: [
      {
        target: 'Guten Abend. Ich lerne jeden Tag zwanzig Minuten Deutsch.',
        subtitle: 'Good evening. I learn German for twenty minutes every day.',
        clarityTip: 'Crisp "ts" sound for "z" in "zwanzig"; soft "ch" in "Ich".',
      },
      {
        target: 'Auf dem Tisch liegt mein Notizbuch.',
        subtitle: 'On the table lies my notebook. (Verb "liegt" stays in position 2!)',
        clarityTip: 'Long "ie" in "liegt"; crisp "t" at the end.',
      },
      {
        target: 'Können Sie bitte etwas langsamer sprechen?',
        subtitle: 'Could you please speak a little slower?',
        clarityTip: 'Round your lips for "ö" in "Können".',
      },
    ],
  },
  {
    id: 'de-a2-1',
    lang: 'de',
    level: 'A2',
    title: 'Perfekt Tense & Dative Basics',
    focus: 'Talking about past actions with "haben/sein" + participle at the end.',
    lines: [
      {
        target: 'Heute Morgen habe ich einen kurzen Text auf Deutsch geschrieben.',
        subtitle: 'This morning I wrote a short text in German.',
        clarityTip: '"habe" in position 2, "geschrieben" at the very end.',
      },
      {
        target: 'Danach bin ich mit einem Freund spazieren gegangen.',
        subtitle: 'After that I went for a walk with a friend.',
        clarityTip: '"mit einem Freund" uses Dative case ("einem").',
      },
    ],
  },
  {
    id: 'de-b1-1',
    lang: 'de',
    level: 'B1',
    title: 'Subordinate Clauses (weil / obwohl)',
    focus: 'Subordinating conjunctions send the conjugated verb to the end.',
    lines: [
      {
        target: 'Ich spreche langsamer, weil man mich dann besser versteht.',
        subtitle: 'I speak slower because people understand me better then.',
        clarityTip: '"weil" pushes "versteht" to the end of the clause.',
      },
      {
        target: 'Obwohl Deutsch am Anfang schwer wirkt, wird es schnell logisch.',
        subtitle: 'Although German seems hard at first, it quickly becomes logical.',
        clarityTip: 'Long "o" in "Obwohl"; crisp "sch" in "schwer" and "schnell".',
      },
    ],
  },
  {
    id: 'de-b2-1',
    lang: 'de',
    level: 'B2',
    title: 'Structured Arguments & Konjunktiv II',
    focus: 'Polite hypotheticals and clear debate transitions.',
    lines: [
      {
        target: 'Meiner Meinung nach ist Klarheit wichtiger als perfektes Tempo.',
        subtitle: 'In my opinion, clarity is more important than perfect speed.',
        clarityTip: 'Back "ch" in "nach" vs soft "ch" in "wichtiger".',
      },
      {
        target: 'Ich würde es vorziehen, diesen Gedanken direkt auf Deutsch zu formulieren.',
        subtitle: 'I would prefer to formulate this thought directly in German.',
        clarityTip: 'Rounded "ü" in "würde".',
      },
    ],
  },
  {
    id: 'de-c1-1',
    lang: 'de',
    level: 'C1',
    title: 'Nuance & Nominal Style',
    focus: 'Precise academic/professional phrasing.',
    lines: [
      {
        target: 'Entscheidend ist nicht die Menge an Vokabeln, sondern deren aktive Anwendung.',
        subtitle: 'What matters is not the quantity of vocabulary, but its active use.',
        clarityTip: 'Clear pause at the comma before "sondern".',
      },
    ],
  },
];

export function buildMarkdownPack(lang: Language): string {
  const lessons = CURRICULUM.filter((l) => l.lang === lang);
  const header = `# Cadence Complete Curriculum (${lang.toUpperCase()}: A1 Basic -> C1 Advanced)\n\n`;
  return (
    header +
    lessons
      .map(
        (l) =>
          `## ${LEVEL_LABELS[l.level]} — ${l.title}\n*Focus:* ${l.focus}\n\n` +
          l.lines
            .map(
              (line, i) =>
                `${i + 1}. **${line.target}**\n   - Subtitle: ${line.subtitle}\n   - Clarity: ${line.clarityTip}`
            )
            .join('\n\n')
      )
      .join('\n\n---\n\n')
  );
}
