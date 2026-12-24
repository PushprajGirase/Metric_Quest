# 🧭 Metric Quest

<div align="center">
  <a href="https://metric-quest.onrender.com"><b>🔗 Live Demo - Click Here</b></a>
</div>

> Note: Free hosting ki wajah se pehli baar khulne mein 1 minute lag sakta hai. AI scoring live demo mein band hai.

> An interactive, AI-powered web game that teaches aspiring Product Managers how to choose North Star metrics, build metric trees, set guardrails, and diagnose metric drops, guided by **Metric Mitra**, an animated SVG mentor.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-v4-06B6D4?logo=tailwindcss&logoColor=white)
![Claude](https://img.shields.io/badge/AI-claude--sonnet--4--6-D97757)
![Deploy](https://img.shields.io/badge/Deploy-Vercel-000000?logo=vercel&logoColor=white)

## 📑 Table of Contents

1. [Project Overview](#1-project-overview)
2. [Problem Statement](#2-problem-statement)
3. [Solution](#3-solution)
4. [System Architecture](#4-system-architecture)
5. [Dataset & Scoring Factors](#5-dataset--scoring-factors)
6. [Tools & Technologies](#6-tools--technologies)
7. [Key Features & Insights](#7-key-features--insights)
8. [How to Run the Project](#8-how-to-run-the-project)
9. [API Reference](#9-api-reference)
10. [Results & Conclusion](#10-results--conclusion)
11. [Future Work](#11-future-work)
12. [Author & Contact](#12-author--contact)

---

## 1. Project Overview

**Metric Quest** turns product analytics into a hands-on, 5-level game played across 5 real-world products: **Swiggy**, **Spotify**, **Duolingo**, **Uber**, and **PayWise**.

| Level | Name | What the player does |
|---|---|---|
| 1 | **Pick the North Star** | Chooses the true North Star from 5 options, then sees animated bar charts and the hidden traps behind vanity, lagging, or overly narrow metrics. |
| 2 | **Build the Metric Tree** | Drags and drops input metrics into **Activation**, **Frequency**, **Retention**, and **Monetization** branches while filtering out distractors. |
| 3 | **Guardrail Metrics** | Reviews a risky growth-hack scenario and selects guardrails that bring the Danger Meter down to `0%`. |
| 4 | **Diagnose a Metric Drop** | Investigates a 15–25% metric drop in an interactive Recharts dashboard (Platform, City/User Segment, Feature/Funnel Step, Time) to find the root cause. |
| 5 | **AI Mode** | Pitches their own product idea, North Star, 3 input metrics, and 2 guardrails, then receives a `0–100` rubric score from Claude. |

On every screen, **Metric Mitra** reacts with comic-book speech bubbles, typewriter text, hints, and animated expressions (`idle`, `thinking`, `happy`, `confused`, `pointing`).

---

## 2. Problem Statement

Aspiring Product Managers often memorize metric acronyms (`DAU`, `MAU`, `NPS`, `LTV`, `CAC`) without learning **how to select and structure the right metrics** for a specific product or business model.

Traditional resources such as articles, videos, and flashcards are passive. They give no immediate, contextual feedback when a learner:

- picks a **vanity** or **lagging** metric as their North Star,
- builds a metric tree with **missing branches or distractor inputs**, or
- ships a growth hack without noticing its **harmful side effects**.

---

## 3. Solution

Metric Quest replaces passive reading with **learning by doing and instant feedback**:

- **Levels 1–4** use deterministic, curated JSON scenarios, so lessons are reliable, instant, and cost nothing to run.
- **Level 5** uses **Claude (`claude-sonnet-4-6`)** to evaluate open-ended, freeform answers against a rubric, returning strengths, gaps, an actionable tip, and a short line from Metric Mitra.
- A **rule-based fallback scorer** keeps the full game playable when no API key is set or the API fails.
- **Safety guardrails** (input caps, schema validation, prompt-injection filtering) protect the AI endpoint.

---

## 4. System Architecture

```text
┌──────────────────────────────────────────────────────────────┐
│                  React 19 SPA (Vite 8)                       │
│  React Router v7 · Context + useReducer · Tailwind CSS v4    │
│                                                              │
│  Levels 1–4 ── read ──►  src/data/products.json              │
│  Level 5 (Level5AI.jsx)                                      │
│     ├─ client-side validation & injection filter             │
│     ├─ POST /api/evaluate ──────────────┐                    │
│     └─ on failure ► ruleBasedScore (offline fallback)        │
│                                                              │
│  localStorage: metricquest_progress / _events / _reports     │
└──────────────────────────────────────┬───────────────────────┘
                                       │
              ┌────────────────────────┴────────────────────────┐
              │                                                 │
     Local development                                  Production (Vercel)
  Express 5 server (server/index.js)               Serverless Function (api/evaluate.js)
  Vite proxy: /api → localhost:3001                SPA rewrite → /index.html (api/ excluded)
              │                                                 │
              └───────────────► Anthropic SDK ◄─────────────────┘
                                (claude-sonnet-4-6)
```

**Key design decisions**

| Decision | Rationale |
|---|---|
| Static JSON for Levels 1–4 | Deterministic pedagogy, zero latency, zero API cost. |
| AI only in Level 5 | Open-ended answers are the one place where an LLM adds real value. |
| Same validation on client and server | Defense in depth for the AI endpoint. |
| `localStorage` for progress and telemetry | No accounts or database needed for the MVP. |

---

## 5. Dataset & Scoring Factors

> This project has no emission or environmental factors. The equivalent here is the structured scenario data and the rubric dimensions that drive scoring.

### 5.1 Scenario Data: `src/data/products.json`

Five curated products (`swiggy`, `spotify`, `duolingo`, `uber`, `paywise`). Each product contains:

| Field | Description |
|---|---|
| `description`, `businessGoal` | Product context shown to the player. |
| `northStar`, `northStarOptions` | 1 correct metric plus 4 distractors (vanity, lagging, or narrow), each with an explanation. |
| `metricTree` | 4 branches (Activation, Frequency, Retention, Monetization) plus 4 distractors. |
| `guardrails` | Growth-hack `scenario`, `hiddenProblem`, 3 `correctGuardrails`, 2 `wrongGuardrails`. |
| `metricDrop` | `dropPercent`, `timeframe`, segmented breakdown options with clues, `rootCause`, and `optimalClicks`. |

### 5.2 Evaluation Data: `evals/sample_answers.json`

20 labeled freeform submissions for testing Level 5 scoring, with an `expectedScoreRange` for each:

| Label | Count |
|---|---|
| Good | 7 |
| Vague | 7 |
| Wrong | 6 |

Domains covered: food delivery, edtech, fintech, healthcare, e-commerce, fitness, and gaming.

### 5.3 Level 5 Rubric Dimensions

| Dimension | Meaning |
|---|---|
| `clarity` | Is the North Star and framework clearly stated? |
| `relevance` | Do the metrics fit the product and its business goal? |
| `measurability` | Can each metric actually be tracked and quantified? |
| `guardrailQuality` | Do the guardrails protect against harmful side effects? |

These roll up into an overall `score` from `0` to `100`.

---

## 6. Tools & Technologies

| Layer | Technologies |
|---|---|
| **Frontend** | React 19, Vite 8, Tailwind CSS v4, Framer Motion, React Router v7 |
| **Interactions & Visualization** | Recharts (Level 4 dashboards), `react-dnd` + HTML5 backend (Level 2 drag-and-drop), `canvas-confetti`, `html-to-image` (PNG share card) |
| **Backend & AI** | Node.js, Express 5 (`server/index.js`), Vercel Serverless Function (`api/evaluate.js`), Anthropic SDK (`@anthropic-ai/sdk`, model `claude-sonnet-4-6`) |
| **State & Telemetry** | React Context + `useReducer`, `localStorage`, Web Audio API (`src/utils/sounds.js`), custom analytics (`src/utils/analytics.js`) |
| **Tooling & Deployment** | oxlint, `@vitejs/plugin-react`, `@tailwindcss/vite`, Vercel |

---

## 7. Key Features & Insights

### Features

- 🎮 **5 levels × 5 products**: North Star selection, drag-and-drop metric tree, guardrail Danger Meter, root-cause dashboard, and AI architect mode.
- 🧑‍🏫 **Metric Mitra**: animated SVG mentor with speech bubbles, typewriter text, hints, and five expressions.
- 🏆 **Game feel**: streaks, badges, confetti, and sound effects.
- 🖼️ **Shareable results**: export a PNG share card with `html-to-image`.
- 📝 **Feedback loop**: players can rate the AI feedback, and reports are stored locally.

### Insights

- **Static levels plus targeted AI.** Deterministic JSON for Levels 1–4 guarantees instant animations and zero API cost, while Claude handles only the open-ended Level 5.
- **Graceful degradation.** If `ANTHROPIC_API_KEY` is missing or the API call fails, Level 5 falls back to `ruleBasedScore`, so the game works offline.
- **Safety by design.** The client (`Level5AI.jsx`) and the server (`server/index.js`, `api/evaluate.js`) both enforce character caps, schema validation, and prompt-injection filtering. `mitra_line` is capped at 25 words.
- **Built-in product instrumentation.** Events (`level_started`, `level_completed`, `hint_used`, `ai_feedback_rated`) are tracked locally via `src/utils/analytics.js`.

---

## 8. How to Run the Project

### Prerequisites

- Node.js `v18+` and `npm`
- *(Optional, for live AI Mode and evals)* an Anthropic API key

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env
```

```env
ANTHROPIC_API_KEY=your_anthropic_api_key_here
PORT=3001
```

### 3. Start the backend (port `3001`)

```bash
node /index.jsserver
```

### 4. Start the frontend (port `5173`)

In a second terminal:

```bash
npm run dev
```

Open :  http://localhost:5174/


### 5. Other scripts

| Command | Purpose |
|---|---|
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Lint with oxlint |
| `node evals/run_evals.js` | Run AI evaluations (needs API key and the server running); writes `evals/eval_results.json` |

### Deploy to Vercel

1. Push the project to a Git repository and import it in Vercel.
2. Add `ANTHROPIC_API_KEY` under **Environment Variables**.
3. Deploy. Vercel serves `api/evaluate.js` as a serverless function, and `vercel.json` rewrites all non-`/api/` routes to `/index.html` for the SPA.

---

## 9. API Reference

### `GET /api/health`

Health check for the local Express server.

**Response `200 OK`**

```json
{ "ok": true, "hasApiKey": true }
```

### `POST /api/evaluate`

Evaluates a player's Level 5 metric framework using `claude-sonnet-4-6`.

**Request body**

```json
{
  "productDescription": "A micro-learning app for busy nurses.",
  "northStar": "Completed lessons per active nurse per week",
  "inputMetrics": ["Day-7 retention rate", "Lesson completion rate", "Sessions per week"],
  "guardrails": ["Notification opt-out rate", "Quiz frustration exit rate"]
}
```

**Success response `200 OK`**

```json


## 10. Results & Conclusion

- ✅ **Complete 5-level learning loop**: all 5 products and all 5 mechanics (North Star selection, DnD metric tree, guardrail Danger Meter, Recharts root-cause dashboard, AI architect mode) are implemented with comic-book UI, sound effects, streaks, badges, and PNG share-card export.
- ✅ **Verified build and server**: `npm run build` compiles cleanly into `dist/`, and `GET /api/health` confirms backend readiness, with automatic rule-based fallback when no API key is present.
- ✅ **Evaluation set ready**: 20 labeled submissions with expected score ranges are available for benchmarking Level 5 scoring.
- 📄 **Product spec**: requirements, metrics, and tradeoffs are documented in [`docs/PRD.md`](docs/PRD.md).

**Conclusion:** Metric Quest shows that product-metrics thinking can be taught through short, game-like feedback loops. Combining deterministic scenarios with a narrowly scoped AI evaluator keeps the experience fast, safe, and low-cost.

---

## 11. Future Work

- [ ] Run and log live benchmark results for `evals/run_evals.js` against `claude-sonnet-4-6` with an active API key.
- [ ] Add cloud authentication and cross-device progress sync (replacing device-only `localStorage`).
- [ ] Expand the product catalog with B2B SaaS, AI/LLM, and hardware-companion scenarios.
- [ ] Add a touch-friendly tap-to-place fallback alongside `react-dnd` for mobile Level 2.

---

## 12. Author & Contact

- **Project**: Metric Quest
- **Author**:Pushpraj Girase
- **Email**: Pushprajgirase498@gmail.com
- **LinkedIn**: www.linkedin.com/in/pushpraj-girase
- **GitHub**: https://github.com/PushprajGirase/Metric_Quest.git
