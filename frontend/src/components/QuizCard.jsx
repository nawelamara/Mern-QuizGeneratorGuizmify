import { Clock, Users, Award, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import PropTypes from 'prop-types';

const QuizCard = ({ quiz, role, isSelected, onSelect, onStartQuiz }) => {
  const getActionLink = () => {
    if (role === 'user') return `/take-quiz/${quiz._id}`;
    if (role === 'teacher') return `/quiz-details/${quiz._id}`; // Changed to details view
    if (role === 'admin') return `/admin/manage-quizzes`;
    return '#';
  };

  const getActionText = () => {
    if (role === 'user') return 'Take Quiz';
    if (role === 'teacher') return 'View Details'; // Changed to "View Details"
    if (role === 'admin') return 'Manage Quiz';
    return 'View Quiz';
  };

  const handleClick = (e) => {
    if (role === 'user' && onStartQuiz) {
      e.preventDefault();
      onStartQuiz(quiz._id);
    }
  };

  return (
    <div
      className={`bg-space-800 rounded-xl overflow-hidden card-glow transition-all duration-300 hover:translate-y-[-5px] cursor-pointer ${
        role === 'teacher' && isSelected ? 'border-2 border-cosmic-purple' : ''
      }`}
      onClick={handleClick}
    >
      <div className="h-40 bg-gradient-to-r from-cosmic-purple/30 to-stellar-blue/30 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute w-20 h-20 bg-cosmic-purple rounded-full blur-3xl -top-5 -left-5"></div>
          <div className="absolute w-20 h-20 bg-stellar-blue rounded-full blur-3xl top-20 left-20"></div>
          <div className="absolute w-20 h-20 bg-nebula-pink rounded-full blur-3xl -bottom-5 -right-5"></div>
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <h3 className="text-2xl font-bold text-white px-4 text-center">{quiz.title}</h3>
        </div>
        {role === 'teacher' && (
          <div className="absolute top-4 left-4">
            <input
              type="checkbox"
              checked={isSelected || false}
              onChange={() => onSelect && onSelect(quiz._id)}
              className="h-5 w-5 accent-cosmic-purple cursor-pointer"
            />
          </div>
        )}
      </div>

      <div className="p-5">
        <p className="text-gray-300 mb-4 line-clamp-2">{quiz.description}</p>

        <div className="grid grid-cols-2 gap-3 mb-5">
          <div className="flex items-center text-gray-400">
            <Clock size={16} className="mr-2 text-stellar-blue" />
            <span>{quiz.timeLimit} mins</span>
          </div>
          <div className="flex items-center text-gray-400">
            <Users size={16} className="mr-2 text-nebula-pink" />
            <span>{quiz.attempts || 0} attempts</span>
          </div>
          <div className="flex items-center text-gray-400">
            <Award size={16} className="mr-2 text-aurora-green" />
            <span>{quiz.questions.length} questions</span>
          </div>
          {role === 'user' && quiz.createdBy && quiz.createdBy.name && (
            <div className="flex items-center text-gray-400">
              <Users size={16} className="mr-2 text-aurora-green" />
              <span>Created by {quiz.createdBy.name}</span>
            </div>
          )}
        </div>

        <Link
          to={getActionLink()}
          onClick={(e) => {
            if (role === 'user') {
              e.preventDefault();
              onStartQuiz?.(quiz._id);
            }
          }}
          className="block w-full py-2.5 px-4 bg-gradient-to-r from-cosmic-purple to-stellar-blue rounded-lg text-white font-medium text-center transition-all hover:shadow-glow btn-hover-effect group"
        >
          <span className="flex items-center justify-center">
            {getActionText()}
            <ArrowRight size={16} className="ml-2 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>
      </div>
    </div>
  );
};

QuizCard.propTypes = {
  quiz: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    description: PropTypes.string.isRequired,
    timeLimit: PropTypes.number.isRequired,
    attempts: PropTypes.number,
    questions: PropTypes.arrayOf(
      PropTypes.shape({
        question: PropTypes.string.isRequired,
        choices: PropTypes.arrayOf(PropTypes.string).isRequired,
        correctAnswer: PropTypes.arrayOf(PropTypes.string).isRequired,
      })
    ).isRequired,
    createdBy: PropTypes.shape({
      name: PropTypes.string, // Added to handle populated name
    }), // Optional, since it’s populated
  }).isRequired,
  role: PropTypes.oneOf(['user', 'teacher', 'admin']).isRequired,
  isSelected: PropTypes.bool,
  onSelect: PropTypes.func,
  onStartQuiz: PropTypes.func,
};

export default QuizCard;