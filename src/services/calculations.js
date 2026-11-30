/**
 * NAWI Evaluation - Calculation Engine
 * Pure mathematical verification functions for Non-Automatic Weighing Instruments.
 * Strictly implements standard metrological evaluation rules.
 * 
 * Rules:
 * - Reject NaN, null, undefined, empty strings, and infinite values.
 * - Never silently convert missing values to 0.
 * - Status must be strictly one of: 'PASS' | 'FAIL' | 'NOT_EVALUATED'.
 * - Store calculation steps, formula names, inputs, and timestamps.
 */

/**
 * Validates whether a value is a legitimate finite number.
 * Empty string, null, undefined, NaN, or non-finite numbers return false.
 */
export function isValidNumber(val) {
  if (val === null || val === undefined || val === '') return false;
  const num = Number(val);
  return typeof num === 'number' && !Number.isNaN(num) && Number.isFinite(num);
}

/**
 * 1. ACCURACY OF INDICATION
 * Formula: Error = Indication - Reference Load
 *          Absolute Error = |Error|
 * Pass condition: |Error| <= Tolerance for all observations.
 * 
 * @param {Array} observations - List of observation objects
 * @param {number} tolerance - Configured accuracy tolerance (e.g. 5g)
 * @returns {Object} Structured accuracy calculation result
 */
export function calculateAccuracy(observations, tolerance) {
  const timestamp = new Date().toISOString();
  const formulaName = 'Accuracy of Indication: Error = Indication - Reference Load; Absolute Error = |Error|';

  // Validate tolerance limit
  const validTolerance = isValidNumber(tolerance) ? Number(tolerance) : null;
  if (validTolerance === null || validTolerance <= 0) {
    return {
      testName: 'Accuracy of Indication',
      formulaName,
      status: 'NOT_EVALUATED',
      reason: 'Invalid or missing tolerance limit configured.',
      observations: [],
      tolerance: tolerance,
      steps: ['Evaluation aborted: invalid tolerance limit.'],
      timestamp,
    };
  }

  // Validate observations array
  if (!Array.isArray(observations) || observations.length === 0) {
    return {
      testName: 'Accuracy of Indication',
      formulaName,
      status: 'NOT_EVALUATED',
      reason: 'No observations recorded.',
      observations: [],
      tolerance: validTolerance,
      steps: ['No observation rows found.'],
      timestamp,
    };
  }

  const evaluatedObservations = [];
  const steps = [];
  let hasInvalidRow = false;
  let hasFailure = false;

  observations.forEach((row, idx) => {
    const seq = row.seq || idx + 1;
    const refLoadRaw = row.referenceLoad;
    const indicationRaw = row.indication;

    // Check if both fields are valid numbers
    if (!isValidNumber(refLoadRaw) || !isValidNumber(indicationRaw)) {
      hasInvalidRow = true;
      evaluatedObservations.push({
        seq,
        condition: row.condition || 'N/A',
        weightId: row.weightId || '',
        referenceLoad: refLoadRaw,
        indication: indicationRaw,
        unit: row.unit || 'g',
        error: null,
        absError: null,
        pass: false,
        status: 'INVALID',
        message: 'Missing or non-numeric indication or reference load',
      });
      steps.push(`Row ${seq} (${row.condition || 'Load'}): Incomplete or invalid observation.`);
      return;
    }

    const refLoad = Number(refLoadRaw);
    const indication = Number(indicationRaw);
    const error = Number((indication - refLoad).toFixed(4));
    const absError = Number(Math.abs(error).toFixed(4));
    const isPassing = absError <= validTolerance;

    if (!isPassing) {
      hasFailure = true;
    }

    evaluatedObservations.push({
      seq,
      condition: row.condition || 'INCREASING',
      weightId: row.weightId || '',
      referenceLoad: refLoad,
      indication: indication,
      unit: row.unit || 'g',
      error,
      absError,
      pass: isPassing,
      status: isPassing ? 'PASS' : 'FAIL',
      limit: validTolerance,
    });

    steps.push(
      `Row ${seq} [${row.condition}]: Ref = ${refLoad}g, Ind = ${indication}g -> Error = ${indication} - ${refLoad} = ${error >= 0 ? '+' : ''}${error}g, |Error| = ${absError}g (Tolerance: ±${validTolerance}g) -> ${isPassing ? 'PASS' : 'FAIL'}`
    );
  });

  let status = 'PASS';
  let summary = 'All observations are within the configured tolerance.';

  if (hasInvalidRow) {
    status = 'NOT_EVALUATED';
    summary = 'One or more observation rows are incomplete or contain non-numeric data.';
  } else if (hasFailure) {
    status = 'FAIL';
    summary = `One or more observations exceed the allowable tolerance of ±${validTolerance}g.`;
  }

  return {
    testName: 'Accuracy of Indication',
    formulaName,
    status,
    summary,
    tolerance: validTolerance,
    unit: observations[0]?.unit || 'g',
    observations: evaluatedObservations,
    totalRows: observations.length,
    validRows: evaluatedObservations.filter((r) => r.status !== 'INVALID').length,
    steps,
    timestamp,
  };
}

