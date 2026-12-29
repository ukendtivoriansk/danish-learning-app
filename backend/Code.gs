/**
 * Dansk C1 – the hidden "backend" (the part that works behind the screen).
 *
 * Where it lives: in Apps Script, attached to your Google Sheet "Dansk C1 data".
 * What it does:
 *   - receives requests from the app on your phone,
 *   - asks Gemini (Google's AI) and sends the answer back,
 *   - writes a line in the "Log" tab of the Sheet for each request.
 *
 * Settings to add in Apps Script → ⚙️ Project Settings → Script Properties:
 *   - GEMINI_API_KEY (required): your free key from aistudio.google.com.
 *   - APP_CODE       (required): a password of your choice. The app sends it with
 *                                each request, so strangers can't use your AI quota.
 *   - AI_DAILY_LIMIT (optional): max AI requests per day (100 by default).
 *   - AI_MODEL       (optional): force one Gemini model (otherwise chosen automatically).
 */

const AI_DEFAULT_MODEL = 'gemini-4-hydrogen';
const AI_DEFAULT_LIMIT = 100;

// ---------------------------------------------------------------------------
// 1. Entry point: the app sends a POST request here.
//    "POST" = a way of sending data to a web address (here, a small JSON text).
// ---------------------------------------------------------------------------
function doPost(e) {
  let result;
  try {
    const request = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    result = handleRequest(request);
  } catch (error) {
    console.error(error);
    result = { ok: false, message: 'Server error: ' + error.message };
  }
  // ContentService = Apps Script's way of answering with plain text (here JSON).
  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

// Opening the link in a browser (GET) just shows that the backend is alive.
function doGet() {
  return ContentService.createTextOutput(JSON.stringify({ ok: true, message: 'Dansk C1 backend is running.' }))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * Checks the access code, then runs the requested action.
 * @param {Object} request Ex. { action: 'ping', code: 'my-code' }
 */
function handleRequest(request) {
  const props = PropertiesService.getScriptProperties();
  const appCode = props.getProperty('APP_CODE');
  if (!appCode) return { ok: false, message: 'APP_CODE is missing in the Script Properties.' };
  if (String(request.code || '') !== appCode) return { ok: false, message: 'Wrong access code.' };

  if (request.action === 'ping') return pingAI();
  if (request.action === 'correct') return correctText(request.text, request.topic);
  if (request.action === 'deck') return getDeck(request.more);
  if (request.action === 'review') return reviewWord(request.id, request.known);
  if (request.action === 'grammar') return makeGrammarLesson();
  if (request.action === 'listening') return makeListening();
  if (request.action === 'speaking') return speakingFeedback(request.text, request.topic);
  if (request.action === 'chat') return chatTurn(request.scenario, request.history, request.voice);
  if (request.action === 'lookup') return lookupWord(request.word, request.sentence);
  if (request.action === 'addWord') return addOneWord(request);
  if (request.action === 'voice') return makeVoice(request.text, request.voice);
  if (request.action === 'reading') return makeReading();
  if (request.action === 'readingResult') return saveReadingResult(request);
  if (request.action === 'grammarResult') return saveGrammarResult(request.topic, request.score, request.total);
  return { ok: false, message: 'Unknown action: ' + request.action };
}

// ---------------------------------------------------------------------------
// 2. Step 2 test: ask Gemini for one short Danish sentence.
// ---------------------------------------------------------------------------
function pingAI() {
  const answer = askGemini(
    'Du er en venlig dansklærer. Svar kun på dansk, i én kort sætning.',
    'Sig hej til Grace og giv hende et nyttigt dansk ord på C1-niveau med forklaring.'
  );
  logRequest('ping', answer.ok ? answer.model : 'error: ' + answer.message);
  if (!answer.ok) return answer;
  return { ok: true, text: answer.text, model: answer.model };
}

// ---------------------------------------------------------------------------
// 2b. Step 3 – Writing: correct a text at C1 level and save the mistakes.
// ---------------------------------------------------------------------------
// The exact shape of the answer we want from Gemini (a "schema").
const CORRECTION_SCHEMA = {
  type: 'OBJECT',
  properties: {
    corrected_text: { type: 'STRING', description: 'The whole text, corrected and improved to natural C1 Danish.' },
    level: { type: 'STRING', description: 'Estimated CEFR level of the original text, e.g. B2, B2+, C1.' },
    feedback_en: { type: 'STRING', description: '2-3 encouraging sentences in English: strengths and the one thing to focus on.' },
    mistakes: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          original: { type: 'STRING', description: 'The wrong words, copied exactly from the text.' },
          correction: { type: 'STRING', description: 'The corrected words.' },
          type: { type: 'STRING', enum: ['grammar', 'word order', 'word choice', 'spelling', 'punctuation', 'style'] },
          explanation_en: { type: 'STRING', description: 'Short, simple explanation in English.' },
          rule_da: { type: 'STRING', description: 'The rule in one short Danish sentence.' },
        },
        required: ['original', 'correction', 'type', 'explanation_en', 'rule_da'],
      },
    },
    better_phrases: {
      type: 'ARRAY',
      description: '3 C1-level Danish words or expressions that would make this text richer.',
      items: {
        type: 'OBJECT',
        properties: {
          phrase: { type: 'STRING' },
          meaning_en: { type: 'STRING' },
          example_da: { type: 'STRING', description: 'One example sentence about the same topic.' },
        },
        required: ['phrase', 'meaning_en', 'example_da'],
      },
    },
  },
  required: ['corrected_text', 'level', 'feedback_en', 'mistakes', 'better_phrases'],
};

/**
 * Corrects Grace's text with Gemini (Hydrogen first), then saves the text and each
 * mistake in the Sheet ("Writing" and "Mistakes" tabs).
 * @param {string} text The text written in the app.
 * @param {string} topic The topic of the day.
 */
