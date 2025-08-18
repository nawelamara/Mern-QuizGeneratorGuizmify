/* eslint-disable no-undef */
/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const AdminDashboard = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [menuOpen, setMenuOpen] = useState(null);
  const [loading, setLoading] = useState(true); // Track loading state
  const navigate = useNavigate();
   
  
  useEffect(() => {
    const fetchQuizzes = async () => {
      const token = localStorage.getItem("token"); // Get token from localStorage
      try {
        const response = await fetch("http://localhost:7777/quizzes", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json", // optional but good to include
          },
        });
        const data = await response.json();
        setQuizzes(data);
      } catch (error) {
        console.error("Error fetching quizzes:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchQuizzes();
  }, []);
  

  // Delete quiz function
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm("Are you sure you want to delete this quiz?");
    if (!confirmDelete) return;
    try {
      await fetch(`http://localhost:7777/quizzes/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setQuizzes(quizzes.filter((quiz) => quiz._id !== id));
    } catch (error) {
      console.error("Error deleting quiz:", error);
    }
  }  

  return (
    <div className="flex flex-col min-h-screen bg-gray-900 text-white">
      <main className="flex flex-col flex-grow items-center p-8">
        <h1 className="text-4xl font-bold text-cyan-400 drop-shadow-glow mb-6">
          Teacher Dashboard
        </h1>

        {loading ? ( // Show animated loading message
          <div className="text-center">
            <p className="text-lg text-gray-400 animate-pulse">Loading quizzes...</p>
            <div className="flex justify-center items-center space-x-2 mt-4">
              <div className="w-2.5 h-2.5 bg-cyan-400 rounded-full animate-bounce"></div>
              <div className="w-2.5 h-2.5 bg-cyan-400 rounded-full animate-bounce delay-200"></div>
              <div className="w-2.5 h-2.5 bg-cyan-400 rounded-full animate-bounce delay-400"></div>
            </div>
          </div>
        ) : quizzes.length === 0 ? ( // Show "Create Your First Quiz" if no quizzes are found
          <div className="flex flex-col items-center text-center">
            <p className="text-lg text-gray-400">No quizzes found. Start by creating one!</p>
            <Link
              to="/quiz-build"
              className="mt-4 px-6 py-3 text-lg font-bold text-black bg-cyan-400 rounded-lg shadow-lg shadow-cyan-400 transition-all duration-300 hover:shadow-glow hover:shadow-cyan-400 animate-pulse"
            >
              Create Your First Quiz
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-5xl">
            {quizzes.map((quiz) => (
              <div
                key={quiz._id}
                className="bg-gray-900 p-6 rounded-lg shadow-lg border border-cyan-400 hover:shadow-glow transition-all duration-300 relative"
              >
                {/* Three-dot menu */}
                <div
                  className="absolute top-4 right-4 cursor-pointer text-cyan-400 text-2xl"
                  onClick={() => setMenuOpen(menuOpen === quiz._id ? null : quiz._id)}
                >
                  &#x22EE;
                </div>
                {menuOpen === quiz._id && (
                  <div className="absolute top-10 right-4 bg-gray-800 border border-cyan-400 shadow-lg rounded-lg z-50">
                    <button
                      className="block px-4 py-2 text-white hover:bg-gray-700 w-full text-left"
                      onClick={() => navigate(`/edit-quiz/${quiz._id}`)}
                    >
                      ✏️ Edit
                    </button>
                    <button
                      className="block px-4 py-2 text-white hover:bg-gray-700 w-full text-left"
                      onClick={() => {
                        navigator.clipboard.writeText(quiz.voucher);
                        setMenuOpen(null); // close menu after click
                        alert(`Voucher "${quiz.voucher}" copied to clipboard!`);
                      }}
                    >
                      📋 Copy Voucher
                    </button>
                    <button
                      className="block px-4 py-2 text-red-500 hover:bg-gray-700 w-full text-left"
                      onClick={() => handleDelete(quiz._id)}
                    >
                      🗑 Delete
                    </button>
                  </div>
                )}

                {/* Quiz details */}
                <h2 className="text-xl font-bold text-cyan-300">{quiz.title}</h2>
                <p className="text-gray-400">{quiz.description}</p>
                <p className="text-gray-400 mt-2">📌 {quiz.questions.length} question(s)</p>
                <p className="text-gray-400">✅ Success rate: NaN%</p>

                <Link to={`/quiz/${quiz._id}`} className="mt-3 inline-block text-cyan-400 hover:underline">
                  View Quiz
                </Link>
              </div>
            ))}
            {/* Add Quiz Card */}
            <Link
              to="/quiz-build"
              className="flex flex-col items-center justify-center bg-gray-900 p-6 rounded-lg border border-cyan-400 hover:shadow-glow transition-all duration-300"
            >
              <span className="text-4xl text-cyan-400">+</span>
              <p className="text-gray-400">Add a new Quiz</p>
            </Link>
          </div>
        )}
      </main>
    </div>
  );
};

export default AdminDashboard;
