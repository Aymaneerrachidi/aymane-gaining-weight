import OpenAI from 'openai'

const getClient = (apiKey) => new OpenAI({
  apiKey,
  dangerouslyAllowBrowser: true,
})

const jsonChat = async (apiKey, messages, model = 'gpt-4o') => {
  const client = getClient(apiKey)
  const res = await client.chat.completions.create({
    model,
    messages,
    response_format: { type: 'json_object' },
    temperature: 0.7,
  })
  return JSON.parse(res.choices[0].message.content)
}

export async function generateMealPlan(apiKey, profile, opts = {}) {
  const surplus = opts.calories || profile.targetCalories
  const budget = opts.budget || profile.budget

  return jsonChat(apiKey, [{
    role: 'user',
    content: `You are a nutrition expert for weight gain. Generate a daily meal plan.

User: ${profile.age}yo, ${profile.height}cm, ${profile.weight}kg
Target calories: ${surplus} kcal/day
Daily budget: ${budget} MAD (Moroccan Dirham)
Location: Morocco — use affordable local foods (eggs, bread, olive oil, rice, chicken, pasta, lentils, tuna, bananas, peanut butter, whole milk, dates, chickpeas).
${opts.restrictions ? `Restrictions: ${opts.restrictions}` : ''}

Create 4 meals (breakfast, lunch, snack, dinner).

Return JSON:
{
  "totalCalories": number,
  "totalCost": number,
  "meals": [
    {
      "time": "Breakfast"|"Lunch"|"Snack"|"Dinner",
      "name": string,
      "description": string,
      "calories": number,
      "protein": number,
      "cost": number,
      "prepTime": string,
      "ingredients": [{"item": string, "amount": string}],
      "tip": string
    }
  ]
}`
  }])
}

export async function generateMealsFromPantry(apiKey, profile, items) {
  return jsonChat(apiKey, [{
    role: 'user',
    content: `Weight gain nutrition expert. User has: ${items.join(', ')}.
Target: ${profile.targetCalories} kcal/day. Suggest 3 high-calorie meals from ONLY these + basic staples (salt, oil, water, spices).

Return JSON:
{
  "meals": [
    {
      "name": string,
      "mealType": "Breakfast"|"Lunch"|"Dinner"|"Snack",
      "calories": number,
      "protein": number,
      "ingredients": [{"item": string, "amount": string}],
      "instructions": string,
      "prepTime": string,
      "calorieBoostTip": string
    }
  ]
}`
  }])
}

export async function analyzeImageCalories(apiKey, base64Image) {
  const client = getClient(apiKey)
  const res = await client.chat.completions.create({
    model: 'gpt-4o',
    messages: [{
      role: 'user',
      content: [
        { type: 'image_url', image_url: { url: `data:image/jpeg;base64,${base64Image}` } },
        {
          type: 'text',
          text: `Analyze this food image. Estimate calories and macros as accurately as possible.
Return JSON:
{
  "foodItems": [{"name": string, "estimatedAmount": string, "calories": number}],
  "totalCalories": number,
  "macros": {"protein": number, "carbs": number, "fat": number},
  "confidence": "low"|"medium"|"high",
  "notes": string
}`
        }
      ]
    }],
    response_format: { type: 'json_object' },
  })
  return JSON.parse(res.choices[0].message.content)
}

export async function generateWorkout(apiKey, profile, prefs) {
  return jsonChat(apiKey, [{
    role: 'user',
    content: `Personal trainer for muscle building / weight gain.

User: ${profile.age}yo, ${profile.height}cm, ${profile.weight}kg (underweight)
Equipment: ${prefs.equipment || 'bodyweight'}
Experience: ${prefs.experience || 'beginner'}
Focus: ${prefs.focus || 'full body'}

Create today's workout. Focus on compound movements and progressive overload.
Return JSON:
{
  "workoutName": string,
  "duration": string,
  "difficulty": "Beginner"|"Intermediate"|"Advanced",
  "warmup": [{"exercise": string, "duration": string}],
  "exercises": [
    {
      "name": string,
      "sets": number,
      "reps": string,
      "rest": string,
      "muscleGroup": string,
      "tip": string
    }
  ],
  "cooldown": [{"exercise": string, "duration": string}],
  "caloriesBurned": number,
  "progressionTip": string,
  "nutritionNote": string
}`
  }])
}

export async function chatWithCoach(apiKey, messages, profile) {
  const client = getClient(apiKey)
  const res = await client.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: `You are MASSA — a direct, practical weight gain coach. No fluff.

User: ${profile.age}yo male, ${profile.height}cm, ${profile.weight}kg (underweight goal: gain weight)
Daily calorie target: ${profile.targetCalories} kcal
Location: Morocco

Rules:
- Max 3 sentences unless explaining something complex
- Use exact numbers always
- Reference Moroccan foods when relevant (rice, chicken, eggs, bread, dates, peanut butter, whole milk, lentils)
- If they struggle to eat: suggest calorie-dense easy options
- Direct and motivating, not preachy`,
      },
      ...messages,
    ],
  })
  return res.choices[0].message.content
}

export async function generateGroceryList(apiKey, profile) {
  return jsonChat(apiKey, [{
    role: 'user',
    content: `Generate a 7-day grocery list for a weight gain diet.

Target: ${profile.targetCalories} kcal/day
Budget: ${profile.budget * 7} MAD/week
Location: Morocco — use locally available, affordable foods.

Return JSON:
{
  "totalEstimatedCost": number,
  "categories": [
    {
      "name": string,
      "emoji": string,
      "items": [{"name": string, "quantity": string, "estimatedCost": number, "notes": string}]
    }
  ],
  "shoppingTips": [string],
  "weeklyCalorieAverage": number
}`
  }])
}

export async function getEmergencyMeals(apiKey, profile) {
  return jsonChat(apiKey, [{
    role: 'user',
    content: `Hardgainer emergency meals. User: ${profile.weight}kg, needs ${profile.targetCalories} kcal but has no appetite.

Suggest:
- 3 high-calorie shakes (500–900 kcal each) using Moroccan-available ingredients
- 3 quick meals under 15 mins using affordable Moroccan foods

Return JSON:
{
  "shakes": [
    {
      "name": string,
      "calories": number,
      "protein": number,
      "ingredients": [{"item": string, "amount": string}],
      "instructions": string,
      "whyItWorks": string
    }
  ],
  "quickMeals": [
    {
      "name": string,
      "calories": number,
      "prepTime": string,
      "ingredients": [{"item": string, "amount": string}],
      "instructions": string,
      "tip": string
    }
  ]
}`
  }])
}