function correctText(text, topic) {
  text = String(text || '').trim();
  if (text.split(/\s+/).length < 20) return { ok: false, message: 'Write at least 20 words first. · Skriv mindst 20 ord.' };
  if (text.length > 6000) return { ok: false, message: 'Your text is too long (max about 900 words).' };

  const instructions = [
    'Du er en erfaren, venlig dansklærer for en voksen udlænding på B2-niveau, som vil nå C1.',
    'Ret teksten omhyggeligt: grammatik, ordstilling (inversion, ikke/aldrig i ledsætninger), bøjning, kongruens, præpositioner, stavning, tegnsætning og ordvalg.',
    'Find ALLE reelle fejl, men ret ikke ting, der allerede er korrekte. Hvis teksten er korrekt men lidt simpel, så giv "style"-forslag mod C1.',
    '"original" skal være kopieret præcist fra teksten. Forklaringer på engelsk skal være korte og enkle.',
  ].join(' ');
  const question = 'Emne: ' + (topic || '(frit emne)') + '\n\nTekst:\n' + text;

  const answer = askGemini(instructions, question, CORRECTION_SCHEMA, 'gemini-4-hydrogen');
  if (!answer.ok) { logRequest('correct', 'error: ' + answer.message); return answer; }

  let result;
  try { result = JSON.parse(answer.text); } catch (error) {
    return { ok: false, message: 'The AI answer was not readable. Please try again.' };
  }
  result.mistakes = result.mistakes || [];
  result.better_phrases = result.better_phrases || [];

  // Save in the Sheet so later steps (grammar, vocabulary) can train you on your own mistakes.
  const now = new Date();
  getOrCreateSheet('Writing', ['Date', 'Topic', 'Words', 'Level', 'Mistakes', 'Text', 'Corrected text'])
    .appendRow([now, topic || '', text.split(/\s+/).length, result.level, result.mistakes.length, text, result.corrected_text]);
  const mistakesSheet = getOrCreateSheet('Mistakes', ['Date', 'Type', 'Original', 'Correction', 'Explanation', 'Rule (da)']);
  result.mistakes.forEach(m => mistakesSheet.appendRow([now, m.type, m.original, m.correction, m.explanation_en, m.rule_da]));
  // New flashcards from this text: the C1 phrases + your word-choice and spelling mistakes.
  const phrasesAdded = addWords(result.better_phrases.map(p => ({ word: p.phrase, wordclass: 'udtryk', english: p.meaning_en, example_da: p.example_da, example_en: '', topic: 'writing' })), 'writing');
  const wordsAdded = addWords(result.mistakes.filter(m => m.type === 'word choice' || m.type === 'spelling')
    .map(m => ({ word: m.correction, wordclass: 'ikke: ' + m.original, english: m.explanation_en, example_da: m.rule_da, example_en: '', topic: 'writing' })), 'writing');
  logRequest('correct', answer.model + ' · ' + result.mistakes.length + ' mistakes');

  // Tell the app what was kept for later practice.
  result.saved = {
    phrases: phrasesAdded,
    words: wordsAdded,
    grammar: result.mistakes.filter(m => ['grammar', 'word order', 'style'].includes(m.type)).length,
  };
  result.ok = true;
  result.model = answer.model;
  return result;
}

// ---------------------------------------------------------------------------
// 2c. Step 4 – Vocabulary: flashcards with spaced repetition.
// ---------------------------------------------------------------------------
// "Spaced repetition": each card sits in a box (0 to 5). Know it → next box, seen later.
// Don't know it → back to box 0, seen again soon. Days to wait for each box:
const BOX_DAYS = [0, 1, 3, 7, 14, 30];
const NEW_WORDS_PER_DAY = 8;   // half business Danish, half daily life
const WORD_HEADERS = ['Added', 'Word', 'Word class', 'English', 'Example (da)', 'Example (en)', 'Topic', 'Source', 'Box', 'Due'];

const WORDS_SCHEMA = {
  type: 'OBJECT',
  properties: {
    words: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          word: { type: 'STRING', description: 'Danish word or expression. Verbs with "at", e.g. "at prioritere".' },
          wordclass: { type: 'STRING', description: 'In Danish, e.g. "navneord · en, -er", "udsagnsord", "tillægsord", "udtryk".' },
          english: { type: 'STRING' },
          example_da: { type: 'STRING', description: 'Natural example sentence, C1 level.' },
          example_en: { type: 'STRING' },
          topic: { type: 'STRING', enum: ['business', 'daily'] },
        },
        required: ['word', 'wordclass', 'english', 'example_da', 'example_en', 'topic'],
      },
    },
  },
  required: ['words'],
};

/** Today as text, e.g. "2026-12-15". */
function today_() { return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd'); }
/** The date in n days, as text. */
function inDays_(n) { return Utilities.formatDate(new Date(Date.now() + n * 864e5), Session.getScriptTimeZone(), 'yyyy-MM-dd'); }
/** A date cell from the Sheet as text (the Sheet may turn "2026-12-15" into a real date). */
function dayText_(value) {
  return value instanceof Date ? Utilities.formatDate(value, Session.getScriptTimeZone(), 'yyyy-MM-dd') : String(value || '');
}

/** Adds words to the "Words" tab (skips words that are already there). */
function addWords(words, source) {
  const sheet = getOrCreateSheet('Words', WORD_HEADERS);
  const known = new Set(sheet.getLastRow() > 1
    ? sheet.getRange(2, 2, sheet.getLastRow() - 1, 1).getValues().map(r => String(r[0]).toLowerCase().trim()) : []);
  const day = today_();
  let added = 0;
  words.forEach(w => {
    const key = String(w.word || '').toLowerCase().trim();
    if (!key || known.has(key)) return;
    known.add(key);
    sheet.appendRow([day, w.word, w.wordclass, w.english, w.example_da, w.example_en, w.topic, source, 0, day]);
    added++;
  });
  return added;   // how many new flashcards (words already in your deck are skipped)
}

/** Asks Gemini for today's new words (half business Danish), avoiding words already learned. */
function makeNewWords_(existingWords) {
  const instructions = [
    'Du er en dansklærer, som hjælper en voksen fransktalende kvinde fra B2 til C1.',
    'Hun bor i Danmark og søger job inden for marketing, CRM og projektledelse.',
    'Vælg nyttige ord og udtryk på C1-niveau, som en indfødt dansker faktisk bruger.',
  ].join(' ');
  const question = 'Giv mig ' + NEW_WORDS_PER_DAY + ' nye ord: ' + (NEW_WORDS_PER_DAY / 2) +
    ' med topic "business" (erhvervsdansk: marketing, CRM, projektledelse, møder, e-mails, jobsamtaler, forhandling)' +
    ' og ' + (NEW_WORDS_PER_DAY / 2) + ' med topic "daily" (hverdag, samfund, følelser, nyheder).' +
    '\nBrug IKKE disse ord, som hun allerede har: ' + existingWords.slice(-300).join(', ');
  const answer = askGemini(instructions, question, WORDS_SCHEMA, 'gemini-4-hydrogen');
  if (!answer.ok) return answer;
  try { return { ok: true, words: JSON.parse(answer.text).words || [], model: answer.model }; }
  catch (error) { return { ok: false, message: 'The AI answer was not readable. Please try again.' }; }
}

/**
 * Today's flashcards: all cards that are due, plus today's new AI words
 * (created on the first visit of the day).
 */
function getDeck(more) {
  const sheet = getOrCreateSheet('Words', WORD_HEADERS);
  const day = today_();
  let rows = sheet.getLastRow() > 1 ? sheet.getRange(2, 1, sheet.getLastRow() - 1, WORD_HEADERS.length).getValues() : [];
  let note = '';

  const newToday = rows.filter(r => dayText_(r[0]) === day && r[7] === 'ai').length;
  if (newToday === 0 || more) {   // more = you finished today's cards and want 8 extra words
    const made = makeNewWords_(rows.map(r => String(r[1])));
    if (made.ok) {
      addWords(made.words, 'ai');
      logRequest('deck', made.model + ' · ' + made.words.length + ' new words');
      rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, WORD_HEADERS.length).getValues();
    } else {
      note = made.message;   // no new words today, but the review cards still work
    }
  }

  const cards = rows
    .map((r, i) => ({ id: i + 2, w: r[1], cls: r[2], en: r[3], exda: r[4], exen: r[5], topic: r[6], box: Number(r[8]) || 0, due: dayText_(r[9]) }))
    .filter(c => c.w && c.due <= day)
    .sort((a, b) => a.box - b.box)   // hardest cards first
    .slice(0, 30);
  return { ok: true, cards: cards, total: rows.length, note: note };
}

