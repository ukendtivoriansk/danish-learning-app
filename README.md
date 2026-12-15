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
