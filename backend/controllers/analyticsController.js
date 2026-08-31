const { DailyLog, HealthScore, Prediction, HealthProfile } = require('../models');

// @desc    Get dashboard analytics
// @route   GET /api/analytics/dashboard
exports.getDashboardAnalytics = async (req, res) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const [
      healthProfile,
      recentLogs,
      healthScores,
      predictions
    ] = await Promise.all([
      HealthProfile.findOne({ userId: req.userId }),
      DailyLog.find({ userId: req.userId, date: { $gte: sevenDaysAgo } }).sort({ date: 1 }),
      HealthScore.find({ userId: req.userId, date: { $gte: thirtyDaysAgo } }).sort({ date: 1 }),
      Prediction.find({ userId: req.userId }).sort({ createdAt: -1 }).limit(10)
    ]);

    // Calculate averages
    const avgSleep = recentLogs.length > 0
      ? recentLogs.reduce((sum, log) => sum + (log.sleepHours || 0), 0) / recentLogs.length
      : 0;

    const avgWater = recentLogs.length > 0
      ? recentLogs.reduce((sum, log) => sum + (log.waterIntake || 0), 0) / recentLogs.length
      : 0;

    const avgHealthScore = healthScores.length > 0
      ? healthScores.reduce((sum, score) => sum + score.totalScore, 0) / healthScores.length
      : 0;

    // Prepare chart data
    const sleepTrend = recentLogs.map(log => ({
      date: log.date,
      value: log.sleepHours || 0
    }));

    const waterTrend = recentLogs.map(log => ({
      date: log.date,
      value: log.waterIntake || 0
    }));

    const healthScoreTrend = healthScores.map(score => ({
      date: score.date,
      value: score.totalScore
    }));

    // Get weight trend from logs (if tracked)
    const weightTrend = recentLogs
      .filter(log => log.weight)
      .map(log => ({
        date: log.date,
        value: log.weight
      }));

    // Risk summary
    const riskSummary = {};
    const diseaseTypes = ['diabetes', 'heart_disease', 'obesity', 'sleep_disorder'];
    diseaseTypes.forEach(type => {
      const pred = predictions.find(p => p.type === type);
      riskSummary[type] = pred ? {
        riskLevel: pred.riskLevel,
        riskScore: pred.riskScore,
        updatedAt: pred.createdAt
      } : null;
    });

    res.json({
      success: true,
      analytics: {
        profile: {
          bmi: healthProfile?.bmi,
          weight: healthProfile?.weight,
          height: healthProfile?.height
        },
        averages: {
          sleep: parseFloat(avgSleep.toFixed(1)),
          water: parseFloat(avgWater.toFixed(1)),
          healthScore: Math.round(avgHealthScore)
        },
        trends: {
          sleep: sleepTrend,
          water: waterTrend,
          healthScore: healthScoreTrend,
          weight: weightTrend
        },
        riskSummary,
        recentLogsCount: recentLogs.length
      }
    });
  } catch (error) {
    console.error('Dashboard analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get health trends
// @route   GET /api/analytics/trends
exports.getHealthTrends = async (req, res) => {
  try {
    const { days = 30, metric } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));

    const logs = await DailyLog.find({
      userId: req.userId,
      date: { $gte: startDate }
    }).sort({ date: 1 });

    const healthScores = await HealthScore.find({
      userId: req.userId,
      date: { $gte: startDate }
    }).sort({ date: 1 });

    const trends = {
      sleep: logs.map(log => ({ date: log.date, value: log.sleepHours || 0, quality: log.sleepQuality })),
      water: logs.map(log => ({ date: log.date, value: log.waterIntake || 0 })),
      exercise: logs.map(log => ({ date: log.date, value: log.exercise?.duration || 0, type: log.exercise?.type })),
      mood: logs.map(log => ({ date: log.date, value: log.mood })),
      healthScore: healthScores.map(score => ({
        date: score.date,
        total: score.totalScore,
        sleep: score.sleepScore,
        diet: score.dietScore,
        exercise: score.exerciseScore,
        symptoms: score.symptomsScore
      }))
    };

    // Calculate statistics
    const stats = {
      sleep: calculateStats(trends.sleep.map(t => t.value)),
      water: calculateStats(trends.water.map(t => t.value)),
      exercise: calculateStats(trends.exercise.map(t => t.value)),
      healthScore: calculateStats(trends.healthScore.map(t => t.total))
    };

    res.json({ success: true, trends, stats });
  } catch (error) {
    console.error('Health trends error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get weekly report
// @route   GET /api/analytics/weekly-report
exports.getWeeklyReport = async (req, res) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const [logs, scores, predictions] = await Promise.all([
      DailyLog.find({ userId: req.userId, date: { $gte: sevenDaysAgo } }),
      HealthScore.find({ userId: req.userId, date: { $gte: sevenDaysAgo } }),
      Prediction.find({ userId: req.userId }).sort({ createdAt: -1 }).limit(4)
    ]);

    const daysLogged = logs.length;
    const avgSleep = logs.length > 0
      ? logs.reduce((sum, log) => sum + (log.sleepHours || 0), 0) / logs.length
      : 0;

    const avgWater = logs.length > 0
      ? logs.reduce((sum, log) => sum + (log.waterIntake || 0), 0) / logs.length
      : 0;

    const totalExerciseMinutes = logs.reduce((sum, log) => sum + (log.exercise?.duration || 0), 0);

    const avgHealthScore = scores.length > 0
      ? scores.reduce((sum, score) => sum + score.totalScore, 0) / scores.length
      : 0;

    // Generate insights
    const insights = [];
    
    if (avgSleep < 7) {
      insights.push({ type: 'warning', message: 'Your average sleep is below recommended 7 hours' });
    } else if (avgSleep >= 7 && avgSleep <= 9) {
      insights.push({ type: 'success', message: 'Great job maintaining healthy sleep habits!' });
    }

    if (avgWater < 8) {
      insights.push({ type: 'warning', message: 'Try to drink more water - aim for 8 glasses daily' });
    }

    if (totalExerciseMinutes < 150) {
      insights.push({ type: 'info', message: 'Consider increasing exercise to 150 minutes per week' });
    } else {
      insights.push({ type: 'success', message: 'You met the weekly exercise goal!' });
    }

    if (daysLogged < 5) {
      insights.push({ type: 'info', message: 'Log more frequently for better health tracking' });
    }

    const report = {
      period: {
        start: sevenDaysAgo,
        end: new Date()
      },
      summary: {
        daysLogged,
        avgSleep: parseFloat(avgSleep.toFixed(1)),
        avgWater: parseFloat(avgWater.toFixed(1)),
        totalExerciseMinutes,
        avgHealthScore: Math.round(avgHealthScore)
      },
      insights,
      riskPredictions: predictions.map(p => ({
        type: p.type,
        riskLevel: p.riskLevel,
        riskScore: p.riskScore
      }))
    };

    res.json({ success: true, report });
  } catch (error) {
    console.error('Weekly report error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Helper function to calculate statistics
function calculateStats(values) {
  if (values.length === 0) return { avg: 0, min: 0, max: 0, trend: 'stable' };
  
  const avg = values.reduce((sum, v) => sum + v, 0) / values.length;
  const min = Math.min(...values);
  const max = Math.max(...values);
  
  // Calculate trend
  let trend = 'stable';
  if (values.length >= 3) {
    const recentAvg = values.slice(-3).reduce((sum, v) => sum + v, 0) / 3;
    const earlierAvg = values.slice(0, 3).reduce((sum, v) => sum + v, 0) / 3;
    
    if (recentAvg > earlierAvg * 1.1) trend = 'improving';
    else if (recentAvg < earlierAvg * 0.9) trend = 'declining';
  }

  return {
    avg: parseFloat(avg.toFixed(2)),
    min,
    max,
    trend
  };
}
