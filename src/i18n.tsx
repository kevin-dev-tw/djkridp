import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';

export type Lang = 'de' | 'en';

const LANG_KEY = 'djkridp_lang';
const SUPPORTED: readonly Lang[] = ['de', 'en'];

export const I18N = {
  de: {
    'meta.title': 'DJKridP | Multi-Genre DJ from Osnabrück',
    'meta.description': 'DJKridP – Multi-Genre DJ und ehemaliges Mitglied von Future Breeze aus Osnabrück, Deutschland. Live Sets, Releases, Playlists und Tourdaten.',

    'nav.home': 'Startseite',
    'nav.about': 'Über mich',
    'nav.tours': 'Tours',
    'nav.streams': 'Streams',
    'nav.works': 'Werke',
    'nav.contact': 'Kontakt',
    'nav.langLabel': 'Sprache wählen',
    'nav.sections': 'Bereiche',
    'nav.menu': 'Menü',
    'nav.close': 'Schließen',
    'theme.toggle': 'Farbschema umschalten (Dunkel / Hell)',
    'theme.modeDark': 'Acid Poster (Dunkel)',
    'theme.modeLight': 'Riso Print (Hell)',

    'hero.subtitle': 'Multi-Genre DJ und ehemaliges Mitglied von Future Breeze aus Osnabrück (Deutschland)',
    'hero.xmasBadge': 'Frohe Weihnachten · Limitiertes Feiertags-Theme (nur im Dezember)',
    'hero.scrollHint': 'Scroll',

    'about.title': 'Über mich',
    'about.imgAlt': 'DJKridP Live DJ Performance an den Turntables',
    'bio1.h': 'Seit Ende der 90er Jahre aktiv',
    'bio1.p': 'DJKridP (auch DJ Krid P oder Krid P) ist ein Multi-Genre-DJ aus Osnabrück. Meine Karriere als DJ begann Ende der 90er Jahre und hat mich durch zahlreiche Länder geführt. Als ehemaliges Mitglied von Future Breeze habe ich Erfahrung in der elektronischen Musikszene gesammelt und setze diese bis heute fort.',
    'bio2.h': 'Ehemaliges Mitglied von Future Breeze',
    'bio2.p': 'Seit Ende der 90er Jahre spiele ich DJ-Sets in Deutschland, Kanada, Südafrika, Japan, Russland, Polen, Spanien, Italien und vielen weiteren Ländern.',
    'bio3.h': 'Internationale Erfahrung',
    'bio3.p': 'Seit Ende der 90er Jahre habe ich auf internationalen Bühnen gespielt und meine Musik in verschiedenen Ländern und Kulturen geteilt. Jede Tour war eine einzigartige Erfahrung und hat meine Musik und mein Verständnis für verschiedene Musikstile erweitert.',
    'bio4.h': 'Osnabrück, Deutschland',
    'bio4.p': 'Als Multi-Genre DJ bringe ich eine vielseitige Musikauswahl in meine Sets. Meine Erfahrung reicht von den Anfängen in den 90er Jahren bis heute, wo ich weiterhin auf internationalen Bühnen performe.',

    'tours.title': 'Tours',
    'country.de': 'Deutschland',
    'country.ca': 'Kanada',
    'country.za': 'Südafrika',
    'country.jp': 'Japan',
    'country.ru': 'Russland',
    'country.pl': 'Polen',
    'country.es': 'Spanien',
    'country.it': 'Italien',

    'works.title': 'Werke',
    'work1.h': 'Multi-Genre Sets',
    'work1.p': 'Als Multi-Genre DJ präsentiere ich verschiedene Musikstile in meinen Sets, von elektronischer Musik bis hin zu verschiedenen Genres, die die Vielfalt meiner musikalischen Erfahrung widerspiegeln.',
    'work2.h': 'Future Breeze',
    'work2.p': 'Als ehemaliges Mitglied von Future Breeze war ich Teil eines Projekts, das die elektronische Musikszene geprägt hat. Diese Erfahrung hat meine musikalische Entwicklung maßgeblich beeinflusst.',
    'work3.h': 'Live Performances',
    'work3.p': 'Meine Live-Performances umfassen DJ-Sets auf internationalen Bühnen in zahlreichen Ländern. Jede Performance ist eine einzigartige Erfahrung, die das Publikum mit verschiedenen Musikstilen verbindet.',
    'sc.title': 'Mind & Soul – Album (Klicken zum Ansehen)',
    'sp.title': 'Auf Spotify hören',
    'yt.title': 'Interview · noz.de',
    'yt2.title': 'DJ Krid P · Peter Wackel',
    'yt.play': 'Video abspielen',
    'twitch.title': 'Live Streaming auf <a href="https://www.twitch.tv/djkridp" target="_blank" rel="noopener noreferrer" class="twitch-link">Twitch</a>',
    'twitch.imgAlt': 'DJKridP Twitch Stream Offline Vorschau',
    'twitch.live': 'LIVE',
    'twitch.offline': 'Offline',
    'streams.title': 'Streams',
    'twitch.scheduleUntitled': 'Live-Stream',
    'twitch.scheduleCanceled': 'Abgesagt',
    'twitch.scheduleVacation': 'Streampause bis {date}',

    'contact.title': 'Kontakt',
    'contact.follow': 'Folgen',
    'contact.music': 'Musik',
    'contact.channel': 'Kanal',
    'contact.server': 'Server',

    'footer.backToTop': 'Oben',

    'chat.buttonAria': 'AI-Assistent',
    'chat.title': 'AI-Assistent',
    'chat.clear': 'Verlauf löschen',
    'chat.close': 'Schließen',
    'chat.greeting': 'Hi! Ich bin der AI-Assistent von DJKridP. Frag mich etwas oder wähle eines der Themen.',
    'chat.greetingXmas': 'Frohe Weihnachten! Ich bin der AI-Assistent von DJKridP. Frag mich etwas oder wähle eines der Themen.',
    'chat.q1': 'Über DJKridP & Future Breeze',
    'chat.q1q': 'Erzähl mir über DJKridP und seine Zeit bei Future Breeze',
    'chat.q2': 'Tour-Dates & Auftritte',
    'chat.q2q': 'In welchen Ländern hat DJKridP gespielt und was sind die nächsten Tour-Dates?',
    'chat.q3': 'Releases & Musikstile',
    'chat.q3q': 'Welche Releases und Musikstile hat DJKridP?',
    'chat.q4': 'Booking & Kontakt',
    'chat.q4q': 'Wie kann ich DJKridP für ein Booking kontaktieren?',
    'chat.q5': 'Erzähl mir von DJKridP',
    'chat.q5q': 'Erzähl mir von DJKridP',
    'chat.placeholder': 'Geben Sie Ihre Frage ein...',
    'chat.inputAria': 'Nachricht eingeben',
    'chat.send': 'Senden',
    'chat.dialogTitle': 'Verlauf löschen',
    'chat.dialogBody': 'Möchten Sie wirklich den gesamten Verlauf löschen? Diese Aktion kann nicht rückgängig gemacht werden.',
    'chat.cancel': 'Abbrechen',
    'chat.confirm': 'Löschen',
    'chat.noResponse': 'Keine Antwort erhalten. Bitte versuchen Sie es erneut.',
    'chat.noResponseShort': 'Keine Antwort erhalten.',
    'chat.apiError': 'API-Anfrage fehlgeschlagen',
    'chat.sendError': 'Entschuldigung, ein Fehler ist aufgetreten. Bitte versuchen Sie es später erneut.',
    'chat.thinking': 'Denkt nach...',
  },

  en: {
    'meta.title': 'DJKridP | Multi-Genre DJ from Osnabrück',
    'meta.description': 'DJKridP – Multi-genre DJ and former member of Future Breeze from Osnabrück, Germany. Live sets, releases, playlists and tour dates.',

    'nav.home': 'Home',
    'nav.about': 'About',
    'nav.tours': 'Tours',
    'nav.streams': 'Streams',
    'nav.works': 'Works',
    'nav.contact': 'Contact',
    'nav.langLabel': 'Choose language',
    'nav.sections': 'Sections',
    'nav.menu': 'Menu',
    'nav.close': 'Close',
    'theme.toggle': 'Toggle color scheme (Dark / Light)',
    'theme.modeDark': 'Acid Poster (Dark)',
    'theme.modeLight': 'Riso Print (Light)',

    'hero.subtitle': 'Multi-genre DJ and former member of Future Breeze from Osnabrück, Germany',
    'hero.xmasBadge': 'Merry Christmas · Holiday-Limited Theme (December Only)',
    'hero.scrollHint': 'Scroll',

    'about.title': 'About',
    'about.imgAlt': 'DJKridP live DJ performance at the turntables',
    'bio1.h': 'Active since the late 90s',
    'bio1.p': 'DJKridP (also known as DJ Krid P or Krid P) is a multi-genre DJ from Osnabrück. My career as a DJ began in the late 90s and has taken me to numerous countries. As a former member of Future Breeze, I gained experience in the electronic music scene and continue to build on it to this day.',
    'bio2.h': 'Former member of Future Breeze',
    'bio2.p': 'Since the late 90s, I have played DJ sets in Germany, Canada, South Africa, Japan, Russia, Poland, Spain, Italy and many other countries.',
    'bio3.h': 'International experience',
    'bio3.p': 'Since the late 90s I have performed on international stages, sharing my music across different countries and cultures. Every tour was a unique experience that expanded my music and my understanding of different styles.',
    'bio4.h': 'Osnabrück, Germany',
    'bio4.p': 'As a multi-genre DJ, I bring a diverse selection of music to my sets. My experience ranges from the beginnings in the 90s to today, where I continue to perform on international stages.',

    'tours.title': 'Tours',
    'country.de': 'Germany',
    'country.ca': 'Canada',
    'country.za': 'South Africa',
    'country.jp': 'Japan',
    'country.ru': 'Russia',
    'country.pl': 'Poland',
    'country.es': 'Spain',
    'country.it': 'Italy',

    'works.title': 'Works',
    'work1.h': 'Multi-Genre Sets',
    'work1.p': 'As a multi-genre DJ, I present various music styles in my sets, from electronic music to different genres that reflect the diversity of my musical experience.',
    'work2.h': 'Future Breeze',
    'work2.p': 'As a former member of Future Breeze, I was part of a project that shaped the electronic music scene. This experience significantly influenced my musical development.',
    'work3.h': 'Live Performances',
    'work3.p': 'My live performances include DJ sets on international stages in numerous countries. Each performance is a unique experience that connects the audience with different music styles.',
    'sc.title': 'Mind & Soul – Album (Click to view)',
    'sp.title': 'Listen on Spotify',
    'yt.title': 'Interview · noz.de',
    'yt2.title': 'DJ Krid P · Peter Wackel',
    'yt.play': 'Play video',
    'twitch.title': 'Live streaming on <a href="https://www.twitch.tv/djkridp" target="_blank" rel="noopener noreferrer" class="twitch-link">Twitch</a>',
    'twitch.imgAlt': 'DJKridP Twitch stream offline preview',
    'twitch.live': 'LIVE',
    'twitch.offline': 'Offline',
    'streams.title': 'Streams',
    'twitch.scheduleUntitled': 'Live stream',
    'twitch.scheduleCanceled': 'Canceled',
    'twitch.scheduleVacation': 'Streaming break until {date}',

    'contact.title': 'Contact',
    'contact.follow': 'Follow',
    'contact.music': 'Music',
    'contact.channel': 'Channel',
    'contact.server': 'Server',

    'footer.backToTop': 'Top',

    'chat.buttonAria': 'AI Assistant',
    'chat.title': 'AI Assistant',
    'chat.clear': 'Clear history',
    'chat.close': 'Close',
    'chat.greeting': "Hi! I'm DJKridP's AI assistant. Ask me anything or pick a topic below.",
    'chat.greetingXmas': "Merry Christmas! I'm DJKridP's AI assistant. Ask me anything or pick a topic below.",
    'chat.q1': 'About DJKridP & Future Breeze',
    'chat.q1q': 'Tell me about DJKridP and his time with Future Breeze',
    'chat.q2': 'Tour dates & shows',
    'chat.q2q': 'In which countries has DJKridP performed and what are the next tour dates?',
    'chat.q3': 'Releases & music styles',
    'chat.q3q': 'What releases and music styles does DJKridP have?',
    'chat.q4': 'Booking & contact',
    'chat.q4q': 'How can I contact DJKridP for a booking?',
    'chat.q5': 'Tell me about DJKridP',
    'chat.q5q': 'Tell me about DJKridP',
    'chat.placeholder': 'Type your question...',
    'chat.inputAria': 'Enter message',
    'chat.send': 'Send',
    'chat.dialogTitle': 'Clear history',
    'chat.dialogBody': 'Do you really want to delete the entire history? This action cannot be undone.',
    'chat.cancel': 'Cancel',
    'chat.confirm': 'Delete',
    'chat.noResponse': 'No response received. Please try again.',
    'chat.noResponseShort': 'No response received.',
    'chat.apiError': 'API request failed',
    'chat.sendError': 'Sorry, an error occurred. Please try again later.',
    'chat.thinking': 'Thinking...',
  }
};

