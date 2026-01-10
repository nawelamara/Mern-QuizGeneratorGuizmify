import { useState, useEffect, useContext, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../components/AuthContext';
import PropTypes from 'prop-types';
import axios from 'axios';
import { Search, Plus, BarChart2, Users, ChevronLeft, ChevronRight, Clock, BookOpen, BarChart2 as BarChartIcon, User as UserIcon, XCircle, Eye, Trash2 } from 'lucide-react';

const TeacherDashboard = () => {
  const { user } = useContext(AuthContext);
  const [quizzes, setQuizzes] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedQuizzes, setSelectedQuizzes] = useState([]);
  const [url, setUrl] = useState('');
  const [quizTitle, setQuizTitle] = useState('');
  const [timeLimit, setTimeLimit] = useState('');
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(6);
  const [stats, setStats] = useState({
    totalAttempts: 0,
    averageScore: 0,
    userAttempts: [],
  });
  const [attemptPage, setAttemptPage] = useState(1);
  const [attemptsPerPage] = useState(5);
  const [detailQuiz, setDetailQuiz] = useState(null);

  const fetchQuizzes = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`https://mern-quizgeneratorguizmify.onrender.com/quizzes?createdBy=${user._id}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${user.token}`,
          "Content-Type": "application/json",
        },
      });
      const data = await response.json();
      setQuizzes(data);
    } catch (error) {
      console.error('Error fetching quizzes:', error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  const fetchStats = useCallback(async () => {
    try {
      const token = user.token;
      const response = await axios.get('https://mern-quizgeneratorguizmify.onrender.com/quizzes/stats', {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log('Teacher Stats Response:', response.data);
      setStats({
        totalAttempts: response.data.totalAttempts || 0,
        averageScore: response.data.averageScore || 0,
        userAttempts: response.data.userAttempts || [],
      });
    } catch (error) {
      console.error('Error fetching teacher stats:', error.response ? error.response.data : error.message);
    }
  }, [user]);

  useEffect(() => {
    if (user?._id) {
      fetchQuizzes();
      fetchStats();
      console.log('User:', user);
    }
  }, [user, fetchQuizzes, fetchStats]);

  const handleDeleteAttempt = async (attemptId, index) => {
    const confirmed = window.confirm('Are you sure you want to delete this student attempt?');
    if (!confirmed) return;

    try {
      const token = user.token;
      const response = await axios.delete(`https://mern-quizgeneratorguizmify.onrender.com/quizzes/attempt/${attemptId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log('Delete Attempt Response:', response.data);

      // Remove the attempt from the local state
      setStats(prevStats => ({
        ...prevStats,
        totalAttempts: prevStats.totalAttempts - 1,
        userAttempts: prevStats.userAttempts.filter((_, i) => i !== index),
      }));

      // Recalculate average score
      const remainingAttempts = stats.userAttempts.filter((_, i) => i !== index);
      const newAverageScore = remainingAttempts.length > 0
        ? remainingAttempts.reduce((sum, attempt) => sum + attempt.score, 0) / remainingAttempts.length
        : 0;
      setStats(prevStats => ({
        ...prevStats,
        averageScore: newAverageScore,
      }));

      alert('Student attempt deleted successfully.');
    } catch (error) {
      console.error('Error deleting attempt:', error.response ? error.response.data : error.message);
      alert('Failed to delete the attempt. Please try again.');
    }
  };

  if (!user) {
    return <div className="text-center text-white mt-10">Loading...</div>;
  }

  const handleSelectQuiz = (quizId) => {
    setSelectedQuizzes(prev =>
      prev.includes(quizId) ? prev.filter(id => id !== quizId) : [...prev, quizId]
    );
  };

  const handleSelectAll = () => {
    setSelectedQuizzes(
      selectedQuizzes.length === filteredQuizzes.length
        ? []
        : filteredQuizzes.map(quiz => quiz._id)
    );
  };

  const handleDeleteSelected = async () => {
    if (selectedQuizzes.length === 0) return;
    const confirmed = window.confirm(`Delete ${selectedQuizzes.length} quiz(es)?`);
    if (!confirmed) return;

    try {
      for (const id of selectedQuizzes) {
        const response = await fetch(`http://localhost:7777/quizzes/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${user.token}`,
            'Content-Type': 'application/json',
          },
        });
        if (!response.ok) {
          throw new Error(`Failed to delete quiz with ID ${id}`);
        }
      }
      setQuizzes(prev => prev.filter(quiz => !selectedQuizzes.includes(quiz._id)));
      setSelectedQuizzes([]);
      alert("Selected quizzes deleted successfully.");
    } catch (error) {
      console.error('Failed to delete quizzes:', error);
      alert("An error occurred while deleting the quizzes.");
    }
  };

  const filteredQuizzes = quizzes.filter(quiz =>
    (quiz.title && quiz.title.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (quiz.description && quiz.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentQuizzes = filteredQuizzes.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredQuizzes.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);
  const nextPage = () => setCurrentPage(prev => Math.min(prev + 1, totalPages));
  const prevPage = () => setCurrentPage(prev => Math.max(prev - 1, 1));

  const handleScrapeSubmit = async (e) => {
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

    if (!timeLimit || isNaN(timeLimit) || parseInt(timeLimit) <= 0) {
      setError("Please enter a valid time limit (positive number).");
      return;
    }

    const authHeader = `Bearer ${user.token}`;
    try {
      const response = await axios.post(
        "http://localhost:7777/quizzes/scrape",
        { url, quizTitle, timeLimit: parseInt(timeLimit) },
        {
          headers: {
            Authorization: authHeader,
            "Content-Type": "application/json"
          }
        }
      );
      setMessage(`Quiz scraped successfully! Quiz ID: ${response.data.quiz._id}`);
      setUrl("");
      setQuizTitle("");
      setTimeLimit("");
      fetchQuizzes();
    } catch (err) {
      console.error("Scrape error:", err);
      if (err.code === "ERR_NETWORK" || err.message.includes("Failed to fetch")) {
        setError("Cannot connect to the server. Please ensure the backend is running on http://localhost:7777.");
      } else {
        setError(err.response?.data?.message || "Scraping failed. Try again.");
      }
    }
  };

  const handleViewQuiz = (quiz) => {
    setDetailQuiz(quiz);
  };

  const closeDetailView = () => {
    setDetailQuiz(null);
  };

  const indexOfLastAttempt = attemptPage * attemptsPerPage;
  const indexOfFirstAttempt = indexOfLastAttempt - attemptsPerPage;
  const currentAttempts = stats.userAttempts.slice(indexOfFirstAttempt, indexOfLastAttempt);
  const totalAttemptPages = Math.ceil(stats.userAttempts.length / attemptsPerPage);
  const paginateAttempts = (pageNumber) => setAttemptPage(pageNumber);
  const nextAttemptPage = () => setAttemptPage(prev => Math.min(prev + 1, totalAttemptPages));
  const prevAttemptPage = () => setAttemptPage(prev => Math.max(prev - 1, 1));

  return (
    <div className="container mx-auto p-6 px-4 sm:px-6 lg:px-8 max-w-screen-xl pt-24">
      <h1 className="text-3xl font-bold mb-2">Welcome, {user?.name}!</h1>
    
      <div className="mb-8">
        <h2 className="text-gray-400 text-lg">Create and manage your quizzes:</h2>
      </div>

      <div className="md:grid-cols-3 gap-6 mb-8">
        <div className="bg-space-800 rounded-xl p-6 card-glow">
          <h3 className="text-2xl font-semibold text-white mb-4">Scrape a Quiz</h3>
          <form onSubmit={handleScrapeSubmit} className="space-y-4 mb-4">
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
            <div>
              <label htmlFor="timeLimit" className="block text-sm font-medium text-gray-300 mb-1">
                Time Limit (minutes)
              </label>
              <input
                type="number"
                id="timeLimit"
                value={timeLimit}
                onChange={(e) => setTimeLimit(e.target.value)}
                placeholder="Enter time limit in minutes"
                className="w-full p-3 bg-space-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cosmic-purple/50 text-white placeholder-gray-500"
                min="1"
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
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-space-800 rounded-xl p-6 card-glow">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-400 mb-1">Total Quizzes</p>
              <h3 className="text-3xl font-bold">{quizzes.length}</h3>
            </div>
            <div className="p-3 bg-cosmic-purple/20 rounded-lg">
              <BarChart2 size={24} className="text-cosmic-purple" />
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-700">
            <span className="text-aurora-green text-sm">+4 this month</span>
          </div>
        </div>

        <div className="bg-space-800 rounded-xl p-6 card-glow">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-400 mb-1">Student Attempts</p>
              <h3 className="text-3xl font-bold">{stats.totalAttempts}</h3>
            </div>
            <div className="p-3 bg-stellar-blue/20 rounded-lg">
              <Users size={24} className="text-stellar-blue" />
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-700">
            <span className="text-aurora-green text-sm">+23% from last week</span>
          </div>
        </div>

        <div className="bg-space-800 rounded-xl p-6 card-glow">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-gray-400 mb-1">Average Score</p>
              <h3 className="text-3xl font-bold">{Math.round(stats.averageScore)}%</h3>
            </div>
            <div className="p-3 bg-nebula-pink/20 rounded-lg">
              <div className="w-6 h-6 text-nebula-pink font-bold flex items-center justify-center">
                {stats.averageScore >= 80 ? 'A' : stats.averageScore >= 60 ? 'B' : 'C'}
              </div>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-700">
            <span className="text-nebula-pink text-sm">-2% from last week</span>
          </div>
        </div>
      </div>

      <div className="bg-space-800 rounded-xl p-6 mb-8">
        <h3 className="text-2xl font-semibold text-white mb-4">Student Scores</h3>
        {stats.userAttempts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-gray-300">
              <thead>
                <tr className="border-b border-gray-700">
                  <th className="py-3 px-4">Student Name</th>
                  <th className="py-3 px-4">Quiz Title</th>
                  <th className="py-3 px-4">Score</th>
                  <th className="py-3 px-4">Submitted At</th>
                  <th className="py-3 px-4">Action</th>
                </tr>
              </thead>
              <tbody>
                {currentAttempts.map((attempt, index) => (
                  <tr key={index} className="border-b border-gray-700">
                    <td className="py-3 px-4">{attempt.userName}</td>
                    <td className="py-3 px-4">{attempt.quizTitle}</td>
                    <td className="py-3 px-4">{Math.round(attempt.score)}%</td>
                    <td className="py-3 px-4">
                      {new Date(attempt.submittedAt).toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        onClick={() => handleDeleteAttempt(attempt._id, index)}
                        className="text-nebula-pink hover:text-nebula-pink/70 transition flex items-center gap-1"
                      >
                        <Trash2 size={16} />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex justify-center items-center mt-4 space-x-4">
              <button
                onClick={prevAttemptPage}
                disabled={attemptPage === 1}
                className="px-4 py-2 bg-space-600 rounded-md hover:bg-space-500 transition text-white disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                <ChevronLeft size={18} className="mr-2" /> Previous
              </button>
              {Array.from({ length: totalAttemptPages }, (_, i) => i + 1).map(number => (
                <button
                  key={number}
                  onClick={() => paginateAttempts(number)}
                  className={`px-4 py-2 rounded-md transition ${
                    attemptPage === number
                      ? 'bg-cosmic-purple text-white'
                      : 'bg-space-700 text-gray-300 hover:bg-space-600'
                  }`}
                >
                  {number}
                </button>
              ))}
              <button
                onClick={nextAttemptPage}
                disabled={attemptPage === totalAttemptPages}
                className="px-4 py-2 bg-space-600 rounded-md hover:bg-space-500 transition text-white disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                Next <ChevronRight size={18} className="ml-2" />
              </button>
              <span className="text-gray-400">
                Page {attemptPage} of {totalAttemptPages}
              </span>
            </div>
          </div>
        ) : (
          <p className="text-gray-400">No student attempts yet.</p>
        )}
      </div>

      <div className="flex items-center mb-6 space-x-4">
        <div className="relative w-full">
          <input
            type="text"
            placeholder="Search your quizzes..."
            className="w-full p-3 pl-10 pr-4 rounded-md bg-space-700 text-white border border-space-600 focus:outline-none focus:ring-2 focus:ring-cosmic-purple"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
        </div>
        <button
          onClick={handleSelectAll}
          className="px-4 py-2 bg-space-600 rounded-md hover:bg-space-500 transition text-white"
        >
          {selectedQuizzes.length === filteredQuizzes.length ? 'Deselect All' : 'Select All'}
        </button>
        <button
          onClick={handleDeleteSelected}
          className="px-4 py-2 bg-cosmic-purple/20 text-cosmic-purple rounded-md hover:bg-cosmic-purple/30 transition"
          disabled={selectedQuizzes.length === 0}
        >
          Delete Selected
        </button>
      </div>

      {loading ? (
        <p className="text-center text-gray-400">Loading quizzes...</p>
      ) : filteredQuizzes.length > 0 ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {currentQuizzes.map(quiz => (
              <div
                key={quiz._id}
                className={`bg-space-800 p-6 rounded-2xl border-2 hover:shadow-lg transition-all duration-300 ${
                  selectedQuizzes.includes(quiz._id) ? 'border-cosmic-purple' : 'border-space-700'
                }`}
              >
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-xl font-bold text-cosmic-purple truncate">{quiz.title}</h2>
                  <input
                    type="checkbox"
                    checked={selectedQuizzes.includes(quiz._id)}
                    onChange={() => handleSelectQuiz(quiz._id)}
                    className="accent-cosmic-purple"
                  />
                </div>
                <p className="text-gray-400 line-clamp-3 mb-4">{quiz.description}</p>
                <div className="flex flex-col gap-1 text-sm text-gray-300">
                  <div className="flex items-center gap-2">
                    <Clock size={16} className="text-stellar-blue" />
                    <span>{quiz.timeLimit} minutes</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <BookOpen size={16} className="text-cosmic-purple" />
                    <span>{quiz.questions.length} questions</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <UserIcon size={16} className="text-stellar-blue" />
                    <span>Created by: {quiz.createdBy?.name || 'Unknown'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <BarChartIcon size={16} className="text-cosmic-purple" />
                    <span>{quiz.attempts || 'N/A'} attempts</span>
                  </div>
                </div>
                <button
                  onClick={() => handleViewQuiz(quiz)}
                  className="mt-4 w-full flex justify-center items-center gap-2 bg-cosmic-purple/20 text-cosmic-purple py-2 rounded-md hover:bg-cosmic-purple/30 transition"
                >
                  <Eye size={16} />
                  View Details
                </button>
              </div>
            ))}
          </div>
          <div className="flex justify-center items-center mt-8 space-x-4">
            <button
              onClick={prevPage}
              disabled={currentPage === 1}
              className="px-4 py-2 bg-space-600 rounded-md hover:bg-space-500 transition text-white disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              <ChevronLeft size={18} className="mr-2" /> Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(number => (
              <button
                key={number}
                onClick={() => paginate(number)}
                className={`px-4 py-2 rounded-md transition ${
                  currentPage === number
                    ? 'bg-cosmic-purple text-white'
                    : 'bg-space-700 text-gray-300 hover:bg-space-600'
                }`}
              >
                {number}
              </button>
            ))}
            <button
              onClick={nextPage}
              disabled={currentPage === totalPages}
              className="px-4 py-2 bg-space-600 rounded-md hover:bg-space-500 transition text-white disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              Next <ChevronRight size={18} className="ml-2" />
            </button>
            <span className="text-gray-400">
              Page {currentPage} of {totalPages}
            </span>
          </div>
        </>
      ) : (
        <div className="text-center py-16 bg-space-800 rounded-xl">
          <div className="text-5xl mb-4">📝</div>
          <h3 className="text-xl font-semibold mb-2">No quizzes found</h3>
          <p className="text-gray-400 mb-6">Create your first quiz to get started</p>
          <Link
            to="/"
            className="px-6 py-3 bg-gradient-to-r from-cosmic-purple to-stellar-blue rounded-lg text-white font-medium btn-hover-effect inline-flex items-center"
          >
            <Plus size={18} className="mr-2" />
            Create New Quiz
          </Link>
        </div>
      )}

      {detailQuiz && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 px-4">
          <div className="bg-space-800 rounded-xl p-6 w-full max-w-4xl max-h-[80vh] overflow-y-auto shadow-lg border border-space-600">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-2xl font-semibold text-cosmic-purple mb-1">{detailQuiz.title}</h2>
                <p className="text-gray-400">{detailQuiz.description}</p>
              </div>
              <button
                onClick={closeDetailView}
                className="p-2 rounded-full hover:bg-space-700 text-gray-400"
              >
                <XCircle size={22} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-space-700 p-3 rounded-lg flex items-center">
                <Clock size={18} className="text-stellar-blue mr-2" />
                <div>
                  <p className="text-sm text-gray-400">Time Limit</p>
                  <p className="font-medium">{detailQuiz.timeLimit} minutes</p>
                </div>
              </div>
              <div className="bg-space-700 p-3 rounded-lg flex items-center">
                <BookOpen size={18} className="text-cosmic-purple mr-2" />
                <div>
                  <p className="text-sm text-gray-400">Questions</p>
                  <p className="font-medium">{detailQuiz.questions.length}</p>
                </div>
              </div>
              <div className="bg-space-700 p-3 rounded-lg flex items-center">
                <BarChartIcon size={18} className="text-cosmic-purple mr-2" />
                <div>
                  <p className="text-sm text-gray-400">Attempts</p>
                  <p className="font-medium">{detailQuiz.attempts || 'N/A'}</p>
                </div>
              </div>
              <div className="bg-space-700 p-3 rounded-lg flex items-center">
                <UserIcon size={18} className="text-stellar-blue mr-2" />
                <div>
                  <p className="text-sm text-gray-400">Created By</p>
                  <p className="font-medium">{detailQuiz.createdBy?.name || 'Unknown'}</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {detailQuiz.questions.map((q, idx) => (
                <div key={idx} className="bg-space-700 p-4 rounded-lg">
                  <p className="text-cosmic-purple font-semibold mb-2">Q{idx + 1}: {q.question}</p>
                  <ul className="list-disc list-inside text-gray-300">
                    {q.choices.map((opt, i) => (
                      <li key={i} className={`${q.correctAnswer.includes(opt) ? 'text-green-400' : ''}`}>
                        {opt}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

TeacherDashboard.propTypes = {
  user: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    email: PropTypes.string.isRequired,
    role: PropTypes.string.isRequired,
    token: PropTypes.string.isRequired,
  }),
};

export default TeacherDashboard;
