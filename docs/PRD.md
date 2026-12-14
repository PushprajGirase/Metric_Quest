# Product Requirements Document: Metric Quest

## 1. Problem Statement
Aspiring Product Managers often memorize standard metric acronyms (DAU, MAU, NPS, LTV) without knowing how to select and structure the right metrics for a specific product. Existing learning resources (blog posts, videos, flashcards) are passive and lack immediate, contextual feedback.

## 2. Target Users
- **Aspiring PMs** preparing for product sense and analytics interviews.
- **Associate / Junior PMs (0-2 yrs)** building metric trees and guardrails for real features.
- **Bootcamp & Product Analytics Students** looking for hands-on practice.

## 3. Solution
**Metric Quest** is a mobile-first, comic-book styled interactive web game featuring 5 progressive levels across 5 real-world products (Swiggy, Spotify, Duolingo, Uber, PayWise), guided by an animated SVG mentor (**Metric Mitra**).

## 4. Product Metrics (for Metric Quest itself)
- **North Star Metric**: Weekly active learners who complete at least 1 level.
- **Input Metrics**:
  - Level 1 -> Level 2 progression rate
  - Average levels completed per session
  - 7-day return rate
- **Guardrail Metrics**:
  - Mid-level drop-off rate (`drop_off_level` event)
  - AI feedback bad-rating rate (`ai_feedback_rated` reports)

## 5. Key Features & Priority
| Feature | Priority | Status |
|---|---|---|
| Levels 1-4 (North Star, Tree, Guardrails, Diagnose) | P0 | Implemented |
| Animated SVG Mentor (Metric Mitra + Speech Bubbles) | P0 | Implemented |
| Mobile-First Comic UI & LocalStorage Persistence | P0 | Implemented |
| Level 5 AI Mode (Claude Sonnet 4.6 + Rule-Based Fallback) | P1 | Implemented |
| Scoring, Streaks, Badges & Analytics Events | P1 | Implemented |
| Shareable PNG Result Card | P2 | Implemented |

## 6. Key Tradeoffs
1. **Static Scenarios (Levels 1-4) vs. All-AI**: Curated JSON scenarios guarantee deterministic pedagogy, instant animations, and zero API cost for core levels; AI is reserved for open-ended Level 5.
2. **Rule-Based Fallback**: If `ANTHROPIC_API_KEY` is missing or the API fails, Level 5 degrades gracefully to a deterministic rubric scorer so the game never breaks.
3. **5 Deep Products vs. 20 Shallow Ones**: Five distinct business models (food delivery, streaming, edtech, rideshare, fintech) cover marketplaces, subscriptions, habits, and funnels without overwhelming learners.
4. **LocalStorage vs. Backend Auth**: Zero-friction onboarding with instant persistence; progress is device-local in v1.

## 7. Non-Goals (v1)
- User authentication / cloud sync
- Multiplayer or live leaderboards
- Paid subscriptions

## 8. Success Criteria
- >= 80% Level 1 completion rate among starters
- >= 50% completion of all 5 levels on at least 1 product
- AI rubric scores align within +/-15 points across the 20-case eval suite
