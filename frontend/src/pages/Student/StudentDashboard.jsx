import { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../components/AuthContext';
import QuizCard from '../../components/QuizCard';
import { Search, Zap ,ChevronLeft,ChevronRight } from 'lucide-react';
import axios from 'axios';

const StudentDashboard = () => {
  const { user } = useContext(AuthContext);
  const [quizzes, setQuizzes] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [showPrompt, setShowPrompt] = useState(false);
  const [selectedQuizId, setSelectedQuizId] = useState(null);
  const [voucherCode, setVoucherCode] = useState('');
  const [validationError, setValidationError] = useState(null);
  const navigate = useNavigate();
const [currentPage, setCurrentPage] = useState(1); // New state for current page
  const [itemsPerPage] = useState(6); // Fixed items per page (adjustable)

  useEffect(() => {
  const fetchQuizzes = async () => {
  setLoading(true);
  const token = localStorage.getItem("token");

  try {
    const res = await axios.get("https://mern-quizgeneratorguizmify.onrender.com/quizzes", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    console.log("Fetched quizzes:", res.data); // Log the data to verify createdBy.name
    setQuizzes(res.data);
  } catch (err) {
    console.error("Error fetching quizzes", err);
    if (err.response && err.response.status === 401) {
      localStorage.removeItem("token");
      navigate("/login");
    }
  } finally {
    setLoading(false);
  }
};

    fetchQuizzes();
  }, [navigate]);

  const handleStartQuiz = (id) => {
    setSelectedQuizId(id);
    setVoucherCode(''); // Reset voucher code when opening prompt
    setValidationError(null);
    setShowPrompt(true);
  };

  // Filter quizzes based on search term
  const filteredQuizzes = quizzes.filter(quiz => {
    const title = typeof quiz.title === 'string' ? quiz.title.toLowerCase() : '';
    const description = typeof quiz.description === 'string' ? quiz.description.toLowerCase() : '';
    const term = searchTerm.toLowerCase();
    return title.includes(term) || description.includes(term);
  });

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const totalPages = Math.ceil(filteredQuizzes.length / itemsPerPage);
  const currentQuizzes = filteredQuizzes.slice(indexOfFirstItem, indexOfLastItem);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);
  const nextPage = () => setCurrentPage(prev => Math.min(prev + 1, totalPages));
  const prevPage = () => setCurrentPage(prev => Math.max(prev - 1, 1));

  const handleValidateAndStart = async () => {
    if (!voucherCode) {
      setValidationError('Please enter a voucher code.');
      return;
    }

    try {
      const token = localStorage.getItem("token");
      await axios.post(
        'https://mern-quizgeneratorguizmify.onrender.com/quizzes/vouchers/validate',
        { quizId: selectedQuizId, voucherCode },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // If validation succeeds, navigate to the quiz
      navigate(`/take-quiz/${selectedQuizId}`);
    } catch (err) {
      console.error('Error validating voucher:', err);
      setValidationError(err.response?.data?.message || 'Invalid voucher code or server error.');
    }
  };

  return (
    <div className="container mx-auto p-6 px-4 sm:px-6 lg:px-8 max-w-screen-xl pt-24">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Welcome, {user?.name}!</h1>
        <p className="text-gray-400">Discover and take quizzes to test your knowledge</p>
      </div>

      {/* Featured Quiz */}
{quizzes.length > 0 && (
  <div className="mb-12 bg-gradient-to-r from-space-800 to-space-900 rounded-2xl overflow-hidden shadow-xl">
    <div className="md:flex">
      <div className="md:w-1/2 p-8 md:p-10">
        <div className="inline-flex items-center px-3 py-1 rounded-full bg-cosmic-purple/20 text-cosmic-purple text-sm font-medium mb-4">
          <Zap size={14} className="mr-1" />
          Featured Quiz
        </div>
        <h2 className="text-2xl md:text-3xl font-bold mb-3">{quizzes[0].title}</h2>
        <p className="text-gray-400 mb-4">{quizzes[0].description}</p>
        {quizzes[0].createdBy && quizzes[0].createdBy.name && (
          <p className="text-gray-400 mb-4">
            Created by <span className="text-aurora-green">{quizzes[0].createdBy.name}</span>
          </p>
        )}
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="bg-space-700/50 px-4 py-2 rounded-lg text-gray-300">
            <span className="text-cosmic-purple font-bold">{quizzes[0].questions.length}</span> Questions
          </div>
          <div className="bg-space-700/50 px-4 py-2 rounded-lg text-gray-300">
            <span className="text-stellar-blue font-bold">{quizzes[0].timeLimit ?? 10}</span> Minutes
          </div>
        </div>
        <button
          onClick={() => {
            setShowPrompt(true);
            setSelectedQuizId(quizzes[0]._id);
            console.log("Selected Quiz ID:", quizzes[0]._id);
          }}
          className="inline-block px-6 py-3 bg-gradient-to-r from-cosmic-purple to-stellar-blue rounded-lg text-white font-medium transition-all hover:shadow-glow btn-hover-effect"
        >
          Start Quiz
        </button>
      </div>
      <div className="md:w-1/2 bg-gradient-to-br from-cosmic-purple/20 to-stellar-blue/20 p-10 flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 mx-auto relative mb-4 floating">
            <div className="absolute inset-0 bg-gradient-to-r from-cosmic-purple to-stellar-blue rounded-xl opacity-80"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-4xl font-bold text-white">Q</div>
            </div>
          </div>
          <p className="text-gray-300 italic">Challenge yourself with our featured quiz!</p>
        </div>
      </div>
    </div>
  </div>
)}

      {/* Modal Prompt */}
      {showPrompt && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center">
          <div className="bg-space-800 border border-cosmic-purple p-8 rounded-2xl shadow-xl text-white max-w-md text-center">
            <h2 className="text-2xl font-bold mb-4">🚀 Ready to begin?</h2>
            <p className="text-gray-300 mb-6">This quiz will challenge your knowledge. Enter quiz voucher</p>
            <div className="mb-6">
              <input
                type="text"
                value={voucherCode}
                onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                placeholder="Enter voucher code"
                className="w-full p-2 border border-gray-700 rounded-lg bg-space-700 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cosmic-purple"
              />
              {validationError && <p className="text-red-500 text-sm mt-2">{validationError}</p>}
            </div>
            <div className="flex justify-center gap-4">
              <button
                onClick={handleValidateAndStart}
                className="px-6 py-2 bg-gradient-to-r from-cosmic-purple to-stellar-blue rounded-lg hover:shadow-glow"
              >
                Start Quiz
              </button>
              <button
                onClick={() => setShowPrompt(false)}
                className="px-6 py-2 border border-gray-500 rounded-lg text-gray-300 hover:bg-space-700"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Search Bar */}
      <div className="mb-8">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-500" />
          </div>
          <input
            type="text"
            placeholder="Search quizzes..."
            className="block w-full pl-10 pr-3 py-3 border border-gray-700 rounded-lg bg-space-800 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cosmic-purple focus:border-transparent transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Quiz List */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 animate-pulse">
          {[...Array(6)].map((_, index) => (
            <div key={index} className="bg-space-800 rounded-xl overflow-hidden h-80">
              <div className="h-40 bg-space-700"></div>
              <div className="p-5 space-y-4">
                <div className="h-4 bg-space-700 rounded w-3/4"></div>
                <div className="h-4 bg-space-700 rounded w-1/2"></div>
                <div className="h-10 bg-space-700 rounded mt-4"></div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          {filteredQuizzes.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {currentQuizzes.map(quiz => (
                  <QuizCard
                    key={quiz._id}
                    quiz={quiz}
                    role="user"
                    onStartQuiz={handleStartQuiz}
                  />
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
                    className={`px-4 py-2 rounded-md transition ${currentPage === number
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
            <div className="text-center py-16">
              <div className="text-5xl mb-4">🔍</div>
              <h3 className="text-xl font-semibold mb-2">No quizzes found</h3>
              <p className="text-gray-400">Try adjusting your search or check back later for new quizzes</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default StudentDashboard;
