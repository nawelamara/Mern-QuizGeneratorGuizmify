const Quiz = require("../Model/quizModel"); 
const axios = require('axios');
const Attempt = require('../Model/attemptModel');
const User = require('../Model/userModel'); // Assuming you have a User model
// Existing getStats (missing in your routes)
exports.getWeeklyStats = async (req, res) => {
  try {
    const userId = req.user?._id;
    const userRole = req.user?.role;

    if (!userId || !userRole || userRole !== 'admin') {
      return res.status(403).json({ message: 'Only admins can access statistics.' });
    }

    // Example: Aggregate weekly user activity and completions
    const weeklyUsers = await User.aggregate([
      { $match: { lastActive: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } },
      { $group: { _id: { $dayOfWeek: '$lastActive' }, count: { $sum: 1 } } },
    ]);
    const weeklyCompletions = await Attempt.aggregate([
      { $match: { completed: true, createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } },
      { $group: { _id: { $dayOfWeek: '$createdAt' }, count: { $sum: 1 } } },
    ]);

    res.status(200).json({
      weeklyUsers: [0, 0, 0, 0, 0, 0, 0].map((_, i) => weeklyUsers.find(w => w._id === i + 1)?.count || 0),
      weeklyCompletions: [0, 0, 0, 0, 0, 0, 0].map((_, i) => weeklyCompletions.find(w => w._id === i + 1)?.count || 0),
    });
  } catch (err) {
    console.error('Error fetching weekly stats:', err);
    res.status(500).json({ message: 'Failed to fetch weekly statistics', error: err.message });
  }
};
exports.deleteAttempt = async (req, res) => {
  try {
    const { attemptId } = req.params;
    const userId = req.user?._id;
    const userRole = req.user?.role;

    console.log('deleteAttempt - User:', { userId, userRole });

    if (!userId || !userRole || !['admin', 'teacher'].includes(userRole)) {
      return res.status(403).json({ message: 'Only admins and teachers can delete attempts.' });
    }

    const attempt = await Attempt.findById(attemptId);
    if (!attempt) {
      return res.status(404).json({ message: 'Attempt not found.' });
    }

    const quiz = await Quiz.findById(attempt.quizId);
    if (quiz) {
      quiz.attempts = (quiz.attempts || 0) - 1;
      if (quiz.attempts < 0) quiz.attempts = 0;
      await quiz.save();
    }

    // Remove the corresponding quizScore entry by matching submittedAt
    const user = await User.findById(attempt.userId);
    if (user) {
      user.quizScores = user.quizScores.filter(score => {
        const scoreSubmittedAt = new Date(score.submittedAt).getTime();
        const attemptEndTime = attempt.endTime ? new Date(attempt.endTime).getTime() : new Date(attempt.createdAt).getTime();
        return score.quiz.toString() !== attempt.quizId.toString() || Math.abs(scoreSubmittedAt - attemptEndTime) > 1000; // Allow 1-second tolerance
      });
      await user.save();
    }

    await Attempt.findByIdAndDelete(attemptId);

    res.status(200).json({ message: 'Attempt deleted successfully.' });
  } catch (error) {
    console.error('Error deleting attempt:', error);
    res.status(500).json({ message: 'Error deleting attempt', error: error.message });
  }
};exports.getStats = async (req, res) => {
  try {
    const userId = req.user?._id;
    const userRole = req.user?.role;

    console.log('getStats - User:', { userId, userRole });

    if (!userId || !userRole || !['admin', 'teacher'].includes(userRole)) {
      return res.status(403).json({ message: 'Only admins and teachers can access statistics.' });
    }

    let query = {};
    let quizIds = [];
    if (userRole === 'teacher') {
      const teacherQuizzes = await Quiz.find({ createdBy: userId }).select('_id');
      quizIds = teacherQuizzes.map(quiz => quiz._id);
      console.log('Teacher Quiz IDs:', quizIds);
      if (quizIds.length === 0) {
        console.log('No quizzes found for teacher:', userId);
        return res.status(200).json({
          totalAttempts: 0,
          completionRate: 0,
          averageScore: 0,
          userAttempts: [],
        });
      }
      query = { quizId: { $in: quizIds } };
    }

    const totalAttempts = await Attempt.countDocuments(query);
    const completedAttempts = await Attempt.countDocuments({ ...query, completed: true });
    console.log('Total Attempts:', totalAttempts, 'Completed Attempts:', completedAttempts);

    const completionRate = totalAttempts > 0 ? (completedAttempts / totalAttempts) * 100 : 0;

    const averageScoreResult = await Attempt.aggregate([
      { $match: { ...query, completed: true } },
      { $group: { _id: null, avgScore: { $avg: '$score' } } },
    ]);
    const averageScore = averageScoreResult.length > 0 ? averageScoreResult[0].avgScore : 0;

    console.log('Fetching user attempts with query:', query);
    const rawAttempts = await Attempt.find(query).lean();
    console.log('Raw userAttempts before populate:', rawAttempts);

    const userAttempts = await Attempt.find(query)
      .populate({ path: 'userId', select: 'name', strictPopulate: false })
      .populate({ path: 'quizId', select: 'title', strictPopulate: false })
      .select('_id score startTime endTime completed');

    console.log('Raw userAttempts with populated data:', userAttempts);

    const formattedAttempts = userAttempts
      .filter(attempt => attempt !== null)
      .map(attempt => {
console.log('Processing attempt - createdAt:', attempt.createdAt, 'endTime:', attempt.endTime);        return {
          _id: attempt._id,
          userName: attempt?.userId?.name || 'Unknown',
          quizTitle: attempt?.quizId?.title || 'Unknown',
          score: attempt?.score || 0,
submittedAt: attempt.endTime || attempt.createdAt, // Fallback to createdAt       
};     
});

    console.log('Calculated Stats:', { totalAttempts, completionRate, averageScore, formattedAttempts });

    res.status(200).json({
      totalAttempts,
      completionRate: Math.round(completionRate),
      averageScore: Math.round(averageScore),
      userAttempts: formattedAttempts,
    });
  } catch (err) {
    console.error('Error in getStats:', err.message, err.stack);
    res.status(500).json({ message: 'Failed to fetch statistics', error: err.message });
  }
};
exports.getAdminStats = async (req, res) => {
  try {
    const userId = req.user?._id;
    const userRole = req.user?.role;

    if (!userId || !userRole || userRole !== 'admin') {
      return res.status(403).json({ message: 'Only admins can access statistics.' });
    }

    const totalQuizzes = await Quiz.countDocuments();
    const totalUsers = await User.countDocuments();
    const activeUsers = await User.countDocuments({ lastActive: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } }); // Active in last 7 days

    res.status(200).json({
      totalQuizzes,
      totalUsers,
      activeUsers,
    });
  } catch (err) {
    console.error('Error fetching admin stats:', err);
    res.status(500).json({ message: 'Failed to fetch admin statistics', error: err.message });
  }
};

