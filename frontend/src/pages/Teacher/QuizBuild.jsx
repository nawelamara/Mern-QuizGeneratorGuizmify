/* eslint-disable no-unused-vars */
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const QuizBuild = () => {
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState(""); // Duration state
  const [questions, setQuestions] = useState([
    { 
      question: "", 
      type: "single", 
      choices: ["", ""], 
      correctAnswer: [""] 
    },
  ]);

  const navigate = useNavigate();

  const addQuestion = () => {
    setQuestions([
      ...questions,
      { question: "", type: "single", choices: ["", ""], correctAnswer: [""] },
    ]);
  };

  const updateQuestion = (index, field, value) => {
    const updated = [...questions];
    updated[index][field] = value;
    setQuestions(updated);
  };

  const addChoice = (qIndex) => {
    const updated = [...questions];
    updated[qIndex].choices.push("");
    setQuestions(updated);
  };

  const updateChoice = (qIndex, cIndex, value) => {
    const updated = [...questions];
    updated[qIndex].choices[cIndex] = value;
    setQuestions(updated);
  };

  const deleteChoice = (qIndex, cIndex) => {
    const updated = [...questions];
    updated[qIndex].choices.splice(cIndex, 1);
    setQuestions(updated);
  };

  const addCorrectAnswer = (qIndex) => {
    const updated = [...questions];
    updated[qIndex].correctAnswer.push("");
    setQuestions(updated);
  };

  const updateCorrectAnswer = (qIndex, cIndex, value) => {
    const updated = [...questions];
    updated[qIndex].correctAnswer[cIndex] = value;
    setQuestions(updated);
  };

  const deleteCorrectAnswer = (qIndex, cIndex) => {
    const updated = [...questions];
    updated[qIndex].correctAnswer.splice(cIndex, 1);
    setQuestions(updated);
  };

  const deleteQuestion = (qIndex) => {
    const updated = [...questions];
    updated.splice(qIndex, 1);
    setQuestions(updated);
  };

  const handleSaveQuiz = async () => {
    if (!title.trim() || !duration.trim() || questions.length === 0) {
      alert("Quiz title and at least one question required!");
      return;
    }

    try {
      const res = await fetch("http://localhost:7777/quizzes/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, duration, questions }),
      });

      const data = await res.json();
      if (res.ok) {
        alert("Quiz Saved Successfully!");
        navigate("/admin-dashboard");
      } else {
        alert(`Error: ${data.message}`);
      }
    } catch (err) {
      console.log(err);
      alert("Failed to save quiz!");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 text-white font-[Orbitron]">
      <div className="w-full max-w-3xl p-6 border-2 border-cyan-400 rounded-lg shadow-lg shadow-cyan-400 bg-opacity-10 backdrop-blur-md relative">
        
        <button onClick={handleSaveQuiz} className="absolute top-4 right-4 px-5 py-2 bg-green-600 text-black font-bold rounded-lg hover:bg-green-500 transition shadow-md">
          Save
        </button>

        <button onClick={() => navigate("/admin-dashboard")} className="text-cyan-400 absolute top-4 left-4 p-2 bg-gray-800 rounded-full shadow-lg text-2xl hover:text-white hover:shadow-glow">
          ←
        </button>

        <h2 className="text-4xl font-bold text-center text-cyan-400 border-b-2 border-cyan-400 pb-3 mb-6 drop-shadow-glow">
          Build Your Quiz 🚀
        </h2>

        <label className="block mb-2 text-lg font-semibold text-cyan-400">Quiz Title</label>
        <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} className="w-full p-3 mb-4 bg-transparent border-2 border-cyan-400 rounded-lg"/>

        <label className="block mb-2 text-lg font-semibold text-cyan-400">Duration (minutes)</label>
        <input type="number" value={duration} onChange={(e) => setDuration(e.target.value)} className="w-full p-3 mb-6 bg-transparent border-2 border-cyan-400 rounded-lg"/>

        {questions.map((q, qIndex) => (
          <div key={qIndex} className="mb-8 border-2 border-cyan-400 p-4 rounded-lg relative">
            {qIndex > 0 && (
              <button onClick={() => deleteQuestion(qIndex)} className="absolute top-2 right-2 text-red-500 hover:text-red-300 text-2xl">×</button>
            )}

            <label className="block mb-2 text-cyan-400">Question {qIndex + 1}</label>
            <input type="text" value={q.question} onChange={(e) => updateQuestion(qIndex, "question", e.target.value)} className="w-full p-3 mb-4 bg-transparent border border-cyan-400 rounded-lg"/>

            <label className="block mb-2 text-cyan-400">Options Type:</label>
            <select value={q.type} onChange={(e) => updateQuestion(qIndex, "type", e.target.value)} className="w-full mb-4 p-2 bg-gray-800 border border-cyan-400 rounded-lg">
              <option value="single">Single Choice (Radio)</option>
              <option value="multiple">Multiple Choice (Checkbox)</option>
            </select>

            <label className="block mb-2 text-cyan-400">Choices:</label>
            {q.choices.map((choice, cIndex) => (
              <div key={cIndex} className="flex items-center gap-2 mb-2">
                <input type="text" value={choice} onChange={(e) => updateChoice(qIndex, cIndex, e.target.value)} className="w-full p-2 bg-transparent border border-cyan-400 rounded-lg"/>
                {q.choices.length > 2 && cIndex >= 2 && (
                  <button onClick={() => deleteChoice(qIndex, cIndex)} className="text-red-500 hover:text-red-300 text-2xl">×</button>
                )}
              </div>
            ))}
            <button onClick={() => addChoice(qIndex)} className="bg-cyan-600 text-black px-4 py-1 rounded-lg hover:bg-cyan-500 mb-4">Add Choice</button>

            <label className="block mb-2 text-cyan-400">Correct Answer(s):</label>
            {q.correctAnswer.map((ans, aIndex) => (
              <div key={aIndex} className="flex items-center gap-2 mb-2">
                <input type="text" value={ans} onChange={(e) => updateCorrectAnswer(qIndex, aIndex, e.target.value)} className="w-full p-2 bg-transparent border border-cyan-400 rounded-lg"/>
                {q.correctAnswer.length > 1 && aIndex >= 1 && (
                  <button onClick={() => deleteCorrectAnswer(qIndex, aIndex)} className="text-red-500 hover:text-red-300 text-2xl">×</button>
                )}
              </div>
            ))}
            <button onClick={() => addCorrectAnswer(qIndex)} className="bg-cyan-600 text-black px-4 py-1 rounded-lg hover:bg-cyan-500">Add Correct Answer</button>

          </div>
        ))}

        <button onClick={addQuestion} className="mt-4 px-6 py-2 bg-cyan-600 text-black font-bold rounded-lg hover:bg-cyan-500 transition">Add Question</button>
      </div>
    </div>
  );
};

export default QuizBuild;
