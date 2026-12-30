import type { Language, Gender } from './schemas';

export interface SeedCard {
  lang: Language;
  conceptLabel: string;
  conceptCategory: string;
  targetPhrase: string;
  gender: Gender;
  clarityTip: string;
  exampleSentence: string;
}

export const STARTER_CARDS: SeedCard[] = [
  // English — Clarity, Thinking & Natural Conversation (8 cards)
  {
    lang: 'en',
    conceptLabel: 'Change your mind / reconsider',
    conceptCategory: 'thought',
    targetPhrase: 'On second thought, let us keep it simple.',
    gender: 'none',
    clarityTip: 'Link "second_thought" smoothly; crisp final -t on "thought".',
    exampleSentence: 'On second thought, I will speak slower so every word lands.',
  },
  {
    lang: 'en',
    conceptLabel: 'Summarize the main point',
    conceptCategory: 'speaking',
    targetPhrase: 'The bottom line is that consistency beats intensity.',
    gender: 'none',
    clarityTip: 'Stress "BOT-tom LINE" and "con-SIS-ten-cy".',
    exampleSentence: 'The bottom line is that twenty minutes daily builds real fluency.',
  },
  {
    lang: 'en',
    conceptLabel: 'Clarify what you mean',
    conceptCategory: 'clarity',
    targetPhrase: 'What I am trying to say is...',
    gender: 'none',
    clarityTip: 'Keep steady pacing; avoid rushing "trying to".',
    exampleSentence: 'What I am trying to say is that I prefer thinking directly in English.',
  },
  {
    lang: 'en',
    conceptLabel: 'Express a calm preference',
    conceptCategory: 'daily',
    targetPhrase: 'I would rather take my time and say it clearly.',
    gender: 'none',
    clarityTip: 'Crisp "d" in "would" and clear "-ly" in "clearly".',
    exampleSentence: 'I would rather pause for a second than rush my sentence.',
  },
  {
    lang: 'en',
    conceptLabel: 'Buy time naturally while thinking',
    conceptCategory: 'thought',
    targetPhrase: 'Let me put it this way...',
    gender: 'none',
    clarityTip: 'Smooth rhythm; short pause after "way".',
    exampleSentence: 'Let me put it this way: small daily steps always win.',
  },
  {
    lang: 'en',
    conceptLabel: 'Check if someone understood you',
    conceptCategory: 'clarity',
    targetPhrase: 'Does that make sense so far?',
    gender: 'none',
    clarityTip: 'Rising intonation at the end; crisp "-s" in "sense".',
    exampleSentence: 'I have covered the first part—does that make sense so far?',
  },
  {
    lang: 'en',
    conceptLabel: 'Describe solving a problem',
    conceptCategory: 'speaking',
    targetPhrase: 'I figured out a simpler approach.',
    gender: 'none',
    clarityTip: 'Link "figured_out" cleanly; crisp "-er" in "simpler".',
    exampleSentence: 'After testing twice, I figured out a simpler approach.',
  },
  {
    lang: 'en',
    conceptLabel: 'Transition to another point',
    conceptCategory: 'speaking',
    targetPhrase: 'On top of that, it saves time every morning.',
    gender: 'none',
    clarityTip: 'Link "top_of"; crisp "-t" in "that".',
    exampleSentence: 'On top of that, it helps me think faster.',
  },

  // French — Nasal vowels, liaisons, direct thought (8 cards)
  {
    lang: 'fr',
    conceptLabel: 'Morning coffee / daily start',
    conceptCategory: 'daily',
    targetPhrase: 'le café du matin',
    gender: 'le',
    clarityTip: 'Clean "le", crisp "t" in "matin" + nasal "in".',
    exampleSentence: 'Je bois le café du matin en silence.',
  },
  {
    lang: 'fr',
    conceptLabel: 'Decision / choice',
    conceptCategory: 'thought',
    targetPhrase: 'la décision',
    gender: 'la',
    clarityTip: 'Even syllable stress; nasal "-on" without pronouncing final n.',
    exampleSentence: 'J’ai pris la décision de penser en français.',
  },
  {
    lang: 'fr',
    conceptLabel: 'Explain calmly',
    conceptCategory: 'speaking',
    targetPhrase: 'Ce que je veux dire, c’est que...',
    gender: 'none',
    clarityTip: 'Distinct "u" in "veux" vs "ou"; smooth rhythm.',
    exampleSentence: 'Ce que je veux dire, c’est que je préfère parler lentement.',
  },
  {
    lang: 'fr',
    conceptLabel: 'Daily walk / fresh air',
    conceptCategory: 'daily',
    targetPhrase: 'la promenade',
    gender: 'la',
    clarityTip: 'Soft French "r" from the back of the throat; clear "-ade".',
    exampleSentence: 'Pendant la promenade, je décris ce que je vois.',
  },
  {
    lang: 'fr',
    conceptLabel: 'Buy time while thinking in French',
    conceptCategory: 'thought',
    targetPhrase: 'Disons que c’est plus simple comme ça.',
    gender: 'none',
    clarityTip: 'Nasal "on" in "Disons"; crisp "s" in "simple".',
    exampleSentence: 'Disons que je préfère les phrases courtes.',
  },
  {
    lang: 'fr',
    conceptLabel: 'Clarity over speed',
    conceptCategory: 'clarity',
    targetPhrase: 'la clarté',
    gender: 'la',
    clarityTip: 'Crisp "kl" start, bright "é" ending.',
    exampleSentence: 'La clarté est plus importante que la vitesse.',
  },
  {
    lang: 'fr',
    conceptLabel: 'In my opinion',
    conceptCategory: 'speaking',
    targetPhrase: 'À mon avis, il vaut mieux ralentir.',
    gender: 'none',
    clarityTip: 'Liaison in "mon_avis" (/n/).',
    exampleSentence: 'À mon avis, il vaut mieux ralentir pour être compris.',
  },
  {
    lang: 'fr',
    conceptLabel: 'Consistency / regularity',
    conceptCategory: 'thought',
    targetPhrase: 'la régularité',
    gender: 'la',
    clarityTip: 'Even rhythm across all 5 syllables.',
    exampleSentence: 'La régularité finit toujours par payer.',
  },

  // German — Articles, V2 word order, umlauts (8 cards)
  {
    lang: 'de',
    conceptLabel: 'Table / workspace',
    conceptCategory: 'daily',
    targetPhrase: 'der Schreibtisch',
    gender: 'der',
    clarityTip: 'Crisp "sh" for "sch", clear "r", short "i" in "Tisch".',
    exampleSentence: 'Auf dem Schreibtisch liegt mein Notizbuch.',
  },
  {
    lang: 'de',
    conceptLabel: 'Language / speaking',
    conceptCategory: 'speaking',
    targetPhrase: 'die Sprache',
    gender: 'die',
    clarityTip: 'Long "a" in "Spra-"; back "ch" after "a" (ach-Laut).',
    exampleSentence: 'Ich übe die Sprache jeden Abend zwanzig Minuten.',
  },
  {
    lang: 'de',
    conceptLabel: 'Conversation / talk',
    conceptCategory: 'speaking',
    targetPhrase: 'das Gespräch',
    gender: 'das',
    clarityTip: 'Rounded "ä"; soft "ch" at the end (ich-Laut).',
    exampleSentence: 'Das Gespräch war ruhig und sehr klar.',
  },
  {
    lang: 'de',
    conceptLabel: 'Think directly in German',
    conceptCategory: 'thought',
    targetPhrase: 'Ich möchte das direkt auf Deutsch sagen.',
    gender: 'none',
    clarityTip: 'Round lips for "ö" in "möchte"; verb sits in position 2.',
    exampleSentence: 'Ich möchte das direkt auf Deutsch sagen, ohne zu übersetzen.',
  },
  {
    lang: 'de',
    conceptLabel: 'Notebook',
    conceptCategory: 'daily',
    targetPhrase: 'das Notizbuch',
    gender: 'das',
    clarityTip: '"z" = "ts"; back "ch" after "u".',
    exampleSentence: 'Ich schreibe fünf Sätze in das Notizbuch.',
  },
  {
    lang: 'de',
    conceptLabel: 'In my opinion',
    conceptCategory: 'speaking',
    targetPhrase: 'Meiner Meinung nach...',
    gender: 'none',
    clarityTip: 'Conjugated verb immediately follows "nach" (V2 rule!).',
    exampleSentence: 'Meiner Meinung nach ist Klarheit am wichtigsten.',
  },
  {
    lang: 'de',
    conceptLabel: 'Clarity',
    conceptCategory: 'clarity',
    targetPhrase: 'die Klarheit',
    gender: 'die',
    clarityTip: 'Stress KLAR-; "-heit" rhymes with "height".',
    exampleSentence: 'Die Klarheit hilft beim Sprechen.',
  },
  {
    lang: 'de',
    conceptLabel: 'Explain why (verb goes to end)',
    conceptCategory: 'thought',
    targetPhrase: '...weil man mich dann besser versteht.',
    gender: 'none',
    clarityTip: '"weil" pushes "versteht" to the very end.',
    exampleSentence: 'Ich spreche ruhiger, weil man mich dann besser versteht.',
  },
];