exports.recordQuizAttempt = async (req, res) => {
  try {
    const { quizId, score, completed,startTime,endTime } = req.body;
    const userId = req.user?._id;

    if (!quizId || !userId) {
      return res.status(400).json({ message: 'Quiz ID and user ID are required.' });
    }

    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({ message: 'Quiz not found.' });
    }

    // Increment the attempts count
    quiz.attempts = (quiz.attempts || 0) + 1;
    await quiz.save();
const attemptStartTime = startTime ? new Date(startTime) : new Date();
    const attemptEndTime = endTime ? new Date(endTime) : new Date();
    // Record the attempt
    const attempt = new Attempt({
      quizId,
      userId,
      score: score || 0,
      completed: !!completed,
      startTime: attemptStartTime, // Assuming the attempt starts now
      endTime: attemptEndTime, // Set endTime if completed
    });
    await attempt.save();
// Sync with quizScores
    await User.updateOne(
      { _id: userId },
      {
        $push: {
          quizScores: {
            quiz: quizId,
            score: score || 0,
            submittedAt: attemptEndTime,
          }
        }
      }
    );
    res.status(201).json({ message: 'Attempt recorded', attempt });
  } catch (err) {
    console.error('Error recording attempt:', err);
    res.status(500).json({ message: 'Failed to record attempt', error: err.message });
  }
};

// Get all quizzes

