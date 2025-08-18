import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Clock, CheckCircle, XCircle, AlertTriangle, ArrowRight, ArrowLeft } from 'lucide-react';
import axios from 'axios';
import Confetti from 'react-confetti';
import { useWindowSize } from 'react-use';

const TakeQuiz = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [isQuizSubmitted, setIsQuizSubmitted] = useState(false);
  const [quizResult, setQuizResult] = useState(null);
  const [showReview, setShowReview] = useState(false);
  const [startTime, setStartTime] = useState(null);
  const [warning, setWarning] = useState('');
  const timerRef = useRef(null);
  const { width, height } = useWindowSize();

  useEffect(() => {
    const fetchQuiz = async () => {
      setLoading(true);
      const token = localStorage.getItem("token");

      try {
        const res = await axios.get(`http://localhost:7777/quizzes/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.data) {
          console.log("API response:", res.data);
          const timeLimit = isNaN(res.data.timeLimit) || res.data.timeLimit <= 0 ? 10 : res.data.timeLimit;
          setQuiz(res.data);
          setTimeLeft(timeLimit * 60);
          setStartTime(Date.now());
          console.log("Quiz loaded, timeLimit:", timeLimit);
        } else {
          setError("Quiz not found.");
        }
      } catch (err) {
        console.error("Error fetching quiz", err);
        if (err.response?.status === 401) navigate("/login");
        setError("Failed to load quiz.");
      } finally {
        setLoading(false);
      }
    };

    fetchQuiz();

    // Anti-cheating: Prevent copy, cut, paste
    const preventCopy = (e) => {
      e.preventDefault();
      setWarning("Copying is disabled to prevent cheating.");
      setTimeout(() => setWarning(''), 3000);
    };
    const preventContextMenu = (e) => e.preventDefault();

    document.addEventListener('copy', preventCopy);
    document.addEventListener('cut', preventCopy);
    document.addEventListener('paste', preventCopy);
    document.addEventListener('contextmenu', preventContextMenu);

    // Detect tab switch or page leave
    const handleVisibilityChange = () => {
      if (document.hidden && !isQuizSubmitted) {
        setWarning("Do not leave the quiz! It will be submitted automatically.");
        setTimeout(() => {
          if (!isQuizSubmitted) submitQuiz();
        }, 5000);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      document.removeEventListener('copy', preventCopy);
      document.removeEventListener('cut', preventCopy);
      document.removeEventListener('paste', preventCopy);
      document.removeEventListener('contextmenu', preventContextMenu);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [id, navigate, isQuizSubmitted]);

  useEffect(() => {
    if (quiz && !isQuizSubmitted && timeLeft > 0 && !isNaN(timeLeft)) {
      console.log("Timer started, timeLeft:", timeLeft);
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          console.log("Timer tick, timeLeft:", prev);
          if (prev <= 1) {
            clearInterval(timerRef.current);
            console.log("Time expired, submitting quiz");
            submitQuiz();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (quiz && !isQuizSubmitted && timeLeft === 0) {
      console.log("Time already expired, submitting quiz");
      submitQuiz();
    }

    return () => {
      console.log("Cleaning up timer");
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [quiz, isQuizSubmitted, timeLeft]);

  const formatTime = (seconds) => {
    if (isNaN(seconds) || seconds < 0) return '00:00';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAnswerSelect = (questionIdx, choice, isMultiple) => {
    setSelectedAnswers(prev => {
      const updated = { ...prev };
      if (isMultiple) {
        const current = updated[questionIdx] || [];
        if (current.includes(choice)) {
          updated[questionIdx] = current.filter(i => i !== choice);
        } else {
          updated[questionIdx] = [...current, choice];
        }
      } else {
        updated[questionIdx] = [choice];
      }
      console.log("Selected answers updated:", updated);
      return updated;
    });
  };

  const goToNextQuestion = () => {
    if (quiz && currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(prevIndex => prevIndex + 1);
    }
  };

  const goToPreviousQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prevIndex => prevIndex - 1);
    }
  };

  const submitQuiz = async () => {
  if (!quiz || !quiz.questions) return;

  let correctAnswers = 0;
  const correctOnlyAnswers = {};

  quiz.questions.forEach((question, index) => {
    const userAnswer = (selectedAnswers[index] || []).map(ans => String(ans).trim());
    const correctAnswer = question.correctAnswer.map(ans => String(ans).trim());
    const isCorrect =
      userAnswer.length === correctAnswer.length &&
      userAnswer.every(ans => correctAnswer.includes(ans)) &&
      correctAnswer.every(ans => userAnswer.includes(ans));
    if (isCorrect) {
      correctAnswers++;
    }
    correctOnlyAnswers[index] = {
      question: question.question,
      userAnswer: userAnswer,
      correctAnswer: correctAnswer,
    };
  });

  const scorePercentage = Math.round((correctAnswers / quiz.questions.length) * 100);
  const endTime = Date.now();
  console.log("endTime:", endTime, "startTime:", startTime);
  const timeTaken = startTime ? Math.round((endTime - startTime) / 1000) : 0;

  const result = {
    quizId: quiz._id,
    quizTitle: quiz.title,
    score: scorePercentage,
    correctAnswers,
    totalQuestions: quiz.questions.length,
    timeTaken,
    answers: correctOnlyAnswers,
  };
  console.log("Quiz result:", result);

  // Send attempt to backend
  const token = localStorage.getItem("token");
  try {
    const response = await axios.post(
      'http://localhost:7777/quizzes/attempt',
      {
        quizId: quiz._id,
        score: scorePercentage,
        completed: true,
        startTime:startTime,
        endTime: endTime,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    );
    console.log('Attempt recorded:', response.data);
  } catch (error) {
    console.error('Error recording attempt:', error);
    setError('Failed to record attempt. Your score has been saved locally.');
  }

  setQuizResult(result);
  setIsQuizSubmitted(true);
  if (timerRef.current) {
    clearInterval(timerRef.current);
  }
};
  const handleReturnToDashboard = () => navigate('/student-dashboard');

  if (loading) {
    return (
      <div className="container mx-auto p-6 px-4 sm:px-6 lg:px-8 max-w-screen-xl pt-24">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-cosmic-purple border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-xl text-gray-300">Loading quiz...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto flex items-center justify-center min-h-[70vh]">
        <div className="text-center bg-space-800 p-8 rounded-xl max-w-md">
          <AlertTriangle size={48} className="text-nebula-pink mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Error Loading Quiz</h2>
          <p className="text-gray-400 mb-6">{error}</p>
          <button
            onClick={handleReturnToDashboard}
            className="px-6 py-3 bg-gradient-to-r from-cosmic-purple to-stellar-blue rounded-lg text-white font-medium btn-hover-effect"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  if (!quiz) {
    return null;
  }

  if (isQuizSubmitted && quizResult) {
    return (
      <div className="container mx-auto p-6 px-4 sm:px-6 lg:px-8 max-w-screen-xl pt-24">
        <div className="bg-space-800 rounded-2xl overflow-hidden shadow-xl">
          <div className="p-8">
            <div className="flex justify-center mb-6">
              {quizResult.score >= 70 ? (
                <>
                  <Confetti width={width} height={height} numberOfPieces={300} />
                  <div className="w-20 h-20 rounded-full bg-aurora-green/20 flex items-center justify-center">
                    <CheckCircle size={48} className="text-aurora-green" />
                  </div>
                </>
              ) : (
                <div className="w-20 h-20 rounded-full bg-nebula-pink/20 flex items-center justify-center">
                  <XCircle size={48} className="text-nebula-pink" />
                </div>
              )}
            </div>

            <h2 className="text-2xl font-bold text-center mb-2">Quiz Results</h2>
            <p className="text-gray-400 text-center mb-8">{quizResult.quizTitle}</p>

            <div className="bg-space-900 rounded-xl p-6 mb-8">
              <div className="text-center mb-6">
                <div className="text-5xl font-bold mb-2">
                  {quizResult.score}%
                </div>
                <p className="text-gray-400">
                  {quizResult.correctAnswers} of {quizResult.totalQuestions} questions correct
                </p>
              </div>

              <div className="h-2 bg-space-700 rounded-full mb-6">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${quizResult.score}%`,
                    background: `linear-gradient(to right, ${
                      quizResult.score < 50 ? '#FD3A69' :
                      quizResult.score < 70 ? '#FFC107' :
                      '#2FDD92'
                    }, ${
                      quizResult.score < 50 ? '#FF5E5E' :
                      quizResult.score < 70 ? '#FFD642' :
                      '#4FFFB0'
                    })`
                  }}
                ></div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-space-800 p-4 rounded-lg">
                  <p className="text-gray-400 mb-1">Time Taken</p>
                  <p className="text-xl font-semibold">{formatTime(quizResult.timeTaken)}</p>
                </div>
                <div className="bg-space-800 p-4 rounded-lg">
                  <p className="text-gray-400 mb-1">Grade</p>
                  <p className="text-xl font-semibold">
                    {quizResult.score >= 90 ? 'A' :
                     quizResult.score >= 80 ? 'B' :
                     quizResult.score >= 70 ? 'C' :
                     quizResult.score >= 60 ? 'D' : 'F'}
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowReview(!showReview)}
              className="w-full py-3 px-4 bg-space-700 rounded-lg text-white font-medium btn-hover-effect mt-4"
            >
              {showReview ? 'Hide Review' : 'Review Answers'}
            </button>
            {showReview && (
              <div className="space-y-6 mt-6">
                {quiz.questions.map((q, qIdx) => (
                  <div key={qIdx} className="bg-space-700 p-4 rounded-lg">
                    <p className="font-semibold mb-2">Q{qIdx + 1}: {q.question}</p>
                    <div className="mt-2">
                      <p className="text-green-400 font-medium">Correct Answer(s):</p>
                      <ul className="list-disc pl-5 text-white">
                        {q.correctAnswer.map((ans, idx) => (
                          <li key={idx}>{ans}</li>
                        ))}
                      </ul>
                      <p className="text-gray-400 font-medium mt-2">Your Answer(s):</p>
                      <ul className="list-disc pl-5 text-white">
                        {quizResult.answers[qIdx]?.userAnswer?.length > 0 ? (
                          quizResult.answers[qIdx].userAnswer.map((ans, idx) => (
                            <li key={idx}>{ans}</li>
                          ))
                        ) : (
                          <li>None</li>
                        )}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              onClick={handleReturnToDashboard}
              className="w-full py-3 px-4 bg-gradient-to-r from-cosmic-purple to-stellar-blue rounded-lg text-white font-medium btn-hover-effect mt-4"
            >
              Return to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentQuestion = quiz.questions[currentQuestionIndex];
  if (!currentQuestion || !Array.isArray(currentQuestion.choices)) {
    return (
      <div className="container mx-auto p-6 px-4 sm:px-6 lg:px-8 max-w-screen-xl pt-24">
        <div className="text-center bg-space-800 p-8 rounded-xl max-w-md">
          <AlertTriangle size={48} className="text-nebula-pink mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Invalid Question Data</h2>
          <p className="text-gray-400 mb-6">
            {currentQuestion
              ? "Question choices are missing or invalid."
              : "No question found at this index."}
          </p>
          <button
            onClick={handleReturnToDashboard}
            className="px-6 py-3 bg-gradient-to-r from-cosmic-purple to-stellar-blue rounded-lg text-white font-medium btn-hover-effect"
          >
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const progress = ((currentQuestionIndex + 1) / quiz.questions.length) * 100;

  return (
    <div className="container mx-auto p-6 px-4 sm:px-6 lg:px-8 max-w-screen-xl pt-24 select-none">
      <div className="bg-space-800 rounded-2xl overflow-hidden shadow-xl">
        {/* Timer and Progress */}
        <div className="bg-space-900 p-4 flex justify-between items-center">
          <div className="flex items-center">
            <div className="w-10 h-10 rounded-full bg-space-800 flex items-center justify-center mr-3">
              <span className="font-bold">{currentQuestionIndex + 1}/{quiz.questions.length}</span>
            </div>
            <div>
              <div className="h-2 w-60 bg-space-700 rounded-full">
                <div
                  className="h-full bg-gradient-to-r from-cosmic-purple to-stellar-blue rounded-full"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>
          </div>

          <div className="flex items-center text-gray-300 bg-space-800 px-4 py-2 rounded-lg">
            <Clock size={18} className="mr-2 text-nebula-pink" />
            <span className={`font-mono ${timeLeft < 60 ? 'text-nebula-pink animate-pulse' : ''}`}>
              {formatTime(timeLeft)}
            </span>
          </div>
        </div>

        {/* Warning Message */}
        {warning && (
          <div className="bg-nebula-pink/20 text-nebula-pink p-4 text-center">
            {warning}
          </div>
        )}

        {/* Question */}
        <div className="p-6 md:p-8">
          <h2 className="text-xl md:text-2xl font-bold mb-6">{currentQuestion.question}</h2>

          <div className="space-y-4 mb-8">
            {currentQuestion.choices.map((choice, idx) => {
              const isMultiple = currentQuestion.correctAnswer.length > 1;
              const isSelected = selectedAnswers[currentQuestionIndex]?.includes(choice) || false;
              return (
                <button
                  key={idx}
                  onClick={() => handleAnswerSelect(currentQuestionIndex, choice, isMultiple)}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-all quiz-option ${
                    isSelected ? 'selected' : 'border-gray-700 bg-space-700'
                  }`}
                >
                  <div className="flex items-start">
                    <div className="w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center mr-3 border-2 border-gray-400">
                      {isSelected && (
                        <div className="w-3 h-3 bg-cosmic-purple rounded-full"></div>
                      )}
                    </div>
                    <div>
                      <p>{choice}</p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Navigation Buttons */}
          <div className="flex justify-between">
            <button
              onClick={goToPreviousQuestion}
              disabled={currentQuestionIndex === 0}
              className="px-4 py-2 flex items-center text-gray-300 bg-space-700 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-space-600 transition-colors"
            >
              <ArrowLeft size={18} className="mr-2" />
              Previous
            </button>

            {currentQuestionIndex < quiz.questions.length - 1 ? (
              <button
                onClick={goToNextQuestion}
                className="px-4 py-2 flex items-center text-white bg-gradient-to-r from-cosmic-purple to-stellar-blue rounded-lg btn-hover-effect"
              >
                Next
                <ArrowRight size={18} className="ml-2" />
              </button>
            ) : (
              <button
                onClick={submitQuiz}
                className="px-6 py-2 flex items-center text-white bg-gradient-to-r from-cosmic-purple to-stellar-blue rounded-lg btn-hover-effect"
              >
                Submit Quiz
                <CheckCircle size={18} className="ml-2" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TakeQuiz;