/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react';
import { Link } from "react-router-dom";
import { ChevronLeft, RotateCw, Award } from 'lucide-react';
import confetti from 'canvas-confetti';

const questions = [
    // Add your question data here
    // Make sure it's the same structure you shared
];

function QuizPlay() {
    const [currentQuestion, setCurrentQuestion] = useState(0);
    const [answered, setAnswered] = useState(false);
    const [selectedAnswer, setSelectedAnswer] = useState(null);
    const [score, setScore] = useState(0);
    const [showScore, setShowScore] = useState(false);
    const [timer, setTimer] = useState(30); // Timer for each question

    // Countdown Timer Effect
    useEffect(() => {
        if (timer === 0) {
            NextQuestion();
        }
        if (timer > 0 && !answered) {
            const timerInterval = setInterval(() => {
                setTimer(prev => prev - 1);
            }, 1000);
            return () => clearInterval(timerInterval);
        }
    }, [timer, answered]);

    const getStars = (score) => {
        if (score === 7) return '⭐⭐⭐⭐⭐';
        if (score >= 5) return '⭐⭐⭐⭐';
        if (score >= 3) return '⭐⭐⭐';
        return '⭐⭐';
    };

    const getMotivationalMessage = (score) => {
        if (score === 7) return 'Superbe travail ! Tu es un expert en glycémie !';
        if (score >= 5) return 'Bien joué ! Tu es presque parfait !';
        if (score >= 3) return 'Bon travail ! Tu t’améliores !';
        return 'Continue à réviser !';
    };

    const getScoreColor = () => {
        const percentage = score / questions.length;
        if (percentage >= 0.9) return { primary: '#4CAF50', secondary: '#8BC34A' };
        if (percentage >= 0.7) return { primary: '#2196F3', secondary: '#03A9F4' };
        return { primary: '#FFC107', secondary: '#FFEB3B' };
    };

    const NextQuestion = () => {
        setAnswered(false);
        setSelectedAnswer(null);
        setTimer(30); // Reset timer for next question

        if (currentQuestion + 1 < questions.length) {
            setCurrentQuestion(currentQuestion + 1);
        } else {
            setShowScore(true);
            if (score === questions.length) {
                confetti({ particleCount: 150, spread: 70 });
            }
        }
    };

    const handleAnswerOption = (index, isCorrect) => {
        setAnswered(true);
        setSelectedAnswer(index);
        if (isCorrect) setScore(score + 1);
    };

    const markQuizAsCompleted = () => {
        const completedQuizzes = JSON.parse(localStorage.getItem('completedQuizzes')) || [];
        if (!completedQuizzes.includes(1)) {
            const updated = [...completedQuizzes, 1];
            localStorage.setItem('completedQuizzes', JSON.stringify(updated));
            window.dispatchEvent(new Event('storage'));
        }
    };

    const resetQuiz = () => {
        setCurrentQuestion(0);
        setScore(0);
        setShowScore(false);
        setAnswered(false);
        setTimer(30); // Reset timer
    };

    return (
        <div className='flex justify-center items-center min-h-screen bg-gray-900'>
            <div className='bg-gray-800 p-8 rounded-lg shadow-xl max-w-xl w-full'>
                {showScore ? (
                    <div className='text-center text-white'>
                        <div className="flex justify-center items-center mb-6">
                            <Award size={48} className="text-yellow-400 mr-2" />
                            <h3 className="text-2xl font-semibold">Résultats du Quiz</h3>
                        </div>
                        
                        <div className="bg-gradient-to-r p-4 rounded-lg mb-4" style={{ background: `linear-gradient(135deg, ${getScoreColor().primary}, ${getScoreColor().secondary})` }}>
                            <span className="text-6xl font-bold text-white">{score}</span>
                            <span className="text-xl text-gray-200">/{questions.length}</span>
                        </div>

                        <div className="mb-4">
                            <div className="text-3xl">{getStars(score)}</div>
                            {score === questions.length && (
                                <div className="bg-green-500 text-white py-1 px-4 rounded-full text-lg mt-2">Score Parfait !</div>
                            )}
                        </div>

                        <div className="w-full bg-gray-700 h-2 rounded-full mb-4">
                            <div className="h-2 bg-green-400 rounded-full" style={{ width: `${(score/questions.length)*100}%` }}></div>
                        </div>

                        <p className='text-xl text-gray-300'>{getMotivationalMessage(score)}</p>
                        
                        <div className="mt-6 flex justify-between">
                            <Link to="/quiz">
                                <button className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                                    <ChevronLeft size={18} /> Retour aux quiz
                                </button>
                            </Link>
                            <button className="px-6 py-2 bg-yellow-500 text-white rounded-md hover:bg-yellow-600" onClick={resetQuiz}>
                                <RotateCw size={18} /> Recommencer
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className='text-white'>
                        <div className='flex justify-between items-center mb-6'>
                            <h2 className='text-2xl font-semibold'>Quiz 1</h2>
                            <div className="text-lg text-gray-400">
                                Question {currentQuestion + 1} <span>sur {questions.length}</span>
                            </div>
                            <div className="text-xl text-red-400 font-bold">{timer}s</div>
                        </div>

                        <div className='text-xl mb-6'>
                            {questions[currentQuestion].questionText}
                        </div>

                        <div className='mb-4'>
                            {questions[currentQuestion].answerOptions.map((option, index) => (
                                <button
                                    key={index}
                                    onClick={() => handleAnswerOption(index, option.isCorrect)}
                                    className={`w-full text-left px-4 py-3 mb-2 rounded-lg transition-all duration-200 
                                    ${answered && (option.isCorrect ? "bg-green-500 text-white" : selectedAnswer === index ? "bg-red-500 text-white" : "bg-gray-700")}
                                    ${!answered && "bg-gray-800 text-white hover:bg-gray-700"}`}
                                    disabled={answered}
                                >
                                    {option.answerText}
                                </button>
                            ))}
                        </div>

                        <button
                            className={`w-full px-6 py-3 mt-4 bg-blue-500 text-white rounded-md hover:bg-blue-600 ${answered ? "" : "opacity-50 cursor-not-allowed"}`}
                            disabled={!answered}
                            onClick={NextQuestion}
                        >
                            {currentQuestion === questions.length - 1 ? "Voir les résultats" : "Question suivante"}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

export default QuizPlay;
