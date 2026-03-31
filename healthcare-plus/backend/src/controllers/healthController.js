const { createTextCompletion } = require('../services/groqService');

function normalizeHealthPlanRequest(body = {}) {
  return {
    age: body.age || 30,
    weight: body.weight || 70,
    height: body.height || 170,
    activityLevel: body.activityLevel || 'moderate',
    dietaryRestrictions: body.dietaryRestrictions || 'none',
    sleepIssues: body.sleepIssues || 'none',
  };
}

function extractJsonPayload(rawContent = '') {
  return rawContent.trim().replace(/```json\s?|\s?```/g, '');
}

function normalizeStringList(value) {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }

  if (value && typeof value === 'object') {
    return Object.entries(value)
      .map(([key, item]) => {
        if (typeof item === 'number') {
          return `${formatLabel(key)}: ${item} min`;
        }

        return item ? `${formatLabel(key)}: ${String(item).trim()}` : '';
      })
      .filter(Boolean);
  }

  if (typeof value === 'string') {
    return value
      .split(/,|\n|;/)
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

function normalizeMealPlan(mealPlan) {
  if (!mealPlan || typeof mealPlan !== 'object') {
    return {};
  }

  return Object.entries(mealPlan).reduce((normalizedMeals, [mealName, mealValue]) => {
    if (mealValue && typeof mealValue === 'object' && !Array.isArray(mealValue)) {
      normalizedMeals[mealName] = {
        time: typeof mealValue.time === 'string' ? mealValue.time : 'Flexible',
        items: normalizeStringList(mealValue.items || mealValue.recommendations || mealValue.foods),
      };
      return normalizedMeals;
    }

    normalizedMeals[mealName] = {
      time: 'Flexible',
      items: normalizeStringList(mealValue),
    };
    return normalizedMeals;
  }, {});
}

function normalizeMacronutrients(macronutrients = {}) {
  return {
    carbohydrates: String(macronutrients.carbohydrates ?? macronutrients.carbs ?? 'Not specified'),
    proteins: String(macronutrients.proteins ?? macronutrients.protein ?? 'Not specified'),
    fats: String(macronutrients.fats ?? macronutrients.fat ?? 'Not specified'),
  };
}

function normalizeHealthPlanPayload(rawPlan = {}) {
  const dietPlan = rawPlan.diet_plan || rawPlan.dietPlan || {};
  const sleepRoutine = rawPlan.sleep_routine || rawPlan.sleepRoutine || {};

  return {
    diet_plan: {
      caloric_intake: Number(dietPlan.caloric_intake ?? dietPlan.calories ?? 0),
      macronutrients: normalizeMacronutrients(dietPlan.macronutrients),
      meal_plan: normalizeMealPlan(dietPlan.meal_plan || dietPlan.meals),
    },
    sleep_routine: {
      bedtime: String(sleepRoutine.bedtime ?? sleepRoutine.sleep_time ?? 'Not specified'),
      wake_time: String(sleepRoutine.wake_time ?? sleepRoutine.wakeTime ?? 'Not specified'),
      pre_sleep_activities: normalizeStringList(
        sleepRoutine.pre_sleep_activities || sleepRoutine.preSleepActivities
      ),
    },
  };
}

function formatLabel(value) {
  return value.replace(/_/g, ' ').replace(/\b\w/g, (character) => character.toUpperCase());
}

function buildHealthPlanPrompt(profile) {
  return [
    'Create a personalized wellness plan in JSON.',
    'Return a JSON object with the exact keys "diet_plan" and "sleep_routine".',
    'Within "diet_plan", include "caloric_intake", "macronutrients", and "meal_plan".',
    'Within "sleep_routine", include "bedtime", "wake_time", and "pre_sleep_activities".',
    'Do not include markdown fences or extra commentary.',
    `Profile: ${JSON.stringify(profile)}`,
  ].join(' ');
}

async function getHealthPlan(request, response) {
  const healthProfile = normalizeHealthPlanRequest(request.body);
  const rawPlan = await createTextCompletion(
    [
      {
        role: 'system',
        content:
          'You are a healthcare planning assistant. Provide practical, non-diagnostic wellness guidance in valid JSON.',
      },
      {
        role: 'user',
        content: buildHealthPlanPrompt(healthProfile),
      },
    ],
    {
      temperature: 0.2,
      maxCompletionTokens: 1000,
      responseFormat: { type: 'json_object' },
    }
  );

  response.json({
    message: 'Health plan generated successfully.',
    healthPlan: normalizeHealthPlanPayload(JSON.parse(extractJsonPayload(rawPlan))),
  });
}

module.exports = {
  getHealthPlan,
};
