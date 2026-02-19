/**
 * Health Agent - Analyzes daily lifestyle inputs and provides health suggestions.
 *
 * Input categories:
 *   - sleepHours: number of hours slept (0-24)
 *   - waterGlasses: glasses of water consumed (0+)
 *   - exerciseMinutes: minutes of physical activity (0+)
 *   - mealsCount: number of meals eaten (0+)
 *   - screenTimeHours: hours of screen time (0-24)
 *   - stressLevel: self-reported stress (1-10, where 10 is highest)
 */

const THRESHOLDS = {
  sleep: { low: 6, ideal: 8 },
  water: { low: 4, ideal: 8 },
  exercise: { low: 15, ideal: 30 },
  meals: { low: 2, ideal: 3 },
  screenTime: { high: 6, max: 10 },
  stress: { moderate: 4, high: 7 },
};

function analyzeSleep(hours) {
  if (hours < 0 || hours > 24) return { score: 0, suggestions: ['Please enter a valid sleep value (0-24 hours).'] };
  if (hours < THRESHOLDS.sleep.low) {
    return {
      score: 1,
      suggestions: [
        `You slept only ${hours} hours. Aim for at least ${THRESHOLDS.sleep.ideal} hours.`,
        'Try setting a consistent bedtime and avoiding caffeine after 2 PM.',
        'Reduce screen exposure at least 1 hour before bed.',
      ],
    };
  }
  if (hours <= THRESHOLDS.sleep.ideal) {
    return {
      score: 2,
      suggestions: [`You slept ${hours} hours — decent, but ${THRESHOLDS.sleep.ideal} hours is the sweet spot.`],
    };
  }
  return { score: 3, suggestions: [`Great — ${hours} hours of sleep is solid rest.`] };
}

function analyzeWater(glasses) {
  if (glasses < 0) return { score: 0, suggestions: ['Please enter a valid water intake value.'] };
  if (glasses < THRESHOLDS.water.low) {
    return {
      score: 1,
      suggestions: [
        `Only ${glasses} glasses of water today. You should drink at least ${THRESHOLDS.water.ideal} glasses.`,
        'Keep a water bottle nearby as a reminder.',
        'Try drinking a glass of water before each meal.',
      ],
    };
  }
  if (glasses < THRESHOLDS.water.ideal) {
    return {
      score: 2,
      suggestions: [`${glasses} glasses is okay, but try to reach ${THRESHOLDS.water.ideal} for optimal hydration.`],
    };
  }
  return { score: 3, suggestions: [`Well hydrated with ${glasses} glasses of water — keep it up!`] };
}

function analyzeExercise(minutes) {
  if (minutes < 0) return { score: 0, suggestions: ['Please enter a valid exercise duration.'] };
  if (minutes < THRESHOLDS.exercise.low) {
    return {
      score: 1,
      suggestions: [
        `Only ${minutes} minutes of exercise. Aim for at least ${THRESHOLDS.exercise.ideal} minutes daily.`,
        'Even a short walk counts — start with 10-minute walks.',
        'Try stretching or light yoga if you are short on time.',
      ],
    };
  }
  if (minutes < THRESHOLDS.exercise.ideal) {
    return {
      score: 2,
      suggestions: [`${minutes} minutes of exercise is a good start. Push for ${THRESHOLDS.exercise.ideal}+ minutes.`],
    };
  }
  return { score: 3, suggestions: [`Excellent — ${minutes} minutes of exercise today!`] };
}

function analyzeMeals(count) {
  if (count < 0) return { score: 0, suggestions: ['Please enter a valid meal count.'] };
  if (count < THRESHOLDS.meals.low) {
    return {
      score: 1,
      suggestions: [
        `You only had ${count} meal(s). Eating ${THRESHOLDS.meals.ideal} balanced meals helps maintain energy.`,
        'Skipping meals can slow your metabolism and cause energy dips.',
      ],
    };
  }
  if (count <= THRESHOLDS.meals.ideal) {
    return {
      score: 2,
      suggestions: [`${count} meals today — good. Make sure they include protein, fiber, and healthy fats.`],
    };
  }
  return {
    score: 2,
    suggestions: [`You had ${count} meals. If these are smaller portions, that is fine — just watch overall intake.`],
  };
}

