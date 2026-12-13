const { Groq } = require('groq-sdk');
const { fetchSchedule } = require('./twitch-schedule');

const MAX_HISTORY_TURNS = 10;
const MAX_CONTENT_LENGTH = 2000;
const SCHEDULE_TIMEOUT_MS = 2000;
const DEFAULT_TIMEZONE = 'Europe/Berlin';

const GROQ_API_KEY = process.env.GROQ_API_KEY;

if (!GROQ_API_KEY) {
  console.error('Fehler: GROQ_API_KEY Umgebungsvariable nicht gesetzt');
}

const WEBSITE_INFO = `DJKridP (auch bekannt als DJ Krid P oder Krid P) ist ein Multi-Genre DJ aus Osnabrück, Deutschland. Er ist ehemaliges Mitglied von Future Breeze. Seit Ende der 90er Jahre ist er als DJ aktiv und spielt Sets in Deutschland, Kanada, Südafrika, Japan, Russland, Polen, Spanien, Italien und vielen weiteren Ländern (auf dieser One-Page-Website steht eine Länderliste ohne feste kommende Tourdaten). Seine Werke umfassen Multi-Genre Sets, Future Breeze Projekte und Live Performances auf internationalen Bühnen. Videos in der Sektion „Werke“: das Interview mit der Neuen Osnabrücker Zeitung (noz.de) über das Auflegen im Alando Osnabrück (https://www.youtube.com/watch?v=szBYnHvYUxY) sowie das Video „DJ Krid P · Peter Wackel“ (https://www.youtube.com/watch?v=i0Gzhd-E_rs&t=34s). Streaming & Live-Streams: Twitch-Kanal (https://www.twitch.tv/djkridp) und Stream-Zeitplan (https://www.twitch.tv/djkridp/schedule); die Seite ist eine One-Page-Website mit verschiedenen Sektionen (keine separaten Unterseiten). Website erstellt von kevin04092314 (https://www.twitch.tv/kevin04092314). Kontakt: Twitch (https://www.twitch.tv/djkridp), Instagram (https://www.instagram.com/dj_krid_p), TikTok (https://www.tiktok.com/@krid_p), Facebook (https://www.facebook.com/djkridp/), WhatsApp (https://www.whatsapp.com/channel/0029Vb6FeSm9hXF7H6qEIk3k), Discord (https://discord.gg/3xmER2Gc3B), Spotify (https://open.spotify.com/artist/22Mjn2JlrMAPgUEqozf4Re), Apple Music (https://music.apple.com/tw/artist/krid-p/66265843), YouTube Music (https://music.youtube.com/channel/UCnEAOng3XE_Mb1ObbbxGAqg). TikTok und Facebook sind vorübergehend deaktiviert — diese Links nicht anbieten oder teilen; nur erwähnen dass sie derzeit inaktiv sind, wenn der Nutzer explizit danach fragt. Auf Spotify (Künstler „Krid P“) dokumentierte Diskografie: 5 Alben — „Bagpipes / Connected, Pt. 1“ (2004), „The Great Bouzouki / Get Up“ (2004), „Banghra (All Mixes)“ (2007), „Boom!“ (2014), „Mind & Soul“ (2025, erschienen bei We Love Trance Records https://soundcloud.com/wlt-records, SoundCloud-Album: https://soundcloud.com/wlt-records/sets/mind-soul-417101974, Release-Seite auf Hypeddit: https://hypeddit.com/u1shci) — sowie 8 Singles/EPs, darunter „Blue Sky“ (2026), „Evil Scream“ (2015) und „The Great Bouzouki (Short Mixes)“ (2004). Bekannte Tracks/Titel: „Bagpipes“, „The Great Bouzouki“, „Mind & Soul“, „Banghra“, „Boom!“, „Evil Scream“, „Blue Sky“. Bei Fragen nach Veröffentlichungen diese konkrete Diskografie samt Titeln nennen; für den vollständigen Katalog auf Spotify/Apple Music verweisen.`;

/**
 * Validates an IANA time zone string, falling back to Europe/Berlin.
 */
function resolveTimeZone(tz) {
  if (typeof tz !== 'string' || !tz.trim()) return DEFAULT_TIMEZONE;
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz.trim() }).format(new Date());
    return tz.trim();
  } catch {
    return DEFAULT_TIMEZONE;
  }
}

/**
 * Loads the live Twitch schedule (matching the Streams section) for prompt context.
 */
async function getScheduleSummary(lang, timeZone) {
  const tz = resolveTimeZone(timeZone);
  const locale = lang === 'en' ? 'en-US' : 'de-DE';
  let schedule = null;
  try {
    schedule = await Promise.race([
      fetchSchedule(),
      new Promise(resolve => setTimeout(() => resolve(null), SCHEDULE_TIMEOUT_MS))
    ]);
  } catch {
    schedule = null;
  }

  if (!schedule) {
    return 'Aktueller Twitch-Streamplan (Sektion „Streams“): Live-Daten konnten gerade nicht abgerufen werden; verweise für Termine auf die Sektion „Streams“ und https://www.twitch.tv/djkridp/schedule.';
  }

  const fmtDate = d => new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', timeZone: tz }).format(d);
  const fmtTime = d => new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit', timeZone: tz }).format(d);

  const parts = [];
  if (schedule.vacation?.end) {
    parts.push(`Streampause bis ${fmtDate(new Date(schedule.vacation.end))}`);
  }
  const upcoming = (schedule.segments || []).slice(0, 8);
  if (upcoming.length) {
    const lines = upcoming.map(s => {
      const start = new Date(s.start);
      const end = new Date(s.end);
      const title = s.title || 'Live-Stream';
      const cat = s.category ? ` [${s.category}]` : '';
      const status = s.canceled ? ' (ABGESAGT)' : '';
      return `- ${fmtDate(start)}, ${fmtTime(start)}–${fmtTime(end)} (${tz}): ${title}${cat}${status}`;
    });
    parts.push(`Kommende Termine:\n${lines.join('\n')}`);
  } else if (!parts.length) {
    parts.push('Aktuell sind keine geplanten Twitch-Termine in der Sektion „Streams“ eingetragen.');
  }

  return `Aktueller Twitch-Streamplan aus der Sektion „Streams“ (Zeitzone ${tz}):\n${parts.join('\n')}`;
}

