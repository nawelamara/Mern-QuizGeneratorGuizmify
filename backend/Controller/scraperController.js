const axios = require('axios');
const Quiz = require('../Model/quizModel');

// Shuffle helper
function shuffleArray(array) {
  return array.sort(() => Math.random() - 0.5);
}

// Decode HTML entities
function decodeHTMLEntities(text) {
  return text
    .replace(/"/g, '"')
    .replace(/'/g, "'")
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/é/g, 'é')
    .replace(/ü/g, 'ü');
}

// Parse query parameters from URL
function parseQueryParams(url) {
  const urlObj = new URL(url);
  const params = new URLSearchParams(urlObj.search);
  return {
    amount: parseInt(params.get('amount')) || 4,
    category: parseInt(params.get('category')) || 18,
    difficulty: params.get('difficulty') || 'easy',
  };
}

// Main function
exports.scrapeAndSaveQuiz = async (req, res) => {
  console.log('Received request body:', req.body); // Debug log
  const { url, quizTitle, timeLimit } = req.body;

  if (!url) {
    return res.status(400).json({ message: 'URL is required.' });
  }

  console.log('quizTitle value:', quizTitle, 'Type:', typeof quizTitle); // Debug log
  if (!quizTitle || typeof quizTitle !== 'string' || quizTitle.trim() === '') {
    return res.status(400).json({ message: 'Quiz title is required and must be a non-empty string.' });
  }

  if (!timeLimit || isNaN(timeLimit) || parseInt(timeLimit) <= 0) {
    return res.status(400).json({ message: 'Time limit must be a positive number.' });
  }

  console.log('timeLimit value:', timeLimit, 'Type:', typeof timeLimit); // Debug log

  // Parse parameters from the provided URL
  const { amount, category, difficulty } = parseQueryParams(url);

  // Validate parameters
  if (isNaN(amount) || amount <= 0) {
    return res.status(400).json({ message: 'Invalid amount parameter.' });
  }
  if (isNaN(category) || category < 9 || category > 32) {
    return res.status(400).json({ message: 'Invalid category parameter. Must be between 9 and 32.' });
  }
  if (!['easy', 'medium', 'hard'].includes(difficulty.toLowerCase())) {
    return res.status(400).json({ message: 'Invalid difficulty parameter. Must be easy, medium, or hard.' });
  }

  const apiUrl = `https://opentdb.com/api.php?amount=${amount}&category=${category}&difficulty=${difficulty}`;

  try {
    const response = await axios.get(apiUrl);
    const { results } = response.data;

    console.log('OpenTDB API response:', JSON.stringify(results, null, 2));

    if (!results || results.length === 0) {
      return res.status(404).json({ message: 'No quiz data found from OpenTDB API.' });
    }

    const formattedQuestions = results
      .map((q) => {
        const correctAnswer = decodeHTMLEntities(q.correct_answer);
        const incorrectAnswers = q.incorrect_answers.map(decodeHTMLEntities);
        const allChoices = shuffleArray([correctAnswer, ...incorrectAnswers]);

        if (!allChoices || allChoices.length < 2) {
          console.warn('Skipping question due to missing choices:', q.question);
          return null;
        }

        return {
          question: decodeHTMLEntities(q.question),
          choices: allChoices,
          correctAnswer: [correctAnswer],
        };
      })
      .filter(q => q !== null);

    console.log('Formatted questions:', JSON.stringify(formattedQuestions, null, 2));

    if (formattedQuestions.length === 0) {
      return res.status(400).json({ message: 'No valid questions with choices found.' });
    }

    const uniqueVoucherCode = `voucher-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const newQuiz = new Quiz({
      title: quizTitle,
      description: 'Challenge yourself with this quiz!',
      questions: formattedQuestions,
      timeLimit: parseInt(timeLimit), // Use the provided timeLimit
      voucher: [{ 
        code: uniqueVoucherCode, 
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), 
        usageCount: 0, 
        usageLimit: 1,
        createdBy: req.user?._id
      }],
      createdBy: req.user?._id || null,
      url: apiUrl,
    });

    await newQuiz.save();
    console.log('Saved quiz:', JSON.stringify(newQuiz, null, 2));

    res.status(201).json({
      message: 'Quiz successfully fetched and saved from OpenTDB.',
      quiz: newQuiz,
    });
  } catch (err) {
    console.error('Error fetching from OpenTDB:', err.message);
    if (err.response && err.response.status === 429) {
      return res.status(429).json({ message: 'Too many requests to OpenTDB API. Please try again later.' });
    }
    res.status(500).json({
      message: 'Failed to fetch quiz from OpenTDB API.',
      error: err.message,
    });
  }
};