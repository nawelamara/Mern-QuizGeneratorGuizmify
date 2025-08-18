const express = require("express");
const Quiz = require("../Model/quizModel");
const {deleteAttempt, recordQuizAttempt,getAdminStats,getWeeklyStats,getStats, getQuizzes, getQuizById, deleteQuiz, updateQuiz, submitQuiz } = require("../Controller/quizController");
const { protectionMW, howCanDo} = require("../Controller/authController");
const { scrapeAndSaveQuiz } = require('../Controller/scraperController');
const router = express.Router();
router.post("/submit", submitQuiz);

//router.route("/").post(protectionMW, howCanDo("admin","teacher"), createQuiz);
router.route("/").get(protectionMW,howCanDo("admin","user","teacher"),getQuizzes);
router.post('/attempt', protectionMW,howCanDo("admin","teacher","user"),recordQuizAttempt);
router.delete('/attempt/:attemptId',  protectionMW,howCanDo("admin","teacher","user"), deleteAttempt);
router.get('/admin/stats', protectionMW,howCanDo("admin","teacher"), getAdminStats);
router.get('/stats', protectionMW, howCanDo("admin","teacher"),getStats);
router.get('/weekly-stats', protectionMW,howCanDo("admin","teacher"), getWeeklyStats);
router.route("/\:id").get(protectionMW,howCanDo("admin","teacher","user"),getQuizById);
router.route("/\:id").put(protectionMW,howCanDo("admin","teacher"),updateQuiz);
router.route("/\:id").delete(protectionMW,howCanDo("admin","teacher"),deleteQuiz);

// TEMP: remove auth for quick testing
router.post('/scrape',protectionMW, scrapeAndSaveQuiz);
router.post('/vouchers', protectionMW, howCanDo("teacher"), async (req, res) => {
  try {
    const { quizId, code, expiresAt, usageLimit } = req.body;
    console.log('Received POST /vouchers request:', { quizId, code, expiresAt, usageLimit });
    console.log('Authenticated user:', req.user);

    if (!req.user || !req.user._id) {
      return res.status(401).json({ message: "Authentication failed. User not found in request." });
    }

    if (!quizId || !code || !expiresAt || !usageLimit) {
      return res.status(400).json({ message: "Missing required fields." });
    }

    if (typeof code !== 'string') {
      return res.status(400).json({ message: "Voucher code must be a string." });
    }

    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found." });
    }

    if (!quiz.createdBy || quiz.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Unauthorized: You can only create vouchers for your own quizzes." });
    }

    // Ensure voucher is an array
    if (!Array.isArray(quiz.voucher)) {
      console.warn(`Voucher field is not an array for quiz ${quizId}, resetting to empty array`);
      quiz.voucher = [];
    }

    console.log('Current vouchers in quiz:', quiz.voucher);

    if (quiz.voucher.some(v => v && v.code && typeof v.code === 'string' && v.code.toUpperCase() === code.toUpperCase())) {
      console.log(`Duplicate voucher code detected: ${code} for quiz ${quizId}`);
      return res.status(400).json({ message: "Voucher code already exists for this quiz." });
    }

    const expiresAtDate = new Date(expiresAt);
    if (isNaN(expiresAtDate)) {
      return res.status(400).json({ message: "Invalid expiresAt date." });
    }

    const newVoucher = {
      code,
      expiresAt: expiresAtDate,
      usageLimit: parseInt(usageLimit) || 10,
      usageCount: 0,
      createdAt: new Date(),
      createdBy: req.user._id,
    };

    console.log('New voucher to be added:', newVoucher);

    quiz.voucher.push(newVoucher);
    console.log('Quiz document before save:', quiz.toJSON());
    await quiz.save();
    console.log('Quiz document after save:', quiz.toJSON());

    console.log(`Voucher ${code} created successfully for quiz ${quizId}`);
    res.status(201).json({ message: "Voucher created successfully.", voucher: newVoucher });
  } catch (err) {
    console.error("Error creating voucher:", err.message);
    console.error("Full error stack:", err.stack);
    if (err.name === 'ValidationError') {
      console.error('Validation errors:', err.errors);
    }
    res.status(500).json({ message: "Failed to create voucher.", error: err.message });
  }
});
router.get('/vouchers/:quizId', protectionMW, howCanDo("teacher"), async (req, res) => {
  try {
    const { quizId } = req.params;
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found." });
    }

    if (quiz.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Unauthorized: You can only view vouchers for your own quizzes." });
    }

    res.status(200).json(quiz.voucher || []);
  } catch (err) {
    console.error("Error fetching vouchers:", err.message);
    res.status(500).json({ message: "Failed to fetch vouchers.", error: err.message });
  }
});
router.put('/:id', protectionMW, howCanDo("admin", "teacher"), async (req, res) => {
  try {
    const quizId = req.params.id;
    const { voucher } = req.body;

    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found." });
    }

    if (quiz.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Unauthorized: You can only update your own quizzes." });
    }

    // Validate the voucher array
    if (voucher && Array.isArray(voucher)) {
      for (const v of voucher) {
        if (!v.code || typeof v.code !== 'string' ||
            !v.usageLimit || typeof v.usageLimit !== 'number' ||
            !v.expiresAt || !(new Date(v.expiresAt) instanceof Date && !isNaN(new Date(v.expiresAt))) ||
            !v.createdBy || !mongoose.Types.ObjectId.isValid(v.createdBy)) {
          return res.status(400).json({
            message: "Invalid voucher data. Each voucher must have code, usageLimit, expiresAt, and createdBy.",
          });
        }
      }
    }

    console.log(`Updating quiz ${quizId} with new voucher array: `, voucher);
    quiz.voucher = voucher || [];
    await quiz.save();

    console.log(`Quiz ${quizId} updated successfully. New voucher array: `, quiz.voucher);
    res.status(200).json({ message: "Quiz updated successfully.", quiz });
  } catch (err) {
    console.error("Error updating quiz:", err);
    res.status(500).json({ message: "Failed to update quiz.", error: err.message });
  }
});

