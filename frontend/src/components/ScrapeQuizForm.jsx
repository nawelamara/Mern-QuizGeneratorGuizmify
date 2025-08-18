import { useState, useContext } from "react";
import axios from "axios";
import { AuthContext } from "../components/AuthContext";
import PropTypes from 'prop-types'; // Add PropTypes for validation

const ScrapeQuizForm = () => {
  const [url, setUrl] = useState("");
  const [quizTitle, setQuizTitle] = useState("");
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const { user } = useContext(AuthContext);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (!url) {
      setError("Please enter a URL.");
      return;
    }

    if (!quizTitle || typeof quizTitle !== 'string' || quizTitle.trim() === '') {
      setError("Please enter a valid quiz title.");
      return;
    }

    console.log("User from AuthContext:", JSON.stringify(user, null, 2));
    if (!user || !user.token) {
      setError("You must be logged in to scrape quizzes.");
      console.error("No user or token:", { user });
      return;
    }

    const authHeader = `Bearer ${user.token}`;
    console.log("Sending scrape request with Authorization header:", authHeader);
    try {
      const response = await axios.post(
        "http://localhost:7777/quizzes/scrape",
        { url, quizTitle },
        {
          headers: {
            Authorization: authHeader,
            "Content-Type": "application/json"
          }
        }
      );
      console.log("Scrape response:", response.data);
      setMessage(`Quiz scraped successfully! Quiz ID: ${response.data.quiz._id}`);
      setUrl("");
      setQuizTitle(""); // Reset quizTitle after success
    } catch (err) {
      console.error("Scrape error:", err);
      if (err.code === "ERR_NETWORK" || err.message.includes("Failed to fetch")) {
        setError("Cannot connect to the server. Please ensure the backend is running on http://localhost:7777.");
      } else {
        setError(err.response?.data?.message || "Scraping failed. Try again.");
      }
    }
  };

  return (
    <div className="scrape-quiz-form p-6 bg-gray-900 text-white rounded-lg shadow-lg">
      <form onSubmit={handleSubmit} className="space-y-4 mb-4">
        <div>

       <label htmlFor="quizTitle" className="block text-sm font-medium text-gray-300 mb-1">
                Quiz Title
              </label>

           <input
                id="quizTitle"
                type="text"
                value={quizTitle}
                onChange={(e) => setQuizTitle(e.target.value)}
                placeholder="Enter quiz title"
                className="w-full p-3 bg-space-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cosmic-purple/50 text-white placeholder-gray-500"
                required
              />
        </div>
        <div>
          <label htmlFor="url" className="block text-sm font-medium text-gray-300 mb-1">
            Quiz URL
          </label>
          <input
            type="text"
            id="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Enter the quiz URL"
            className="w-full p-3 bg-space-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cosmic-purple/50 text-white placeholder-gray-500"
            required
          />
        </div>
        <button
          type="submit"
          className="w-full bg-purple-400 hover:bg-blue-400 text-white p-3 rounded-md font-semibold"
        >
          Scrape Quiz
        </button>
      </form>
      {error && <div className="mt-4 text-red-500">{error}</div>}
      {message && <div className="mt-4 text-green-500">{message}</div>}
    </div>
  );
};

// Add PropTypes for validation
ScrapeQuizForm.propTypes = {
  user: PropTypes.shape({
    token: PropTypes.string.isRequired,
    // Add other user fields if needed (e.g., _id, name, etc.)
  }).isRequired,
};

export default ScrapeQuizForm;