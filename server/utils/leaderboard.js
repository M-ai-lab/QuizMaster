const Attempt = require('../models/Attempt');

// period: 'week' (last 7 days) or 'all'
async function getLeaderboard(period = 'week') {
  const match = {};
  if (period === 'week') {
    const since = new Date();
    since.setDate(since.getDate() - 7);
    match.createdAt = { $gte: since };
  }

  const rows = await Attempt.aggregate([
    { $match: match },
    {
      $group: {
        _id: '$user',
        quizzes: { $sum: 1 },
        correct: { $sum: '$correct' },
        total: { $sum: '$total' },
        points: { $sum: { $multiply: ['$correct', 10] } },
      },
    },
    { $sort: { points: -1, quizzes: 1 } },
    { $limit: 100 },
    { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'u' } },
    { $unwind: '$u' },
    {
      $project: {
        _id: 0,
        userId: '$_id',
        name: '$u.name',
        quizzes: 1,
        points: 1,
        accuracy: { $round: [{ $multiply: [{ $divide: ['$correct', '$total'] }, 100] }, 0] },
      },
    },
  ]);

  return rows.map((r, i) => ({ ...r, rank: i + 1 }));
}

module.exports = { getLeaderboard };