/**
 * 2. REPEATABILITY
 * Two series: 50% Capacity & Near Maximum Capacity.
 * Each series requires exactly 5 valid repetitions.
 * Formula: Range = Max(Indication) - Min(Indication)
 * Pass condition: Range_50% <= Limit AND Range_NearMax <= Limit.
 * 
 * @param {Array} series50Readings - Array of 5 readings for 50% capacity
 * @param {Array} seriesNearMaxReadings - Array of 5 readings for near max capacity
 * @param {number} maxRangeLimit - Configured repeatability limit (e.g. 10g)
 * @returns {Object} Structured repeatability calculation result
 */
export function calculateRepeatability(series50Readings, seriesNearMaxReadings, maxRangeLimit) {
  const timestamp = new Date().toISOString();
  const formulaName = 'Repeatability: Range = Max(Indication) - Min(Indication)';

  const validLimit = isValidNumber(maxRangeLimit) ? Number(maxRangeLimit) : null;
  if (validLimit === null || validLimit < 0) {
    return {
      testName: 'Repeatability',
      formulaName,
      status: 'NOT_EVALUATED',
      reason: 'Invalid or missing repeatability range limit configured.',
      maxRangeLimit,
      steps: ['Evaluation aborted: invalid limit.'],
      timestamp,
    };
  }

  function evaluateSeries(readings, seriesTitle, defaultRefLoad) {
    if (!Array.isArray(readings) || readings.length < 5) {
      return {
        seriesTitle,
        status: 'NOT_EVALUATED',
        reason: `Series requires 5 repetitions (received ${readings?.length || 0}).`,
        readings: readings || [],
        max: null,
        min: null,
        range: null,
        pass: false,
        steps: [`${seriesTitle}: Incomplete series; fewer than 5 observations provided.`],
      };
    }

    // Evaluate first 5 readings
    const target5 = readings.slice(0, 5);
    const evaluatedReadings = [];
    const indications = [];
    let hasInvalid = false;

    target5.forEach((r, idx) => {
      const rep = r.rep || idx + 1;
      const indRaw = r.indication;
      const refLoad = isValidNumber(r.referenceLoad) ? Number(r.referenceLoad) : defaultRefLoad;

      if (!isValidNumber(indRaw)) {
        hasInvalid = true;
        evaluatedReadings.push({
          rep,
          weightId: r.weightId || '',
          referenceLoad: refLoad,
          indication: indRaw,
          unit: r.unit || 'g',
          status: 'INVALID',
        });
      } else {
        const indVal = Number(indRaw);
        indications.push(indVal);
        evaluatedReadings.push({
          rep,
          weightId: r.weightId || '',
          referenceLoad: refLoad,
          indication: indVal,
          unit: r.unit || 'g',
          status: 'VALID',
        });
      }
    });

    if (hasInvalid || indications.length < 5) {
      return {
        seriesTitle,
        status: 'NOT_EVALUATED',
        reason: `${seriesTitle} contains missing or non-numeric indication entries.`,
        readings: evaluatedReadings,
        max: null,
        min: null,
        range: null,
        pass: false,
        steps: [`${seriesTitle}: Has invalid or missing readings. Evaluation not possible.`],
      };
    }

    const max = Number(Math.max(...indications).toFixed(4));
    const min = Number(Math.min(...indications).toFixed(4));
    const range = Number((max - min).toFixed(4));
    const pass = range <= validLimit;

    return {
      seriesTitle,
      status: pass ? 'PASS' : 'FAIL',
      readings: evaluatedReadings,
      max,
      min,
      range,
      pass,
      limit: validLimit,
      steps: [
        `${seriesTitle} Readings: [${indications.join(', ')}]`,
        `Max = ${max}g, Min = ${min}g`,
        `Calculated Range = ${max} - ${min} = ${range}g (Acceptance Limit: <= ${validLimit}g) -> ${pass ? 'PASS' : 'FAIL'}`,
      ],
    };
  }

  const s50 = evaluateSeries(series50Readings, '50% Capacity Series', 15000);
  const sNearMax = evaluateSeries(seriesNearMaxReadings, 'Near Maximum Capacity Series', 20000);

  const steps = [...s50.steps, ...sNearMax.steps];
  let status = 'PASS';
  let summary = 'Both repeatability series meet the allowable range limit.';

  if (s50.status === 'NOT_EVALUATED' || sNearMax.status === 'NOT_EVALUATED') {
    status = 'NOT_EVALUATED';
    summary = 'One or both series contain fewer than 5 valid readings or invalid values.';
  } else if (s50.status === 'FAIL' || sNearMax.status === 'FAIL') {
    status = 'FAIL';
    const failedSeries = [];
    if (s50.status === 'FAIL') failedSeries.push(`50% series (range: ${s50.range}g)`);
    if (sNearMax.status === 'FAIL') failedSeries.push(`Near Max series (range: ${sNearMax.range}g)`);
    summary = `Repeatability failed in: ${failedSeries.join(' and ')}. Exceeds maximum range limit of ${validLimit}g.`;
  }

  return {
    testName: 'Repeatability',
    formulaName,
    status,
    summary,
    maxRangeLimit: validLimit,
    unit: 'g',
    series50: s50,
    seriesNearMax: sNearMax,
    steps,
    timestamp,
  };
}

