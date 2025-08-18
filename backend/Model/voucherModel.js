// Model/voucherModel.js
const mongoose = require('mongoose');

const voucherSchema = new mongoose.Schema({
  code: { type: String, required: true },
  usageLimit: { type: Number, required: true },
  usageCount: { type: Number, default: 1 },
  expiresAt: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  // Removed quizId since vouchers are embedded in Quiz
});

module.exports = voucherSchema;