/**
 * Saves the answer for one card: known → next box (seen later), not known → box 0 (seen tomorrow).
 * @param {number} id The row of the word in the "Words" tab.
 * @param {boolean} known
 */
function reviewWord(id, known) {
  const sheet = getOrCreateSheet('Words', WORD_HEADERS);
  id = Number(id);
  if (!(id >= 2 && id <= sheet.getLastRow())) return { ok: false, message: 'Unknown card.' };
  const box = known ? Math.min((Number(sheet.getRange(id, 9).getValue()) || 0) + 1, BOX_DAYS.length - 1) : 0;
  const due = inDays_(known ? BOX_DAYS[box] : 1);
  sheet.getRange(id, 9, 1, 2).setValues([[box, due]]);
  return { ok: true, box: box, due: due };
}

// ---------------------------------------------------------------------------
// 2d. Step 5 – Grammar: a short lesson + exercises built from your own mistakes.
// ---------------------------------------------------------------------------
const GRAMMAR_SCHEMA = {
  type: 'OBJECT',
  properties: {
    topic_da: { type: 'STRING', description: 'Short title in Danish, e.g. "Præpositioner: i, på, med".' },
    topic_en: { type: 'STRING' },
    rule_da: { type: 'STRING', description: 'The rule in 1-2 simple Danish sentences.' },
    rule_en: { type: 'STRING', description: 'The same rule explained simply in English.' },
    questions: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          options: { type: 'ARRAY', items: { type: 'STRING' }, description: '2 or 3 full Danish sentences; exactly one is correct.' },
          answer: { type: 'INTEGER', description: 'Index (from 0) of the correct sentence.' },
          explanation: { type: 'STRING', description: 'Why, in one Danish sentence followed by one English sentence.' },
          own: { type: 'BOOLEAN', description: 'true if this exercise is built directly from one of her own sentences.' },
        },
        required: ['options', 'answer', 'explanation'],
      },
    },
  },
  required: ['topic_da', 'topic_en', 'rule_da', 'rule_en', 'questions'],
};

/** Builds today's grammar lesson from the most frequent recent mistakes. */
function makeGrammarLesson() {
  const sheet = getOrCreateSheet('Mistakes', ['Date', 'Type', 'Original', 'Correction', 'Explanation', 'Rule (da)']);
  const rows = sheet.getLastRow() > 1 ? sheet.getRange(2, 1, sheet.getLastRow() - 1, 6).getValues() : [];
  const recent = rows.slice(-40).filter(r => r[1] !== 'spelling' && r[1] !== 'punctuation')
    .map(r => '- [' + r[1] + '] "' + r[2] + '" → "' + r[3] + '" (' + r[5] + ')');

  const instructions = [
    'Du er en dansklærer for en voksen fransktalende kvinde, som vil fra B2 til C1.',
    'Hun søger job inden for marketing, CRM og projektledelse.',
    'Lav en kort grammatiklektion med 6 opgaver: vælg den korrekte sætning blandt 2-3 sætninger.',
    'De forkerte sætninger skal indeholde typiske fejl, som hun selv laver. Halvdelen af sætningerne skal handle om arbejdslivet (møder, e-mails, kampagner, kunder, projekter), resten om hverdagen.',
    'Placér det rigtige svar tilfældigt (ikke altid først).',
    'Hvis der er fejl fra hendes egne tekster: lav mindst 2 opgaver direkte ud fra hendes egne sætninger (hendes original mod den rettede version) og sæt own=true på dem.',
  ].join(' ');
  const question = recent.length
    ? 'Her er hendes seneste fejl. Vælg det grammatiske emne, der går igen oftest, og træn det:\n' + recent.join('\n')
    : 'Hun har ingen registrerede fejl endnu. Vælg et typisk B2→C1-emne (fx ordstilling i ledsætninger, præpositioner, førnutid/datid, bestemt/ubestemt form).';

  const answer = askGemini(instructions, question, GRAMMAR_SCHEMA, 'gemini-4-hydrogen');
  if (!answer.ok) return answer;
  let lesson;
  try { lesson = JSON.parse(answer.text); } catch (error) { return { ok: false, message: 'The AI answer was not readable. Please try again.' }; }
  // Keep only well-formed questions (2-3 options, a valid answer number).
  lesson.questions = (lesson.questions || []).filter(q => Array.isArray(q.options) && q.options.length >= 2 && q.answer >= 0 && q.answer < q.options.length);
  if (!lesson.questions.length) return { ok: false, message: 'The AI made no usable exercises. Please try again.' };
  logRequest('grammar', answer.model + ' · ' + lesson.topic_da + ' · from ' + recent.length + ' mistakes');
  lesson.ok = true;
  lesson.fromMistakes = recent.length;
  lesson.model = answer.model;
  return lesson;
}

/** Saves the score of a grammar lesson in the "Grammar" tab. */
function saveGrammarResult(topic, score, total) {
  getOrCreateSheet('Grammar', ['Date', 'Topic', 'Score', 'Total']).appendRow([new Date(), String(topic || ''), Number(score) || 0, Number(total) || 0]);
  return { ok: true };
}

// ---------------------------------------------------------------------------
// 2e. Step 6 – Listening: a short news-style text + questions (read aloud by the phone).
// ---------------------------------------------------------------------------
const LISTENING_SCHEMA = {
  type: 'OBJECT',
  properties: {
    title: { type: 'STRING' },
    kind: { type: 'STRING', enum: ['business', 'daily'] },
    text: { type: 'STRING', description: '150-200 words of natural spoken Danish, C1 level, like a radio news item or podcast.' },
    questions: {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          q_da: { type: 'STRING' },
          q_en: { type: 'STRING' },
          options: { type: 'ARRAY', items: { type: 'STRING' }, description: '3 short Danish answers, one correct.' },
          answer: { type: 'INTEGER', description: 'Index (from 0) of the correct answer.' },
        },
        required: ['q_da', 'q_en', 'options', 'answer'],
      },
    },
    words: {
      type: 'ARRAY', description: '3 useful C1 words from the text.',
      items: { type: 'OBJECT', properties: { word: { type: 'STRING' }, english: { type: 'STRING' } }, required: ['word', 'english'] },
    },
  },
  required: ['title', 'kind', 'text', 'questions', 'words'],
};

