// Model/quizModel.js
const mongoose = require('mongoose');
const voucherSchema = require('./voucherModel'); // Import voucherSchema

const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  choices: { type: [String], required: true },
  correctAnswer: { type: [String], required: true },
});

const quizSchema = new mongoose.Schema({
  title: { type: String, required: true },
  questions: [questionSchema],
  description: { type: String, required: true },
  voucher: [voucherSchema], // Embedded voucher sub-documents
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
  category: { type: String, enum: ['General Knowledge', 'Science', 'History'], default: 'General Knowledge' },
  attempts: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  type: { type: String, enum: ['Multiple Choice', 'Radio', 'True/False'], default: 'Multiple Choice' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  timeLimit: { type: Number, required: true }, // Duration in minutes
  url: { type: String, required: true }, // URL of the quiz
}, {
  timestamps: true,
  versionKey: false,
});
// Model/quizModel.js
quizSchema.pre('save', function(next) {
  if (this.voucher && Array.isArray(this.voucher)) {
    this.voucher = this.voucher.filter(v => {
      if (!v || typeof v !== 'object') {
        console.warn('Invalid voucher (not an object) removed during save:', v);
        return false;
      }

      // Check for all required fields
      const isValid = v.code && typeof v.code === 'string' &&
                      v.usageLimit && typeof v.usageLimit === 'number' &&
                      v.expiresAt && v.expiresAt instanceof Date && !isNaN(v.expiresAt) &&
                      v.createdBy && mongoose.Types.ObjectId.isValid(v.createdBy) &&
                      (v.usageCount === undefined || typeof v.usageCount === 'number') && // Optional but should be number
                      (v.createdAt === undefined || v.createdAt instanceof Date); // Optional but should be date

      if (!isValid) {
        console.warn('Invalid voucher removed during save:', v);
      }
      return isValid;
    });

    // Check for duplicates
    const codes = this.voucher.map(v => v.code.toUpperCase());
    const duplicates = codes.filter((code, index) => codes.indexOf(code) !== index);
    if (duplicates.length > 0) {
      const err = new Error(`Duplicate voucher codes found in quiz: ${duplicates.join(', ')}`);
      return next(err);
    }
  } else {
    this.voucher = [];
  }
  next();
});
// Index on voucher.code for better query performance (non-unique, but duplicates are prevented in pre-save hook)
quizSchema.index({ 'voucher.code': 1 }, { unique: false });


const Quiz = mongoose.model('Quiz', quizSchema);
module.exports = Quiz;