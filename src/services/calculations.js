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
 * COMBINED REFERENCE LOAD CALCULATOR
 * Calculates combined reference load: Sum of (Calibrated Value × Quantity)
 * Validates: at least one weight, positive quantity, matching units, no inactive weights.
 * 
 * @param {Array} selections - Array of { weight, quantity } objects
 * @returns {Object} { valid: boolean, error?: string, totalLoad: number, unit: string, items: Array, formula: string }
 */
export function calculateCombinedReferenceLoad(selections) {
  if (!Array.isArray(selections) || selections.length === 0) {
    return {
      valid: false,
      error: 'At least one reference weight must be selected.',
      totalLoad: 0,
      unit: 'g',
      items: [],
      formula: '',
    };
  }

  let totalLoad = 0;
  let baseUnit = null;
  const items = [];

  for (const sel of selections) {
    if (!sel || !sel.weight) continue;
    const w = sel.weight;

    if (w.status === 'inactive') {
      return {
        valid: false,
        error: `Weight "${w.id}" is inactive and cannot be selected.`,
        totalLoad: 0,
        unit: baseUnit || 'g',
        items: [],
        formula: '',
      };
    }

    const qty = Number(sel.quantity);
    if (!isValidNumber(qty) || qty <= 0) {
      return {
        valid: false,
        error: `Quantity for weight "${w.id}" must be a positive number.`,
        totalLoad: 0,
        unit: baseUnit || 'g',
        items: [],
        formula: '',
      };
    }

    const unit = w.unit || 'g';
    if (!baseUnit) {
      baseUnit = unit;
    } else if (baseUnit !== unit) {
      return {
        valid: false,
        error: `Mismatched units detected: "${baseUnit}" vs "${unit}". All selected weights must share the same unit.`,
        totalLoad: 0,
        unit: baseUnit,
        items: [],
        formula: '',
      };
    }

    const calVal = Number(w.calibratedValue);
    const subtotal = calVal * qty;
    totalLoad += subtotal;

    items.push({
      weightId: w.id,
      nominalValue: w.nominalValue,
      calibratedValue: calVal,
      quantity: qty,
      unit,
      subtotal: Number(subtotal.toFixed(4)),
    });
  }

  if (items.length === 0) {
    return {
      valid: false,
      error: 'At least one reference weight must be selected.',
      totalLoad: 0,
      unit: 'g',
      items: [],
      formula: '',
    };
  }

  const roundedTotal = Number(totalLoad.toFixed(4));
  const formula = items.map((i) => `(${i.calibratedValue} ${i.unit} × ${i.quantity})`).join(' + ') + ` = ${roundedTotal} ${baseUnit}`;

  return {
    valid: true,
    totalLoad: roundedTotal,
    unit: baseUnit || 'g',
    items,
    formula,
  };
}

/**
 * 4. TARE FUNCTION TEST
 * Purpose: Check whether tare subtraction is calculated correctly.
 * Formula:
 *   Expected Net = Gross Reference Load - Tare Reference Load
 *   Error = Indicated Net - Expected Net
 *   Absolute Error = |Error|
 * Pass condition: |Error| <= Tolerance for all observations.
 * 
 * @param {Array} observations - List of tare observation objects
 * @param {number} tolerance - Configured tare function tolerance (e.g. 5g)
 * @returns {Object} Structured calculation result
 */
