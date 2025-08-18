import { useState, useEffect } from 'react';
import { Clock, BookOpen, XCircle, BarChart2, Search, Eye, ChevronLeft, ChevronRight, User } from 'lucide-react';

const ManageQuizzes = () => {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedQuizzes, setSelectedQuizzes] = useState([]);
  const [detailQuiz, setDetailQuiz] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(6); // Same as TeacherDashboard

  useEffect(() => {
    const fetchQuizzes = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('http://localhost:7777/quizzes', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data?.error || 'Failed to fetch quizzes');
        }

        if (!Array.isArray(data)) {
          throw new Error('Invalid data format received');
        }

        setQuizzes(data);
      } catch (error) {
        console.error('Failed to fetch quizzes:', error.message);
        setQuizzes([]);
      } finally {
        setLoading(false);
      }
    };

    fetchQuizzes();
  }, []);

  const filteredQuizzes = quizzes.filter(quiz =>
    quiz.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    quiz.description?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentQuizzes = filteredQuizzes.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredQuizzes.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);
  const nextPage = () => setCurrentPage(prev => Math.min(prev + 1, totalPages));
  const prevPage = () => setCurrentPage(prev => Math.max(prev - 1, 1));

  const handleSelectQuiz = (quizId) => {
    setSelectedQuizzes(prev =>
      prev.includes(quizId) ? prev.filter(id => id !== quizId) : [...prev, quizId]
    );
  };

  const handleSelectAll = () => {
    setSelectedQuizzes(
      selectedQuizzes.length === currentQuizzes.length
        ? []
        : currentQuizzes.map(quiz => quiz._id)
    );
  };

  const handleDeleteSelected = async () => {
    if (selectedQuizzes.length === 0) return;
    const confirmed = window.confirm(`Delete ${selectedQuizzes.length} quiz(es)?`);
    if (!confirmed) return;

    const token = localStorage.getItem('token');
    try {
      for (const id of selectedQuizzes) {
        await fetch(`http://localhost:7777/quizzes/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });
      }
      setQuizzes(prev => prev.filter(quiz => !selectedQuizzes.includes(quiz._id)));
      setSelectedQuizzes([]);
      // Adjust page if current page becomes empty
      const remainingQuizzes = filteredQuizzes.filter(quiz => !selectedQuizzes.includes(quiz._id));
      const newTotalPages = Math.ceil(remainingQuizzes.length / itemsPerPage);
      if (currentPage > newTotalPages && newTotalPages > 0) {
        setCurrentPage(newTotalPages);
      }
    } catch (error) {
      console.error('Failed to delete quizzes:', error);
    }
  };

  const handleViewQuiz = (quiz) => {
    setDetailQuiz(quiz);
  };

  const closeDetailView = () => {
    setDetailQuiz(null);
  };

  return (
    <div className="container mx-auto p-6 px-4 sm:px-6 lg:px-8 max-w-screen-xl pt-24">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-3">Manage Quizzes 🌌</h1>
        <p className="text-gray-400">Review and moderate quizzes created by users</p>
      </div>

      {/* Search and Actions */}
      <div className="flex items-center mb-6 space-x-4">
        <div className="relative w-full">
          <input
            type="text"
            placeholder="Search quizzes..."
            value={searchTerm}
            onChange={e => {
              setSearchTerm(e.target.value);
              setCurrentPage(1); // Reset to first page on search
            }}
            className="w-full p-3 pl-10 pr-4 rounded-md bg-space-700 text-white border border-space-600 focus:outline-none focus:ring-2 focus:ring-cosmic-purple"
          />
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
        </div>
        <button
          onClick={handleSelectAll}
          className="px-4 py-2 bg-space-600 rounded-md hover:bg-space-500 transition text-white"
        >
          {selectedQuizzes.length === currentQuizzes.length ? 'Deselect All' : 'Select All'}
        </button>
        <button
          onClick={handleDeleteSelected}
          className="px-4 py-2 bg-cosmic-purple/20 text-cosmic-purple rounded-md hover:bg-cosmic-purple/30 transition"
        >
          Delete Selected
        </button>
      </div>

      {loading ? (
        <p className="text-center text-gray-400">Loading quizzes...</p>
      ) : filteredQuizzes.length === 0 ? (
        <p className="text-center text-gray-400">No quizzes found.</p>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                    <User size={16} className="text-stellar-blue" /> {/* New icon for Created By */}
                    <span>Created by: {quiz.createdBy?.name || 'Unknown'}</span> {/* New field */}
                  </div>
                  <div className="flex items-center gap-2">
                    <BarChart2 size={16} className="text-cosmic-purple" />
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

          {/* Pagination Controls */}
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
      )}

      {/* Modal */}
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
                <BarChart2 size={18} className="text-cosmic-purple mr-2" />
                <div>
                  <p className="text-sm text-gray-400">Attempts</p>
                  <p className="font-medium">{detailQuiz.attempts || 'N/A'}</p>
                </div>
              </div>
              <div className="bg-space-700 p-3 rounded-lg flex items-center"> {/* New field */}
                <User size={18} className="text-stellar-blue mr-2" />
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

export default ManageQuizzes;