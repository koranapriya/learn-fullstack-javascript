const { describe, it } = require('node:test');
const assert = require('node:assert/strict');

const {
  getHealthReport,
  validateInput,
  analyzeSleep,
  analyzeWater,
  analyzeExercise,
  analyzeMeals,
  analyzeScreenTime,
  analyzeStress,
} = require('../healthAgent');

// --- validateInput ---

describe('validateInput', () => {
  it('returns no errors for a valid input', () => {
    const errors = validateInput({
      sleepHours: 7,
      waterGlasses: 8,
      exerciseMinutes: 30,
      mealsCount: 3,
      screenTimeHours: 4,
      stressLevel: 3,
    });
    assert.deepStrictEqual(errors, []);
  });

  it('returns errors for missing fields', () => {
    const errors = validateInput({ sleepHours: 7 });
    assert.ok(errors.length > 0);
    assert.ok(errors.some((e) => e.includes('waterGlasses')));
  });

  it('returns errors for non-numeric values', () => {
    const errors = validateInput({
      sleepHours: 'eight',
      waterGlasses: 8,
      exerciseMinutes: 30,
      mealsCount: 3,
      screenTimeHours: 4,
      stressLevel: 3,
    });
    assert.ok(errors.some((e) => e.includes('sleepHours')));
  });

  it('returns errors for NaN values', () => {
    const errors = validateInput({
      sleepHours: NaN,
      waterGlasses: 8,
      exerciseMinutes: 30,
      mealsCount: 3,
      screenTimeHours: 4,
      stressLevel: 3,
    });
    assert.ok(errors.some((e) => e.includes('sleepHours')));
  });
});

// --- analyzeSleep ---

describe('analyzeSleep', () => {
  it('returns score 1 for low sleep', () => {
    const result = analyzeSleep(4);
    assert.equal(result.score, 1);
    assert.ok(result.suggestions.length >= 1);
  });

  it('returns score 2 for moderate sleep', () => {
    const result = analyzeSleep(7);
    assert.equal(result.score, 2);
  });

  it('returns score 3 for ideal sleep', () => {
    const result = analyzeSleep(9);
    assert.equal(result.score, 3);
  });

  it('returns score 0 for invalid input', () => {
    assert.equal(analyzeSleep(-1).score, 0);
    assert.equal(analyzeSleep(25).score, 0);
  });
});

// --- analyzeWater ---

describe('analyzeWater', () => {
  it('returns score 1 for low water intake', () => {
    const result = analyzeWater(2);
    assert.equal(result.score, 1);
  });

  it('returns score 2 for moderate water intake', () => {
    const result = analyzeWater(5);
    assert.equal(result.score, 2);
  });

  it('returns score 3 for good water intake', () => {
    const result = analyzeWater(8);
    assert.equal(result.score, 3);
  });

  it('returns score 0 for negative input', () => {
    assert.equal(analyzeWater(-1).score, 0);
  });
});

// --- analyzeExercise ---

describe('analyzeExercise', () => {
  it('returns score 1 for very little exercise', () => {
    const result = analyzeExercise(5);
    assert.equal(result.score, 1);
  });

  it('returns score 2 for some exercise', () => {
    const result = analyzeExercise(20);
    assert.equal(result.score, 2);
  });

  it('returns score 3 for sufficient exercise', () => {
    const result = analyzeExercise(45);
    assert.equal(result.score, 3);
  });

  it('returns score 0 for negative input', () => {
    assert.equal(analyzeExercise(-5).score, 0);
  });
});

// --- analyzeMeals ---

describe('analyzeMeals', () => {
  it('returns score 1 for very few meals', () => {
    const result = analyzeMeals(1);
    assert.equal(result.score, 1);
  });

  it('returns score 2 for normal meal count', () => {
    const result = analyzeMeals(3);
    assert.equal(result.score, 2);
  });

  it('returns score 2 for above-normal meal count', () => {
    const result = analyzeMeals(5);
    assert.equal(result.score, 2);
  });

  it('returns score 0 for negative input', () => {
    assert.equal(analyzeMeals(-1).score, 0);
  });
});

// --- analyzeScreenTime ---

describe('analyzeScreenTime', () => {
  it('returns score 1 for excessive screen time', () => {
    const result = analyzeScreenTime(12);
    assert.equal(result.score, 1);
  });

  it('returns score 2 for moderately high screen time', () => {
    const result = analyzeScreenTime(8);
    assert.equal(result.score, 2);
  });

  it('returns score 3 for low screen time', () => {
    const result = analyzeScreenTime(3);
    assert.equal(result.score, 3);
  });

  it('returns score 0 for invalid input', () => {
    assert.equal(analyzeScreenTime(-1).score, 0);
    assert.equal(analyzeScreenTime(25).score, 0);
  });
});

// --- analyzeStress ---

describe('analyzeStress', () => {
  it('returns score 1 for high stress', () => {
    const result = analyzeStress(9);
    assert.equal(result.score, 1);
  });

  it('returns score 2 for moderate stress', () => {
    const result = analyzeStress(5);
    assert.equal(result.score, 2);
  });

  it('returns score 3 for low stress', () => {
    const result = analyzeStress(2);
    assert.equal(result.score, 3);
  });

  it('returns score 0 for out-of-range input', () => {
    assert.equal(analyzeStress(0).score, 0);
    assert.equal(analyzeStress(11).score, 0);
  });
});

// --- getHealthReport (integration) ---

describe('getHealthReport', () => {
  it('returns an error report for invalid input', () => {
    const report = getHealthReport({});
    assert.equal(report.error, true);
    assert.ok(report.messages.length > 0);
  });

  it('returns a full report for a healthy day', () => {
    const report = getHealthReport({
      sleepHours: 8,
      waterGlasses: 10,
      exerciseMinutes: 45,
      mealsCount: 3,
      screenTimeHours: 3,
      stressLevel: 2,
    });
    assert.ok(!report.error);
    assert.equal(report.maxScore, 18);
    assert.ok(report.overallScore >= 15); // mostly 3s
    assert.ok(report.topSuggestions.length > 0);
  });

  it('returns a low-scoring report for an unhealthy day', () => {
    const report = getHealthReport({
      sleepHours: 3,
      waterGlasses: 1,
      exerciseMinutes: 0,
      mealsCount: 1,
      screenTimeHours: 14,
      stressLevel: 9,
    });
    assert.ok(!report.error);
    assert.ok(report.overallScore <= 8);
    assert.ok(report.topSuggestions.length >= 6);
  });

  it('sorts suggestions with lowest-scoring categories first', () => {
    const report = getHealthReport({
      sleepHours: 9,        // score 3
      waterGlasses: 10,     // score 3
      exerciseMinutes: 60,  // score 3
      mealsCount: 3,        // score 2
      screenTimeHours: 2,   // score 3
      stressLevel: 9,       // score 1
    });
    // The first suggestion should come from stress (score 1)
    assert.ok(report.topSuggestions[0].toLowerCase().includes('stress'));
  });
});
