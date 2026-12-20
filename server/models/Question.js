const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  category: { type: String, required: true, index: true },
  text: { type: String, required: true },
  options: { type: [String], validate: (v) => v.length === 4 },
  correctIndex: { type: Number, required: true, min: 0, max: 3 },
});

module.exports = mongoose.model('Question', questionSchema);