const LANG_CONFIG = {
  de: {
    style: 'Antworte immer auf natürlichem, flüssigem Hochdeutsch in klaren, vollständigen Sätzen.',
    respond: 'Antworte auf Deutsch',
    xmasNote: 'Es ist Dezember: Du darfst eine dezente weihnachtliche bzw. festliche Note in deine Antworten einbauen, wenn es zum Gespräch passt. Bleibe dabei sachlich und hilfsbereit.',
    offTopic: 'Entschuldigung, ich kann nur Fragen zu den Informationen auf dieser Website beantworten. Bitte fragen Sie etwas über DJKridP, seine Karriere, Werke oder Kontaktinformationen.',
    emptyMsg: 'Nachricht darf nicht leer sein'
  },
  en: {
    style: 'Always reply in natural, fluent English in clear, complete sentences.',
    respond: 'Answer in English',
    xmasNote: 'It is December: you may add a subtle Christmas or festive touch to your replies when it fits the conversation. Stay helpful and on-topic.',
    offTopic: 'Sorry, I can only answer questions about the information on this website. Please ask something about DJKridP, his career, works, or contact information.',
    emptyMsg: 'Message must not be empty'
  }
};

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!GROQ_API_KEY) {
    return res.status(500).json({ error: 'GROQ_API_KEY Umgebungsvariable nicht gesetzt' });
  }

  const groq = new Groq({
    apiKey: GROQ_API_KEY
  });

  if (req.method === 'OPTIONS') {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    return res.status(200).end();
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  try {
    let body = req.body;
    if (typeof body === 'string') {
      body = JSON.parse(body);
    }
    const { history = [], lang = 'de', timeZone, season } = body || {};
    const message = typeof body?.message === 'string' ? body.message.trim().slice(0, MAX_CONTENT_LENGTH) : '';
    const L = LANG_CONFIG[lang] || LANG_CONFIG.de;

    if (!message) {
      res.write(`data: ${JSON.stringify({ error: L.emptyMsg })}\n\n`);
      res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
      return res.end();
    }

    const scheduleSummary = await getScheduleSummary(lang, timeZone);

    const systemPrompt = `Du bist ein hilfsbereiter Assistent für die DJKridP Website.

${L.style}

Du kannst NUR folgende Formatierungen verwenden:

**Listen:**
- Verwende "- " am Zeilenanfang für Aufzählungslisten
- Verwende "1. " am Zeilenanfang für nummerierte Listen

**Links:**
- URLs werden automatisch als anklickbare Links dargestellt

WICHTIG: 
- Verwende KEINE Markdown-Formatierungen wie **, *, \`, >, # usw.
- Schreibe in normalem Fließtext mit Absätzen
- Verwende nur Listen wenn mehrere Punkte aufgezählt werden
- Halte die Sprache natürlich und gesprächig

Du kennst folgende Informationen über DJKridP: ${WEBSITE_INFO}

${scheduleSummary}

${season === 'xmas' ? L.xmasNote : ''}

${L.respond} und verwende nur die obigen Informationen über DJKridP. Beziehe dich bei Folgefragen auf den bisherigen Gesprächsverlauf. Wenn die Frage nicht über DJKridP ist, antworte: "${L.offTopic}"`;

    // Verlauf: Nutzer- und Assistenten-Nachrichten in Reihenfolge; die aktuelle Frage
    // (vom Client bereits ans Ende gehängt) wird separat angefügt
    const turns = (Array.isArray(history) ? history : [])
      .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string' && m.content.trim())
      .map(m => ({ role: m.role, content: m.content.trim().slice(0, MAX_CONTENT_LENGTH) }));
    const last = turns[turns.length - 1];
    if (last && last.role === 'user' && last.content === message) turns.pop();
    const recentTurns = turns.slice(-MAX_HISTORY_TURNS);
    while (recentTurns.length && recentTurns[0].role !== 'user') recentTurns.shift();

    const messages = [
      { role: 'system', content: systemPrompt },
      ...recentTurns,
      { role: 'user', content: message }
    ];

    const chatCompletion = await groq.chat.completions.create({
      messages: messages,
      model: 'openai/gpt-oss-120b',
      temperature: 0.2,
      max_completion_tokens: 1024,
      top_p: 0.8,
      stream: true,
      stop: null
    });

    let hasContent = false;
    for await (const chunk of chatCompletion) {
      let content = chunk.choices[0]?.delta?.content || '';
      if (content) {
        hasContent = true;
        content = content.replace(/\*/g, '-');
        content = content.replace(/^\*\s+/gm, '- ');
        content = content.replace(/\*\*\*/g, '---');
        content = content.replace(/\*\*/g, '');
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    if (!hasContent) {
      res.write(`data: ${JSON.stringify({ error: 'Keine Antwort vom AI-Modell erhalten' })}\n\n`);
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (error) {
    console.error('Groq API Fehler:', error);
    console.error('Fehlerdetails:', error.message || error);
    res.write(`data: ${JSON.stringify({ error: 'Ein Fehler ist im AI-Service aufgetreten' })}\n\n`);
    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  }
};
