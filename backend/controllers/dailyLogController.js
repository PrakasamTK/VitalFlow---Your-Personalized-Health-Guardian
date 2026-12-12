const { DailyLog, HealthScore, Streak } = require('../models');
const { pick, parseDate, parseBoundedInt, handleControllerError } = require('../utils/validation');

// Fields a client is allowed to set on a daily log. Server-owned fields
// (userId, _id, date, createdAt) are deliberately excluded.
const LOG_FIELDS = ['sleepHours', 'sleepQuality', 'meals', 'exercise', 'waterIntake', 'mood', 'symptoms', 'notes'];

// @desc    Create daily log
// @route   POST /api/logs
exports.createDailyLog = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if log exists for today
    let log = await DailyLog.findOne({
      userId: req.userId,
      date: { $gte: today, $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000) }
    });

    const updates = pick(req.body, LOG_FIELDS);

    if (log) {
      // Update existing log
      Object.assign(log, updates);
      await log.save();
    } else {
      // Create new log
      log = new DailyLog({
        ...updates,
        userId: req.userId,
        date: new Date()
      });
      await log.save();
    }

    // Update health score
    await updateHealthScore(req.userId, log);
    
    // Update streaks
    await updateStreaks(req.userId, log);

    res.json({ success: true, log });
  } catch (error) {
    handleControllerError(res, error, 'Create daily log');
  }
};