router.delete('/vouchers/:quizId/:code', protectionMW, howCanDo("teacher"), async (req, res) => {
  try {
    const { quizId, code } = req.params;

    if (!code) {
      console.log(`Invalid voucher code (undefined) for quiz ${quizId}`);
      return res.status(400).json({ message: "Invalid voucher code." });
    }

    console.log(`Attempting to delete voucher ${code} from quiz ${quizId}`);

    const quiz = await Quiz.findOne({ _id: quizId, createdBy: req.user._id });
    if (!quiz) {
      console.log(`Quiz ${quizId} not found or unauthorized`);
      return res.status(404).json({ message: "Quiz not found or you don't have permission." });
    }

    // Ensure voucher is an array
    if (!Array.isArray(quiz.voucher)) {
      console.warn(`Voucher field is not an array for quiz ${quizId}, resetting to empty array`);
      quiz.voucher = [];
    }

    const result = await Quiz.updateOne(
      { _id: quizId, createdBy: req.user._id },
      { $pull: { voucher: { code: { $regex: new RegExp(`^${code}$`, 'i') } } } }
    );

    if (result.modifiedCount === 0) {
      console.log(`Voucher ${code} not found or already deleted in quiz ${quizId}`);
      return res.status(404).json({ message: "Voucher not found, already deleted, or you don't have permission." });
    }

    await quiz.save();

    console.log(`Successfully deleted voucher ${code} from quiz ${quizId}`);
    res.status(200).json({ message: "Voucher deleted successfully." });
  } catch (err) {
    console.error("Error deleting voucher:", err.message);
    console.error("Full error details:", err);
    res.status(500).json({ message: "Failed to delete voucher.", error: err.message });
  }
});
router.patch('/quizzes/:quizId/voucher/:voucherCode/use', protectionMW, howCanDo("user"), async (req, res) => {
  try {
    const { quizId, voucherCode } = req.params;

    const quiz = await Quiz.findById(quizId).select('title questions timeLimit');
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found." });
    }

    const voucher = quiz.voucher.find(v => v.code.toUpperCase() === voucherCode.toUpperCase());
    if (!voucher) {
      return res.status(400).json({ message: "Invalid voucher code." });
    }

    if (new Date(voucher.expiresAt) < new Date()) {
      return res.status(400).json({ message: "Voucher has expired." });
    }

    if (voucher.usageCount >= voucher.usageLimit) {
      return res.status(400).json({ message: "Voucher usage limit reached." });
    }

    voucher.usageCount += 1;
    await quiz.save();

    res.status(200).json({
      message: "Voucher validated. Quiz can start.",
      quizId,
      quiz: {
        title: quiz.title,
        questions: quiz.questions,
        timeLimit: quiz.timeLimit,
      },
    });
  } catch (err) {
    console.error("Error updating voucher usage:", err.message);
    res.status(500).json({ message: "Failed to update voucher usage.", error: err.message });
  }
});

router.post('/vouchers/validate', protectionMW, howCanDo("user"), async (req, res) => {
  try {
    const { quizId, voucherCode } = req.body;
    console.log('Validating voucher for quizId:', quizId, 'with code:', voucherCode);

    if (!quizId || !voucherCode) {
      return res.status(400).json({ message: "Missing quizId or voucherCode." });
    }

    const quiz = await Quiz.findById(quizId).select('title questions timeLimit voucher');
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found." });
    }

    // Ensure voucher is an array
    if (!Array.isArray(quiz.voucher)) {
      console.warn(`Voucher field is not an array for quiz ${quizId}, resetting to empty array`);
      quiz.voucher = [];
      await quiz.save();
    }

    const voucher = quiz.voucher.find(v => v.code === voucherCode);
    if (!voucher) {
      return res.status(400).json({ message: "Invalid voucher code." });
    }

    if (new Date(voucher.expiresAt) < new Date()) {
      return res.status(400).json({ message: "Voucher has expired." });
    }

    if (voucher.usageCount >= voucher.usageLimit) {
      return res.status(400).json({ message: "Voucher usage limit reached." });
    }

    // Increment usage count
    voucher.usageCount += 1;
    await quiz.save();

    res.status(200).json({
      message: "Voucher validated. Quiz can start.",
      quizId,
      quiz: {
        title: quiz.title,
        questions: quiz.questions,
        timeLimit: quiz.timeLimit,
      },
    });
  } catch (err) {
    console.error("Error validating voucher:", err.message);
    console.error("Full error stack:", err.stack);
    res.status(500).json({ message: "Failed to validate voucher.", error: err.message });
  }
});
module.exports = router;


