import { useState, useEffect, useContext, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../components/AuthContext';
import { 
  BarChart2, Users, FileText, BookOpen, TrendingUp, 
  TrendingDown, Grid, ArrowUpRight, ArrowDownRight
} from 'lucide-react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);
import axios from 'axios';

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalQuizzes: 0,
    totalUsers: 0,
    activeUsers: 0,
    totalAttempts: 0,
    completionRate: 0,
    averageScore: 0,
  });

  useEffect(() => {
    console.log('useEffect triggered');
    const fetchStats = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        console.log('Fetching stats with token:', token);
        const [adminStatsResponse, quizStatsResponse] = await Promise.all([
          axios.get('https://mern-quizgeneratorguizmify.onrender.com/quizzes/admin/stats', {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get('https://mern-quizgeneratorguizmify.onrender.com/quizzes/stats', {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);

        console.log('Admin Stats Response:', adminStatsResponse.data);
        console.log('Quiz Stats Response:', quizStatsResponse.data);

        const adminStats = adminStatsResponse.data;
        const quizStats = quizStatsResponse.data;

        setStats({
          totalQuizzes: adminStats.totalQuizzes || 0,
          totalUsers: adminStats.totalUsers || 0,
          activeUsers: adminStats.activeUsers || 0,
          totalAttempts: quizStats.totalAttempts || 0,
          completionRate: quizStats.completionRate || 0,
          averageScore: quizStats.averageScore || 0,
        });
      } catch (error) {
        console.error('Error fetching stats:', error.response ? error.response.data : error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const weeklyUsers = [42, 56, 67, 42, 89, 74, 72];
  const weeklyCompletions = [38, 49, 53, 37, 76, 65, 61];

  const chartOptions = {
    maintainAspectRatio: false,
    responsive: true,
    animation: false, // Disable animations to prevent visual "upgrading"
    plugins: {
      legend: { position: 'top' },
      tooltip: { enabled: true },
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100, // Adjust based on your data range
      },
    },
  };

  const userActivityData = useMemo(() => ({
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Weekly Users',
        data: weeklyUsers,
        backgroundColor: 'rgba(107, 70, 193, 0.5)',
        borderColor: 'rgba(107, 70, 193, 1)',
        borderWidth: 1,
      },
    ],
  }), [weeklyUsers]);

  const completionData = useMemo(() => ({
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [
      {
        label: 'Quiz Completions',
        data: weeklyCompletions,
        backgroundColor: 'rgba(66, 153, 225, 0.5)',
        borderColor: 'rgba(66, 153, 225, 1)',
        borderWidth: 1,
      },
    ],
  }), [weeklyCompletions]);

  console.log('Component rendered');

  return (
    <div className="container mx-auto p-6 px-4 sm:px-6 lg:px-8 max-w-screen-xl pt-24">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-gray-400">Welcome back, {user?.name}</p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8 animate-pulse">
          {[...Array(6)].map((_, index) => (
            <div key={index} className="bg-space-800 rounded-xl h-32 p-6"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <div className="bg-space-800 rounded-xl p-6 card-glow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-gray-400 mb-1">Total Quizzes</p>
                <h3 className="text-3xl font-bold">{stats.totalQuizzes}</h3>
                <div className="mt-2 flex items-center text-aurora-green text-sm">
                  <TrendingUp size={14} className="mr-1" />
                  <span>+12% from last month</span>
                </div>
              </div>
              <div className="p-3 bg-cosmic-purple/20 rounded-lg">
                <BookOpen size={24} className="text-cosmic-purple" />
              </div>
            </div>
          </div>

          <div className="bg-space-800 rounded-xl p-6 card-glow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-gray-400 mb-1">Total Users</p>
                <h3 className="text-3xl font-bold">{stats.totalUsers}</h3>
                <div className="mt-2 flex items-center text-aurora-green text-sm">
                  <TrendingUp size={14} className="mr-1" />
                  <span>+23% from last month</span>
                </div>
              </div>
              <div className="p-3 bg-stellar-blue/20 rounded-lg">
                <Users size={24} className="text-stellar-blue" />
              </div>
            </div>
          </div>

          <div className="bg-space-800 rounded-xl p-6 card-glow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-gray-400 mb-1">Active Users</p>
                <h3 className="text-3xl font-bold">{stats.activeUsers}</h3>
                <div className="mt-2 flex items-center text-aurora-green text-sm">
                  <TrendingUp size={14} className="mr-1" />
                  <span>+7% from last week</span>
                </div>
              </div>
              <div className="p-3 bg-nebula-pink/20 rounded-lg">
                <Users size={24} className="text-nebula-pink" />
              </div>
            </div>
          </div>

          <div className="bg-space-800 rounded-xl p-6 card-glow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-gray-400 mb-1">Total Attempts</p>
                <h3 className="text-3xl font-bold">{stats.totalAttempts}</h3>
                <div className="mt-2 flex items-center text-aurora-green text-sm">
                  <TrendingUp size={14} className="mr-1" />
                  <span>+18% from last month</span>
                </div>
              </div>
              <div className="p-3 bg-aurora-green/20 rounded-lg">
                <FileText size={24} className="text-aurora-green" />
              </div>
            </div>
          </div>

          <div className="bg-space-800 rounded-xl p-6 card-glow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-gray-400 mb-1">Completion Rate</p>
                <h3 className="text-3xl font-bold">{stats.completionRate}%</h3>
                <div className="mt-2 flex items-center text-nebula-pink text-sm">
                  <TrendingDown size={14} className="mr-1" />
                  <span>-2% from last week</span>
                </div>
              </div>
              <div className="p-3 bg-stellar-blue/20 rounded-lg">
                <BarChart2 size={24} className="text-stellar-blue" />
              </div>
            </div>
          </div>

          <div className="bg-space-800 rounded-xl p-6 card-glow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-gray-400 mb-1">Average Score</p>
                <h3 className="text-3xl font-bold">{stats.averageScore}%</h3>
                <div className="mt-2 flex items-center text-aurora-green text-sm">
                  <TrendingUp size={14} className="mr-1" />
                  <span>+5% from last month</span>
                </div>
              </div>
              <div className="p-3 bg-cosmic-purple/20 rounded-lg">
                <Grid size={24} className="text-cosmic-purple" />
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div className="bg-space-800 rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4">Weekly User Activity</h3>
          <div style={{ height: '256px', position: 'relative' }}>
            <Bar data={userActivityData} options={chartOptions} />
          </div>
          <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-700">
            <div className="text-sm text-gray-400">
              <span className="text-white font-medium">{weeklyUsers.reduce((a, b) => a + b, 0)}</span> total weekly users
            </div>
            <div className="flex items-center text-aurora-green text-sm">
              <ArrowUpRight size={14} className="mr-1" />
              <span>15% increase</span>
            </div>
          </div>
        </div>
        <div className="bg-space-800 rounded-xl p-6">
          <h3 className="text-lg font-semibold mb-4">Quiz Completion Rates</h3>
          <div style={{ height: '256px', position: 'relative' }}>
            <Bar data={completionData} options={chartOptions} />
          </div>
          <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-700">
            <div className="text-sm text-gray-400">
              <span className="text-white font-medium">{Math.round((weeklyCompletions.reduce((a, b) => a + b, 0) / weeklyUsers.reduce((a, b) => a + b, 0)) * 100)}%</span> completion rate
            </div>
            <div className="flex items-center text-nebula-pink text-sm">
              <ArrowDownRight size={14} className="mr-1" />
              <span>3% decrease</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-space-800 rounded-xl p-6 mb-8">
        <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <Link 
            to="/manage-users"
            className="p-4 bg-space-700 rounded-lg hover:bg-space-600 transition-colors flex items-center"
          >
            <div className="p-3 bg-cosmic-purple/20 rounded-lg mr-3">
              <Users size={20} className="text-cosmic-purple" />
            </div>
            <div>
              <h4 className="font-medium">Manage Users</h4>
              <p className="text-sm text-gray-400">Add, edit, or remove users</p>
            </div>
          </Link>

          <Link 
            to="/manage-quizzes"
            className="p-4 bg-space-700 rounded-lg hover:bg-space-600 transition-colors flex items-center"
          >
            <div className="p-3 bg-stellar-blue/20 rounded-lg mr-3">
              <BookOpen size={20} className="text-stellar-blue" />
            </div>
            <div>
              <h4 className="font-medium">Manage Quizzes</h4>
              <p className="text-sm text-gray-400">Review and moderate quizzes</p>
            </div>
          </Link>

          <div className="p-4 bg-space-700 rounded-lg hover:bg-space-600 transition-colors flex items-center cursor-pointer">
            <div className="p-3 bg-nebula-pink/20 rounded-lg mr-3">
              <BarChart2 size={20} className="text-nebula-pink" />
            </div>
            <div>
              <h4 className="font-medium">View Reports</h4>
              <p className="text-sm text-gray-400">Analyze detailed statistics</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