export const STARTER_BRIDGES = [
  {
    topic: 'Starting the day calmly',
    enText: 'I take a quiet moment in the morning to plan my day clearly.',
    frText: 'Je prends un moment calme le matin pour planifier ma journée clairement.',
    deText: 'Ich nehme mir am Morgen einen ruhigen Moment, um meinen Tag klar zu planen.',
  },
  {
    topic: 'Speaking without rushing',
    enText: 'When I slow down by fifteen percent, people understand me much better.',
    frText: 'Quand je ralentis un peu, les gens me comprennent beaucoup mieux.',
    deText: 'Wenn ich etwas langsamer spreche, versteht man mich viel besser.',
  },
  {
    topic: 'Thinking directly without translating',
    enText: 'I want to express this thought directly without translating in my head.',
    frText: 'Je veux exprimer cette idée directement sans traduire dans ma tête.',
    deText: 'Ich möchte diesen Gedanken direkt ausdrücken, ohne im Kopf zu übersetzen.',
  },
  {
    topic: 'Consistency beats intensity',
    enText: 'Twenty focused minutes every day is better than two hours once a week.',
    frText: 'Vingt minutes par jour valent mieux que deux heures une fois par semaine.',
    deText: 'Zwanzig Minuten jeden Tag sind besser als zwei Stunden einmal pro Woche.',
  },
  {
    topic: 'Asking for clarity politely',
    enText: 'Could you repeat that a little slower so I catch every detail?',
    frText: 'Pourriez-vous répéter un peu plus lentement pour que je comprenne tout ?',
    deText: 'Könnten Sie das bitte etwas langsamer wiederholen, damit ich alles verstehe?',
  },
  {
    topic: 'Reflecting on progress',
    enText: 'Even small improvements in pronunciation make my speaking feel natural.',
    frText: 'Même de petits progrès de prononciation rendent ma parole plus naturelle.',
    deText: 'Schon kleine Fortschritte bei der Aussprache machen mein Sprechen natürlicher.',
  },
];

