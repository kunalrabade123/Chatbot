# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

**SwasthAI** — a multilingual (English / Hindi / Marathi) symptom-based health remedy chatbot.  
Stack: React + Tailwind CSS frontend (`client/`), Node.js + Express backend (`server/`).  
The only persistent storage is browser `localStorage`; no database.

## Commands

### Frontend (`client/`)
```bash
npm install          # install deps
npm run dev          # Vite dev server (hot reload)
npm run build        # production build
npm run lint         # ESLint
```

### Backend (`server/`)
```bash
npm install          # install deps
node server.js       # start Express server (default port 5000)
npm run dev          # nodemon watch mode (if configured)
```

Run both concurrently during development (frontend proxies API calls to the backend).

## Architecture

### Data flow
User types symptoms → React `ChatBox` component → `services/api.js` (Axios POST `/api/chat`) → Express `chatRoutes` → `chatController` → `symptomService` (keyword matching against `data/remedies.json`) → structured JSON response → rendered in `MessageBubble`.

### API contract — `POST /api/chat`
Request body:
```json
{ "message": "<user text>", "language": "english|hindi|marathi" }
```
Response shape (all fields required):
```json
{
  "success": true,
  "detectedSymptoms": [],
  "possibleCondition": { "name": "", "severity": "", "description": "" },
  "remedies": [],
  "recommendedMedicines": [{ "name": "", "usage": "", "warning": "" }],
  "dietSuggestions": [],
  "thingsToAvoid": [],
  "emergencyWarning": { "required": false, "message": "" },
  "doctorConsultation": { "recommended": false, "reason": "" },
  "medicineSafetyNote": { "title": "", "message": "" },
  "language": "english",
  "disclaimer": "This chatbot provides general health guidance only...",
  "timestamp": ""
}
```

### Symptom matching
`symptomService.js` does keyword matching — no ML. It must handle multilingual keywords (e.g. "बुखार", "ताप" both map to `fever`). Remedies are defined in `data/remedies.json` keyed by condition name, with language-keyed sub-objects for remedies, diet, medicines, and warnings.

### Chat history
Managed entirely in the browser via `utils/localStorage.js`. The backend stores nothing. Messages persist across page refreshes; users can clear history via a "Clear Chat" button.

### Language selection
The selected language flows from a `LanguageSelector` dropdown through component state and is included in every API request. The backend returns all text fields in the requested language.

## Key constraints

- **Medical disclaimer must always be visible** in the chat UI (not just in the API response).
- **Medicine safety note** (`⚠ Consult a doctor before taking any medicine.`) must appear inline whenever `recommendedMedicines` is non-empty.
- Emergency warnings (`emergencyWarning.required === true`) must be rendered prominently (e.g. red alert box), not as a regular bubble.
- Response time target: < 2 seconds end-to-end.
- No sensitive user data may leave the browser; the backend receives only the symptom message and language preference.

## Planned future features (Phase 2+)

- Medical report upload (PDF/image OCR → simplified explanation in 3 languages)
- OpenAI/Gemini AI integration replacing keyword matching
- Voice input (speech-to-text / text-to-speech)
- Doctor appointment integration
