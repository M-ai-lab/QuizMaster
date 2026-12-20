const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    text: String,
    options: [String],
    selected: { type: Number, default: null }, // null = not answered
    correctIndex: Number,
  },
  { _id: false }
);

const attemptSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    category: { type: String, required: true },
    score: { type: Number, required: true },
    total: { type: Number, required: true },
    correct: { type: Number, required: true },
    wrong: { type: Number, required: true },
    timeTaken: { type: Number, required: true }, // seconds
    passed: { type: Boolean, required: true },
    review: [reviewSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Attempt', attemptSchema);
