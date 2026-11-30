import {
  calculateAccuracy,
  calculateRepeatability,
  calculateEccentricity,
  computeOverallResult,
} from './src/services/calculations.js';

let passedTests = 0;
let totalTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  PASS: ${message}`);
  } else {
    console.error(`  FAIL: ${message}`);
  }
}

console.log('\n--- 1. Testing calculateAccuracy() ---');
{
  // Test 1a: Passing accuracy
  const samplePass = [
    { seq: 1, condition: 'ZERO', referenceLoad: 0, indication: 0 },
    { seq: 2, condition: 'INCREASING', referenceLoad: 1000, indication: 1002 },
    { seq: 3, condition: 'INCREASING', referenceLoad: 5000, indication: 5003 },
  ];
  const resPass = calculateAccuracy(samplePass, 5);
  assert(resPass.status === 'PASS', 'Normal readings within 5g tolerance should PASS');
  assert(resPass.observations[1].error === 2, 'Row 2 error should be 1002 - 1000 = 2');
  assert(resPass.observations[1].absError === 2, 'Row 2 absError should be 2');

  // Test 1b: Failing accuracy
  const sampleFail = [
    { seq: 1, condition: 'ZERO', referenceLoad: 0, indication: 0 },
    { seq: 2, condition: 'INCREASING', referenceLoad: 1000, indication: 1008 }, // 8 > 5
  ];
  const resFail = calculateAccuracy(sampleFail, 5);
  assert(resFail.status === 'FAIL', 'Reading with 8g error exceeding 5g tolerance should FAIL');

  // Test 1c: NOT_EVALUATED accuracy (empty or missing readings)
  const sampleMissing = [
    { seq: 1, condition: 'ZERO', referenceLoad: 0, indication: '' },
  ];
  const resMissing = calculateAccuracy(sampleMissing, 5);
  assert(resMissing.status === 'NOT_EVALUATED', 'Empty indication string should return NOT_EVALUATED');

  const resEmpty = calculateAccuracy([], 5);
  assert(resEmpty.status === 'NOT_EVALUATED', 'Empty observations array should return NOT_EVALUATED');
}

console.log('\n--- 2. Testing calculateRepeatability() ---');
{
  // Test 2a: Passing repeatability
  const s50Pass = [
    { rep: 1, referenceLoad: 15000, indication: 15000 },
    { rep: 2, referenceLoad: 15000, indication: 15002 },
    { rep: 3, referenceLoad: 15000, indication: 15004 },
    { rep: 4, referenceLoad: 15000, indication: 15001 },
    { rep: 5, referenceLoad: 15000, indication: 15000 },
  ]; // range = 4 <= 10
  const sNearMaxPass = [
    { rep: 1, referenceLoad: 20000, indication: 20000 },
    { rep: 2, referenceLoad: 20000, indication: 20000 },
    { rep: 3, referenceLoad: 20000, indication: 20001 },
    { rep: 4, referenceLoad: 20000, indication: 20000 },
    { rep: 5, referenceLoad: 20000, indication: 20000 },
  ]; // range = 1 <= 10

  const repPass = calculateRepeatability(s50Pass, sNearMaxPass, 10);
  assert(repPass.status === 'PASS', 'Both series ranges <= 10g should PASS');
  assert(repPass.series50.range === 4, 'Series 50 range should be 4');
  assert(repPass.seriesNearMax.range === 1, 'Series NearMax range should be 1');

  // Test 2b: Failing repeatability
  const s50Fail = [
    { rep: 1, referenceLoad: 15000, indication: 15000 },
    { rep: 2, referenceLoad: 15000, indication: 15015 }, // range = 15 > 10
    { rep: 3, referenceLoad: 15000, indication: 15000 },
    { rep: 4, referenceLoad: 15000, indication: 15000 },
    { rep: 5, referenceLoad: 15000, indication: 15000 },
  ];
  const repFail = calculateRepeatability(s50Fail, sNearMaxPass, 10);
  assert(repFail.status === 'FAIL', 'Series exceeding range limit should FAIL');

  // Test 2c: NOT_EVALUATED (< 5 readings)
  const repIncomplete = calculateRepeatability(s50Pass.slice(0, 4), sNearMaxPass, 10);
  assert(repIncomplete.status === 'NOT_EVALUATED', 'Fewer than 5 readings should return NOT_EVALUATED');
}

console.log('\n--- 3. Testing calculateEccentricity() ---');
{
  // Test 3a: Passing eccentricity
  const eccPass = [
    { position: 'FL', referenceLoad: 10000, indication: 10000 },
    { position: 'FR', referenceLoad: 10000, indication: 10005 },
    { position: 'RL', referenceLoad: 10000, indication: 10000 },
    { position: 'RR', referenceLoad: 10000, indication: 10002 },
  ]; // max=10005, min=10000, diff=5 <= 10
  const resEccPass = calculateEccentricity(eccPass, 10);
  assert(resEccPass.status === 'PASS', 'Difference of 5g <= 10g should PASS');
  assert(resEccPass.difference === 5, 'Eccentricity difference should be 5');

  // Test 3b: Failing eccentricity
  const eccFail = [
    { position: 'FL', referenceLoad: 10000, indication: 10000 },
    { position: 'FR', referenceLoad: 10000, indication: 10015 }, // diff = 15 > 10
    { position: 'RL', referenceLoad: 10000, indication: 10000 },
    { position: 'RR', referenceLoad: 10000, indication: 10000 },
  ];
  const resEccFail = calculateEccentricity(eccFail, 10);
  assert(resEccFail.status === 'FAIL', 'Difference of 15g > 10g should FAIL');

  // Test 3c: NOT_EVALUATED eccentricity (missing position)
  const eccMissing = [
    { position: 'FL', referenceLoad: 10000, indication: 10000 },
    { position: 'FR', referenceLoad: 10000, indication: 10000 },
    { position: 'RL', referenceLoad: 10000, indication: 10000 },
  ];
  const resEccMissing = calculateEccentricity(eccMissing, 10);
  assert(resEccMissing.status === 'NOT_EVALUATED', 'Missing RR position should return NOT_EVALUATED');
}

console.log('\n--- 4. Testing computeOverallResult() ---');
{
  assert(computeOverallResult('PASS', 'PASS', 'PASS') === 'PASS', 'All PASS should be PASS');
  assert(computeOverallResult('PASS', 'FAIL', 'PASS') === 'FAIL', 'Any FAIL should be FAIL');
  assert(computeOverallResult('FAIL', 'NOT_EVALUATED', 'PASS') === 'FAIL', 'FAIL overrides NOT_EVALUATED');
  assert(computeOverallResult('PASS', 'NOT_EVALUATED', 'PASS') === 'NOT_EVALUATED', 'NOT_EVALUATED with no FAIL should be NOT_EVALUATED');
}

console.log(`\nTests completed: ${passedTests}/${totalTests} passed.`);
if (passedTests === totalTests) {
  process.exit(0);
} else {
  process.exit(1);
}
