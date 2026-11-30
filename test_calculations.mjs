import {
  calculateAccuracy,
  calculateRepeatability,
  calculateEccentricity,
  calculateTareFunction,
  calculateTareSettingAccuracy,
  calculateDiscrimination,
  calculateZeroReturn,
  calculateCombinedReferenceLoad,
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

console.log('\n--- 4. Testing calculateTareFunction() ---');
{
  // Test 4a: Passing Tare Function
  const tfPass = [
    { seq: 1, grossLoad: 15000, tareLoad: 5000, indicatedNet: 10002 },
  ];
  const resTfPass = calculateTareFunction(tfPass, 5);
  assert(resTfPass.status === 'PASS', 'Tare function with 2g net error <= 5g should PASS');
  assert(resTfPass.observations[0].expectedNet === 10000, 'Expected Net should be 15000 - 5000 = 10000');
  assert(resTfPass.observations[0].error === 2, 'Error should be 10002 - 10000 = +2');
  assert(resTfPass.observations[0].absError === 2, 'Absolute error should be 2');

  // Test 4b: Negative error passing
  const tfNeg = [
    { seq: 1, grossLoad: 15000, tareLoad: 5000, indicatedNet: 9997 },
  ];
  const resTfNeg = calculateTareFunction(tfNeg, 5);
  assert(resTfNeg.status === 'PASS', 'Tare function with -3g net error <= 5g should PASS');
  assert(resTfNeg.observations[0].error === -3, 'Error should be -3');
  assert(resTfNeg.observations[0].absError === 3, 'Absolute error should be 3');

  // Test 4c: Failing Tare Function
  const tfFail = [
    { seq: 1, grossLoad: 15000, tareLoad: 5000, indicatedNet: 10008 },
  ];
  const resTfFail = calculateTareFunction(tfFail, 5);
  assert(resTfFail.status === 'FAIL', 'Tare function with 8g error exceeding 5g tolerance should FAIL');

  // Test 4d: NOT_EVALUATED
  const resTfEmpty = calculateTareFunction([], 5);
  assert(resTfEmpty.status === 'NOT_EVALUATED', 'Empty observations should return NOT_EVALUATED');

  const tfMissing = [{ seq: 1, grossLoad: 15000, tareLoad: 5000, indicatedNet: '' }];
  const resTfMissing = calculateTareFunction(tfMissing, 5);
  assert(resTfMissing.status === 'NOT_EVALUATED', 'Missing indicated net should return NOT_EVALUATED');
}

console.log('\n--- 5. Testing calculateTareSettingAccuracy() ---');
{
  // Test 5a: Passing Tare Setting Accuracy
  const tsPass = [
    { seq: 1, tareLoad: 5000, observedResidual: 2, additionalLoad: 0 },
  ];
  const resTsPass = calculateTareSettingAccuracy(tsPass, 5);
  assert(resTsPass.status === 'PASS', 'Tare setting error of 2g <= 5g should PASS');
  assert(resTsPass.observations[0].error === 2, 'Observed residual error should be 2');
  assert(resTsPass.isSimplified === true, 'Should be flagged as simplified project method');

  // Test 5b: Failing Tare Setting Accuracy
  const tsFail = [
    { seq: 1, tareLoad: 5000, observedResidual: -8, additionalLoad: 0 },
  ];
  const resTsFail = calculateTareSettingAccuracy(tsFail, 5);
  assert(resTsFail.status === 'FAIL', 'Tare setting error of |-8g| > 5g should FAIL');

  // Test 5c: Incomplete
  const tsIncomplete = [{ seq: 1, tareLoad: 5000, observedResidual: '' }];
  const resTsIncomp = calculateTareSettingAccuracy(tsIncomplete, 5);
  assert(resTsIncomp.status === 'NOT_EVALUATED', 'Missing residual reading should return NOT_EVALUATED');
}

console.log('\n--- 6. Testing calculateDiscrimination() ---');
{
  // Test 6a: Passing Discrimination (expected change d = 10g)
  const discPass = [
    { seq: 1, initialLoad: 10000, initialIndication: 10000, additionalLoad: 14, finalIndication: 10010 },
  ];
  const resDiscPass = calculateDiscrimination(discPass, 5, 10);
  assert(resDiscPass.status === 'PASS', 'Change of 10g matching expected interval d=10g should PASS');
  assert(resDiscPass.observations[0].indicationChange === 10, 'Indication change should be 10010 - 10000 = 10');
  assert(resDiscPass.observations[0].difference === 0, 'Difference from expected d should be 0');
  assert(resDiscPass.isSimplified === true, 'Should be flagged as simplified project method');

  // Test 6b: Failing Discrimination
  const discFail = [
    { seq: 1, initialLoad: 10000, initialIndication: 10000, additionalLoad: 14, finalIndication: 10020 },
  ];
  const resDiscFail = calculateDiscrimination(discFail, 5, 10);
  assert(resDiscFail.status === 'FAIL', 'Indication change of 20g differing by 10g from expected d=10g exceeds 5g limit should FAIL');
  assert(resDiscFail.observations[0].difference === 10, 'Difference should be 10');

  // Test 6c: Incomplete
  const discMissing = [{ seq: 1, initialLoad: 10000, initialIndication: '', additionalLoad: 14, finalIndication: 10010 }];
  const resDiscMissing = calculateDiscrimination(discMissing, 5, 10);
  assert(resDiscMissing.status === 'NOT_EVALUATED', 'Missing initial indication should return NOT_EVALUATED');
}

console.log('\n--- 7. Testing calculateZeroReturn() ---');
{
  // Test 7a: Passing Zero Return
  const zrPass = [
    { seq: 1, initialZero: 0, appliedLoad: 20000, durationMinutes: 15, finalZero: 2 },
  ];
  const resZrPass = calculateZeroReturn(zrPass, 5);
  assert(resZrPass.status === 'PASS', 'Zero drift of |2 - 0| = 2g <= 5g should PASS');
  assert(resZrPass.observations[0].zeroReturnError === 2, 'Zero return error should be 2');

  // Test 7b: Failing Zero Return
  const zrFail = [
    { seq: 1, initialZero: 0, appliedLoad: 20000, durationMinutes: 15, finalZero: -7 },
  ];
  const resZrFail = calculateZeroReturn(zrFail, 5);
  assert(resZrFail.status === 'FAIL', 'Zero drift of |-7 - 0| = 7g > 5g should FAIL');

  // Test 7c: Incomplete
  const zrMissing = [{ seq: 1, initialZero: 0, appliedLoad: 20000, durationMinutes: 15, finalZero: '' }];
  const resZrMissing = calculateZeroReturn(zrMissing, 5);
  assert(resZrMissing.status === 'NOT_EVALUATED', 'Missing final zero should return NOT_EVALUATED');
}

console.log('\n--- 8. Testing calculateCombinedReferenceLoad() ---');
{
  // Test 8a: Multi-weight valid combination
  const selections = [
    { weight: { id: 'WT-001', nominalValue: 1000, calibratedValue: 1000.05, unit: 'g', status: 'active' }, quantity: 2 },
    { weight: { id: 'WT-002', nominalValue: 5000, calibratedValue: 5000.10, unit: 'g', status: 'active' }, quantity: 1 },
  ];
  const resCombined = calculateCombinedReferenceLoad(selections);
  assert(resCombined.valid === true, 'Valid combination should return valid: true');
  // (1000.05 * 2) + (5000.10 * 1) = 2000.10 + 5000.10 = 7000.20
  assert(resCombined.totalLoad === 7000.2, 'Combined load should be exactly 7000.2g');
  assert(resCombined.items.length === 2, 'Should contain 2 item entries');
  assert(resCombined.formula.includes('7000.2'), 'Formula string should include computed total');

  // Test 8b: Rejection of inactive weight
  const inactiveSelections = [
    { weight: { id: 'WT-INACTIVE', nominalValue: 1000, calibratedValue: 1000, unit: 'g', status: 'inactive' }, quantity: 1 },
  ];
  const resInactive = calculateCombinedReferenceLoad(inactiveSelections);
  assert(resInactive.valid === false, 'Inactive weight must be rejected');
  assert(resInactive.error.includes('inactive'), 'Error should state that weight is inactive');

  // Test 8c: Rejection of non-positive quantity
  const zeroQtySelections = [
    { weight: { id: 'WT-001', nominalValue: 1000, calibratedValue: 1000, unit: 'g', status: 'active' }, quantity: 0 },
  ];
  const resZeroQty = calculateCombinedReferenceLoad(zeroQtySelections);
  assert(resZeroQty.valid === false, 'Zero quantity must be rejected');

  // Test 8d: Rejection of unit mismatch
  const unitMismatchSelections = [
    { weight: { id: 'WT-001', nominalValue: 1000, calibratedValue: 1000, unit: 'g', status: 'active' }, quantity: 1 },
    { weight: { id: 'WT-002', nominalValue: 1, calibratedValue: 1, unit: 'kg', status: 'active' }, quantity: 1 },
  ];
  const resUnitMismatch = calculateCombinedReferenceLoad(unitMismatchSelections);
  assert(resUnitMismatch.valid === false, 'Unit mismatch between g and kg must be rejected');
  assert(resUnitMismatch.error.includes('Mismatched units'), 'Error should mention mismatched units');

  // Test 8e: Empty selection
  const resEmptySel = calculateCombinedReferenceLoad([]);
  assert(resEmptySel.valid === false, 'Empty selection should return valid: false');
}

console.log('\n--- 9. Testing computeOverallResult() across all 7 tests ---');
{
  // 9a: All 7 pass
  assert(
    computeOverallResult('PASS', 'PASS', 'PASS', 'PASS', 'PASS', 'PASS', 'PASS') === 'PASS',
    'All 7 PASS should result in overall PASS'
  );

  // 9b: Array argument with all 7 pass
  assert(
    computeOverallResult(['PASS', 'PASS', 'PASS', 'PASS', 'PASS', 'PASS', 'PASS']) === 'PASS',
    'Array of 7 PASS should result in overall PASS'
  );

  // 9c: Any single failure causes FAIL
  assert(
    computeOverallResult('PASS', 'PASS', 'PASS', 'FAIL', 'PASS', 'PASS', 'PASS') === 'FAIL',
    'Any single test failing out of 7 should cause overall FAIL'
  );

  // 9d: NOT_EVALUATED with no failures results in NOT_EVALUATED
  assert(
    computeOverallResult('PASS', 'PASS', 'PASS', 'NOT_EVALUATED', 'PASS', 'PASS', 'PASS') === 'NOT_EVALUATED',
    'One NOT_EVALUATED with other 6 PASS should result in overall NOT_EVALUATED'
  );

  // 9e: FAIL takes precedence over NOT_EVALUATED
  assert(
    computeOverallResult('PASS', 'FAIL', 'PASS', 'NOT_EVALUATED', 'PASS', 'PASS', 'PASS') === 'FAIL',
    'FAIL takes precedence over NOT_EVALUATED in 7-test evaluation'
  );

  // 9f: Empty input
  assert(computeOverallResult([]) === 'NOT_EVALUATED', 'Empty input should result in NOT_EVALUATED');
}

console.log(`\nTests completed: ${passedTests}/${totalTests} passed.`);
if (passedTests === totalTests) {
  process.exit(0);
} else {
  process.exit(1);
}

