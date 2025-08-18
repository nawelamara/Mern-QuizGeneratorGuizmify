import { useState ,useContext } from 'react';
import { AuthContext } from './AuthContext';
import {
  User, Mail, Book, GraduationCap,
  Shield, Calendar, Award, Save, Edit2
} from 'lucide-react';


const UserProfile = () => {
  const { user } = useContext(AuthContext);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [userData, setUserData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    bio: 'Quiz enthusiast and lifelong learner'
  });

  const getRoleIcon = () => {
    switch (user?.role) {
      case 'admin':
        return <Shield size={18} className="text-nebula-pink" />;
      case 'teacher':
        return <GraduationCap size={18} className="text-cosmic-purple" />;
      case 'student':
        return <Book size={18} className="text-stellar-blue" />;
      default:
        return <User size={18} className="text-gray-400" />;
    }
  };

  const getRoleBadgeClass = () => {
    switch (user?.role) {
      case 'admin':
        return 'bg-nebula-pink/20 text-nebula-pink';
      case 'teacher':
        return 'bg-cosmic-purple/20 text-cosmic-purple';
      case 'student':
        return 'bg-stellar-blue/20 text-stellar-blue';
      default:
        return 'bg-gray-700 text-gray-400';
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUserData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      setIsEditing(false);
    } catch (error) {
      console.error('Error saving profile:', error);
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  return (
<div className="container mx-auto p-6 px-4 sm:px-6 lg:px-8 max-w-screen-xl pt-24">
<div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">User Profile</h1>
        <p className="text-gray-400">View and manage your personal information</p>
      </div>

      <div className="bg-space-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="relative">
          <div className="h-48 bg-gradient-to-r from-cosmic-purple/30 to-stellar-blue/30 relative overflow-hidden">
            <div className="absolute inset-0 opacity-20">
              <div className="absolute w-40 h-40 bg-cosmic-purple rounded-full blur-3xl -top-10 -left-10"></div>
              <div className="absolute w-40 h-40 bg-stellar-blue rounded-full blur-3xl top-20 right-40"></div>
              <div className="absolute w-40 h-40 bg-nebula-pink rounded-full blur-3xl -bottom-10 -right-10"></div>
            </div>
          </div>

          <div className="absolute -bottom-16 left-8 w-32 h-32 rounded-full border-4 border-space-800 overflow-hidden">
        <img
  src={user?.avatar || '/default-avatar.png'} // Fallback if avatar is missing
  alt={user?.name || 'User Avatar'}
  className="w-full h-full object-cover"
/>

          </div>

          <div className="absolute top-4 right-4">
            <button
              onClick={() => setIsEditing(!isEditing)}
              className={`p-2 rounded-full ${
                isEditing
                  ? 'bg-nebula-pink/20 text-nebula-pink'
                  : 'bg-space-800/50 text-white hover:bg-space-800/70'
              }`}
            >
              <Edit2 size={20} />
            </button>
          </div>
        </div>

        <div className="pt-20 px-8 pb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
            <div>
              <div className="flex items-center mb-2">
                <h2 className="text-2xl font-bold mr-3">{userData.name}</h2>
                <span className={`px-3 py-1 rounded-full text-sm font-medium flex items-center ${getRoleBadgeClass()}`}>
                  {getRoleIcon()}
                  <span className="ml-1 capitalize">{user.role}</span>
                </span>
              </div>

              <div className="flex items-center text-gray-400">
                <Mail size={16} className="mr-2" />
                <span>{userData.email}</span>
              </div>
            </div>

            {isEditing && (
              <button
                onClick={handleSave}
                disabled={saving}
                className="mt-4 md:mt-0 px-4 py-2 bg-gradient-to-r from-cosmic-purple to-stellar-blue rounded-lg text-white font-medium inline-flex items-center disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {saving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={16} className="mr-2" />
                    Save Changes
                  </>
                )}
              </button>
            )}
          </div>

          <div className="mb-8">
            <h3 className="text-lg font-semibold mb-3">About</h3>
            {isEditing ? (
              <textarea
                name="bio"
                value={userData.bio}
                onChange={handleChange}
                className="w-full p-3 bg-space-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-cosmic-purple/50"
                rows={4}
              />
            ) : (
              <p className="text-gray-300">{userData.bio}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-space-700 rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium">Joined Date</h4>
                <Calendar size={18} className="text-stellar-blue" />
              </div>
              <p className="text-2xl font-bold">Dec 15, 2024</p>
            </div>

            <div className="bg-space-700 rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium">Quizzes Taken</h4>
                <Book size={18} className="text-cosmic-purple" />
              </div>
              <p className="text-2xl font-bold">28</p>
            </div>

            <div className="bg-space-700 rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium">Average Score</h4>
                <Award size={18} className="text-nebula-pink" />
              </div>
              <p className="text-2xl font-bold">86%</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