export const SPEAKING_PROMPTS: Record<Language, string[]> = {
  en: [
    'Describe what you are focusing on today in 4 clear sentences.',
    'Explain a small habit that improved your week and why it works.',
    'What is one thing you changed your mind about recently?',
    'Describe your workspace right now without rushing any words.',
    'Explain your favorite meal or drink as if to a friend.',
    'What is one skill you want to master this year and your first step?',
  ],
  fr: [
    'Décris ta journée jusqu’à maintenant en 4 phrases simples.',
    'Qu’est-ce que tu vois autour de toi en ce moment ?',
    'Explique une chose que tu aimes faire le week-end.',
    'Quel est ton objectif principal pour demain ?',
    'Décris ton café ou ta boisson préférée du matin.',
    'Raconte brièvement ce que tu as fait hier soir.',
  ],
  de: [
    'Beschreibe deinen Tag heute in 4 klaren Sätzen.',
    'Was liegt gerade auf deinem Schreibtisch und wofür nutzt du es?',
    'Erkläre kurz, was du heute Abend noch machen möchtest.',
    'Was hast du diese Woche Neues gelernt?',
    'Beschreibe eine gute Gewohnheit, die dir im Alltag hilft.',
    'Was machst du am liebsten am Wochenende, um dich auszuruhen?',
  ],
};

export const INNER_NARRATION_PROMPTS: Record<Language, string[]> = {
  en: [
    'Look around the room: name 3 objects and say one action you will do next.',
    'State how you feel right now in one honest, calm sentence.',
    'Explain "patience" without using the word "wait" or "time".',
    'Describe the weather outside and what you would wear for a walk.',
  ],
  fr: [
    'Regarde autour de toi : nomme 3 objets avec "le" ou "la".',
    'Dis ce que tu vas faire dans les 30 prochaines minutes.',
    'Explique le mot "matin" sans dire "soleil" ni "jour".',
    'Décris ton humeur actuelle en une phrase simple et claire.',
  ],
  de: [
    'Schau dich um: nenne 3 Dinge mit der, die oder das.',
    'Sage laut, was du heute Abend essen oder trinken möchtest.',
    'Erkläre "Lernen" ohne das Wort "Schule" oder "Buch" zu benutzen.',
    'Beschreibe deinen nächsten Schritt heute in einem klaren Satz.',
  ],
};
