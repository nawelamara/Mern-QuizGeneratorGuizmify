/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import QuizCard from "../../components/QuizCard"; // Reuse your existing QuizCard component

const QuizStart = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [voucherInput, setVoucherInput] = useState(""); // Moved inside the component
  const [error, setError] = useState(""); // Moved inside the component

  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem("token"); // get token from localStorage
  
    axios
      .get("http://localhost:7777/quizzes", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((res) => setQuizzes(res.data))
      .catch((err) => {
        console.error("Error fetching quizzes", err);
        // Optional: redirect to login if unauthorized
        if (err.response && err.response.status === 401) {
          console.warn("Unauthorized: redirecting to login...");
          navigate("/login"); // or show a login modal or message
        }
      });
  }, [navigate]);
  

  const handleTakeQuiz = (quiz) => {
    setSelectedQuiz(quiz);
  };

  const handleClose = () => {
    setSelectedQuiz(null);
    setVoucherInput("");
    setError("");
  };

  return (
    <div className="min-h-screen px-10 py-8 bg-[#0a0f1f] text-purple-400">
      <h1 className="text-4xl font-bold text-center mb-10">Available Quizzes</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {quizzes.map((quiz) => (
          <QuizCard key={quiz._id} quiz={quiz} onTakeQuiz={() => handleTakeQuiz(quiz)} />
        ))}
      </div>

      {/* INLINE MODAL */}
      {selectedQuiz && (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/60">
          <div className="bg-[#1f2235] rounded-xl p-8 border border-purple-600 shadow-xl text-purple-400 max-w-sm w-full">
            <h2 className="text-2xl font-bold mb-4">Enter Voucher</h2>
            <p className="text-gray-300 mb-4">
              Please enter the voucher code to start{" "}
              <span className="text-purple-400 font-semibold">{selectedQuiz.title}</span>.
            </p>
            <input
              type="text"
              placeholder="Enter voucher code"
              className="w-full px-4 py-2 mb-3 rounded bg-[#0a0f1f] border border-purple-600 text-purple-200 focus:outline-none"
              value={voucherInput}
              onChange={(e) => setVoucherInput(e.target.value)}
            />
            {error && <p className="text-red-400 text-sm mb-2">{error}</p>}
            <div className="flex justify-between">
              <button
                onClick={() => {
                  if (voucherInput.trim() === selectedQuiz.voucher) {
                    navigate(`/quiz/${selectedQuiz._id}`);
                  } else {
                    setError("Invalid voucher code. Please try again.");
                  }
                }}
                className="px-4 py-2 bg-gradient-to-r from-purple-500 to-blue-600 rounded-lg hover:scale-105 transition"
              >
                Start Quiz
              </button>
              <button
                onClick={handleClose}
                className="px-4 py-2 border border-gray-400 rounded-lg hover:bg-gray-700 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizStart;
