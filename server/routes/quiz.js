const router = require('express').Router();
const mongoose = require('mongoose');
const auth = require('../middleware/auth');
const Question = require('../models/Question');
const Attempt = require('../models/Attempt');
const { getLeaderboard } = require('../utils/leaderboard');
const wrap = require('../utils/asyncHandler');

const QUIZ_SIZE = 15;
const PASS_PERCENT = 60;
const ORDER = [
  'Science', 'History', 'Geography', 'Technology', 'Sports', 'Movies', 'Literature', 'General Knowledge',
  'Mathematics', 'Music', 'Space', 'Indian Culture',
  'Mythology', 'Animals & Nature', 'Food & Cuisine', 'Health & Body', 'Business & Economics',
  'Programming', 'Famous Personalities', 'Inventions', 'Cricket', 'Environment',
];

router.use(auth);

// All categories that have questions
router.get('/categories', wrap(async (req, res) => {
  const counts = await Question.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]);
  const map = Object.fromEntries(counts.map((c) => [c._id, c.count]));
  const names = [...ORDER.filter((n) => map[n]), ...Object.keys(map).filter((n) => !ORDER.includes(n))];
  res.json(names.map((name) => ({ name, questions: Math.min(QUIZ_SIZE, map[name]) })));
}));

// 15 random questions (correct answers are NOT sent to the browser)
router.get('/:category/questions', wrap(async (req, res) => {
  const questions = await Question.aggregate([
    { $match: { category: req.params.category } },
    { $sample: { size: QUIZ_SIZE } },
    { $project: { text: 1, options: 1 } },
  ]);
  if (!questions.length) return res.status(404).json({ message: 'No questions found for this category' });
  res.json({ category: req.params.category, questions });
}));

// Score the quiz on the server and keep a full review
router.post('/:category/submit', async (req, res) => {
  try {
    const { answers = [], timeTaken = 0 } = req.body;
    const seen = new Set();
    const clean = answers.filter(
      (a) => mongoose.isValidObjectId(a.questionId) && !seen.has(a.questionId) && seen.add(a.questionId)
    );

    const questions = await Question.find({
      _id: { $in: clean.map((a) => a.questionId) },
      category: req.params.category,
    });
    const byId = Object.fromEntries(questions.map((q) => [q._id.toString(), q]));

    const review = clean
      .filter((a) => byId[a.questionId])
      .map((a) => {
        const q = byId[a.questionId];
        const selected = Number.isInteger(a.selected) && a.selected >= 0 && a.selected < 4 ? a.selected : null;
        return { text: q.text, options: q.options, selected, correctIndex: q.correctIndex };
      });
    if (!review.length) return res.status(400).json({ message: 'No answers submitted' });

    const total = review.length;
    const correct = review.filter((r) => r.selected === r.correctIndex).length;
    const wrong = total - correct; // includes not answered
    const time = Math.max(0, Math.round(Number(timeTaken) || 0));
    const passed = (correct / total) * 100 >= PASS_PERCENT;

    const attempt = await Attempt.create({
      user: req.userId, category: req.params.category,
      score: correct, total, correct, wrong, timeTaken: time, passed, review,
    });

    // Weekly rank info for the result screen
    const board = await getLeaderboard('week');
    const me = board.find((r) => r.userId.toString() === req.userId);
    let pointsToTop10 = 0;
    if (me && me.rank > 10 && board[9]) pointsToTop10 = board[9].points - me.points;

    res.json({
      id: attempt._id, category: req.params.category, score: correct, total, correct, wrong, passed,
      weeklyRank: me ? me.rank : null,
      pointsToTop10,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Could not save your result. Please try again' });
  }
});

module.exports = router;
