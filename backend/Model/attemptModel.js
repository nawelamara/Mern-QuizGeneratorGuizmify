const mongoose = require('mongoose');

const attemptSchema = new mongoose.Schema({
  quizId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  score: { type: Number, default: 0 }, // Percentage score (0-100)
  completed: { type: Boolean, default: false },
  startTime: { type: Date }, // Added to store start time
  endTime: { type: Date },   // Added to store end time
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Attempt', attemptSchema);