function makeListening() {
  const kind = Math.random() < 0.5 ? 'business' : 'daily';
  const instructions = 'Du skriver korte lytteøvelser på dansk C1-niveau til en voksen, der søger job i marketing, CRM og projektledelse. Skriv naturligt talt dansk, som i P1 eller en podcast.';
  const question = (kind === 'business'
    ? 'Skriv et kort nyhedsindslag om erhvervslivet (fx marketing, digitalisering, arbejdsmarkedet, ledelse, kundeservice i danske virksomheder).'
    : 'Skriv et kort nyhedsindslag om hverdagen og samfundet i Danmark (fx bolig, transport, sundhed, kultur, klima).')
    + ' Lav 4 forståelsesspørgsmål med 3 svarmuligheder; placér det rigtige svar tilfældigt.';
  const answer = askGemini(instructions, question, LISTENING_SCHEMA, 'gemini-4-hydrogen');
  if (!answer.ok) return answer;
  let lesson;
  try { lesson = JSON.parse(answer.text); } catch (error) { return { ok: false, message: 'The AI answer was not readable. Please try again.' }; }
  lesson.questions = (lesson.questions || []).filter(q => Array.isArray(q.options) && q.answer >= 0 && q.answer < q.options.length);
  if (!lesson.text || !lesson.questions.length) return { ok: false, message: 'The AI made no usable exercise. Please try again.' };
  logRequest('listening', answer.model + ' · ' + lesson.title);
  lesson.ok = true;
  lesson.model = answer.model;
  return lesson;
}

// ---------------------------------------------------------------------------
// 2e-bis. Læsning (Reading): a text with 10-15 gaps, like the official Danish tests.
// The AI writes the text with numbered gaps [1], [2]… and a word bank (right words + wrong forms).
// ---------------------------------------------------------------------------
const READING_SCHEMA = {
  type: 'OBJECT',
  properties: {
    title: { type: 'STRING' },
    kind: { type: 'STRING', enum: ['business', 'daily'] },
    text: { type: 'STRING', description: '150-220 words of Danish (C1). Each gap is written as [1], [2], [3]… in order, with spaces around it.' },
    gaps: {
      type: 'ARRAY', description: 'One entry per gap, in the same order as in the text.',
      items: {
        type: 'OBJECT',
        properties: {
          answer: { type: 'STRING', description: 'The one correct word (or two words) exactly as it must stand in the text.' },
          wordclass: { type: 'STRING', enum: ['verbum', 'adjektiv', 'substantiv', 'adverbium', 'præposition', 'pronomen', 'konjunktion'] },
          explanation_en: { type: 'STRING', description: 'One short English sentence: the rule that decides the form (e.g. strong verb, -t for et-words).' },
        },
        required: ['answer', 'wordclass', 'explanation_en'],
      },
    },
    distractors: { type: 'ARRAY', items: { type: 'STRING' }, description: '4 wrong words for the word bank: wrong forms of the right words (e.g. stiget for steget, positivt for positiv), which fit no gap.' },
  },
  required: ['title', 'kind', 'text', 'gaps', 'distractors'],
};

function makeReading() {
  const kind = Math.random() < 0.5 ? 'business' : 'daily';
  const instructions = [
    'Du laver læseopgaver på dansk C1-niveau som i de officielle danskprøver (Prøve i Dansk 3 / Studieprøven): en tekst med huller, hvor man skal indsætte det rigtige ord i den rigtige form.',
    'Eleven er en voksen fransktalende kvinde, der søger job i marketing, CRM og projektledelse.',
    'Lav mellem 10 og 15 huller (helst 12). Hvert hul tester en form: verbets tid eller participium (fx steget, besluttede), adjektivets bøjning (-t / -e), bestemt/ubestemt form, komparativ, pronomen (sin/hans), præposition eller konjunktion.',
    'Kun ét ord i ordbanken må passe i hvert hul. Svarene skal stå præcis som i teksten (stort bogstav hvis hullet starter en sætning).',
    'Skriv hullerne som [1], [2], [3] … i rækkefølge. Skriv naturligt, sammenhængende dansk.',
  ].join(' ');
  const question = kind === 'business'
    ? 'Skriv en tekst om arbejdslivet: fx en marketingkampagne, et CRM-projekt, et møde, en kundesag, et jobskifte eller en jobsamtale.'
    : 'Skriv en tekst om hverdagen og samfundet i Danmark: fx bolig, transport, sundhed, kultur, fritid eller klima.';
  const answer = askGemini(instructions, question, READING_SCHEMA, 'gemini-4-hydrogen');
  if (!answer.ok) return answer;
  let lesson;
  try { lesson = JSON.parse(answer.text); } catch (error) { return { ok: false, message: 'The AI answer was not readable. Please try again.' }; }
  const fixed = cleanReading_(lesson);
  if (!fixed) return { ok: false, message: 'The AI made no usable text. Please try again.' };
  logRequest('reading', answer.model + ' · ' + fixed.title + ' · ' + fixed.gaps.length + ' gaps');
  fixed.ok = true;
  fixed.model = answer.model;
  return fixed;
}

/** Checks the AI text: numbers the gaps 1..n in order, keeps only gaps that have an answer, builds the word bank. */
function cleanReading_(lesson) {
  const gaps = Array.isArray(lesson.gaps) ? lesson.gaps : [];
  let text = String(lesson.text || '');
  const used = [];
  text = text.replace(/\[(\d+)\]/g, (m, num) => {
    const g = gaps[Number(num) - 1];
    if (!g || !String(g.answer || '').trim() || used.indexOf(g) >= 0) return '…';
    used.push(g);
    return '[' + used.length + ']';
  });
  if (used.length < 6) return null;
  const answers = used.map(g => String(g.answer).trim());
  const distractors = (lesson.distractors || []).map(d => String(d).trim())
    .filter((d, i, all) => d && answers.indexOf(d) < 0 && all.indexOf(d) === i).slice(0, 5);
  const bank = answers.concat(distractors);
  for (let i = bank.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = bank[i]; bank[i] = bank[j]; bank[j] = t; }
  return {
    title: String(lesson.title || 'Læsning'), kind: lesson.kind === 'business' ? 'business' : 'daily', text: text,
    gaps: used.map(g => ({ answer: String(g.answer).trim(), wordclass: String(g.wordclass || ''), explanation_en: String(g.explanation_en || '') })),
    bank: bank,
  };
}

/** Saves the score (tab "Reading") and each wrong gap as a mistake, so the next Grammatik lessons train it. */
function saveReadingResult(request) {
  getOrCreateSheet('Reading', ['Date', 'Title', 'Score', 'Total'])
    .appendRow([new Date(), String(request.title || ''), Number(request.score) || 0, Number(request.total) || 0]);
  const mistakes = (Array.isArray(request.mistakes) ? request.mistakes : []).slice(0, 15);
  if (mistakes.length) {
    const sheet = getOrCreateSheet('Mistakes', ['Date', 'Type', 'Original', 'Correction', 'Explanation', 'Rule (da)']);
    mistakes.forEach(m => sheet.appendRow([new Date(), 'grammar', String(m.original || '').slice(0, 500), String(m.correction || '').slice(0, 500),
      String(m.explanation || '').slice(0, 500), 'Læsning · ' + String(m.wordclass || '')]));
  }
  return { ok: true, saved: mistakes.length };
}