export function calculateTareFunction(observations, tolerance) {
  const timestamp = new Date().toISOString();
  const formulaName = 'Tare Function Test: Expected Net = Gross - Tare; Error = Indicated Net - Expected Net; Absolute Error = |Error|';

  const validTolerance = isValidNumber(tolerance) ? Number(tolerance) : null;
  if (validTolerance === null || validTolerance <= 0) {
    return {
      testName: 'Tare Function Test',
      formulaName,
      status: 'NOT_EVALUATED',
      reason: 'Invalid or missing tare function tolerance limit.',
      observations: [],
      tolerance,
      steps: ['Evaluation aborted: invalid tolerance limit.'],
      timestamp,
    };
  }

  if (!Array.isArray(observations) || observations.length === 0) {
    return {
      testName: 'Tare Function Test',
      formulaName,
      status: 'NOT_EVALUATED',
      reason: 'No observations recorded.',
      observations: [],
      tolerance: validTolerance,
      steps: ['No tare observation rows found.'],
      timestamp,
    };
  }

  const evaluatedObservations = [];
  const steps = [];
  let hasInvalidRow = false;
  let hasFailure = false;

  observations.forEach((row, idx) => {
    const seq = row.seq || idx + 1;
    const grossRaw = row.grossLoad;
    const tareRaw = row.tareLoad;
    const indNetRaw = row.indicatedNet;

    if (!isValidNumber(grossRaw) || !isValidNumber(tareRaw) || !isValidNumber(indNetRaw)) {
      hasInvalidRow = true;
      evaluatedObservations.push({
        seq,
        grossLoad: grossRaw,
        tareLoad: tareRaw,
        expectedNet: null,
        indicatedNet: indNetRaw,
        unit: row.unit || 'g',
        error: null,
        absError: null,
        pass: false,
        status: 'INVALID',
        message: 'Missing or non-numeric gross, tare, or indicated net load',
      });
      steps.push(`Row ${seq}: Incomplete or non-numeric inputs.`);
      return;
    }

    const gross = Number(grossRaw);
    const tare = Number(tareRaw);
    const indNet = Number(indNetRaw);

    const expectedNet = Number((gross - tare).toFixed(4));
    const error = Number((indNet - expectedNet).toFixed(4));
    const absError = Number(Math.abs(error).toFixed(4));
    const isPassing = absError <= validTolerance;

    if (!isPassing) {
      hasFailure = true;
    }

    evaluatedObservations.push({
      seq,
      grossLoad: gross,
      tareLoad: tare,
      expectedNet,
      indicatedNet: indNet,
      unit: row.unit || 'g',
      error,
      absError,
      pass: isPassing,
      status: isPassing ? 'PASS' : 'FAIL',
      limit: validTolerance,
    });

    steps.push(
      `Row ${seq}: Gross = ${gross}g, Tare = ${tare}g -> Expected Net = ${gross} - ${tare} = ${expectedNet}g. Indicated Net = ${indNet}g -> Error = ${indNet} - ${expectedNet} = ${error >= 0 ? '+' : ''}${error}g, |Error| = ${absError}g (Limit: ±${validTolerance}g) -> ${isPassing ? 'PASS' : 'FAIL'}`
    );
  });

  let status = 'PASS';
  let summary = 'Tare subtraction is within configured tolerance.';

  if (hasInvalidRow) {
    status = 'NOT_EVALUATED';
    summary = 'One or more tare observation rows are incomplete or contain non-numeric data.';
  } else if (hasFailure) {
    status = 'FAIL';
    summary = `One or more observations exceed the allowable tare tolerance of ±${validTolerance}g.`;
  }

  return {
    testName: 'Tare Function Test',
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
 * 5. TARE SETTING ACCURACY
 * Purpose: Evaluate the accuracy of the tare-setting operation.
 * Simplified project calculation:
 *   Tare Setting Error = Observed Residual Error
 *   Compare |Tare Setting Error| against Admin-configurable limit.
 * Note: Explicitly documented as a simplified project calculation, not the complete formal tare-setting test procedure.
 * 
 * @param {Array} observations - Array of tare setting observations
 * @param {number} tolerance - Configured tare setting limit (e.g. 5g)
 * @returns {Object} Structured calculation result
 */
export function calculateTareSettingAccuracy(observations, tolerance) {
  const timestamp = new Date().toISOString();
  const formulaName = 'Tare Setting Accuracy (Simplified Project Method): Tare Setting Error = Observed Residual Error';

  const validTolerance = isValidNumber(tolerance) ? Number(tolerance) : null;
  if (validTolerance === null || validTolerance <= 0) {
    return {
      testName: 'Tare Setting Accuracy',
      formulaName,
      status: 'NOT_EVALUATED',
      reason: 'Invalid or missing tare setting tolerance limit.',
      observations: [],
      tolerance,
      steps: ['Evaluation aborted: invalid tolerance limit.'],
      timestamp,
      isSimplified: true,
    };
  }

  if (!Array.isArray(observations) || observations.length === 0) {
    return {
      testName: 'Tare Setting Accuracy',
      formulaName,
      status: 'NOT_EVALUATED',
      reason: 'No tare setting observations recorded.',
      observations: [],
      tolerance: validTolerance,
      steps: ['No observations recorded.'],
      timestamp,
      isSimplified: true,
    };
  }

  const evaluatedObservations = [];
  const steps = [];
  let hasInvalidRow = false;
  let hasFailure = false;

  observations.forEach((row, idx) => {
    const seq = row.seq || idx + 1;
    const tareLoadRaw = row.tareLoad;
    const residualRaw = row.observedResidual;
    const addLoadRaw = row.additionalLoad;

    if (!isValidNumber(tareLoadRaw) || !isValidNumber(residualRaw)) {
      hasInvalidRow = true;
      evaluatedObservations.push({
        seq,
        tareLoad: tareLoadRaw,
        observedResidual: residualRaw,
        additionalLoad: addLoadRaw || 0,
        unit: row.unit || 'g',
        error: null,
        absError: null,
        pass: false,
        status: 'INVALID',
        message: 'Missing reference tare load or observed residual error',
      });
      steps.push(`Row ${seq}: Missing reference tare load or observed residual.`);
      return;
    }

    const tareLoad = Number(tareLoadRaw);
    const residual = Number(residualRaw);
    const addLoad = isValidNumber(addLoadRaw) ? Number(addLoadRaw) : 0;

    const error = Number(residual.toFixed(4));
    const absError = Number(Math.abs(error).toFixed(4));
    const isPassing = absError <= validTolerance;

    if (!isPassing) {
      hasFailure = true;
    }

    evaluatedObservations.push({
      seq,
      tareLoad,
      observedResidual: residual,
      additionalLoad: addLoad,
      unit: row.unit || 'g',
      error,
      absError,
      pass: isPassing,
      status: isPassing ? 'PASS' : 'FAIL',
      limit: validTolerance,
    });

    steps.push(
      `Row ${seq}: Ref Tare Load = ${tareLoad}g, Observed Residual = ${residual}g, Additional Load = ${addLoad}g -> Tare Setting Error = ${error >= 0 ? '+' : ''}${error}g, |Error| = ${absError}g (Tolerance: ±${validTolerance}g) -> ${isPassing ? 'PASS' : 'FAIL'}`
    );
  });

  let status = 'PASS';
  let summary = 'Tare setting residual errors are within the configured project tolerance.';

  if (hasInvalidRow) {
    status = 'NOT_EVALUATED';
    summary = 'One or more tare setting observation rows are incomplete or contain non-numeric data.';
  } else if (hasFailure) {
    status = 'FAIL';
    summary = `One or more tare setting residual errors exceed the allowable limit of ±${validTolerance}g.`;
  }

  return {
    testName: 'Tare Setting Accuracy',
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
    disclaimer: 'Notice: This calculation uses an explicitly documented simplified project calculation (Tare Setting Error = Observed Residual Error), and does not claim to implement the complete formal international verification sequence.',
    isSimplified: true,
  };
}

/**
 * 6. DISCRIMINATION TEST
 * Purpose: Check the response of digital indication to small additional loads.
 * Simplified project check:
 *   Indication Change = Final Indication - Initial Indication
 *   Expected Change = scaleIntervalD (default 10g)
 *   Difference = |Indication Change - Expected Change|
 * Pass condition: Difference <= Tolerance.
 * Note: Clearly identified as a simplified discrimination calculation, not a complete implementation of formal incremental-load test sequence.
 * 
 * @param {Array} observations - List of discrimination test observations
 * @param {number} tolerance - Configured discrimination tolerance (e.g. 5g)
 * @param {number} scaleIntervalD - Scale interval d in grams (default 10g)
 * @returns {Object} Structured calculation result
 */
export function calculateDiscrimination(observations, tolerance, scaleIntervalD = 10) {
  const timestamp = new Date().toISOString();
  const formulaName = 'Discrimination Test (Simplified Check): Indication Change = Final - Initial; Difference = |Indication Change - Expected Change|';

  const validTolerance = isValidNumber(tolerance) ? Number(tolerance) : null;
  if (validTolerance === null || validTolerance < 0) {
    return {
      testName: 'Discrimination Test',
      formulaName,
      status: 'NOT_EVALUATED',
      reason: 'Invalid or missing discrimination tolerance limit.',
      observations: [],
      tolerance,
      steps: ['Evaluation aborted: invalid tolerance limit.'],
      timestamp,
      isSimplified: true,
    };
  }

  if (!Array.isArray(observations) || observations.length === 0) {
    return {
      testName: 'Discrimination Test',
      formulaName,
      status: 'NOT_EVALUATED',
      reason: 'No discrimination observations recorded.',
      observations: [],
      tolerance: validTolerance,
      steps: ['No discrimination observation rows found.'],
      timestamp,
      isSimplified: true,
    };
  }

  const d = isValidNumber(scaleIntervalD) && Number(scaleIntervalD) > 0 ? Number(scaleIntervalD) : 10;
  const evaluatedObservations = [];
  const steps = [];
  let hasInvalidRow = false;
  let hasFailure = false;

  observations.forEach((row, idx) => {
    const seq = row.seq || idx + 1;
    const initialLoadRaw = row.initialLoad;
    const initialIndRaw = row.initialIndication;
    const addLoadRaw = row.additionalLoad;
    const finalIndRaw = row.finalIndication;

    if (
      !isValidNumber(initialLoadRaw) ||
      !isValidNumber(initialIndRaw) ||
      !isValidNumber(addLoadRaw) ||
      !isValidNumber(finalIndRaw)
    ) {
      hasInvalidRow = true;
      evaluatedObservations.push({
        seq,
        initialLoad: initialLoadRaw,
        initialIndication: initialIndRaw,
        scaleIntervalD: d,
        additionalLoad: addLoadRaw,
        finalIndication: finalIndRaw,
        unit: row.unit || 'g',
        indicationChange: null,
        expectedChange: d,
        difference: null,
        pass: false,
        status: 'INVALID',
        message: 'Incomplete or non-numeric inputs',
      });
      steps.push(`Row ${seq}: Missing required discrimination parameters.`);
      return;
    }

    const initialLoad = Number(initialLoadRaw);
    const initialInd = Number(initialIndRaw);
    const addLoad = Number(addLoadRaw);
    const finalInd = Number(finalIndRaw);

    const indicationChange = Number((finalInd - initialInd).toFixed(4));
    const expectedChange = d;
    const difference = Number(Math.abs(indicationChange - expectedChange).toFixed(4));
    const isPassing = difference <= validTolerance;

    if (!isPassing) {
      hasFailure = true;
    }

    evaluatedObservations.push({
      seq,
      initialLoad,
      initialIndication: initialInd,
      scaleIntervalD: d,
      additionalLoad: addLoad,
      finalIndication: finalInd,
      unit: row.unit || 'g',
      indicationChange,
      expectedChange,
      difference,
      pass: isPassing,
      status: isPassing ? 'PASS' : 'FAIL',
      limit: validTolerance,
    });

    steps.push(
      `Row ${seq}: Initial = ${initialInd}g (Load ${initialLoad}g) + Added ${addLoad}g -> Final = ${finalInd}g. Indication Change = ${finalInd} - ${initialInd} = ${indicationChange}g. Expected Change = ${expectedChange}g. Difference = |${indicationChange} - ${expectedChange}| = ${difference}g (Tolerance: ±${validTolerance}g) -> ${isPassing ? 'PASS' : 'FAIL'}`
    );
  });

  let status = 'PASS';
  let summary = 'Digital indication response satisfies the configured discrimination tolerance.';

  if (hasInvalidRow) {
    status = 'NOT_EVALUATED';
    summary = 'One or more discrimination rows are incomplete or contain non-numeric data.';
  } else if (hasFailure) {
    status = 'FAIL';
    summary = `Discrimination difference exceeds the allowable limit of ±${validTolerance}g.`;
  }

  return {
    testName: 'Discrimination Test',
    formulaName,
    status,
    summary,
    tolerance: validTolerance,
    scaleIntervalD: d,
    unit: observations[0]?.unit || 'g',
    observations: evaluatedObservations,
    totalRows: observations.length,
    validRows: evaluatedObservations.filter((r) => r.status !== 'INVALID').length,
    steps,
    timestamp,
    disclaimer: 'Notice: This check is an explicitly identified simplified project discrimination check (evaluating indication change against expected one-interval change), not a complete implementation of the formal incremental-load test sequence.',
    isSimplified: true,
  };
}

/**
 * 7. ZERO RETURN TEST
 * Purpose: Compare the zero indication before and after a loading cycle.
 * Fields: Initial zero indication, Applied reference load, Loading duration in minutes, Final zero indication, Unit.
 * Formula:
 *   Zero Return Error = |Final Zero Indication - Initial Zero Indication|
 * Pass condition: Zero Return Error <= Configured Limit.
 * 
 * @param {Array} observations - List of zero return observations
 * @param {number} tolerance - Configured zero return tolerance (e.g. 5g)
 * @returns {Object} Structured calculation result
 */
export function calculateZeroReturn(observations, tolerance) {
  const timestamp = new Date().toISOString();
  const formulaName = 'Zero Return Test: Zero Return Error = |Final Zero Indication - Initial Zero Indication|';

  const validTolerance = isValidNumber(tolerance) ? Number(tolerance) : null;
  if (validTolerance === null || validTolerance < 0) {
    return {
      testName: 'Zero Return Test',
      formulaName,
      status: 'NOT_EVALUATED',
      reason: 'Invalid or missing zero return tolerance limit.',
      observations: [],
      tolerance,
      steps: ['Evaluation aborted: invalid tolerance limit.'],
      timestamp,
    };
  }

  if (!Array.isArray(observations) || observations.length === 0) {
    return {
      testName: 'Zero Return Test',
      formulaName,
      status: 'NOT_EVALUATED',
      reason: 'No zero return observations recorded.',
      observations: [],
      tolerance: validTolerance,
      steps: ['No zero return observation rows found.'],
      timestamp,
    };
  }

  const evaluatedObservations = [];
  const steps = [];
  let hasInvalidRow = false;
  let hasFailure = false;

  observations.forEach((row, idx) => {
    const seq = row.seq || idx + 1;
    const initZeroRaw = row.initialZero;
    const appliedLoadRaw = row.appliedLoad;
    const durationRaw = row.durationMinutes;
    const finalZeroRaw = row.finalZero;

    if (!isValidNumber(initZeroRaw) || !isValidNumber(appliedLoadRaw) || !isValidNumber(finalZeroRaw)) {
      hasInvalidRow = true;
      evaluatedObservations.push({
        seq,
        initialZero: initZeroRaw,
        appliedLoad: appliedLoadRaw,
        durationMinutes: durationRaw || 0,
        finalZero: finalZeroRaw,
        unit: row.unit || 'g',
        zeroReturnError: null,
        pass: false,
        status: 'INVALID',
        message: 'Missing initial zero, applied load, or final zero indication',
      });
      steps.push(`Row ${seq}: Missing required zero readings or applied reference load.`);
      return;
    }

    const initZero = Number(initZeroRaw);
    const appliedLoad = Number(appliedLoadRaw);
    const duration = isValidNumber(durationRaw) ? Number(durationRaw) : 0;
    const finalZero = Number(finalZeroRaw);

    const zeroReturnError = Number(Math.abs(finalZero - initZero).toFixed(4));
    const isPassing = zeroReturnError <= validTolerance;

    if (!isPassing) {
      hasFailure = true;
    }

    evaluatedObservations.push({
      seq,
      initialZero: initZero,
      appliedLoad,
      durationMinutes: duration,
      finalZero,
      unit: row.unit || 'g',
      zeroReturnError,
      pass: isPassing,
      status: isPassing ? 'PASS' : 'FAIL',
      limit: validTolerance,
    });

    steps.push(
      `Row ${seq}: Initial Zero = ${initZero}g, Applied Load = ${appliedLoad}g (${duration} min loading cycle), Final Zero = ${finalZero}g -> Zero Return Error = |${finalZero} - ${initZero}| = ${zeroReturnError}g (Limit: <= ${validTolerance}g) -> ${isPassing ? 'PASS' : 'FAIL'}`
    );
  });

  let status = 'PASS';
  let summary = 'Zero point recovery after load cycle is within configured tolerance.';

  if (hasInvalidRow) {
    status = 'NOT_EVALUATED';
    summary = 'One or more zero return observation rows are incomplete or contain non-numeric data.';
  } else if (hasFailure) {
    status = 'FAIL';
    summary = `Zero return error exceeds the allowable limit of ${validTolerance}g.`;
  }

  return {
    testName: 'Zero Return Test',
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
 * OVERALL CALCULATION RESULT
 * Rules:
 * - FAIL if any test result is FAIL.
 * - PASS if all tests are PASS.
 * - NOT_EVALUATED if any test is NOT_EVALUATED and none is FAIL.
 * 
 * Supports any number of test statuses (as arguments or as an array of statuses).
 * 
 * @param {...(string|Array<string>)} args - Statuses or array of statuses
 * @returns {string} Overall calculation result ('PASS' | 'FAIL' | 'NOT_EVALUATED')
 */
export function computeOverallResult(...args) {
  const statuses = Array.isArray(args[0]) ? args[0] : args;

  if (!statuses || statuses.length === 0) {
    return 'NOT_EVALUATED';
  }

  if (statuses.some((s) => s === 'FAIL')) {
    return 'FAIL';
  }
  if (statuses.every((s) => s === 'PASS')) {
    return 'PASS';
  }
  return 'NOT_EVALUATED';
}