exports.getQuizzes = async (req, res) => {
  try {
    const { createdBy } = req.query;
    const userId = req.user?._id;
    const userRole = req.user?.role;

    if (!userId || !userRole) {
      return res.status(401).json({ message: 'User not authenticated.' });
    }

    let quizzes;
    if (userRole === 'teacher') {
      if (!createdBy) {
        return res.status(400).json({ message: 'createdBy query parameter is required for teachers.' });
      }
      if (createdBy !== userId.toString()) {
        return res.status(403).json({ message: 'You can only view your own quizzes.' });
      }
      quizzes = await Quiz.find({ createdBy })
        .populate('createdBy', 'name'); // Populate createdBy with the user's name
    } else if (userRole === 'user') {
      quizzes = await Quiz.find()
        .populate('createdBy', 'name'); // Populate createdBy for students
    } else if (userRole === 'admin') {
      quizzes = await Quiz.find()
        .populate('createdBy', 'name'); // Populate createdBy for admins
    } else {
      return res.status(403).json({ message: 'Invalid user role.' });
    }

    res.status(200).json(quizzes);
  } catch (err) {
    console.error('Error fetching quizzes:', err);
    res.status(500).json({ message: 'Failed to fetch quizzes', error: err.message });
  }
};

// Get a single quiz by ID
exports.getQuizById = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }
    res.json(quiz);
  } catch (error) {
    console.error("Error fetching quiz:", error);
    res.status(500).json({ message: "Error fetching quiz" });
  }
};

// Update a quiz by ID
exports.updateQuiz = async (req, res) => {
  try {
    const { title, description, questions, timeLimit } = req.body;
    const updatedQuiz = await Quiz.findByIdAndUpdate(
      req.params.id,
      { title, description, questions , timeLimit},
      { new: true }
    );

    if (!updatedQuiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }

    res.json({ message: "Quiz updated successfully", quiz: updatedQuiz });
  } catch (error) {
    console.error("Error updating quiz:", error);
    res.status(500).json({ message: "Error updating quiz" });
  }
};

// Delete a quiz by ID
exports.deleteQuiz = async (req, res) => {
  try {
    const deletedQuiz = await Quiz.findByIdAndDelete(req.params.id);
    if (!deletedQuiz) {
      return res.status(404).json({ message: "Quiz not found" });
    }
    res.json({ message: "Quiz deleted successfully" });
  } catch (error) {
    console.error("Error deleting quiz:", error);
    res.status(500).json({ message: "Error deleting quiz" });
  }
};
// Submit quiz answers and calculate score
exports.submitQuiz = async (req, res) => {
  try {
    const { quizId, answers, startTime } = req.body;
    const userId = req.user?._id;

    const quiz = await Quiz.findById(quizId);
    if (!quiz) return res.status(404).json({ message: "Quiz not found" });
const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "User not found" });
    // Calculate score
    let score = 0;
    const totalQuestions = quiz.questions.length;
    const results = {};
   quiz.questions.forEach((q, index) => {
      const userAnswer = answers[index] || "";
      const isCorrect = q.correctAnswer.includes(userAnswer);
      if (isCorrect) score++;
      results[index] = {
        question: q.question,
        userAnswer,
        correctAnswer: q.correctAnswer,
        isCorrect,
      };
    });
    const percentageScore = (score / totalQuestions) * 100;

    // Check time limit
    const now = new Date();
    const startedAt = new Date(startTime);
    if (isNaN(startedAt.getTime())) {
      return res.status(400).json({ message: "Invalid start time" });
    }
    const timeLimitMs = quiz.timeLimit * 60 * 1000;
    const withinTime = now - startedAt <= timeLimitMs;
    if (!withinTime) {
      return res.status(400).json({ message: "Quiz submission time exceeded" });
    }

    // Record the attempt
    const attemptData = {
   quizId: quizId, // Use quizId
      userId: userId, // Use userId
      score: percentageScore, // Store as percentage for consistency with averageScore
      completed: true,
      startTime: startedAt,
      endTime: now,
    };
    console.log('submitQuiz - attemptData:', attemptData);
    const attempt = new Attempt(attemptData);
    await attempt.save();
    console.log('submitQuiz - Saved attempt:', attempt);

    // Increment quiz attempts
    quiz.attempts = (quiz.attempts || 0) + 1;
    await quiz.save();
    // Save score and results to user's quizScores
    user.quizScores.push({
      quiz: quizId,
      score: percentageScore,
      results,
      submittedAt: now,
    });
    await user.save();

    res.status(200).json({
      message: "Quiz submitted successfully",
      score: percentageScore,
      total: totalQuestions,
    });
  } catch (error) {
    console.error("Error submitting quiz:", error);
    res.status(500).json({ message: "Error submitting quiz", error: error.message });
  }
};