// ---------------------------------------------------------------------------
// 2f. Step 7 – Speaking: feedback on what you said, and role-play conversations.
// ---------------------------------------------------------------------------
const SPEAKING_SCHEMA = {
  type: 'OBJECT',
  properties: {
    feedback_en: { type: 'STRING', description: '2-3 encouraging sentences in English: what went well, one thing to improve.' },
    better_version: { type: 'STRING', description: 'How a native speaker would say the same thing, natural spoken Danish, C1.' },
    mistakes: CORRECTION_SCHEMA.properties.mistakes,
    phrases: {
      type: 'ARRAY', description: '3 spoken C1 expressions or connectors she could use next time.',
      items: { type: 'OBJECT', properties: { phrase: { type: 'STRING' }, meaning_en: { type: 'STRING' } }, required: ['phrase', 'meaning_en'] },
    },
  },
  required: ['feedback_en', 'better_version', 'mistakes', 'phrases'],
};

/** Feedback on a spoken answer (the text comes from the phone's speech-to-text or dictation). */
function speakingFeedback(text, topic) {
  text = String(text || '').trim();
  if (text.split(/\s+/).length < 10) return { ok: false, message: 'Say or type at least 10 words first. · Sig mindst 10 ord.' };
  const instructions = [
    'Du er en venlig dansklærer. Teksten er en automatisk transskription af mundtlig dansk fra en voksen på B2-niveau, der vil nå C1.',
    'Ignorér manglende tegnsætning og små transskriptionsfejl. Fokusér på grammatik, ordstilling, ordvalg og naturlige mundtlige vendinger.',
    '"original" skal være kopieret præcist fra teksten.',
  ].join(' ');
  const answer = askGemini(instructions, 'Emne: ' + (topic || '(frit)') + '\n\nHun sagde:\n' + text, SPEAKING_SCHEMA, 'gemini-4-hydrogen');
  if (!answer.ok) return answer;
  let result;
  try { result = JSON.parse(answer.text); } catch (error) { return { ok: false, message: 'The AI answer was not readable. Please try again.' }; }
  result.mistakes = result.mistakes || [];
  result.phrases = result.phrases || [];
  const mistakesSheet = getOrCreateSheet('Mistakes', ['Date', 'Type', 'Original', 'Correction', 'Explanation', 'Rule (da)']);
  result.mistakes.forEach(m => mistakesSheet.appendRow([new Date(), m.type, m.original, m.correction, m.explanation_en, m.rule_da]));
  addWords(result.phrases.map(p => ({ word: p.phrase, wordclass: 'udtryk', english: p.meaning_en, example_da: '', example_en: '', topic: 'writing' })), 'speaking');
  logRequest('speaking', answer.model + ' · ' + result.mistakes.length + ' mistakes');
  result.ok = true;
  result.model = answer.model;
  return result;
}

// The role-play scenarios (the app shows the same list).
const SCENARIOS = {
  interview: 'Du er HR-chef i en dansk virksomhed og holder en jobsamtale med Grace til en stilling som marketing- og CRM-koordinator. Stil ét spørgsmål ad gangen.',
  client: 'Du er en kunde i en dansk virksomhed. Grace er projektleder og holder et møde med dig om en ny kampagne, der er forsinket. Vær venlig men krævende.',
  colleague: 'Du er en dansk kollega, der småsnakker med Grace ved kaffemaskinen om weekenden, nyheder og arbejdet.',
  manager: 'Du er Graces nye leder. I holder en 1:1-samtale om hendes mål, opgaver og trivsel de første måneder.',
};
const CHAT_SCHEMA = {
  type: 'OBJECT',
  properties: {
    reply: { type: 'STRING', description: 'Your next line in the role-play, natural spoken Danish, 1-2 short sentences (max 30 words), ending so she can answer.' },
    fix: { type: 'STRING', description: 'If her last message had a real mistake: the corrected sentence. Otherwise an empty string.' },
    fix_en: { type: 'STRING', description: 'Very short English explanation of the fix, or empty.' },
  },
  required: ['reply', 'fix', 'fix_en'],
};

/**
 * One turn of a role-play conversation.
 * @param {string} scenario One of the SCENARIOS keys.
 * @param {Object[]} history [{role:'ai'|'me', text:'…'}, …] The conversation so far.
 */
function chatTurn(scenario, history, withVoice) {
  const role = SCENARIOS[scenario];
  if (!role) return { ok: false, message: 'Unknown scenario.' };
  history = (Array.isArray(history) ? history : []).slice(-20);
  const instructions = role + ' Tal altid dansk på et naturligt C1-niveau, men hold det kort. Bliv i rollen. Hvis hendes sidste besked har en reel fejl, så giv rettelsen i "fix" (ellers tom tekst).';
  const transcript = history.length
    ? history.map(h => (h.role === 'me' ? 'Grace: ' : 'Dig: ') + String(h.text || '').slice(0, 1000)).join('\n')
    : '(Samtalen er ikke startet. Start den med en naturlig første replik.)';
  const started = Date.now();
  const answer = askGemini(instructions, transcript, CHAT_SCHEMA, 'fast');   // conversation: fastest model, so the reply comes quickly
  if (!answer.ok) return answer;
  let result;
  try { result = JSON.parse(answer.text); } catch (error) { return { ok: false, message: 'The AI answer was not readable. Please try again.' }; }
  if (result.fix) {
    const last = history.filter(h => h.role === 'me').pop();
    getOrCreateSheet('Mistakes', ['Date', 'Type', 'Original', 'Correction', 'Explanation', 'Rule (da)'])
      .appendRow([new Date(), 'conversation', last ? last.text : '', result.fix, result.fix_en, '']);
  }
  result.ok = true;
  result.textSeconds = Math.round((Date.now() - started) / 100) / 10;
  if (withVoice) {
    const voiceStart = Date.now();   // also send the reply as natural speech, so the app needs only one request
    const voice = makeVoice(result.reply, scenario, true);
    if (voice.ok) { result.audio = voice.audio; result.mime = voice.mime; }
    else result.voiceError = voice.message;
    result.voiceSeconds = Math.round((Date.now() - voiceStart) / 100) / 10;
  }
  return result;
}

// ---------------------------------------------------------------------------
// Tap a word in Lytning: the AI explains it (dictionary form, meaning), and you can save it as a flashcard.
// ---------------------------------------------------------------------------
const LOOKUP_SCHEMA = {
  type: 'OBJECT',
  properties: {
    lemma: { type: 'STRING', description: 'Dictionary form to learn. Verbs with "at" (and the preposition when it belongs to the meaning here, e.g. "at satse på"); nouns with en/et; adjectives in basic form.' },
    wordclass: { type: 'STRING', description: 'Danish word class, e.g. verbum, substantiv (en/et), adjektiv, adverbium, udtryk.' },
    english: { type: 'STRING', description: 'Short English meaning in this context.' },
    form_note: { type: 'STRING', description: 'One short Danish note on the form in the text, e.g. "satser" = nutid af at satse. Empty if the word is already in dictionary form.' },
    example_da: { type: 'STRING', description: 'A short example sentence based on the text sentence.' },
    example_en: { type: 'STRING', description: 'English translation of the example.' },
  },
  required: ['lemma', 'wordclass', 'english', 'form_note', 'example_da', 'example_en'],
};

