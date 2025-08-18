import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import axios from 'axios';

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
  const timerRef = useRef(null);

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
          setQuiz(res.data);
          setTimeLeft(res.data.timeLimit * 60);
        } else {
          setError("Quiz not found.");
        }
      } catch (err) {
        console.error("Error fetching quiz", err);
        if (err.response?.status === 401) navigate("/login");
        setError("Error fetching quiz.");
      } finally {
        setLoading(false);
      }
    };

    fetchQuiz();
  }, [id, navigate]);

  useEffect(() => {
    if (quiz && !isQuizSubmitted && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            submitQuiz();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [quiz, isQuizSubmitted]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAnswerSelect = (questionIdx, optionIdx, isMultiple) => {
    setSelectedAnswers(prev => {
      const updated = { ...prev };
      if (isMultiple) {
        const current = updated[questionIdx] || [];
        if (current.includes(optionIdx)) {
          updated[questionIdx] = current.filter(i => i !== optionIdx);
        } else {
          updated[questionIdx] = [...current, optionIdx];
        }
      } else {
        updated[questionIdx] = [optionIdx];
      }
      return updated;
    });
  };

  const submitQuiz = () => {
    if (!quiz || !quiz.questions) return;
    let correctAnswers = 0;

    quiz.questions.forEach((question, index) => {
      const userAnswer = selectedAnswers[index] || [];
      const correct = Array.isArray(question.correctOptionIndex)
        ? JSON.stringify(userAnswer.sort()) === JSON.stringify(question.correctOptionIndex.sort())
        : userAnswer[0] === question.correctOptionIndex;
      if (correct) correctAnswers++;
    });

    const scorePercentage = Math.round((correctAnswers / quiz.questions.length) * 100);

    setQuizResult({
      quizId: quiz._id,
      quizTitle: quiz.title,
      score: scorePercentage,
      correctAnswers,
      totalQuestions: quiz.questions.length,
      timeTaken: quiz.timeLimit * 60 - timeLeft,
      answers: selectedAnswers,
    });

    setIsQuizSubmitted(true);
    clearInterval(timerRef.current);
  };

  const handleReturnToDashboard = () => navigate('/student-dashboard');

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen text-white">
        <p>Loading quiz...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center mt-20 text-white">
        <AlertTriangle size={48} className="text-nebula-pink mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-2">Error Loading Quiz</h2>
        <p className="text-gray-400 mb-6">{error}</p>
        <button
          onClick={handleReturnToDashboard}
          className="bg-cosmic-purple hover:bg-stellar-blue px-4 py-2 rounded-lg text-white"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }
  console.log("quiz:", quiz);
console.log("quiz.questions:", quiz?.questions);
console.log("currentQuestionIndex:", currentQuestionIndex);

const currentQuestion = quiz.questions?.[currentQuestionIndex];

if (!currentQuestion) {
  return <div>No question found at this index.</div>;
}

  
  return (
    <div className="max-w-3xl mx-auto py-10 px-4 text-white">
      {!isQuizSubmitted ? (
        <>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold">{quiz.title}</h2>
            <span className="text-nebula-pink font-mono bg-space-700 px-3 py-1 rounded-lg">
              ⏱️ {formatTime(timeLeft)}
            </span>
          </div>

          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-3">
              Question {currentQuestionIndex + 1} of {quiz.questions.length}
            </h3>
            <p className="mb-4">{currentQuestion.questionText}</p>
            <div className="space-y-2">
              {currentQuestion.options.map((option, idx) => {
                const isMultiple = Array.isArray(currentQuestion.correctOptionIndex);
                const checked = selectedAnswers[currentQuestionIndex]?.includes(idx) || false;
                return (
                  <label key={idx} className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type={isMultiple ? 'checkbox' : 'radio'}
                      name={`question-${currentQuestionIndex}`}
                      checked={checked}
                      onChange={() => handleAnswerSelect(currentQuestionIndex, idx, isMultiple)}
                      className="accent-cosmic-purple"
                    />
                    <span>{option}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex justify-between">
            <button
              disabled={currentQuestionIndex === 0}
              onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
              className="px-4 py-2 rounded bg-gray-700 hover:bg-gray-600 disabled:opacity-50"
            >
              Previous
            </button>
            {currentQuestionIndex < quiz.questions.length - 1 ? (
              <button
                onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
                className="px-4 py-2 rounded bg-cosmic-purple hover:bg-stellar-blue"
              >
                Next
              </button>
            ) : (
              <button
                onClick={submitQuiz}
                className="px-4 py-2 rounded bg-green-600 hover:bg-green-700"
              >
                Submit Quiz
              </button>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="bg-space-800 rounded-xl p-6 text-center mb-6">
            <div className="flex justify-center mb-4">
              {quizResult.score >= 70 ? (
                <CheckCircle size={48} className="text-green-400" />
              ) : (
                <XCircle size={48} className="text-red-400" />
              )}
            </div>
            <h2 className="text-2xl font-bold mb-2">{quizResult.quizTitle}</h2>
            <p className="mb-2">Score: <span className="font-bold">{quizResult.score}%</span></p>
            <p>Correct: {quizResult.correctAnswers} / {quizResult.totalQuestions}</p>
            <p className="mt-2">Time Taken: {formatTime(quizResult.timeTaken)}</p>
            <button
              onClick={() => setShowReview(!showReview)}
              className="mt-4 bg-stellar-blue px-4 py-2 rounded"
            >
              {showReview ? 'Hide Review' : 'Review Answers'}
            </button>
          </div>

          {showReview && (
            <div className="space-y-6">
              {quiz.questions.map((q, qIdx) => (
                <div key={qIdx} className="bg-space-700 p-4 rounded-lg">
                  <p className="font-semibold mb-2">Q{qIdx + 1}: {q.questionText}</p>
                  <div className="space-y-1">
                    {q.options.map((opt, idx) => {
                      const userAns = quizResult.answers[qIdx] || [];
                      const isCorrect =
                        Array.isArray(q.correctOptionIndex)
                          ? q.correctOptionIndex.includes(idx)
                          : q.correctOptionIndex === idx;
                      const isSelected = userAns.includes(idx);

                      let textColor = 'text-white';
                      if (isCorrect && isSelected) textColor = 'text-green-400';
                      else if (!isCorrect && isSelected) textColor = 'text-red-400';
                      else if (isCorrect) textColor = 'text-yellow-300';

                      return (
                        <div key={idx} className={`${textColor}`}>
                          {isSelected ? '✔️ ' : ''}{opt}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="text-center mt-6">
            <button
              onClick={handleReturnToDashboard}
              className="bg-cosmic-purple px-6 py-2 rounded-lg"
            >
              Return to Dashboard
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default TakeQuiz;
