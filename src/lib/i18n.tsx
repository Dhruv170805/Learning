'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import type { Language } from './schemas';

export interface UiDictionary {
  nav: {
    today: string;
    learn: string;
    watch: string;
    news: string;
    speak: string;
    think: string;
    write: string;
    bridge: string;
    awards: string;
    ielts: string;
  };
  home: {
    headline: string;
    startLesson: string;
    resume: string;
    backup: string;
    dailyGoal: string;
    minToday: string;
    streak: string;
    recentDays: string;
    activeOutput: string;
    speaks: string;
    journals: string;
    thoughtMastery: string;
    dueReview: string;
    startTimer: string;
    pause: string;
    autoSaves: string;
    rhythm14: string;
    days: string;
    reminders: string;
    remindersSub: string;
    enableAlerts: string;
    alertsOn: string;
    voiceOptions: string;
    voiceSub: string;
    checklist: {
      speaking: string;
      clarity: string;
      thought: string;
      writing: string;
    };
  };
  footer: {
    exportBackup: string;
  };
}

export const UI_COPY: Record<Language, UiDictionary> = {
  en: {
    nav: {
      today: 'Today',
      learn: 'Learn',
      watch: 'Watch',
      news: 'News',
      speak: 'Speak',
      think: 'Think',
      write: 'Write',
      bridge: 'Bridge',
      awards: 'Awards',
      ielts: 'IELTS',
    },
    home: {
      headline: 'Speak clearly. Think directly.',
      startLesson: 'Start Lesson',
      resume: 'Resume',
      backup: 'Backup',
      dailyGoal: 'Daily Goal',
      minToday: 'min today',
      streak: 'Consistency Streak',
      recentDays: 'recent days',
      activeOutput: 'Active Output',
      speaks: 'speaks',
      journals: 'journals',
      thoughtMastery: 'Thought Mastery',
      dueReview: 'due for review',
      startTimer: 'Start Timer',
      pause: 'Pause',
      autoSaves: 'Auto-saves locally & syncs every 15s.',
      rhythm14: '14-Day Rhythm',
      days: 'days',
      reminders: 'Daily Reminders',
      remindersSub: 'Set your preferred practice times.',
      enableAlerts: 'Enable Alerts',
      alertsOn: 'Alerts: On',
      voiceOptions: 'Voice & Audio Options',
      voiceSub: 'Voice, speed & pitch',
      checklist: {
        speaking: '2-min Solo Speak',
        clarity: 'Clarity / Shadowing',
        thought: 'Thought Drill',
        writing: '5-Sentence Journal',
      },
    },
    footer: {
      exportBackup: 'Export Backup',
    },
  },
  fr: {
    nav: {
      today: "Aujourd'hui",
      learn: 'Apprendre',
      watch: 'Vidéos',
      news: 'Actualités',
      speak: 'Parler',
      think: 'Penser',
      write: 'Écrire',
      bridge: 'Pont',
      awards: 'Prix',
      ielts: 'IELTS',
    },
    home: {
      headline: 'Parlez clairement. Pensez directement.',
      startLesson: 'Commencer la leçon',
      resume: 'Reprendre',
      backup: 'Sauvegarde',
      dailyGoal: 'Objectif du jour',
      minToday: "min aujourd'hui",
      streak: 'Série régulière',
      recentDays: 'derniers jours',
      activeOutput: 'Pratique active',
      speaks: 'oraux',
      journals: 'journaux',
      thoughtMastery: 'Maîtrise mentale',
      dueReview: 'à revoir',
      startTimer: 'Démarrer',
      pause: 'Pause',
      autoSaves: 'Sauvegarde locale et synchro toutes les 15s.',
      rhythm14: 'Rythme sur 14 jours',
      days: 'jours',
      reminders: 'Rappels quotidiens',
      remindersSub: 'Choisissez vos heures de pratique.',
      enableAlerts: 'Activer les alertes',
      alertsOn: 'Alertes : Activées',
      voiceOptions: 'Options audio et voix',
      voiceSub: 'Voix, vitesse et ton',
      checklist: {
        speaking: 'Monologue 2 min',
        clarity: 'Clarté / Shadowing',
        thought: 'Exercice de pensée',
        writing: 'Journal 5 phrases',
      },
    },
    footer: {
      exportBackup: 'Exporter',
    },
  },
  de: {
    nav: {
      today: 'Heute',
      learn: 'Lernen',
      watch: 'Videos',
      news: 'Nachrichten',
      speak: 'Sprechen',
      think: 'Denken',
      write: 'Schreiben',
      bridge: 'Brücke',
      awards: 'Erfolge',
      ielts: 'IELTS',
    },
    home: {
      headline: 'Klar sprechen. Direkt denken.',
      startLesson: 'Lektion starten',
      resume: 'Fortsetzen',
      backup: 'Sicherung',
      dailyGoal: 'Tagesziel',
      minToday: 'Min. heute',
      streak: 'Lernserie',
      recentDays: 'letzte Tage',
      activeOutput: 'Aktive Übungen',
      speaks: 'Reden',
      journals: 'Texte',
      thoughtMastery: 'Gedanken-Karten',
      dueReview: 'fällig',
      startTimer: 'Timer starten',
      pause: 'Pause',
      autoSaves: 'Speichert lokal & synchronisiert alle 15s.',
      rhythm14: '14-Tage-Rhythmus',
      days: 'Tage',
      reminders: 'Tägliche Erinnerungen',
      remindersSub: 'Wähle deine bevorzugten Übungszeiten.',
      enableAlerts: 'Hinweise an',
      alertsOn: 'Hinweise: Ein',
      voiceOptions: 'Stimme & Audio',
      voiceSub: 'Stimme, Tempo & Tonhöhe',
      checklist: {
        speaking: '2-Min. Monolog',
        clarity: 'Klarheit / Nachsprechen',
        thought: 'Denk-Übung',
        writing: '5-Sätze-Tagebuch',
      },
    },
    footer: {
      exportBackup: 'Backup laden',
    },
  },
};

interface UiLangContextValue {
  uiLang: Language;
  setUiLang: (lang: Language) => void;
  t: UiDictionary;
}

const UiLangContext = createContext<UiLangContextValue>({
  uiLang: 'en',
  setUiLang: () => {},
  t: UI_COPY.en,
});

export function UiLangProvider({ children }: { children: React.ReactNode }) {
  const [uiLang, setUiLangState] = useState<Language>('en');

  useEffect(() => {
    const saved = localStorage.getItem('cadence-ui-lang');
    if (saved === 'en' || saved === 'fr' || saved === 'de') {
      const timer = setTimeout(() => setUiLangState(saved), 0);
      return () => clearTimeout(timer);
    }
  }, []);

  const setUiLang = (lang: Language) => {
    setUiLangState(lang);
    localStorage.setItem('cadence-ui-lang', lang);
  };

  return (
    <UiLangContext.Provider value={{ uiLang, setUiLang, t: UI_COPY[uiLang] }}>
      {children}
    </UiLangContext.Provider>
  );
}

export function useUiLang() {
  return useContext(UiLangContext);
}
