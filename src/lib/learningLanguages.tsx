'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import type { Language } from '@/lib/schemas';

const ALL_LANGS: Language[] = ['en', 'fr', 'de'];

function normalizeLearningLanguages(raw: unknown): Language[] {
  if (!Array.isArray(raw)) return ALL_LANGS;
  const filtered = raw.filter(
    (item): item is Language => item === 'en' || item === 'fr' || item === 'de'
  );
  const unique = Array.from(new Set(filtered));
  return unique.length > 0 ? unique : ALL_LANGS;
}

interface LearningLanguagesContextValue {
  learningLanguages: Language[];
  setLearningLanguagesLocal: (langs: Language[]) => void;
}

const LearningLanguagesContext = createContext<LearningLanguagesContextValue>({
  learningLanguages: ALL_LANGS,
  setLearningLanguagesLocal: () => {},
});

export function LearningLanguagesProvider({ children }: { children: React.ReactNode }) {
  const [learningLanguages, setLearningLanguages] = useState<Language[]>(ALL_LANGS);

  useEffect(() => {
    let cancelled = false;
    try {
      const supabase = createClient();
      supabase.auth
        .getUser()
        .then(({ data }) => {
          if (cancelled) return;
          const raw = data?.user?.user_metadata?.learning_languages;
          if (raw) {
            setLearningLanguages(normalizeLearningLanguages(raw));
          }
        })
        .catch(() => {});
    } catch {
      // ignore during static render without env vars
    }
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <LearningLanguagesContext.Provider
      value={{
        learningLanguages,
        setLearningLanguagesLocal: (langs) =>
          setLearningLanguages(normalizeLearningLanguages(langs)),
      }}
    >
      {children}
    </LearningLanguagesContext.Provider>
  );
}

export function useLearningLanguages() {
  return useContext(LearningLanguagesContext);
}