function lookupWord(word, sentence) {
  word = String(word || '').trim().slice(0, 60);
  if (!word) return { ok: false, message: 'No word.' };
  const answer = askGemini(
    'Du er en dansk ordbog for en voksen, der lærer dansk på B2→C1-niveau. Forklar ordet, som det bruges i sætningen.',
    'Ord: ' + word + '\nSætning: ' + String(sentence || '').slice(0, 600),
    LOOKUP_SCHEMA, 'fast');
  if (!answer.ok) return answer;
  try {
    const result = JSON.parse(answer.text);
    result.ok = true;
    return result;
  } catch (error) {
    return { ok: false, message: 'The AI answer was not readable. Please try again.' };
  }
}

function addOneWord(w) {
  const added = addWords([{ word: w.word, wordclass: w.wordclass, english: w.english, example_da: w.example_da, example_en: w.example_en, topic: 'listening' }], 'listening');
  return { ok: true, added: added };   // added = 0 if the word was already in your flashcards
}

// ---------------------------------------------------------------------------
// Natural voice: Gemini text-to-speech ("TTS") reads Danish text aloud like a real person.
// Each role has its own voice. You can force one voice with the property AI_VOICE (ex. Kore).
// ---------------------------------------------------------------------------
const VOICES = { listening: 'Kore', interview: 'Charon', client: 'Puck', manager: 'Aoede', colleague: 'Leda', feedback: 'Kore' };

function makeVoice(text, who, fast) {
  text = String(text || '').trim().slice(0, 4000);
  if (!text) return { ok: false, message: 'No text to read.' };
  const props = PropertiesService.getScriptProperties();
  const key = props.getProperty('GEMINI_API_KEY');
  if (!key) return { ok: false, message: 'GEMINI_API_KEY is missing in the Script Properties.' };
  if (!reserveAIRequest(props)) return { ok: false, message: 'Daily AI limit reached. Try again tomorrow.' };
  const voiceName = props.getProperty('AI_VOICE') || VOICES[who] || 'Kore';
  const body = {
    contents: [{ role: 'user', parts: [{ text: text }] }],
    generationConfig: {
      responseModalities: ['AUDIO'],
      speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voiceName } } },
    },
  };
  let models = JSON.parse(props.getProperty('TTS_MODELS') || '[]');
  let listFetched = false;
  if (!models.length) { models = findVoiceModels(key); listFetched = true; }
  if (!models.length) return { ok: false, message: 'No AI voice model found for this key.' };
  if (fast) models = models.filter(m => /lite/.test(m)).concat(models.filter(m => !/lite/.test(m)));   // conversation: quickest voice first

  let response = null, model = '', tries = 0;
  for (let i = 0; i < models.length && tries < 3; i++) {
    model = models[i];
    tries++;
    response = postToGemini_(model, key, body);
    let code = response.getResponseCode();
    if (code === 400 && /voice/i.test(response.getContentText())) {   // unknown voice name: use the default voice
      const plain = JSON.parse(JSON.stringify(body));
      delete plain.generationConfig.speechConfig;
      response = postToGemini_(model, key, plain);
      code = response.getResponseCode();
    }
    if (code === 200) { props.setProperty('TTS_MODELS', JSON.stringify([model].concat(models.filter(m => m !== model)))); break; }
    if (code === 404 && !listFetched) { models = findVoiceModels(key); listFetched = true; i = -1; continue; }
    if (![429, 500, 503].includes(code)) break;
  }
  const status = response.getResponseCode();
  if (status !== 200) {
    console.error('Gemini voice (' + model + ') answered ' + status + ': ' + response.getContentText().slice(0, 1000));
    return { ok: false, message: aiErrorMessage(status, response.getContentText()) };
  }
  const parts = (((JSON.parse(response.getContentText()).candidates || [])[0] || {}).content || {}).parts || [];
  const audio = parts.map(p => p.inlineData).filter(Boolean)[0];
  if (!audio || !audio.data) return { ok: false, message: 'The AI voice sent no sound. Try again.' };
  return { ok: true, audio: audio.data, mime: audio.mimeType || 'audio/L16;rate=24000', model: model };
}

/** Plain call to a Gemini model (no "thinking" setting: voice models don't use it). */
function postToGemini_(model, key, body) {
  return UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent', {
    method: 'post', contentType: 'application/json', headers: { 'x-goog-api-key': key },
    payload: JSON.stringify(body), muteHttpExceptions: true,
  });
}

