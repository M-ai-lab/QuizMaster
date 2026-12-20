const router = require('express').Router();
const mongoose = require('mongoose');
const auth = require('../middleware/auth');
const Attempt = require('../models/Attempt');
const { getLeaderboard } = require('../utils/leaderboard');
const wrap = require('../utils/asyncHandler');

router.use(auth);

router.get('/history', wrap(async (req, res) => {
  const attempts = await Attempt.find({ user: req.userId }).select('-review').sort({ createdAt: -1 });
  const played = attempts.length;
  const avgScore = played
    ? Math.round(attempts.reduce((s, a) => s + (a.score / a.total) * 100, 0) / played)
    : 0;
  const best = attempts.reduce((b, a) => (!b || a.score / a.total > b.score / b.total ? a : b), null);

  res.json({
    stats: { played, avgScore, bestScore: best ? best.score : 0, bestTotal: best ? best.total : 15 },
    attempts: attempts.map((a) => ({
      id: a._id, category: a.category, score: a.score, total: a.total,
      timeTaken: a.timeTaken, passed: a.passed, date: a.createdAt,
    })),
  });
}));

// One attempt with the full question-by-question review
router.get('/history/:id', wrap(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Result not found' });
  const a = await Attempt.findOne({ _id: req.params.id, user: req.userId });
  if (!a) return res.status(404).json({ message: 'Result not found' });
  res.json({
    id: a._id, category: a.category, score: a.score, total: a.total, correct: a.correct, wrong: a.wrong,
    passed: a.passed, timeTaken: a.timeTaken, avgTime: Math.round(a.timeTaken / a.total),
    date: a.createdAt, review: a.review || [],
  });
}));

router.get('/leaderboard', wrap(async (req, res) => {
  const period = req.query.period === 'all' ? 'all' : 'week';
  res.json(await getLeaderboard(period));
}));

module.exports = router;