export type TranslationKey = keyof (typeof I18N)['de'];

interface LangContextValue {
  lang: Lang;
  t: (key: TranslationKey) => string;
  setLang: (next: Lang) => void;
}

function getInitialLang(): Lang {
  try {
    const param = new URLSearchParams(window.location.search).get('lang');
    if (param === 'de' || param === 'en') {
      try { localStorage.setItem(LANG_KEY, param); } catch {}
      return param;
    }
    const stored = localStorage.getItem(LANG_KEY);
    return (SUPPORTED as readonly string[]).includes(stored ?? '') ? (stored as Lang) : 'de';
  } catch {
    return 'de';
  }
}

const LangContext = createContext<LangContextValue | null>(null);

function syncHeadMeta(next: Lang) {
  document.documentElement.lang = next;
  document.title = I18N[next]['meta.title'] || I18N.de['meta.title'];
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) metaDesc.setAttribute('content', I18N[next]['meta.description']);
  const pageUrl = `https://djkridp.vercel.app/?lang=${next}`;
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', pageUrl);
  document.querySelector('meta[property="og:url"]')?.setAttribute('content', pageUrl);
  document.querySelector('meta[property="og:locale"]')?.setAttribute('content', next === 'de' ? 'de_DE' : 'en_US');
}

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(getInitialLang);

  const t = useCallback((key: TranslationKey): string => {
    const val = I18N[lang]?.[key as keyof (typeof I18N)['en']];
    if (val !== undefined) return val;
    return I18N.de[key] !== undefined ? I18N.de[key] : key;
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    if (!(SUPPORTED as readonly string[]).includes(next)) next = 'de';
    setLangState(next);
    try { localStorage.setItem(LANG_KEY, next); } catch {}
    syncHeadMeta(next);
    try { history.replaceState(null, '', `?lang=${next}${window.location.hash}`); } catch {}
    // Vanilla-Module (strands.js etc.) hören weiterhin auf das Event
    document.dispatchEvent(new CustomEvent('langchange', { detail: { lang: next } }));
    if (window.smoother && typeof ScrollTrigger !== 'undefined' && typeof ScrollTrigger.refresh === 'function') {
      ScrollTrigger.refresh();
    }
  }, []);

  useEffect(() => {
    syncHeadMeta(lang);
  }, [lang]);

  return (
    <LangContext.Provider value={{ lang, t, setLang }}>
      {children}
    </LangContext.Provider>
  );
}

export function useLang(): LangContextValue {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error('useLang must be used within LangProvider');
  return ctx;
}
