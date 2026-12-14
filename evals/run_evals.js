import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runEvals() {
  const samples = JSON.parse(
    fs.readFileSync(path.join(__dirname, 'sample_answers.json'), 'utf-8')
  );
  const results = [];
  let pass = 0;
  let fail = 0;

  console.log('Running Metric Quest AI evaluations...\n');

  for (const sample of samples) {
    try {
      const response = await fetch('http://localhost:3001/api/evaluate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productDescription: sample.productDescription,
          northStar: sample.northStar,
          inputMetrics: sample.inputMetrics,
          guardrails: sample.guardrails,
        }),
      });

      const data = await response.json();
      if (!response.ok || typeof data.score !== 'number') {
        throw new Error(data.error || `HTTP ${response.status}`);
      }

      const score = data.score;
      const [min, max] = sample.expectedScoreRange;
      const passed = score >= min && score <= max;

      if (passed) pass++;
      else fail++;

      results.push({
        id: sample.id,
        quality: sample.quality,
        expectedRange: sample.expectedScoreRange,
        actualScore: score,
        passed,
        response: data,
      });

      console.log(
        `#${sample.id} [${sample.quality.toUpperCase()}] Score: ${score} (expected ${min}-${max}) ${
          passed ? 'PASS' : 'FAIL'
        }`
      );
    } catch (error) {
      console.log(`#${sample.id} [${sample.quality.toUpperCase()}] ERROR: ${error.message}`);
      results.push({
        id: sample.id,
        quality: sample.quality,
        error: error.message,
        passed: false,
      });
      fail++;
    }
  }

  console.log(`\n${'='.repeat(50)}`);
  console.log(
    `Results: ${pass}/${samples.length} passed (${Math.round((pass / samples.length) * 100)}%)`
  );
  console.log(`Failures: ${fail}`);

  fs.writeFileSync(
    path.join(__dirname, 'eval_results.json'),
    JSON.stringify(results, null, 2)
  );
  console.log('\nResults saved to evals/eval_results.json');
}

runEvals();