/** Finds the voice models ("tts") this key can use: Flash before Lite (more natural), newest first, Pro last. */
function findVoiceModels(key) {
  const response = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', {
    headers: { 'x-goog-api-key': key }, muteHttpExceptions: true,
  });
  if (response.getResponseCode() !== 200) return [];
  const names = (JSON.parse(response.getContentText()).models || [])
    .filter(m => (m.supportedGenerationMethods || []).includes('generateContent'))
    .map(m => String(m.name || '').replace(/^models\//, ''))
    .filter(n => /tts/.test(n));
  const score = n => [/pro/.test(n) ? 0 : 1, parseFloat((n.match(/^gemini-(\d+(?:\.\d+)?)/) || [0, 0])[1]), /lite/.test(n) ? 0 : 1];
  return names.sort((a, b) => {
    const sa = score(a), sb = score(b);
    for (let i = 0; i < sa.length; i++) if (sa[i] !== sb[i]) return sb[i] - sa[i];
    return a.length - b.length;
  }).slice(0, 4);
}

// ---------------------------------------------------------------------------
// 3. Talking to Gemini (reused by every later step).
// ---------------------------------------------------------------------------
/**
 * Sends instructions + a question to Gemini and returns its text answer.
 * Tries up to 3 models: if one is overloaded (503) it moves on to the next.
 * @param {string} instructions How the AI should behave (the "system instruction").
 * @param {string} question What we ask.
 * @param {Object=} schema Optional: the exact shape of a JSON answer.
 * @param {string=} preferModel Optional: try this model first (ex. 'gemini-4-hydrogen' for corrections).
 * @return {{ok:boolean, text?:string, model?:string, message?:string}}
 */
function askGemini(instructions, question, schema, preferModel) {
  const props = PropertiesService.getScriptProperties();
  if (props.getProperty('ANTHROPIC_API_KEY')) return askClaude(instructions, question, schema, preferModel);   // Claude key saved: use Claude for all text
  const key = props.getProperty('GEMINI_API_KEY');
  if (!key) return { ok: false, message: 'GEMINI_API_KEY is missing in the Script Properties.' };
  if (!reserveAIRequest(props)) return { ok: false, message: 'Daily AI limit reached. Try again tomorrow.' };

  const body = {
    systemInstruction: { parts: [{ text: instructions }] },
    contents: [{ role: 'user', parts: [{ text: question }] }],
    generationConfig: { temperature: 0.7 },
  };
  if (schema) {
    body.generationConfig.responseMimeType = 'application/json';
    body.generationConfig.responseSchema = schema;
  }

  // The list of models to try, best first (remembered between requests).
  let models = props.getProperty('AI_MODEL') ? [props.getProperty('AI_MODEL').trim()]
    : JSON.parse(props.getProperty('AI_MODELS') || '[]');
  let listFetched = false;
  if (!models.length) { models = findAvailableModels(key); listFetched = true; }
  if (!models.length) models = [AI_DEFAULT_MODEL];
  if (preferModel === 'fast') preferModel = models.filter(m => /lite/.test(m))[0] || '';   // 'fast' = a quick "lite" model
  if (preferModel && !props.getProperty('AI_MODEL')) models = [preferModel].concat(models.filter(m => m !== preferModel));

  let response = null, model = '', tries = 0;
  for (let i = 0; i < models.length && tries < 3; i++) {
    model = models[i];
    tries++;
    response = callGemini(model, key, body);
    const code = response.getResponseCode();
    if (code === 200) {
      // The model that worked goes first next time.
      if (!props.getProperty('AI_MODEL')) {
        props.setProperty('AI_MODELS', JSON.stringify([model].concat(models.filter(m => m !== model))));
      }
      break;
    }
    if (code === 404 && !listFetched && !props.getProperty('AI_MODEL')) {
      models = findAvailableModels(key);   // model retired: ask Google for a fresh list, once
      listFetched = true;
      i = -1;
      continue;
    }
    if (![429, 500, 503].includes(code)) break;   // other errors: no point trying another model
  }

  const status = response.getResponseCode();
  if (status !== 200) {
    console.error('Gemini (' + model + ') answered ' + status + ': ' + response.getContentText().slice(0, 1000));
    return { ok: false, message: aiErrorMessage(status, response.getContentText()) };
  }
  const data = JSON.parse(response.getContentText());
  const parts = (((data.candidates || [])[0] || {}).content || {}).parts || [];
  const text = parts.map(p => p.text || '').join('').trim();
  if (!text) return { ok: false, message: 'The AI sent an empty answer. Try again.' };
  return { ok: true, text: text, model: model };
}


// ---------------------------------------------------------------------------
// Claude (Anthropic) for all text answers, when the property ANTHROPIC_API_KEY is set.
// The natural voice still comes from Gemini (Claude has no voice), so keep GEMINI_API_KEY too.
// Optional properties: CLAUDE_MODEL (default claude-opus-5-6), CLAUDE_CHAT_MODEL (for conversations).
// ---------------------------------------------------------------------------
const CLAUDE_DEFAULT_MODEL = 'claude-opus-5-6';

function askClaude(instructions, question, schema, preferModel) {
  const props = PropertiesService.getScriptProperties();
  const key = props.getProperty('ANTHROPIC_API_KEY');
  if (!reserveAIRequest(props)) return { ok: false, message: 'Daily AI limit reached. Try again tomorrow.' };
  const fast = preferModel === 'fast';   // conversation: answer quickly
  const model = (fast && props.getProperty('CLAUDE_CHAT_MODEL')) || props.getProperty('CLAUDE_MODEL') || CLAUDE_DEFAULT_MODEL;
  const body = {
    model: model,
    max_tokens: 16000,
    system: instructions,
    messages: [{ role: 'user', content: question }],
    output_config: { effort: fast ? 'low' : 'medium' },   // effort = how long Claude thinks before answering
  };
  if (schema) body.output_config.format = { type: 'json_schema', schema: toJsonSchema_(schema) };
  const headers = { 'x-api-key': key, 'anthropic-version': '2026-10-21' };
  if (!/haiku/.test(model)) {   // if Claude declines for safety reasons, Anthropic retries on another model
    body.fallbacks = 'default';
    headers['anthropic-beta'] = 'server-side-fallback-2026-07-01';
  }

  let response = null, data = null;
  for (let attempt = 0; attempt < 2; attempt++) {
    response = UrlFetchApp.fetch('https://api.anthropic.com/v1/messages', {
      method: 'post', contentType: 'application/json', headers: headers,
      payload: JSON.stringify(body), muteHttpExceptions: true,
    });
    const code = response.getResponseCode();
    if (code === 200) {
      data = JSON.parse(response.getContentText());
      if (data.stop_reason === 'schema_enforcement_failed') { data = null; continue; }   // answer didn't fit the shape: ask again once
      break;
    }
    if ([429, 500, 529].includes(code) && attempt === 0) { Utilities.sleep(1500); continue; }   // busy: wait a moment, try once more
    break;
  }
  if (!data) {
    const status = response.getResponseCode();
    let detail = '';
    try { detail = JSON.parse(response.getContentText()).error.message || ''; } catch (error) { /* no detail */ }
    console.error('Claude (' + model + ') answered ' + status + ': ' + response.getContentText().slice(0, 1000));
    if (status === 200) return { ok: false, message: 'The AI answer had the wrong shape. Please try again.' };
    if (status === 401) return { ok: false, message: 'Anthropic refused the key. Check ANTHROPIC_API_KEY in the Script Properties.' };
    if (status === 402 || /credit|billing/i.test(detail)) return { ok: false, message: 'Your Anthropic account has no credit left. Add credit on platform.claude.com.' };
    if (status === 429) return { ok: false, message: 'Too many AI requests right now. Try again in a minute.' };
    if (status === 529 || status === 500) return { ok: false, message: 'Claude is very busy right now. Try again in a minute.' };
    return { ok: false, message: 'Claude refused the request (' + status + ')' + (detail ? ': ' + detail.slice(0, 200) : '.') };
  }
  if (data.stop_reason === 'refusal') return { ok: false, message: 'The AI declined this request. Try different wording.' };
  if (data.stop_reason === 'max_tokens') return { ok: false, message: 'The AI answer was too long. Please try again.' };
  const text = (data.content || []).filter(b => b.type === 'text').map(b => b.text).join('').trim();
  if (!text) return { ok: false, message: 'The AI sent an empty answer. Try again.' };
  return { ok: true, text: text, model: data.model || model };
}

/** Turns our Gemini-style schemas (type: 'OBJECT') into the JSON Schema Claude expects. */
function toJsonSchema_(g) {
  const out = {};
  if (g.type) out.type = String(g.type).toLowerCase();
  if (g.description) out.description = g.description;
  if (g.enum) out.enum = g.enum;
  if (g.items) out.items = toJsonSchema_(g.items);
  if (g.properties) {
    out.properties = {};
    Object.keys(g.properties).forEach(k => { out.properties[k] = toJsonSchema_(g.properties[k]); });
    out.required = g.required || [];
    out.additionalProperties = false;
  }
  return out;
}

function testClaude() {
  const props = PropertiesService.getScriptProperties();
  if (!props.getProperty('ANTHROPIC_API_KEY')) { console.log('Add ANTHROPIC_API_KEY in the Script Properties first.'); return; }
  const result = askClaude('Du er en venlig dansklærer.', 'Skriv én kort sætning på dansk til Grace.', null, 'fast');
  console.log(result.ok ? 'Claude OK (' + result.model + '): ' + result.text : result.message);
}

/** One call to Gemini. UrlFetchApp = "fetch a web address". muteHttpExceptions: get errors back instead of crashing. */
function callGemini(model, key, body) {
  const send = b => UrlFetchApp.fetch(
    'https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(model) + ':generateContent', {
      method: 'post',
      contentType: 'application/json',
      headers: { 'x-goog-api-key': key },
      payload: JSON.stringify(b),
      muteHttpExceptions: true,
    });
  // Recent models "think" before answering, which is slow. Minimal thinking is enough here.
  const thinking = thinkingSetting(model);
  if (!thinking) return send(body);
  const fast = JSON.parse(JSON.stringify(body));
  fast.generationConfig.thinkingConfig = thinking;
  const response = send(fast);
  if (response.getResponseCode() === 400 && /thinking/i.test(response.getContentText())) return send(body);
  return response;
}

