import type { Gender, Language } from './schemas';

export interface DictionaryEntry {
  word: string;
  lang: Language;
  meaning: string;
  partOfSpeech: string;
  gender: Gender;
  clarityNote: string;
  example: string;
}

export const DICTIONARY_ENTRIES: DictionaryEntry[] = [
  // ENGLISH (20+ essential clarity, thought & fluency words)
  { word: 'calm', lang: 'en', meaning: 'Peaceful, unhurried, not anxious', partOfSpeech: 'adjective', gender: 'none', clarityNote: 'Hold the "l" lightly before "m"; clear final -m.', example: 'Take a calm breath before speaking.' },
  { word: 'morning', lang: 'en', meaning: 'Early part of the day from sunrise to noon', partOfSpeech: 'noun', gender: 'none', clarityNote: 'Clear "-ing" nasal ending, not "-in".', example: 'I practice every morning for twenty minutes.' },
  { word: 'minutes', lang: 'en', meaning: 'Units of 60 seconds', partOfSpeech: 'noun', gender: 'none', clarityNote: 'Pronounce "MIN-its"; keep the final -s audible.', example: 'Twenty minutes daily builds real fluency.' },
  { word: 'slower', lang: 'en', meaning: 'At a lower, more controlled speed', partOfSpeech: 'adverb', gender: 'none', clarityNote: 'Round "o" in "slow-"; soft final "-er".', example: 'Could you please speak a little slower?' },
  { word: 'finished', lang: 'en', meaning: 'Completed an action or task', partOfSpeech: 'verb', gender: 'none', clarityNote: 'Final "-ed" sounds like /t/: fin-isht.', example: 'I finished my main task before lunch.' },
  { word: 'noticed', lang: 'en', meaning: 'Observed or became aware of something', partOfSpeech: 'verb', gender: 'none', clarityNote: 'Stress "NO-"; final "-ed" sounds like /t/.', example: 'I noticed that speaking slowly improves clarity.' },
  { word: 'confident', lang: 'en', meaning: 'Feeling sure and steady in yourself', partOfSpeech: 'adjective', gender: 'none', clarityNote: 'Stress CON-: CON-fi-dent; crisp final -t.', example: 'Slowing down makes you sound more confident.' },
  { word: 'decided', lang: 'en', meaning: 'Made a choice after thinking', partOfSpeech: 'verb', gender: 'none', clarityNote: 'Clear middle "d" and "-ed" (/id/) ending.', example: 'I decided to think directly in English.' },
  { word: 'translate', lang: 'en', meaning: 'Convert words from one language to another', partOfSpeech: 'verb', gender: 'none', clarityNote: 'Stress "-LATE": trans-LATE; crisp final -t.', example: 'Stop trying to translate every word in your head.' },
  { word: 'figure', lang: 'en', meaning: 'To understand or solve ("figure out")', partOfSpeech: 'verb', gender: 'none', clarityNote: 'Link smoothly with "out": fig-yer-out.', example: 'I can figure out how to explain it simply.' },
  { word: 'across', lang: 'en', meaning: 'Communicated successfully ("get my point across")', partOfSpeech: 'preposition', gender: 'none', clarityNote: 'Stress "-CROSS"; crisp -s at the end.', example: 'Even with simple words, I get my point across.' },
  { word: 'perspective', lang: 'en', meaning: 'A particular way of viewing or thinking about something', partOfSpeech: 'noun', gender: 'none', clarityNote: 'Stress "-SPEC-": per-SPEC-tive.', example: 'From my perspective, consistency comes first.' },
  { word: 'consistency', lang: 'en', meaning: 'Doing something steadily every day over time', partOfSpeech: 'noun', gender: 'none', clarityNote: 'Stress the second syllable: con-SIS-ten-cy.', example: 'Consistency beats intensity.' },
  { word: 'intensity', lang: 'en', meaning: 'Extreme force, effort, or concentration', partOfSpeech: 'noun', gender: 'none', clarityNote: 'Stress "-TEN-": in-TEN-si-ty.', example: 'Short daily sessions beat rare bursts of intensity.' },
  { word: 'crux', lang: 'en', meaning: 'The decisive, most important point of an issue', partOfSpeech: 'noun', gender: 'none', clarityNote: 'Crisp "kr" start and clean "-ks" ending.', example: 'The crux of the issue is daily output.' },
  { word: 'structure', lang: 'en', meaning: 'The organized arrangement of parts or ideas', partOfSpeech: 'noun', gender: 'none', clarityNote: 'Clear "str-" cluster; "-ture" sounds like "cher".', example: 'Good structure makes speaking effortless.' },
  { word: 'simplify', lang: 'en', meaning: 'Make something clearer and easier to understand', partOfSpeech: 'verb', gender: 'none', clarityNote: 'Stress SIM-: SIM-pli-fy.', example: 'Simplify your sentence when you feel stuck.' },
  { word: 'effortlessly', lang: 'en', meaning: 'Easily, without strain or visible difficulty', partOfSpeech: 'adverb', gender: 'none', clarityNote: 'Keep each syllable crisp: EF-fort-less-ly.', example: 'With practice, you switch languages effortlessly.' },
  { word: 'clarify', lang: 'en', meaning: 'Make a statement less confusing and more clear', partOfSpeech: 'verb', gender: 'none', clarityNote: 'Clear "kl-" start; stress CLAR-.', example: 'Let me clarify what I meant earlier.' },
  { word: 'however', lang: 'en', meaning: 'Used to introduce a contrasting idea', partOfSpeech: 'adverb', gender: 'none', clarityNote: 'Stress "-EV-": how-EV-er; pause slightly after it.', example: 'However, steady habits always win.' },

  // FRENCH (20+ essential clarity, thought & fluency words)
  { word: 'bonjour', lang: 'fr', meaning: 'Hello / Good day', partOfSpeech: 'greeting', gender: 'none', clarityNote: 'Soft nasal "on"; gentle French "r" at the end.', example: 'Bonjour, je commence ma journée.' },
  { word: 'chaque', lang: 'fr', meaning: 'Each / every', partOfSpeech: 'determiner', gender: 'none', clarityNote: 'Soft "sh" sound for "ch", crisp "k" at the end.', example: 'Je pratique chaque jour.' },
  { word: 'matin', lang: 'fr', meaning: 'Morning', partOfSpeech: 'noun', gender: 'le', clarityNote: 'Nasal "-in" vowel; do not pronounce the final "n".', example: 'Le matin est calme.' },
  { word: 'café', lang: 'fr', meaning: 'Coffee / café', partOfSpeech: 'noun', gender: 'le', clarityNote: 'Short crisp "a", bright "é" at the end.', example: 'Je prends un café le matin.' },
  { word: 'travailler', lang: 'fr', meaning: 'To work', partOfSpeech: 'verb', gender: 'none', clarityNote: '"-iller" sounds like "yeh"; silent final "-r".', example: 'Je bois un café avant de travailler.' },
  { word: 'parler', lang: 'fr', meaning: 'To speak / talk', partOfSpeech: 'verb', gender: 'none', clarityNote: 'Soft French "r"; "-er" sounds like "é".', example: 'Je préfère parler lentement.' },
  { word: 'lentement', lang: 'fr', meaning: 'Slowly', partOfSpeech: 'adverb', gender: 'none', clarityNote: 'Two nasal "en" vowels; silent final "-t".', example: 'Pouvez-vous parler plus lentement ?' },
  { word: 'écouté', lang: 'fr', meaning: 'Listened (past participle)', partOfSpeech: 'verb', gender: 'none', clarityNote: 'Bright "é", rounded "ou", crisp "té".', example: 'J’ai écouté un podcast ce matin.' },
  { word: 'ensuite', lang: 'fr', meaning: 'Then / next / afterwards', partOfSpeech: 'adverb', gender: 'none', clarityNote: 'Nasal "en-", crisp "-suite" with audible "-t".', example: 'Ensuite, je suis allé marcher.' },
  { word: 'marcher', lang: 'fr', meaning: 'To walk', partOfSpeech: 'verb', gender: 'none', clarityNote: 'Soft "sh" for "ch", "-er" sounds like "é".', example: 'J’aime marcher pour prendre l’air.' },
  { word: 'penser', lang: 'fr', meaning: 'To think', partOfSpeech: 'verb', gender: 'none', clarityNote: 'Nasal "en", clean "s", "-er" sounds like "é".', example: 'J’essaie de penser en français.' },
  { word: 'directement', lang: 'fr', meaning: 'Directly', partOfSpeech: 'adverb', gender: 'none', clarityNote: 'Crisp "kt" cluster in the middle; silent final "-t".', example: 'Je pense directement en français.' },
  { word: 'traduire', lang: 'fr', meaning: 'To translate', partOfSpeech: 'verb', gender: 'none', clarityNote: 'Rounded "u" before "-ire": tra-dweer.', example: 'Parler sans traduire dans sa tête.' },
  { word: 'erreurs', lang: 'fr', meaning: 'Mistakes / errors', partOfSpeech: 'noun', gender: 'none', clarityNote: 'Silent final "-s"; soft "r" twice.', example: 'Même si je fais des erreurs, je continue.' },
  { word: 'calmement', lang: 'fr', meaning: 'Calmly', partOfSpeech: 'adverb', gender: 'none', clarityNote: 'Clear "l" in "calme-"; nasal "-ment" with silent "-t".', example: 'Je réponds toujours calmement.' },
  { word: 'essentiel', lang: 'fr', meaning: 'Essential / crucial', partOfSpeech: 'adjective', gender: 'none', clarityNote: 'Pronounce "-tiel" as "syel".', example: 'Il est essentiel de pratiquer chaque jour.' },
  { word: 'clarté', lang: 'fr', meaning: 'Clarity / clearness', partOfSpeech: 'noun', gender: 'la', clarityNote: 'Crisp "kl", soft "r", bright "é" at the end.', example: 'La clarté est plus importante que la vitesse.' },
  { word: 'vitesse', lang: 'fr', meaning: 'Speed', partOfSpeech: 'noun', gender: 'la', clarityNote: 'Clean "i" (ee), crisp double "s" at the end.', example: 'La clarté bat la vitesse.' },
  { word: 'régularité', lang: 'fr', meaning: 'Consistency / regularity', partOfSpeech: 'noun', gender: 'la', clarityNote: 'Even rhythm across all 5 syllables.', example: 'La régularité finit toujours par payer.' },
  { word: 'décision', lang: 'fr', meaning: 'Decision', partOfSpeech: 'noun', gender: 'la', clarityNote: 'Nasal "-on" without pronouncing the final n.', example: 'J’ai pris une bonne décision.' },

  // GERMAN (20+ essential clarity, thought & fluency words)
  { word: 'abend', lang: 'de', meaning: 'Evening', partOfSpeech: 'noun', gender: 'der', clarityNote: 'Long "a"; final "d" sounds like a crisp "t" (Auslautverhärtung).', example: 'Guten Abend, wie geht es Ihnen?' },
  { word: 'lerne', lang: 'de', meaning: 'Learn (1st person singular)', partOfSpeech: 'verb', gender: 'none', clarityNote: 'Clear "r" before "n"; soft "-e" at the end.', example: 'Ich lerne jeden Tag Deutsch.' },
  { word: 'zwanzig', lang: 'de', meaning: 'Twenty (20)', partOfSpeech: 'number', gender: 'none', clarityNote: 'German "z" sounds like "ts": TSVAN-tsikh.', example: 'Ich übe zwanzig Minuten.' },
  { word: 'tisch', lang: 'de', meaning: 'Table', partOfSpeech: 'noun', gender: 'der', clarityNote: 'Short "i", clean "sh" for "sch".', example: 'Auf dem Tisch liegt ein Buch.' },
  { word: 'notizbuch', lang: 'de', meaning: 'Notebook', partOfSpeech: 'noun', gender: 'das', clarityNote: 'Back "ch" after "u" (ach-Laut).', example: 'Mein Notizbuch liegt auf dem Tisch.' },
  { word: 'langsamer', lang: 'de', meaning: 'Slower', partOfSpeech: 'adverb', gender: 'none', clarityNote: 'Stress the first syllable: LANG-za-mer.', example: 'Können Sie bitte langsamer sprechen?' },
  { word: 'sprechen', lang: 'de', meaning: 'To speak', partOfSpeech: 'verb', gender: 'none', clarityNote: '"sp-" starts with "shp-"; soft "ch" after "e".', example: 'Ich möchte klarer sprechen.' },
  { word: 'morgen', lang: 'de', meaning: 'Morning / tomorrow', partOfSpeech: 'noun', gender: 'der', clarityNote: 'Short "o", clear "g", soft "-en".', example: 'Heute Morgen habe ich geschrieben.' },
  { word: 'geschrieben', lang: 'de', meaning: 'Written (past participle of schreiben)', partOfSpeech: 'verb', gender: 'none', clarityNote: 'Long "ie" sound (/i:/); sits at the end of the clause.', example: 'Ich habe einen kurzen Text geschrieben.' },
  { word: 'spazieren', lang: 'de', meaning: 'To stroll / go for a walk', partOfSpeech: 'verb', gender: 'none', clarityNote: '"sp-" = "shp-", "z" = "ts": shpa-TSEE-ren.', example: 'Danach bin ich spazieren gegangen.' },
  { word: 'weil', lang: 'de', meaning: 'Because (pushes conjugated verb to the end)', partOfSpeech: 'conjunction', gender: 'none', clarityNote: '"ei" sounds like English "eye": vyle.', example: 'Ich spreche ruhig, weil man mich besser versteht.' },
  { word: 'versteht', lang: 'de', meaning: 'Understands', partOfSpeech: 'verb', gender: 'none', clarityNote: '"v" sounds like "f"; long "eh" in "-steht".', example: 'Man versteht mich viel besser.' },
  { word: 'obwohl', lang: 'de', meaning: 'Although / even though (pushes verb to the end)', partOfSpeech: 'conjunction', gender: 'none', clarityNote: 'Long "o" in "-wohl", silent "h".', example: 'Obwohl es schwer wirkt, wird es logisch.' },
  { word: 'logisch', lang: 'de', meaning: 'Logical', partOfSpeech: 'adjective', gender: 'none', clarityNote: 'Long "o", clean "sh" for "-isch".', example: 'Deutsche Grammatik ist sehr logisch.' },
  { word: 'meinung', lang: 'de', meaning: 'Opinion', partOfSpeech: 'noun', gender: 'die', clarityNote: '"ei" = "eye"; clean "-ung" ending.', example: 'Meiner Meinung nach ist Klarheit wichtig.' },
  { word: 'klarheit', lang: 'de', meaning: 'Clarity', partOfSpeech: 'noun', gender: 'die', clarityNote: 'Stress KLAR-; "-heit" rhymes with English "height".', example: 'Klarheit ist wichtiger als Tempo.' },
  { word: 'gedanken', lang: 'de', meaning: 'Thought / thoughts', partOfSpeech: 'noun', gender: 'der', clarityNote: 'Stress "-DAN-": ge-DAN-ken.', example: 'Ich formuliere meine Gedanken auf Deutsch.' },
  { word: 'direkt', lang: 'de', meaning: 'Directly / straight', partOfSpeech: 'adverb', gender: 'none', clarityNote: 'Crisp "-kt" at the end.', example: 'Ich denke direkt auf Deutsch.' },
  { word: 'entscheidend', lang: 'de', meaning: 'Decisive / crucial', partOfSpeech: 'adjective', gender: 'none', clarityNote: 'Stress "-SCHEI-"; final "d" sounds like "t".', example: 'Entscheidend ist die tägliche Übung.' },
  { word: 'anwendung', lang: 'de', meaning: 'Application / active use', partOfSpeech: 'noun', gender: 'die', clarityNote: 'Stress AN-; clean "-ung" ending.', example: 'Die aktive Anwendung bringt Erfolg.' },
];

export function normalizeToken(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/^[“"‘'(`]+|[”"’').,?!;:…]+$/g, '')
    .trim();
}

export function lookupLocalWord(raw: string, lang: Language): DictionaryEntry | undefined {
  const clean = normalizeToken(raw);
  if (!clean) return undefined;
  return DICTIONARY_ENTRIES.find(
    (e) => e.lang === lang && e.word.toLowerCase() === clean
  );
}

export function buildDictionaryCsv(lang?: Language): string {
  const rows = lang ? DICTIONARY_ENTRIES.filter((e) => e.lang === lang) : DICTIONARY_ENTRIES;
  const escape = (s: string) => `"${s.replace(/"/g, '""')}"`;
  const header = 'Language,Word,Article,PartOfSpeech,Meaning,ClarityNote,Example';
  const lines = rows.map((r) =>
    [
      r.lang.toUpperCase(),
      r.word,
      r.gender === 'none' ? '' : r.gender,
      r.partOfSpeech,
      r.meaning,
      r.clarityNote,
      r.example,
    ]
      .map(escape)
      .join(',')
  );
  return [header, ...lines].join('\n');
}
