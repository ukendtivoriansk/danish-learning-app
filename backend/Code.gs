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
  if (request.action === 'deck') return getDeck();
  if (request.action === 'review') return reviewWord(request.id, request.known);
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
  addWords(result.better_phrases.map(p => ({ word: p.phrase, wordclass: 'udtryk', english: p.meaning_en, example_da: p.example_da, example_en: '', topic: 'writing' })), 'writing');
  addWords(result.mistakes.filter(m => m.type === 'word choice' || m.type === 'spelling')
    .map(m => ({ word: m.correction, wordclass: 'ikke: ' + m.original, english: m.explanation_en, example_da: m.rule_da, example_en: '', topic: 'writing' })), 'writing');
  logRequest('correct', answer.model + ' · ' + result.mistakes.length + ' mistakes');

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
  words.forEach(w => {
    const key = String(w.word || '').toLowerCase().trim();
    if (!key || known.has(key)) return;
    known.add(key);
    sheet.appendRow([day, w.word, w.wordclass, w.english, w.example_da, w.example_en, w.topic, source, 0, day]);
  });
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
function getDeck() {
  const sheet = getOrCreateSheet('Words', WORD_HEADERS);
  const day = today_();
  let rows = sheet.getLastRow() > 1 ? sheet.getRange(2, 1, sheet.getLastRow() - 1, WORD_HEADERS.length).getValues() : [];
  let note = '';

  const newToday = rows.filter(r => dayText_(r[0]) === day && r[7] === 'ai').length;
  if (newToday === 0) {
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
