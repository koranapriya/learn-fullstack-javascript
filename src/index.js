const readline = require('readline');
const { getHealthReport } = require('./healthAgent');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function ask(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => resolve(answer));
  });
}

async function askNumber(question) {
  const raw = await ask(question);
  const num = Number(raw);
  if (Number.isNaN(num)) {
    console.log('  Invalid number, please try again.');
    return askNumber(question);
  }
  return num;
}

function printReport(report) {
  if (report.error) {
    console.log('\n--- Errors ---');
    report.messages.forEach((msg) => console.log(`  * ${msg}`));
    return;
  }

  const percentage = Math.round((report.overallScore / report.maxScore) * 100);
  console.log('\n========================================');
  console.log('        DAILY HEALTH REPORT');
  console.log('========================================');
  console.log(`  Overall Score: ${report.overallScore}/${report.maxScore} (${percentage}%)`);
  console.log('----------------------------------------');

  const labelMap = {
    sleep: 'Sleep',
    water: 'Hydration',
    exercise: 'Exercise',
    meals: 'Nutrition',
    screenTime: 'Screen Time',
    stress: 'Stress',
  };

  const scoreEmoji = { 1: '[!]', 2: '[~]', 3: '[+]' };

  for (const [key, cat] of Object.entries(report.categories)) {
    const label = labelMap[key] || key;
    const icon = scoreEmoji[cat.score] || '[?]';
    console.log(`\n  ${icon} ${label} (${cat.score}/3)`);
    cat.suggestions.forEach((s) => console.log(`      - ${s}`));
  }

  console.log('\n========================================');
  console.log('  TOP SUGGESTIONS:');
  console.log('========================================');
  report.topSuggestions.slice(0, 5).forEach((s, i) => {
    console.log(`  ${i + 1}. ${s}`);
  });
  console.log('========================================\n');
}

async function main() {
  console.log('=== Health Agent ===');
  console.log('Answer a few questions about your day.\n');

  const sleepHours = await askNumber('How many hours did you sleep last night? ');
  const waterGlasses = await askNumber('How many glasses of water did you drink today? ');
  const exerciseMinutes = await askNumber('How many minutes did you exercise today? ');
  const mealsCount = await askNumber('How many meals did you eat today? ');
  const screenTimeHours = await askNumber('How many hours of screen time today? ');
  const stressLevel = await askNumber('Rate your stress level (1-10): ');

  const report = getHealthReport({
    sleepHours,
    waterGlasses,
    exerciseMinutes,
    mealsCount,
    screenTimeHours,
    stressLevel,
  });

  printReport(report);
  rl.close();
}

main();
