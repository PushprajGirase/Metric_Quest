import express from 'express';
import cors from 'cors';
import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '16kb' }));

const INJECTION_PATTERNS = [
  'ignore previous',
  'system prompt',
  'forget instructions',
  'you are now',
  'disregard',
  'override',
];

const SYSTEM_PROMPT = `You are a Product Management metrics evaluator. Score the user's product metric framework on a scale of 0-100.

Evaluate across four dimensions:
- Clarity (0-100): Is the metric clearly defined and unambiguous?
- Relevance (0-100): Does the North Star metric capture the core value?
- Measurability (0-100): Can these metrics be tracked with real data?
- Guardrail Quality (0-100): Do guardrails protect against harmful optimization?

Overall score = average of the four dimensions.

Return ONLY valid JSON in this exact format:
{"score":75,"clarity":80,"relevance":70,"measurability":75,"guardrailQuality":75,"strengths":["strength1","strength2"],"gaps":["gap1","gap2"],"tip":"One specific improvement suggestion","mitra_line":"A friendly 25-word-max summary for the mentor character"}

Rules:
- mitra_line must be under 25 words, friendly, encouraging
- strengths and gaps arrays should have 2-3 items each
- tip should be one specific, actionable suggestion
- Be constructive, not harsh`;

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, hasApiKey: Boolean(process.env.ANTHROPIC_API_KEY) });
});

app.post('/api/evaluate', async (req, res) => {
  const { productDescription, northStar, inputMetrics, guardrails } = req.body || {};

  if (
    typeof productDescription !== 'string' ||
    typeof northStar !== 'string' ||
    !Array.isArray(inputMetrics) ||
    !Array.isArray(guardrails) ||
    !productDescription.trim() ||
    !northStar.trim() ||
    inputMetrics.length === 0 ||
    guardrails.length === 0
  ) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  if (productDescription.length > 300 || northStar.length > 150) {
    return res.status(400).json({ error: 'Input too long' });
  }

  const allText = [productDescription, northStar, ...inputMetrics, ...guardrails]
    .join(' ')
    .toLowerCase();

  if (INJECTION_PATTERNS.some((p) => allText.includes(p))) {
    return res.status(400).json({ error: 'Invalid input detected' });
  }

  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(503).json({ error: 'API key not configured', fallback: true });
  }

  try {
    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 500,
      system: SYSTEM_PROMPT,
      messages: [
        {
          role: 'user',
          content: `Product: ${productDescription}\nNorth Star Metric: ${northStar}\nInput Metrics: ${inputMetrics.join(', ')}\nGuardrail Metrics: ${guardrails.join(', ')}`,
        },
      ],
    });

    const text = message.content?.[0]?.text || '';
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('No JSON in response');

    const result = JSON.parse(jsonMatch[0]);
    if (typeof result.score !== 'number' || !Array.isArray(result.strengths)) {
      throw new Error('Invalid response shape');
    }

    // Enforce 25-word max on mitra_line
    if (typeof result.mitra_line === 'string') {
      const words = result.mitra_line.trim().split(/\s+/);
      if (words.length > 25) {
        result.mitra_line = words.slice(0, 25).join(' ') + '...';
      }
    }

    res.json(result);
  } catch (error) {
    console.error('AI evaluation error:', error.message);
    res.status(500).json({ error: 'AI evaluation failed', fallback: true });
  }
});

app.use(express.static('dist'));
app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api')) return next();
  res.sendFile('index.html', { root: 'dist' });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Metric Quest server running on port ${PORT}`));