// @desc    Get today's log
// @route   GET /api/logs/today
exports.getTodayLog = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const log = await DailyLog.findOne({
      userId: req.userId,
      date: { $gte: today, $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000) }
    });

    res.json({ success: true, log });
  } catch (error) {
    console.error('Get today log error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get logs by date range
// @route   GET /api/logs?startDate=&endDate=
exports.getLogsByDateRange = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    const query = { userId: req.userId };
    
    if (startDate || endDate) {
      const start = parseDate(startDate);
      const end = parseDate(endDate);
      if (!start || !end) {
        return res.status(400).json({ message: 'startDate and endDate must both be valid dates' });
      }
      if (start > end) {
        return res.status(400).json({ message: 'startDate must not be after endDate' });
      }
      query.date = { $gte: start, $lte: end };
    }

    const logs = await DailyLog.find(query).sort({ date: -1 }).limit(30);
    res.json({ success: true, logs });
  } catch (error) {
    console.error('Get logs error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get log by date
// @route   GET /api/logs/:date
exports.getLogByDate = async (req, res) => {
  try {
    const date = parseDate(req.params.date);
    if (!date) {
      return res.status(400).json({ message: 'Invalid date' });
    }
    date.setHours(0, 0, 0, 0);

    const log = await DailyLog.findOne({
      userId: req.userId,
      date: { $gte: date, $lt: new Date(date.getTime() + 24 * 60 * 60 * 1000) }
    });

    res.json({ success: true, log });
  } catch (error) {
    console.error('Get log by date error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Update daily log
// @route   PUT /api/logs/:id
exports.updateDailyLog = async (req, res) => {
  try {
    const log = await DailyLog.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      pick(req.body, LOG_FIELDS),
      { new: true, runValidators: true }
    );

    if (!log) {
      return res.status(404).json({ message: 'Log not found' });
    }

    // Update health score
    await updateHealthScore(req.userId, log);

    res.json({ success: true, log });
  } catch (error) {
    handleControllerError(res, error, 'Update daily log');
  }
};

// Helper function to calculate and update health score
async function updateHealthScore(userId, log) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Calculate scores
  let sleepScore = 0;
  if (log.sleepHours) {
    if (log.sleepHours >= 7 && log.sleepHours <= 9) sleepScore = 25;
    else if (log.sleepHours >= 6 && log.sleepHours <= 10) sleepScore = 20;
    else if (log.sleepHours >= 5) sleepScore = 15;
    else sleepScore = 10;
    
    if (log.sleepQuality === 'excellent') sleepScore = Math.min(25, sleepScore + 5);
    else if (log.sleepQuality === 'poor') sleepScore = Math.max(0, sleepScore - 5);
  }

  let dietScore = 0;
  if (log.meals && log.meals.length > 0) {
    dietScore = Math.min(25, log.meals.length * 6);
    const totalCalories = log.meals.reduce((sum, meal) => sum + (meal.calories || 0), 0);
    if (totalCalories >= 1500 && totalCalories <= 2500) dietScore = Math.min(25, dietScore + 5);
  }

  let exerciseScore = 0;
  if (log.exercise && log.exercise.duration) {
    if (log.exercise.duration >= 30) exerciseScore = 25;
    else if (log.exercise.duration >= 20) exerciseScore = 20;
    else if (log.exercise.duration >= 10) exerciseScore = 15;
    else exerciseScore = 10;
    
    if (log.exercise.intensity === 'high') exerciseScore = Math.min(25, exerciseScore + 3);
  }

  let symptomsScore = 25;
  if (log.symptoms && log.symptoms.length > 0) {
    const severityDeduction = log.symptoms.reduce((sum, s) => {
      if (s.severity === 'severe') return sum + 10;
      if (s.severity === 'moderate') return sum + 5;
      return sum + 2;
    }, 0);
    symptomsScore = Math.max(0, 25 - severityDeduction);
  }

  // Bonus for water intake
  if (log.waterIntake >= 8) {
    dietScore = Math.min(25, dietScore + 3);
  }

  const healthScore = await HealthScore.findOneAndUpdate(
    { 
      userId, 
      date: { $gte: today, $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000) }
    },
    {
      userId,
      date: new Date(),
      sleepScore,
      dietScore,
      exerciseScore,
      symptomsScore,
      // findOneAndUpdate does not run the schema's pre('save') hook, so the
      // total must be computed here or it stays at its default of 0
      totalScore: sleepScore + dietScore + exerciseScore + symptomsScore,
      breakdown: {
        sleepDetails: `${log.sleepHours || 0} hours, ${log.sleepQuality || 'not recorded'}`,
        dietDetails: `${log.meals?.length || 0} meals logged`,
        exerciseDetails: log.exercise?.duration ? `${log.exercise.duration} min ${log.exercise.type || ''}` : 'No exercise',
        symptomsDetails: log.symptoms?.length ? `${log.symptoms.length} symptoms reported` : 'No symptoms'
      }
    },
    { new: true, upsert: true }
  );

  return healthScore;
}

// Helper function to update streaks
async function updateStreaks(userId, log) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);

  let streak = await Streak.findOne({ userId });
  
  if (!streak) {
    streak = new Streak({ userId });
  }

  // Update logging streak
  const lastLog = streak.loggingStreak.lastUpdated;
  if (!lastLog || lastLog < yesterday) {
    streak.loggingStreak.current = 1;
  } else if (lastLog >= yesterday && lastLog < today) {
    streak.loggingStreak.current += 1;
  }
  streak.loggingStreak.lastUpdated = new Date();
  streak.loggingStreak.best = Math.max(streak.loggingStreak.best, streak.loggingStreak.current);

  // Update sleep streak (if 7+ hours)
  if (log.sleepHours >= 7) {
    if (!streak.sleepStreak.lastUpdated || streak.sleepStreak.lastUpdated < yesterday) {
      streak.sleepStreak.current = 1;
    } else if (streak.sleepStreak.lastUpdated >= yesterday) {
      streak.sleepStreak.current += 1;
    }
    streak.sleepStreak.lastUpdated = new Date();
    streak.sleepStreak.best = Math.max(streak.sleepStreak.best, streak.sleepStreak.current);
  }

  // Update exercise streak
  if (log.exercise && log.exercise.duration >= 20) {
    if (!streak.exerciseStreak.lastUpdated || streak.exerciseStreak.lastUpdated < yesterday) {
      streak.exerciseStreak.current = 1;
    } else if (streak.exerciseStreak.lastUpdated >= yesterday) {
      streak.exerciseStreak.current += 1;
    }
    streak.exerciseStreak.lastUpdated = new Date();
    streak.exerciseStreak.best = Math.max(streak.exerciseStreak.best, streak.exerciseStreak.current);
  }

  // Update hydration streak
  if (log.waterIntake >= 8) {
    if (!streak.hydrationStreak.lastUpdated || streak.hydrationStreak.lastUpdated < yesterday) {
      streak.hydrationStreak.current = 1;
    } else if (streak.hydrationStreak.lastUpdated >= yesterday) {
      streak.hydrationStreak.current += 1;
    }
    streak.hydrationStreak.lastUpdated = new Date();
    streak.hydrationStreak.best = Math.max(streak.hydrationStreak.best, streak.hydrationStreak.current);
  }

  // Calculate total points
  streak.totalPoints = (
    streak.sleepStreak.current * 10 +
    streak.exerciseStreak.current * 15 +
    streak.hydrationStreak.current * 5 +
    streak.loggingStreak.current * 5
  );

  await streak.save();
  return streak;
}

// @desc    Get streaks
// @route   GET /api/logs/streaks
exports.getStreaks = async (req, res) => {
  try {
    let streak = await Streak.findOne({ userId: req.userId });
    
    if (!streak) {
      streak = new Streak({ userId: req.userId });
      await streak.save();
    }

    res.json({ success: true, streak });
  } catch (error) {
    console.error('Get streaks error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get health scores
// @route   GET /api/logs/health-scores
exports.getHealthScores = async (req, res) => {
  try {
    const days = parseBoundedInt(req.query.days, { defaultValue: 7, min: 1, max: 365 });
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const scores = await HealthScore.find({
      userId: req.userId,
      date: { $gte: startDate }
    }).sort({ date: -1 });

    res.json({ success: true, scores });
  } catch (error) {
    console.error('Get health scores error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