/**
 * 3. ECCENTRICITY
 * Checks load variation across 4 positions:
 * FL (Front Left), FR (Front Right), RL (Rear Left), RR (Rear Right).
 * Default reference load: 10000 g.
 * Formula: Eccentricity Difference = Max(Indication) - Min(Indication)
 * Pass condition: Difference <= Eccentricity Maximum Difference Limit.
 * 
 * @param {Array} positionReadings - Array of 4 positions (FL, FR, RL, RR)
 * @param {number} maxDifferenceLimit - Configured eccentricity limit (e.g. 10g)
 * @returns {Object} Structured eccentricity calculation result
 */
export function calculateEccentricity(positionReadings, maxDifferenceLimit) {
  const timestamp = new Date().toISOString();
  const formulaName = 'Eccentricity: Eccentricity Difference = Max(Indication) - Min(Indication)';

  const validLimit = isValidNumber(maxDifferenceLimit) ? Number(maxDifferenceLimit) : null;
  if (validLimit === null || validLimit < 0) {
    return {
      testName: 'Eccentricity',
      formulaName,
      status: 'NOT_EVALUATED',
      reason: 'Invalid or missing eccentricity difference limit configured.',
      maxDifferenceLimit,
      steps: ['Evaluation aborted: invalid limit.'],
      timestamp,
    };
  }

  const expectedPositions = ['FL', 'FR', 'RL', 'RR'];
  const positionLabels = {
    FL: 'Front Left',
    FR: 'Front Right',
    RL: 'Rear Left',
    RR: 'Rear Right',
  };

  if (!Array.isArray(positionReadings) || positionReadings.length === 0) {
    return {
      testName: 'Eccentricity',
      formulaName,
      status: 'NOT_EVALUATED',
      reason: 'No position observations provided.',
      maxDifferenceLimit: validLimit,
      readings: [],
      steps: ['No observations recorded.'],
      timestamp,
    };
  }

  const evaluatedReadings = [];
  const indications = [];
  const steps = [];
  let missingPositions = [];

  expectedPositions.forEach((posCode) => {
    const found = positionReadings.find((r) => r.position === posCode);
    if (!found || !isValidNumber(found.indication)) {
      missingPositions.push(posCode);
      evaluatedReadings.push({
        position: posCode,
        label: positionLabels[posCode],
        weightId: found?.weightId || '',
        referenceLoad: isValidNumber(found?.referenceLoad) ? Number(found.referenceLoad) : 10000,
        indication: found?.indication ?? '',
        unit: found?.unit || 'g',
        status: 'INVALID',
      });
    } else {
      const val = Number(found.indication);
      indications.push(val);
      evaluatedReadings.push({
        position: posCode,
        label: positionLabels[posCode],
        weightId: found.weightId || '',
        referenceLoad: Number(found.referenceLoad) || 10000,
        indication: val,
        unit: found.unit || 'g',
        status: 'VALID',
      });
    }
  });

  if (missingPositions.length > 0 || indications.length < 4) {
    steps.push(`Missing or invalid readings for positions: ${missingPositions.join(', ')}.`);
    return {
      testName: 'Eccentricity',
      formulaName,
      status: 'NOT_EVALUATED',
      summary: `Incomplete eccentricity test: positions [${missingPositions.join(', ')}] are missing or invalid.`,
      maxDifferenceLimit: validLimit,
      unit: 'g',
      readings: evaluatedReadings,
      steps,
      timestamp,
    };
  }

  const max = Number(Math.max(...indications).toFixed(4));
  const min = Number(Math.min(...indications).toFixed(4));
  const difference = Number((max - min).toFixed(4));
  const pass = difference <= validLimit;

  steps.push(
    `Readings across 4 positions: FL=${evaluatedReadings[0].indication}g, FR=${evaluatedReadings[1].indication}g, RL=${evaluatedReadings[2].indication}g, RR=${evaluatedReadings[3].indication}g`,
    `Max Indication = ${max}g, Min Indication = ${min}g`,
    `Eccentricity Difference = ${max} - ${min} = ${difference}g (Limit: <= ${validLimit}g) -> ${pass ? 'PASS' : 'FAIL'}`
  );

  return {
    testName: 'Eccentricity',
    formulaName,
    status: pass ? 'PASS' : 'FAIL',
    summary: pass
      ? `Eccentricity difference (${difference}g) is within the maximum limit of ${validLimit}g.`
      : `Eccentricity difference (${difference}g) exceeds the maximum limit of ${validLimit}g.`,
    maxDifferenceLimit: validLimit,
    unit: 'g',
    readings: evaluatedReadings,
    max,
    min,
    difference,
    steps,
    timestamp,
  };
}

/**
 * OVERALL CALCULATION RESULT
 * Rules:
 * - FAIL if any test result is FAIL.
 * - PASS if all three tests are PASS.
 * - NOT_EVALUATED if any test is NOT_EVALUATED and none is FAIL.
 * 
 * @param {string} accuracyStatus - 'PASS' | 'FAIL' | 'NOT_EVALUATED'
 * @param {string} repeatabilityStatus - 'PASS' | 'FAIL' | 'NOT_EVALUATED'
 * @param {string} eccentricityStatus - 'PASS' | 'FAIL' | 'NOT_EVALUATED'
 * @returns {string} Overall calculation result ('PASS' | 'FAIL' | 'NOT_EVALUATED')
 */
export function computeOverallResult(accuracyStatus, repeatabilityStatus, eccentricityStatus) {
  const statuses = [accuracyStatus, repeatabilityStatus, eccentricityStatus];
  
  if (statuses.some((s) => s === 'FAIL')) {
    return 'FAIL';
  }
  if (statuses.every((s) => s === 'PASS')) {
    return 'PASS';
  }
  return 'NOT_EVALUATED';
}
