import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../components/AuthContext';
import axios from 'axios';
import { Save, Clock, Copy, Check, Trash2, BarChart2 } from 'lucide-react';

const CreateVoucher = () => {
  const { user } = useContext(AuthContext);
  const [quizzes, setQuizzes] = useState([]);
  const [selectedQuizId, setSelectedQuizId] = useState('');
  const [code, setCode] = useState('');
  const [expiresAt, setExpiresAt] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() + 7);
    return date.toISOString().split('T')[0];
  });
  const [usageLimit, setUsageLimit] = useState(10);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [vouchers, setVouchers] = useState([]);
  const [copiedCode, setCopiedCode] = useState('');
  const [error, setError] = useState(null);

  // Fetch quizzes created by the teacher
  useEffect(() => {
    const fetchQuizzes = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get(`http://localhost:7777/quizzes?createdBy=${user._id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setQuizzes(response.data);
        if (response.data.length > 0) {
          setSelectedQuizId(response.data[0]._id);
        } else {
          setError('No quizzes found. Please create a quiz first.');
        }
      } catch (err) {
        console.error('Error fetching quizzes:', err);
        setError('Failed to load quizzes');
      }
    };

    if (user?._id) {
      fetchQuizzes();
    }
  }, [user]);

  // Fetch vouchers for the selected quiz
  useEffect(() => {
    const fetchVouchers = async () => {
      if (!selectedQuizId || !/^[0-9a-fA-F]{24}$/.test(selectedQuizId)) {
        setVouchers([]);
        return;
      }
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get(`http://localhost:7777/quizzes/vouchers/${selectedQuizId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        // Ensure response.data is an array and add valid field
        const fetchedVouchers = Array.isArray(response.data)
          ? response.data.map(v => ({
              ...v,
              valid: v.usageCount < v.usageLimit && new Date(v.expiresAt) > new Date(),
            }))
          : [];
        setVouchers(fetchedVouchers);
      } catch (err) {
        console.error('Error fetching vouchers:', err);
        if (err.response?.status === 404) {
          setError('Quiz not found. Please select a valid quiz.');
        } else {
          setError('Failed to load vouchers');
        }
        setVouchers([]);
      }
    };

    fetchVouchers();
  }, [selectedQuizId]);

  const generateRandomCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    setCode(result);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedQuizId || !code || !expiresAt) {
      alert('Please fill in all required fields, including selecting a quiz');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const token = localStorage.getItem("token");
      await axios.post(
        'http://localhost:7777/quizzes/vouchers',
        {
          quizId: selectedQuizId,
          code,
          expiresAt,
          usageLimit,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Re-fetch vouchers to ensure state is in sync with backend
      const fetchResponse = await axios.get(`http://localhost:7777/quizzes/vouchers/${selectedQuizId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const fetchedVouchers = Array.isArray(fetchResponse.data)
        ? fetchResponse.data.map(v => ({
            ...v,
            valid: v.usageCount < v.usageLimit && new Date(v.expiresAt) > new Date(),
          }))
        : [];
      setVouchers(fetchedVouchers);

      setCode('');
      const date = new Date();
      date.setDate(date.getDate() + 7);
      setExpiresAt(date.toISOString().split('T')[0]);
      setUsageLimit(10);

      setShowSuccessMessage(true);
      setTimeout(() => setShowSuccessMessage(false), 3000);
    } catch (error) {
      console.error('Error creating voucher:', error.response?.data || error);
      setError(error.response?.data?.message || 'Failed to create voucher');
    } finally {
      setIsSubmitting(false);
    }
  };

  const copyToClipboard = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(''), 2000);
  };

  const removeVoucher = async (code) => {
    if (!code) {
      setError('Cannot delete voucher with no code');
      return;
    }
    try {
      const token = localStorage.getItem("token");
      await axios.delete(`http://localhost:7777/quizzes/vouchers/${selectedQuizId}/${code}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      // Re-fetch vouchers to ensure state is in sync
      const fetchResponse = await axios.get(`http://localhost:7777/quizzes/vouchers/${selectedQuizId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const fetchedVouchers = Array.isArray(fetchResponse.data)
        ? fetchResponse.data.map(v => ({
            ...v,
            valid: v.usageCount < v.usageLimit && new Date(v.expiresAt) > new Date(),
          }))
        : [];
      setVouchers(fetchedVouchers);
    } catch (err) {
      console.error('Error deleting voucher:', err);
      setError('Failed to delete voucher');
    }
  };

  return (
    <div className="container mx-auto p-6 px-4 sm:px-6 lg:px-8 max-w-screen-xl pt-24">
      <h1 className="text-3xl font-bold mb-8">Create Voucher</h1>

      {error && (
        <div className="mb-4 p-3 bg-red-500/20 text-red-500 rounded-lg">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Create Voucher Form */}
        <div className="lg:col-span-1">
          <div className="bg-space-800 rounded-xl p-6 card-glow">
            <h2 className="text-xl font-semibold mb-6">New Voucher</h2>

            {showSuccessMessage && (
              <div className="mb-4 p-3 bg-aurora-green/20 text-aurora-green rounded-lg flex items-center">
                <Check size={18} className="mr-2" />
                Voucher created successfully!
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="space-y-4 mb-6">
                {/* Quiz Selection */}
                <div>
                  <label htmlFor="quiz" className="block text-sm font-medium text-gray-300 mb-1">
                    Select Quiz
                  </label>
                  <select
                    id="quiz"
                    value={selectedQuizId}
                    onChange={(e) => setSelectedQuizId(e.target.value)}
                    className="block w-full p-3 bg-space-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cosmic-purple/50"
                  >
                    <option value="">Select a quiz</option>
                    {quizzes.map(quiz => (
                      <option key={quiz._id} value={quiz._id}>
                        {quiz.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="code" className="block text-sm font-medium text-gray-300 mb-1">
                    Voucher Code
                  </label>
                  <div className="flex">
                    <input
                      id="code"
                      type="text"
                      value={code}
                      onChange={(e) => setCode(e.target.value.toUpperCase())}
                      placeholder="Enter or generate code"
                      className="flex-grow p-3 bg-space-700 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-cosmic-purple/50"
                    />
                    <button
                      type="button"
                      onClick={generateRandomCode}
                      className="px-4 bg-space-700 hover:bg-space-600 rounded-r-lg border-l border-space-600"
                    >
                      Generate
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="expiresAt" className="block text-sm font-medium text-gray-300 mb-1">
                    Expiration Date
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Clock size={18} className="text-gray-500" />
                    </div>
                    <input
                      id="expiresAt"
                      type="date"
                      value={expiresAt}
                      onChange={(e) => setExpiresAt(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="block w-full pl-10 p-3 bg-space-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cosmic-purple/50"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="usageLimit" className="block text-sm font-medium text-gray-300 mb-1">
                    Usage Limit
                  </label>
                  <input
                    id="usageLimit"
                    type="number"
                    min="1"
                    max="1000"
                    value={usageLimit}
                    onChange={(e) => setUsageLimit(parseInt(e.target.value) || 1)}
                    className="block w-full p-3 bg-space-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cosmic-purple/50"
                  />
                  <p className="mt-1 text-xs text-gray-500">
                    Maximum number of students who can use this voucher
                  </p>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !code || !expiresAt || !selectedQuizId}
                className="w-full py-3 bg-gradient-to-r from-cosmic-purple to-stellar-blue rounded-lg text-white font-medium flex items-center justify-center btn-hover-effect disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Creating...
                  </>
                ) : (
                  <>
                    <Save size={18} className="mr-2" />
                    Create Voucher
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Voucher List */}
        <div className="lg:col-span-2">
          <div className="bg-space-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold">Vouchers for {quizzes.find(q => q._id === selectedQuizId)?.title || 'Selected Quiz'}</h2>
              <div className="text-sm text-gray-400 flex items-center">
                <BarChart2 size={16} className="mr-1" />
                Total: {vouchers.length}
              </div>
            </div>

            <div className="space-y-4">
              {vouchers.length > 0 ? (
                vouchers.map(voucher => (
                  <div
                    key={voucher._id || voucher.code}
                    className={`p-4 rounded-lg border ${
                      voucher.valid ? 'border-gray-700 bg-space-700/50' : 'border-gray-800 bg-space-700/30 opacity-70'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between">
                      <div className="mb-3 sm:mb-0">
                        <div className="flex items-center mb-2">
                          <span className="font-mono font-medium text-lg mr-2">{voucher.code}</span>
                          <button
                            onClick={() => copyToClipboard(voucher.code)}
                            className="p-1 rounded-md hover:bg-space-600 transition-colors"
                            title="Copy to clipboard"
                            disabled={!voucher.code}
                          >
                            {copiedCode === voucher.code ? (
                              <Check size={16} className="text-aurora-green" />
                            ) : (
                              <Copy size={16} className="text-gray-400" />
                            )}
                          </button>
                          {!voucher.valid && (
                            <span className="ml-2 px-2 py-0.5 text-xs bg-nebula-pink/20 text-nebula-pink rounded">
                              {new Date(voucher.expiresAt) < new Date() ? 'Expired' : 'Used up'}
                            </span>
                          )}
                        </div>
                        <div className="text-sm text-gray-400">
                          Expires: {new Date(voucher.expiresAt).toLocaleDateString()}
                        </div>
                      </div>

                      <div className="flex items-center">
                        <div className="mr-4">
                          <div className="text-sm text-gray-400 mb-1">Usage</div>
                          <div className="flex items-center">
                            <span className="font-medium">{voucher.usageCount}/{voucher.usageLimit}</span>
                            <div className="ml-2 w-24 h-2 bg-space-600 rounded-full overflow-hidden">
                              <div
                                className="h-full"
                                style={{
                                  width: `${(voucher.usageCount / voucher.usageLimit) * 100}%`,
                                  backgroundColor:
                                    voucher.usageCount === voucher.usageLimit ? '#FD3A69' :
                                    (voucher.usageCount / voucher.usageLimit) > 0.7 ? '#FFC107' : '#2FDD92',
                                }}
                              ></div>
                            </div>
                          </div>
                        </div>

                        <button
                          onClick={() => removeVoucher(voucher.code)}
                          className="p-2 text-gray-400 hover:text-nebula-pink rounded-md hover:bg-space-600"
                          title="Delete voucher"
                          disabled={!voucher.code}
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12 text-gray-400">
                  <p>No vouchers created yet for this quiz</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreateVoucher;