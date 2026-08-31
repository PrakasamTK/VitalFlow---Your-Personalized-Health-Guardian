const axios = require('axios');
const { DietPlan, HealthProfile, LifestyleHabits, FoodHabits, Prediction } = require('../models');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:5001';

// @desc    Generate personalized diet plan
// @route   POST /api/diet/generate
exports.generateDietPlan = async (req, res) => {
  try {
    const [healthProfile, lifestyleHabits, foodHabits, latestPredictions] = await Promise.all([
      HealthProfile.findOne({ userId: req.userId }),
      LifestyleHabits.findOne({ userId: req.userId }),
      FoodHabits.findOne({ userId: req.userId }),
      Prediction.find({ userId: req.userId }).sort({ createdAt: -1 }).limit(4)
    ]);

    if (!healthProfile) {
      return res.status(400).json({ message: 'Please complete your health profile first' });
    }

    // Calculate target calories based on profile
    const targetCalories = calculateTargetCalories(healthProfile, lifestyleHabits);

    // Get risk factors from predictions
    const riskFactors = latestPredictions
      .filter(p => p.riskLevel === 'high' || p.riskLevel === 'very high')
      .map(p => p.type);

    // Generate diet plan
    const dietPlan = generatePersonalizedDiet({
      age: healthProfile.age,
      bmi: healthProfile.bmi,
      gender: healthProfile.gender,
      dietType: foodHabits?.dietType || 'non-vegetarian',
      targetCalories,
      riskFactors,
      exerciseFrequency: lifestyleHabits?.exerciseFrequency || 'rarely'
    });

    // Save diet plan
    const savedPlan = new DietPlan({
      userId: req.userId,
      date: new Date(),
      targetCalories,
      meals: dietPlan.meals,
      foodsToAvoid: dietPlan.foodsToAvoid,
      healthTips: dietPlan.healthTips,
      basedOn: {
        bmi: healthProfile.bmi,
        age: healthProfile.age,
        healthConditions: riskFactors,
        dietType: foodHabits?.dietType || 'non-vegetarian',
        riskFactors
      }
    });
    await savedPlan.save();

    res.json({ success: true, dietPlan: savedPlan });
  } catch (error) {
    console.error('Generate diet plan error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get today's diet plan
// @route   GET /api/diet/today
exports.getTodayDietPlan = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    let dietPlan = await DietPlan.findOne({
      userId: req.userId,
      date: { $gte: today }
    });

    res.json({ success: true, dietPlan });
  } catch (error) {
    console.error('Get today diet plan error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get diet plan history
// @route   GET /api/diet/history
exports.getDietPlanHistory = async (req, res) => {
  try {
    const { limit = 7 } = req.query;

    const dietPlans = await DietPlan.find({ userId: req.userId })
      .sort({ date: -1 })
      .limit(parseInt(limit));

    res.json({ success: true, dietPlans });
  } catch (error) {
    console.error('Get diet plan history error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Calculate target calories
function calculateTargetCalories(healthProfile, lifestyleHabits) {
  const { age, gender, weight, height } = healthProfile;
  
  // Harris-Benedict equation
  let bmr;
  if (gender === 'male') {
    bmr = 88.362 + (13.397 * weight) + (4.799 * height) - (5.677 * age);
  } else {
    bmr = 447.593 + (9.247 * weight) + (3.098 * height) - (4.330 * age);
  }

  // Activity multiplier
  const exerciseFrequency = lifestyleHabits?.exerciseFrequency || 'rarely';
  let activityMultiplier = 1.2;
  
  switch (exerciseFrequency) {
    case 'never':
    case 'rarely':
      activityMultiplier = 1.2;
      break;
    case '1-2 times/week':
      activityMultiplier = 1.375;
      break;
    case '3-4 times/week':
      activityMultiplier = 1.55;
      break;
    case 'daily':
      activityMultiplier = 1.725;
      break;
  }

  let targetCalories = Math.round(bmr * activityMultiplier);

  // Adjust based on BMI
  const bmi = healthProfile.bmi;
  if (bmi > 30) {
    targetCalories -= 500; // Deficit for weight loss
  } else if (bmi > 25) {
    targetCalories -= 250;
  } else if (bmi < 18.5) {
    targetCalories += 300; // Surplus for weight gain
  }

  return Math.max(1200, Math.min(3000, targetCalories));
}

// Generate personalized diet
function generatePersonalizedDiet({ age, bmi, gender, dietType, targetCalories, riskFactors, exerciseFrequency }) {
  const isVegetarian = dietType === 'vegetarian' || dietType === 'vegan';
  const isVegan = dietType === 'vegan';

  // Meal databases
  const breakfastOptions = {
    vegetarian: [
      { items: ['Oatmeal with fruits', 'Green tea', 'Almonds'], calories: 350 },
      { items: ['Whole wheat toast', 'Avocado', 'Scrambled eggs'], calories: 400 },
      { items: ['Greek yogurt parfait', 'Mixed berries', 'Honey'], calories: 320 },
      { items: ['Idli with sambar', 'Coconut chutney'], calories: 300 },
      { items: ['Poha with vegetables', 'Lemon juice'], calories: 280 },
      { items: ['Upma with vegetables', 'Coconut'], calories: 290 }
    ],
    nonVegetarian: [
      { items: ['Oatmeal with fruits', 'Boiled eggs', 'Green tea'], calories: 380 },
      { items: ['Whole wheat toast', 'Scrambled eggs', 'Turkey bacon'], calories: 420 },
      { items: ['Egg white omelette', 'Whole grain bread', 'Orange juice'], calories: 350 },
      { items: ['Protein smoothie', 'Banana', 'Almonds'], calories: 400 }
    ],
    vegan: [
      { items: ['Oatmeal with almond milk', 'Chia seeds', 'Berries'], calories: 340 },
      { items: ['Avocado toast', 'Tomatoes', 'Hemp seeds'], calories: 360 },
      { items: ['Smoothie bowl', 'Granola', 'Coconut flakes'], calories: 380 }
    ]
  };

  const lunchOptions = {
    vegetarian: [
      { items: ['Brown rice', 'Dal', 'Mixed vegetables', 'Salad'], calories: 500 },
      { items: ['Quinoa bowl', 'Chickpeas', 'Roasted vegetables'], calories: 480 },
      { items: ['Whole wheat roti', 'Paneer curry', 'Raita'], calories: 520 },
      { items: ['Buddha bowl', 'Hummus', 'Fresh vegetables'], calories: 450 }
    ],
    nonVegetarian: [
      { items: ['Brown rice', 'Grilled chicken', 'Steamed vegetables'], calories: 550 },
      { items: ['Whole wheat wrap', 'Turkey', 'Salad'], calories: 480 },
      { items: ['Quinoa', 'Grilled fish', 'Roasted vegetables'], calories: 520 },
      { items: ['Chicken salad', 'Olive oil dressing', 'Whole grain bread'], calories: 500 }
    ],
    vegan: [
      { items: ['Brown rice', 'Tofu curry', 'Steamed vegetables'], calories: 480 },
      { items: ['Lentil soup', 'Whole grain bread', 'Side salad'], calories: 450 },
      { items: ['Falafel wrap', 'Tahini', 'Fresh vegetables'], calories: 520 }
    ]
  };

  const dinnerOptions = {
    vegetarian: [
      { items: ['Vegetable soup', 'Whole wheat roti', 'Paneer tikka'], calories: 450 },
      { items: ['Mixed dal', 'Brown rice', 'Cucumber salad'], calories: 420 },
      { items: ['Palak paneer', 'Multigrain roti', 'Raita'], calories: 480 },
      { items: ['Vegetable stir-fry', 'Quinoa', 'Tofu'], calories: 400 }
    ],
    nonVegetarian: [
      { items: ['Grilled salmon', 'Steamed broccoli', 'Sweet potato'], calories: 520 },
      { items: ['Chicken breast', 'Brown rice', 'Sautéed spinach'], calories: 500 },
      { items: ['Fish curry', 'Whole wheat roti', 'Salad'], calories: 480 },
      { items: ['Lean beef steak', 'Grilled vegetables', 'Mashed potatoes'], calories: 550 }
    ],
    vegan: [
      { items: ['Vegetable stir-fry', 'Brown rice', 'Tempeh'], calories: 450 },
      { items: ['Black bean tacos', 'Guacamole', 'Salsa'], calories: 480 },
      { items: ['Lentil curry', 'Basmati rice', 'Naan'], calories: 500 }
    ]
  };

  const snackOptions = {
    vegetarian: [
      { items: ['Mixed nuts', 'Apple'], calories: 180 },
      { items: ['Greek yogurt', 'Honey'], calories: 150 },
      { items: ['Hummus', 'Carrot sticks'], calories: 130 }
    ],
    nonVegetarian: [
      { items: ['Hard boiled egg', 'Almonds'], calories: 170 },
      { items: ['Protein bar'], calories: 200 },
      { items: ['Turkey slices', 'Cheese'], calories: 180 }
    ],
    vegan: [
      { items: ['Trail mix'], calories: 200 },
      { items: ['Fruit smoothie'], calories: 180 },
      { items: ['Energy balls'], calories: 150 }
    ]
  };

  // Select appropriate meal options
  let mealCategory = isVegan ? 'vegan' : (isVegetarian ? 'vegetarian' : 'nonVegetarian');

  // Randomly select meals
  const selectRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

  const breakfast = selectRandom(breakfastOptions[mealCategory]);
  const lunch = selectRandom(lunchOptions[mealCategory]);
  const dinner = selectRandom(dinnerOptions[mealCategory]);
  const morningSnack = selectRandom(snackOptions[mealCategory]);
  const eveningSnack = selectRandom(snackOptions[mealCategory]);

  // Foods to avoid based on risk factors
  const foodsToAvoid = ['Processed foods', 'Excessive salt'];
  const healthTips = [];

  if (riskFactors.includes('diabetes')) {
    foodsToAvoid.push('Sugary drinks', 'White rice', 'Refined flour products', 'Sweet desserts');
    healthTips.push('Monitor carbohydrate intake throughout the day');
    healthTips.push('Choose low glycemic index foods');
  }

  if (riskFactors.includes('heart_disease')) {
    foodsToAvoid.push('Fried foods', 'Saturated fats', 'Red meat', 'Full-fat dairy');
    healthTips.push('Include omega-3 rich foods like fish and walnuts');
    healthTips.push('Limit sodium intake to less than 2300mg per day');
  }

  if (riskFactors.includes('obesity') || bmi > 25) {
    foodsToAvoid.push('Fast food', 'High-calorie snacks', 'Sugary beverages', 'Large portions');
    healthTips.push('Practice portion control');
    healthTips.push('Eat slowly and mindfully');
  }

  // General health tips
  healthTips.push('Drink at least 8 glasses of water daily');
  healthTips.push('Eat meals at regular intervals');
  if (exerciseFrequency === 'never' || exerciseFrequency === 'rarely') {
    healthTips.push('Include light physical activity after meals');
  }

  return {
    meals: {
      breakfast: {
        ...breakfast,
        time: '7:30 AM',
        nutrients: { protein: 15, carbs: 45, fat: 12, fiber: 8 }
      },
      morningSnack: {
        ...morningSnack,
        time: '10:30 AM'
      },
      lunch: {
        ...lunch,
        time: '1:00 PM',
        nutrients: { protein: 25, carbs: 60, fat: 15, fiber: 12 }
      },
      eveningSnack: {
        ...eveningSnack,
        time: '4:30 PM'
      },
      dinner: {
        ...dinner,
        time: '7:30 PM',
        nutrients: { protein: 20, carbs: 50, fat: 12, fiber: 10 }
      }
    },
    foodsToAvoid,
    healthTips
  };
}