/** "Think as little as possible" setting, depending on the model version. */
function thinkingSetting(model) {
  const version = parseFloat((String(model).match(/^gemini-(\d+(?:\.\d+)?)/) || [0, 0])[1]);
  if (version >= 3) return { thinkingLevel: 'low' };
  if (version >= 2.5) return { thinkingBudget: 0 };
  return null;
}

/** Asks Google which models this key can use, and ranks them best first. */
function findAvailableModels(key) {
  const response = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', {
    headers: { 'x-goog-api-key': key },
    muteHttpExceptions: true,
  });
  if (response.getResponseCode() !== 200) return [];
  return rankModels(JSON.parse(response.getContentText()).models || []).slice(0, 5);
}

/**
 * Ranks Gemini models for our use. Keeps the free text models ("hydrogen" and "flash") and prefers:
 * stable over preview, then Gemini 4 Hydrogen (best free model for correcting Danish),
 * then "lite" (faster, less busy), then the newest version.
 */
function rankModels(models) {
  const names = models
    .filter(m => (m.supportedGenerationMethods || []).includes('generateContent'))
    .map(m => String(m.name || '').replace(/^models\//, ''))
    .filter(n => /^gemini-\d/.test(n) && /flash|hydrogen/.test(n) && !/tts|image|audio|live|embedding|thinking/.test(n));
  const score = n => {
    const version = parseFloat((n.match(/^gemini-(\d+(?:\.\d+)?)/) || [0, 0])[1]);
    return [/preview|exp/.test(n) ? 0 : 1, /hydrogen/.test(n) ? 1 : 0, /lite/.test(n) ? 1 : 0, version];
  };
  return names.sort((a, b) => {
    const sa = score(a), sb = score(b);
    for (let i = 0; i < sa.length; i++) if (sa[i] !== sb[i]) return sb[i] - sa[i];
    return a.length - b.length;
  });
}

/** Counts today's AI requests and refuses above the daily limit. */
function reserveAIRequest(props) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const day = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
    const limit = Number(props.getProperty('AI_DAILY_LIMIT')) || AI_DEFAULT_LIMIT;
    const counter = JSON.parse(props.getProperty('AI_COUNTER') || '{}');
    const used = counter.day === day ? counter.count : 0;
    if (used >= limit) return false;
    props.setProperty('AI_COUNTER', JSON.stringify({ day: day, count: used + 1 }));
    return true;
  } finally {
    lock.releaseLock();
  }
}

/** A clear message for each Google error code. */
function aiErrorMessage(status, text) {
  let detail = '';
  try { detail = JSON.parse(text).error.message || ''; } catch (error) { /* no detail */ }
  if (status === 429) return 'The free AI quota is used up for now. Try again in a minute.';
  if (status === 401 || status === 403 || /api key/i.test(detail)) return 'Google refused the API key. Check GEMINI_API_KEY in the Script Properties.';
  if (status === 404) return 'No AI model found for this key. Check the key on aistudio.google.com.';
  if (status === 503 || status === 500) return 'Google\'s AI is very busy right now. Try again in a few minutes.';
  if (status === 400) return 'Google refused the request' + (detail ? ': ' + detail.slice(0, 200) : '.');
  return 'The AI is not answering right now (error ' + status + ').';
}

// ---------------------------------------------------------------------------
// 4. The Google Sheet: a "Log" tab with one line per request.
// ---------------------------------------------------------------------------
function logRequest(action, detail) {
  const sheet = getOrCreateSheet('Log', ['Date', 'Action', 'Detail']);
  sheet.appendRow([new Date(), action, detail]);
}

/** Returns the tab with this name, creating it (with a header row) if needed. */
function getOrCreateSheet(name, headers) {
  const book = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = book.getSheetByName(name);
  if (!sheet) {
    sheet = book.insertSheet(name);
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  }
  return sheet;
}

// ---------------------------------------------------------------------------
// 5. Tests you can run from the Apps Script editor (choose the function, then ▶ Run).
// ---------------------------------------------------------------------------
/** Checks the settings and asks Gemini one question. Look at the result in the "Execution log". */
function testBackend() {
  const props = PropertiesService.getScriptProperties();
  console.log('GEMINI_API_KEY: ' + (props.getProperty('GEMINI_API_KEY') ? 'OK' : 'MISSING'));
  console.log('APP_CODE: ' + (props.getProperty('APP_CODE') ? 'OK' : 'MISSING'));
  const result = pingAI();
  console.log(result.ok ? '✅ Gemini (' + result.model + '): ' + result.text : '❌ ' + result.message);
}

/** Corrects a small sample text with mistakes. Look at the result in the "Execution log". */
function testCorrection() {
  const result = correctText('Jeg synes at arbejde hjemmefra er godt fordi man har ikke så meget transport. Men nogle gange jeg føler mig alene, og det er svært at snakke med kollegaerne. Derfor jeg tror at en blanding er det bedste for de fleste mennesker i dag.', 'Hjemmearbejde');
  console.log(JSON.stringify(result, null, 2));
}

/** Builds today's deck (creates the new words if needed). Look at the result in the "Execution log". */
function testDeck() {
  const deck = getDeck();
  console.log(deck.cards.length + ' cards today (' + deck.total + ' words in total). ' + (deck.note || ''));
  deck.cards.slice(0, 5).forEach(c => console.log('[' + c.topic + '] ' + c.w + ' = ' + c.en));
}

/** Builds a grammar lesson from your mistakes. Look at the result in the "Execution log". */
function testGrammar() {
  console.log(JSON.stringify(makeGrammarLesson(), null, 2));
}

/** Makes one listening exercise. Look at the result in the "Execution log". */
function testListening() {
  console.log(JSON.stringify(makeListening(), null, 2));
}

/** Starts a job-interview role-play. Look at the result in the "Execution log". */
function testVoice() {
  const result = makeVoice('Hej Grace! Skal vi tage en kop kaffe, inden mødet går i gang?', 'colleague');
  console.log(result.ok ? 'Voice OK: ' + result.model + ', ' + result.mime + ', ' + Math.round(result.audio.length / 1024) + ' KB' : result.message);
}

function testChat() {
  console.log(JSON.stringify(chatTurn('interview', []), null, 2));
}
