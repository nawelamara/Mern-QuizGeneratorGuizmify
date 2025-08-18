import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
  Trash2, Plus, Save, AlertTriangle, File, Clock, Layout, 
   X, ArrowLeft, CheckCircle, HelpCircle
} from 'lucide-react';
import { mockQuizzes } from '../../data/mockData';

const QuizBuilder = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({});
  
  // Quiz state
  const [quiz, setQuiz] = useState({
    id: '',
    title: '',
    description: '',
    timeLimit: 10,
    createdBy: '',
    questions: [],
    attempts: 0,
  });

  useEffect(() => {
    const fetchQuiz = async () => {
      setLoading(true);
      try {
        if (id) {
          // Mock API call to fetch quiz
          await new Promise(resolve => setTimeout(resolve, 1000));
          const existingQuiz = mockQuizzes.find(q => q.id === id);
          
          if (existingQuiz) {
            setQuiz(existingQuiz);
          } else {
            console.error('Quiz not found');
            navigate('/teacher/dashboard');
          }
        } else {
          // New quiz, initialize with a blank question
          setQuiz(prevQuiz => ({
            ...prevQuiz,
            id: `quiz-${Date.now()}`,
            questions: [{
              id: `q-${Date.now()}`,
              text: '',
              options: ['', ''],
              correctOptionIndex: 0
            }]
          }));
        }
      } catch (error) {
        console.error('Error fetching quiz:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchQuiz();
  }, [id, navigate]);

  const updateQuizField = (field, value) => {
    setQuiz(prevQuiz => ({
      ...prevQuiz,
      [field]: value
    }));
    
    // Clear error for this field
    if (errors[field]) {
      setErrors(prevErrors => {
        const newErrors = { ...prevErrors };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const updateQuestion = (questionId, field, value) => {
    setQuiz(prevQuiz => ({
      ...prevQuiz,
      questions: prevQuiz.questions.map(question => 
        question.id === questionId ? { ...question, [field]: value } : question
      )
    }));
    
    // Clear errors for this question
    if (errors[`question-${questionId}`]) {
      setErrors(prevErrors => {
        const newErrors = { ...prevErrors };
        delete newErrors[`question-${questionId}`];
        return newErrors;
      });
    }
  };

  const updateOptionText = (questionId, optionIndex, value) => {
    setQuiz(prevQuiz => ({
      ...prevQuiz,
      questions: prevQuiz.questions.map(question => {
        if (question.id === questionId) {
          const updatedOptions = [...question.options];
          updatedOptions[optionIndex] = value;
          return { ...question, options: updatedOptions };
        }
        return question;
      })
    }));
  };

  const addOption = (questionId) => {
    setQuiz(prevQuiz => ({
      ...prevQuiz,
      questions: prevQuiz.questions.map(question => {
        if (question.id === questionId) {
          return { ...question, options: [...question.options, ''] };
        }
        return question;
      })
    }));
  };

  const removeOption = (questionId, optionIndex) => {
    setQuiz(prevQuiz => ({
      ...prevQuiz,
      questions: prevQuiz.questions.map(question => {
        if (question.id === questionId) {
          const updatedOptions = question.options.filter((_, index) => index !== optionIndex);
          
          // Adjust correctOptionIndex if needed
          let correctIndex = question.correctOptionIndex;
          if (optionIndex === correctIndex) {
            correctIndex = 0;
          } else if (optionIndex < correctIndex) {
            correctIndex--;
          }
          
          return { 
            ...question, 
            options: updatedOptions,
            correctOptionIndex: correctIndex
          };
        }
        return question;
      })
    }));
  };

  const addQuestion = () => {
    setQuiz(prevQuiz => ({
      ...prevQuiz,
      questions: [
        ...prevQuiz.questions,
        {
          id: `q-${Date.now()}`,
          text: '',
          options: ['', ''],
          correctOptionIndex: 0
        }
      ]
    }));
  };

  const removeQuestion = (questionId) => {
    // Don't remove if it's the only question
    if (quiz.questions.length <= 1) {
      return;
    }
    
    setQuiz(prevQuiz => ({
      ...prevQuiz,
      questions: prevQuiz.questions.filter(question => question.id !== questionId)
    }));
  };

  const validateQuiz = () => {
    const newErrors = {};
    
    // Validate quiz title and description
    if (!quiz.title.trim()) {
      newErrors.title = 'Quiz title is required';
    }
    
    if (!quiz.description.trim()) {
      newErrors.description = 'Quiz description is required';
    }
    
    // Validate all questions
    quiz.questions.forEach((question, qIndex) => {
      if (!question.text.trim()) {
        newErrors[`question-${question.id}`] = 'Question text is required';
      }
      
      // Check if all options have text
      const emptyOptionIndex = question.options.findIndex(option => !option.trim());
      if (emptyOptionIndex !== -1) {
        newErrors[`question-${question.id}-option-${emptyOptionIndex}`] = 'Option text is required';
      }
      
      // Check if there are at least 2 options
      if (question.options.length < 2) {
        newErrors[`question-${question.id}-options`] = 'At least 2 options are required';
      }
    });
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const saveQuiz = async () => {
    if (!validateQuiz()) {
      // Scroll to first error
      const firstErrorId = Object.keys(errors)[0];
      const element = document.getElementById(firstErrorId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }
    
    setSaving(true);
    
    try {
      // Mock API call to save quiz
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Show success message
      alert('Quiz saved successfully!');
      
      // Navigate back to dashboard
      navigate('/teacher/dashboard');
    } catch (error) {
      console.error('Error saving quiz:', error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto flex items-center justify-center min-h-[70vh]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-cosmic-purple border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-xl text-gray-300">Loading quiz builder...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto">
      <div className="mb-6 flex items-center">
        <button 
          onClick={() => navigate('/teacher/dashboard')}
          className="mr-4 p-2 rounded-lg hover:bg-space-800 transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-3xl font-bold">{id ? 'Edit Quiz' : 'Create New Quiz'}</h1>
      </div>
      
      {/* Quiz Details Section */}
      <div className="bg-space-800 rounded-xl p-6 mb-8">
        <div className="flex items-center mb-4">
          <File size={20} className="mr-2 text-cosmic-purple" />
          <h2 className="text-xl font-semibold">Quiz Details</h2>
        </div>
        
        <div className="space-y-4">
          <div>
            <label htmlFor="quiz-title" className="block text-sm font-medium text-gray-300 mb-1">
              Quiz Title
            </label>
            <input
              id="title"
              type="text"
              value={quiz.title}
              onChange={(e) => updateQuizField('title', e.target.value)}
              placeholder="Enter quiz title"
              className={`w-full p-3 bg-space-700 rounded-lg focus:outline-none focus:ring-2 ${
                errors.title ? 'border border-nebula-pink focus:ring-nebula-pink/50' : 'focus:ring-cosmic-purple/50'
              }`}
            />
            {errors.title && (
              <p className="mt-1 text-sm text-nebula-pink">{errors.title}</p>
            )}
          </div>
          
          <div>
            <label htmlFor="quiz-description" className="block text-sm font-medium text-gray-300 mb-1">
              Description
            </label>
            <textarea
              id="description"
              value={quiz.description}
              onChange={(e) => updateQuizField('description', e.target.value)}
              placeholder="Enter quiz description"
              rows={3}
              className={`w-full p-3 bg-space-700 rounded-lg focus:outline-none focus:ring-2 ${
                errors.description ? 'border border-nebula-pink focus:ring-nebula-pink/50' : 'focus:ring-cosmic-purple/50'
              }`}
            />
            {errors.description && (
              <p className="mt-1 text-sm text-nebula-pink">{errors.description}</p>
            )}
          </div>
          
          <div>
            <label htmlFor="quiz-time-limit" className="block text-sm font-medium text-gray-300 mb-1">
              Time Limit (minutes)
            </label>
            <div className="flex items-center">
              <Clock size={20} className="mr-2 text-gray-400" />
              <input
                id="timeLimit"
                type="number"
                min="1"
                max="120"
                value={quiz.timeLimit}
                onChange={(e) => updateQuizField('timeLimit', parseInt(e.target.value) || 10)}
                className="w-24 p-3 bg-space-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cosmic-purple/50"
              />
            </div>
          </div>
        </div>
      </div>
      
      {/* Questions Section */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold mb-4 flex items-center">
          <Layout size={20} className="mr-2 text-cosmic-purple" />
          Questions
        </h2>
        
        <div className="space-y-6">
          {quiz.questions.map((question, questionIndex) => (
            <div 
              key={question.id}
              id={`question-${question.id}`}
              className={`bg-space-800 rounded-xl p-6 transition-all ${
                errors[`question-${question.id}`] ? 'border border-nebula-pink' : ''
              }`}
            >
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center">
                  <div className="w-8 h-8 bg-cosmic-purple/20 rounded-full flex items-center justify-center mr-3">
                    <span className="font-semibold text-cosmic-purple">{questionIndex + 1}</span>
                  </div>
                  <h3 className="font-semibold">Question</h3>
                </div>
                
                <button 
                  onClick={() => removeQuestion(question.id)}
                  disabled={quiz.questions.length <= 1}
                  className="p-2 text-gray-400 hover:text-nebula-pink rounded disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Remove question"
                >
                  <Trash2 size={18} />
                </button>
              </div>
              
              <div className="mb-4">
                <input
                  type="text"
                  value={question.text}
                  onChange={(e) => updateQuestion(question.id, 'text', e.target.value)}
                  placeholder="Enter your question"
                  className={`w-full p-3 bg-space-700 rounded-lg focus:outline-none focus:ring-2 ${
                    errors[`question-${question.id}`] ? 'border border-nebula-pink focus:ring-nebula-pink/50' : 'focus:ring-cosmic-purple/50'
                  }`}
                />
                {errors[`question-${question.id}`] && (
                  <p className="mt-1 text-sm text-nebula-pink">{errors[`question-${question.id}`]}</p>
                )}
              </div>
              
              <div className="space-y-3 mb-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-medium text-gray-300">Answer Options</h4>
                  
                  <div className="flex text-sm text-gray-400 items-center">
                    <HelpCircle size={14} className="mr-1" />
                    <span>Select the correct answer</span>
                  </div>
                </div>
                
                {errors[`question-${question.id}-options`] && (
                  <div className="bg-nebula-pink/10 p-2 rounded-lg flex items-center mt-2">
                    <AlertTriangle size={16} className="text-nebula-pink mr-2" />
                    <p className="text-sm text-nebula-pink">{errors[`question-${question.id}-options`]}</p>
                  </div>
                )}
                
                {question.options.map((option, optionIndex) => (
                  <div 
                    key={optionIndex}
                    className="flex items-center"
                  >
                    <div className="flex-shrink-0 mr-3">
                      <button
                        type="button"
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                          question.correctOptionIndex === optionIndex 
                            ? 'border-cosmic-purple bg-cosmic-purple/20' 
                            : 'border-gray-600'
                        }`}
                        onClick={() => updateQuestion(question.id, 'correctOptionIndex', optionIndex)}
                      >
                        {question.correctOptionIndex === optionIndex && (
                          <CheckCircle size={14} className="text-cosmic-purple" />
                        )}
                      </button>
                    </div>
                    
                    <input
                      type="text"
                      value={option}
                      onChange={(e) => updateOptionText(question.id, optionIndex, e.target.value)}
                      placeholder={`Option ${optionIndex + 1}`}
                      className={`flex-grow p-2 bg-space-700 rounded-lg focus:outline-none focus:ring-2 ${
                        errors[`question-${question.id}-option-${optionIndex}`] 
                          ? 'border border-nebula-pink focus:ring-nebula-pink/50' 
                          : 'focus:ring-cosmic-purple/50'
                      }`}
                    />
                    
                    <button
                      type="button"
                      onClick={() => removeOption(question.id, optionIndex)}
                      disabled={question.options.length <= 2}
                      className="ml-2 p-2 text-gray-400 hover:text-nebula-pink rounded disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Remove option"
                    >
                      <X size={18} />
                    </button>
                  </div>
                ))}
              </div>
              
              <button
                type="button"
                onClick={() => addOption(question.id)}
                className="text-sm flex items-center text-cosmic-purple hover:text-purple-400"
              >
                <Plus size={16} className="mr-1" />
                Add Option
              </button>
            </div>
          ))}
        </div>
        
        <button
          type="button"
          onClick={addQuestion}
          className="mt-4 w-full py-3 bg-space-800 hover:bg-space-700 rounded-lg flex items-center justify-center text-gray-300 hover:text-white transition-colors"
        >
          <Plus size={18} className="mr-2" />
          Add Question
        </button>
      </div>
      
      {/* Action Buttons */}
      <div className="flex justify-between items-center mb-8">
        <button
          type="button"
          onClick={() => navigate('/teacher/dashboard')}
          className="px-5 py-3 bg-space-800 hover:bg-space-700 rounded-lg text-gray-300"
        >
          Cancel
        </button>
        
        <button
          type="button"
          onClick={saveQuiz}
          disabled={saving}
          className="px-5 py-3 bg-gradient-to-r from-cosmic-purple to-stellar-blue rounded-lg text-white font-medium flex items-center btn-hover-effect disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {saving ? (
            <>
              <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
              Saving...
            </>
          ) : (
            <>
              <Save size={18} className="mr-2" />
              Save Quiz
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default QuizBuilder;