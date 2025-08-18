/* eslint-disable no-unused-vars */
import React from "react";
import{ useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

const EditQuiz = () => {
  const { id } = useParams(); // Get quiz ID from URL
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState({ title: "",duration:"", questions: [] });

  // Fetch the quiz data
  useEffect(() => {
    const fetchQuiz = async () => {
      try {
        const response = await fetch(`http://localhost:7777/quizzes/${id}`);
        if (!response.ok) {
          throw new Error("Failed to fetch quiz");
        }
        const data = await response.json();
        console.log("Fetched Quiz Data:", data);
        console.log("Questions Data:", data.questions);
  
        // Log each question's structure
        data.questions.forEach((question, index) => {
          console.log(`Question ${index + 1}:`, question);
        });
        setQuiz({
          title: data.title || "",
          duration: data.duration || "",

          questions: data.questions.map(q => ({
            text: q.question || "",  // ✅ "question" is the correct field name
            options: Array.isArray(q.choices) ? q.choices : [],  // ✅ Ensure "choices" is an array
            correctAnswer: Array.isArray(q.correctAnswer) ? q.correctAnswer : [q.correctAnswer],
          })),
        });
        
        
      } catch (error) {
        console.error("Error fetching quiz:", error);
      }
    };
  
    fetchQuiz();
  }, [id]);
  
  

  // Handle quiz updates
  const handleTitleChange = (e) => {
    setQuiz({ ...quiz, title: e.target.value });
  };
  const handleDurationChange = (e) => {
    setQuiz({ ...quiz, duration: e.target.value });
  };
  const handleQuestionChange = (index, value) => {
    const updatedQuestions = [...quiz.questions];
updatedQuestions[index].text = value; // Ensure text exists
setQuiz({ ...quiz, questions: updatedQuestions });

  };

  const handleOptionChange = (qIndex, oIndex, value) => {
    setQuiz((prevQuiz) => {
      const updatedQuestions = prevQuiz.questions.map((question, index) => {
        if (index === qIndex) {
          return {
            ...question,
            options: question.options.map((opt, i) => (i === oIndex ? value : opt)),
          };
        }
        return question;
      });
      return { ...prevQuiz, questions: updatedQuestions };
    });
  };
  

  const handleCorrectAnswerChange = (qIndex,aIndex ,value) => {
    const updatedQuestions = [...quiz.questions];
    updatedQuestions[qIndex].correctAnswer[aIndex] = value;
    setQuiz({ ...quiz, questions: updatedQuestions });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
  
    const updatedQuiz = {
      title: quiz.title,
      questions: quiz.questions.map(q => ({
        question: q.text,  // Use "question" instead of "text"
        choices: [...q.options],  // Ensure choices are sent correctly
        correctAnswer: q.correctAnswer,
      })),
    };
    try {
      const response = await fetch(`http://localhost:7777/quizzes/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updatedQuiz),  // ✅ Send corrected structure
      });
  
      if (!response.ok) {
        throw new Error("Failed to update quiz");
      }
  
      alert("Quiz updated successfully!");
      navigate("/admin-dashboard");
    } catch (error) {
      console.error("Error updating quiz:", error);
    }
  };
  

  return (
<div className="min-h-screen flex flex-col items-center justify-center bg-gray-900 text-white relative">
<h1 className="text-3xl font-bold text-cyan-400 mt-12 mb-6">Edit Quiz</h1>

          <button
  type="button"
  onClick={() => navigate("/admin-dashboard")}
  className="text-cyan-400 mb-6 hover:text-white transition-all text-2xl absolute top-4 left-4 p-2 bg-gray-800 rounded-full shadow-lg hover:shadow-glow mb-4"
>
  ← 
</button>
      <form onSubmit={handleSubmit} className="bg-gray-900 p-6 rounded-lg shadow-lg border border-cyan-400 w-full max-w-lg">
        <div className="mb-4">
          <label className="block text-gray-300">Title</label>
          <input
            type="text"
            value={quiz.title}
            onChange={handleTitleChange}
            className="w-full p-2 bg-gray-800 text-white border border-cyan-400 rounded-lg"
            required
          />
        </div>
        <div className="mb-4">
          <label className="block text-gray-300">Duration</label>
          <input
            type="text"
            value={quiz.duration}
            onChange={handleDurationChange}
            className="w-full p-2 bg-gray-800 text-white border border-cyan-400 rounded-lg"
            required
          />
        </div>

        {quiz.questions && quiz.questions.map((question, qIndex) => (
  <div key={qIndex} className="mb-6">
    <label className="block text-gray-300">Question {qIndex + 1}</label>
    <input
      type="text"
      value={question.text || ""}
      onChange={(e) => handleQuestionChange(qIndex, e.target.value)}
      className="w-full p-2 bg-gray-800 text-white border border-cyan-400 rounded-lg mb-2"
    />
    
    {(question.options || []).map((option, oIndex) => (
      <div key={oIndex} className="mb-2">
        <label className="text-gray-400">Option {oIndex + 1}</label>
        <input
          type="text"
          value={option || ""}
          onChange={(e) => handleOptionChange(qIndex, oIndex, e.target.value)}
          className="w-full p-2 bg-gray-700 text-white border border-cyan-300 rounded-lg"
        />
      </div>
    ))}
    {question.correctAnswer.map((ans, aIndex) => (
    <div key= {aIndex}  className="mt-2">
      <label className="block text-gray-300">Correct Answer {aIndex+1}</label>
      <input
        type="text"
        value={ans || ""}
        onChange={(e) => handleCorrectAnswerChange(qIndex,aIndex, e.target.value)}
        className="w-full p-2 bg-gray-800 text-white border border-green-400 rounded-lg"
      />
    </div>
    ))}
  </div>
))}

        <button type="submit" className="w-full bg-cyan-400 text-black font-bold py-2 px-4 rounded-lg hover:shadow-glow transition-all">
          Save Changes
        </button>
      </form>
    </div>
  );
};

export default EditQuiz;