function analyzeScreenTime(hours) {
  if (hours < 0 || hours > 24) return { score: 0, suggestions: ['Please enter a valid screen time value (0-24 hours).'] };
  if (hours > THRESHOLDS.screenTime.max) {
    return {
      score: 1,
      suggestions: [
        `${hours} hours of screen time is very high. Try to limit recreational screen use.`,
        'Take a 5-minute break every 30 minutes to rest your eyes.',
        'Follow the 20-20-20 rule: every 20 min, look at something 20 feet away for 20 seconds.',
      ],
    };
  }
  if (hours > THRESHOLDS.screenTime.high) {
    return {
      score: 2,
      suggestions: [
        `${hours} hours of screen time is above average. Consider reducing non-essential screen use.`,
        'Use blue-light filters in the evening.',
      ],
    };
  }
  return { score: 3, suggestions: [`Screen time at ${hours} hours — well managed.`] };
}

function analyzeStress(level) {
  if (level < 1 || level > 10) return { score: 0, suggestions: ['Please enter a stress level between 1 and 10.'] };
  if (level >= THRESHOLDS.stress.high) {
    return {
      score: 1,
      suggestions: [
        `Your stress level is ${level}/10 — that is quite high.`,
        'Try deep breathing exercises: inhale 4 sec, hold 4 sec, exhale 6 sec.',
        'Consider talking to someone you trust or journaling your thoughts.',
        'Take short breaks throughout the day to decompress.',
      ],
    };
  }
  if (level >= THRESHOLDS.stress.moderate) {
    return {
      score: 2,
      suggestions: [
        `Stress level ${level}/10 — moderate. A short walk or mindfulness session can help.`,
      ],
    };
  }
  return { score: 3, suggestions: [`Stress level ${level}/10 — you seem calm and balanced.`] };
}

/**
 * Validates that the input object contains all required fields with numeric values.
 * Returns an array of error messages (empty if valid).
 */
function validateInput(input) {
  const requiredFields = [
    'sleepHours',
    'waterGlasses',
    'exerciseMinutes',
    'mealsCount',
    'screenTimeHours',
    'stressLevel',
  ];
  const errors = [];
  for (const field of requiredFields) {
    if (!(field in input)) {
      errors.push(`Missing required field: ${field}`);
    } else if (typeof input[field] !== 'number' || Number.isNaN(input[field])) {
      errors.push(`${field} must be a valid number.`);
    }
  }
  return errors;
}

/**
 * Main entry point: takes a lifestyle input object and returns a full health report.
 *
 * @param {Object} input
 * @param {number} input.sleepHours
 * @param {number} input.waterGlasses
 * @param {number} input.exerciseMinutes
 * @param {number} input.mealsCount
 * @param {number} input.screenTimeHours
 * @param {number} input.stressLevel
 * @returns {{ overallScore: number, maxScore: number, categories: Object, topSuggestions: string[] }}
 */
function getHealthReport(input) {
  const errors = validateInput(input);
  if (errors.length > 0) {
    return { error: true, messages: errors };
  }

  const categories = {
    sleep: analyzeSleep(input.sleepHours),
    water: analyzeWater(input.waterGlasses),
    exercise: analyzeExercise(input.exerciseMinutes),
    meals: analyzeMeals(input.mealsCount),
    screenTime: analyzeScreenTime(input.screenTimeHours),
    stress: analyzeStress(input.stressLevel),
  };

  const maxScore = Object.keys(categories).length * 3;
  const overallScore = Object.values(categories).reduce((sum, c) => sum + c.score, 0);

  // Collect all suggestions, prioritizing low-scoring categories first
  const sortedCategories = Object.entries(categories).sort((a, b) => a[1].score - b[1].score);
  const topSuggestions = sortedCategories.flatMap(([, cat]) => cat.suggestions);

  return {
    overallScore,
    maxScore,
    categories,
    topSuggestions,
  };
}

module.exports = {
  getHealthReport,
  validateInput,
  analyzeSleep,
  analyzeWater,
  analyzeExercise,
  analyzeMeals,
  analyzeScreenTime,
  analyzeStress,
  THRESHOLDS,
};
