import { useState, useEffect, useContext } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, Shield, User, LogOut, Menu, X } from 'lucide-react';
import { AuthContext } from '../components/AuthContext'; // Or wherever your AuthContext is

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getNavLinks = () => {
    if (!user) return [];
    switch (user.role) {
      case 'admin':
        return [
          { to: '/admin-dashboard', text: 'Dashboard', icon: <Shield size={18} /> },
          { to: '/manage-users', text: 'Users', icon: <User size={18} /> },
          { to: '/manage-quizzes', text: 'Quizzes', icon: <BookOpen size={18} /> },
        ];
      case 'teacher':
        return [
          { to: '/teacher-dashboard', text: 'Dashboard', icon: <Shield size={18} /> },
          { to: '/vouchers', text: 'Create Voucher', icon: <BookOpen size={18} /> },
        ];
      case 'user':
        return [
          { to: '/student-dashboard', text: 'Dashboard', icon: <Shield size={18} /> },
        ];
      default:
        return [];
    }
  };

  const navLinks = getNavLinks();

  return (
    <nav
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        isScrolled ? 'bg-space-900/90 backdrop-blur-lg py-3 shadow-lg' : 'bg-transparent py-5'
      } border-b border-cosmic-purple`}
    >
      {/* Glowing Blobs */}
      <div className="absolute inset-0 overflow-hidden -z-10">
        <div className="absolute w-72 h-72 bg-cosmic-purple/20 rounded-full blur-3xl top-0 left-0 animate-pulse"></div>
        <div className="absolute w-72 h-72 bg-stellar-blue/20 rounded-full blur-3xl bottom-0 right-0 animate-pulse delay-1000"></div>
      </div>

      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="text-3xl font-extrabold bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent tracking-wide">
          Quizmify
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center space-x-8">
          {user &&
            navLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={`flex items-center space-x-1 text-lg font-medium transition-all ${
                  location.pathname === link.to ? 'text-cosmic-purple' : 'text-white hover:text-cosmic-purple'
                }`}
              >
                {link.icon}
                <span>{link.text}</span>
              </Link>
            ))}
          {user ? (
            <>
              <Link to="/profile" className="text-white text-lg font-semibold hover:text-cosmic-purple transition-all">
                <User size={18} className="inline" /> Profile
              </Link>
              <button
                onClick={handleLogout}
                className="text-white text-lg font-semibold hover:text-red-400 transition-all"
              >
                <LogOut size={18} className="inline" /> Logout
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="py-2 px-4 rounded-lg font-semibold bg-gradient-to-r from-cosmic-purple to-stellar-blue hover:shadow-glow text-white transition-all"
            >
              Login
            </Link>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden text-white">
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-4 px-6 space-y-4 bg-space-800/80 backdrop-blur-md py-4 rounded-b-xl">
         
          {user &&
            navLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className="flex items-center space-x-1 px-3 py-2 rounded-md transition-all hover:text-cosmic-purple text-gray-300"
                onClick={() => setMobileMenuOpen(false)}
              >
    {link.icon}
    <span>{link.text}</span>              </Link>
            ))}
          {user ? (
            <>
              <Link to="/profile" onClick={() => setMobileMenuOpen(false)}  className="flex items-center space-x-1 px-3 py-2 rounded-md transition-all hover:text-cosmic-purple text-gray-300"
              >
                                <User size={18} />

              Profile
              </Link>
              <button onClick={() => { handleLogout(); setMobileMenuOpen(false); }} className="flex items-center space-x-1 px-3 py-2 rounded-md transition-all hover:text-nebula-pink text-gray-300">
              <LogOut size={18}/> Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="block text-white text-lg" onClick={() => setMobileMenuOpen(false)}>
          Login
            </Link>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
