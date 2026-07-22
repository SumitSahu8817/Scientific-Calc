import { evaluateExpression } from './src/utils/calculator.js';

const tests = [
  { expr: '2 + 3 * 4', deg: false, expected: '14' },
  { expr: 'sin(30)', deg: true, expected: '0.5' },
  { expr: 'sin(30)', deg: false, expected: '-0.9880316241' },
  { expr: 'log(100)', deg: false, expected: '2' },
  { expr: 'ln(e)', deg: false, expected: '1' },
  { expr: '10^3', deg: false, expected: '1000' },
  { expr: 'abs(-5.5)', deg: false, expected: '5.5' },
  { expr: '5!', deg: false, expected: '120' },
  { expr: '1 / 0', deg: false, expected: 'Infinity' },
  { expr: 'log(-5)', deg: false, expected: 'Error' },
  { expr: 'sqrt(-4)', deg: false, expected: 'Error' },
  { expr: '2e+3', deg: false, expected: '2000' },
  { expr: '5 mod 3', deg: false, expected: '2' }
];

let failed = 0;
for (const t of tests) {
  const res = evaluateExpression(t.expr, t.deg);
  if (res !== t.expected) {
    console.error(`FAIL: "${t.expr}" (deg=${t.deg}) -> got "${res}", expected "${t.expected}"`);
    failed++;
  } else {
    console.log(`PASS: "${t.expr}" (deg=${t.deg}) -> "${res}"`);
  }
}

if (failed > 0) {
  console.error(`${failed} test(s) failed.`);
  process.exit(1);
} else {
  console.log("All calculator engine tests passed successfully!");
}
