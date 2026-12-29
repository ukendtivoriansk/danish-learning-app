# Dansk C1

A phone-first web app to go from Danish B2 to C1 in 45 minutes a day:
vocabulary, listening, grammar, writing and speaking.

- `index.html`: the page
- `style.css`: the look (pink blocks design, light and dark mode)
- `app.js`: the screens and what the buttons do
- `manifest.json` + `icons/`: "Add to home screen" settings

Step 1: all screens work with sample lessons.
Step 2: `backend/Code.gs` (Google Apps Script) connects the app to Gemini. Set it up once, then paste its link in the app under Fremskridt → AI-forbindelse.
Step 3: Writing. The AI corrects your text at C1 level (Gemini 4 Hydrogen first) and saves your mistakes in the "Mistakes" tab of the Sheet.
Step 4: Vocabulary. Every day the AI adds 8 new C1 words (half business Danish) to the "Words" tab; cards use spaced repetition (boxes 0–5).
Step 5: Grammar. The AI picks a C1 grammar topic from your own mistakes and makes a 6-question lesson (half about work); results go to the "Grammar" tab.
Step 6: Listening. A new AI text every time (business or daily life), read aloud in Danish, with a slow mode, transcript, questions and key words.
Reading (Læsning): a text with 10–15 gaps, like the official Danish tests. Drag words from a word bank into the gaps; mistakes are explained and saved to Grammatik.
Step 7: Speaking. Monologue: talk (mic or keyboard dictation), get C1 feedback and a better version. Conversation: role-plays (job interview, client, manager, colleague) with small corrections.
Step 8: Progress. Real streak, minutes this week and month, and minutes per skill.
Natural voice + hands-free: the backend action "voice" uses Gemini text-to-speech (a different voice per role). In Samtale, "Hands-free" listens, sends when you pause, plays the answer and listens again. Phone voice stays as backup (Fremskridt → AI-forbindelse → Stemme).
