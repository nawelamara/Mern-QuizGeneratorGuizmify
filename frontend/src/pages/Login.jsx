/* eslint-disable no-unused-vars */
import { useState, useContext } from "react";
import { AuthContext } from "../components/AuthContext";
import { useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { Mail, Lock, AlertCircle } from "lucide-react";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch("https://mern-quizgeneratorguizmify.onrender.com/users/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) throw new Error(data.message || "Login failed");

      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.role);


      login(data.token, data.role);

      setTimeout(() => {
        if (data.role === "admin") {
          window.location.href = "/admin-dashboard";
        } else if (data.role === "teacher") {
          window.location.href = "/teacher-dashboard";
        } else {
          window.location.href = "/student-dashboard";
        }
      }, 100);
      
      
    } catch (err) {
      setError(err.message);
    }
  };

  return (
<div className="min-h-screen pt-20 flex items-center justify-center space-bg">
<div className="absolute inset-0 overflow-hidden">
      <div className="absolute w-96 h-96 bg-cosmic-purple/20 rounded-full blur-3xl top-10 -left-20 animate-pulse"></div>
      <div className="absolute w-96 h-96 bg-stellar-blue/20 rounded-full blur-3xl bottom-10 -right-20 animate-pulse" style={{ animationDelay: '1s' }}></div>
    </div>
    <div className="w-full max-w-md p-8 space-y-8 bg-space-800/60 backdrop-blur-xl rounded-2xl shadow-xl card-glow">
        <div className="text-center">
          <div className="mx-auto w-16 h-16 relative mb-4">
            <div className="absolute inset-0 bg-gradient-to-r from-cosmic-purple to-stellar-blue rounded-xl opacity-80 pulse"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-3xl font-bold text-white">Q
                </div>
            </div>
              </div>
              <h2 className="mt-6 text-3xl font-bold text-white">Welcome to Quizmify</h2>
          <p className="mt-2 text-gray-400">Sign in to continue to your account</p>
        </div>
        <form onSubmit={handleLogin} className="mt-8 space-y-6">
          {error && (
            <div className="bg-red-500/20 p-3 rounded-lg flex items-start">
              <AlertCircle className="text-red-500 mr-2 flex-shrink-0 mt-0.5" size={18} />
              <span className="text-red-200 text-sm">{error}</span>
            </div>
          )}

          {/* Email */}
          <div>
          <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" size={18} />
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="block w-full pl-10 pr-3 py-3 border border-gray-700 rounded-lg bg-space-700 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cosmic-purple focus:border-transparent transition-all"    
                placeholder="you@example.com"
                required
              />
            </div>
            <p className="mt-1 text-xs text-gray-500">
              Hint: use teacher:Nawel@example.com, Student :Nawell@example.com, or admin: amaranawel662@gmail.com
            </p>
          </div>

          {/* Password */}
          <div>
  <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-1">
    Password
  </label>
  <div className="relative">
    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
    <input
      type={showPassword ? "text" : "password"}
      id="password"
      value={password}
      onChange={(e) => setPassword(e.target.value)}
      className="block w-full h-12 pl-10 pr-10 border border-gray-700 rounded-lg bg-space-700 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-cosmic-purple focus:border-transparent transition-all leading-tight"
      placeholder="••••••••"
      required
    />
    <button
      type="button"
      onClick={() => setShowPassword(!showPassword)}
      className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-400"
    >
      {showPassword ? <FaEyeSlash size={18} /> : <FaEye size={18} />}
    </button>
  </div>
  <p className="mt-1 text-xs text-gray-500"></p>
</div>

          <button
            type="submit"
            className="group relative w-full flex justify-center py-3 px-4 border border-transparent rounded-lg text-white font-medium 
            bg-gradient-to-r from-cosmic-purple to-stellar-blue hover:shadow-glow focus:outline-none focus:ring-2 focus:ring-offset-2 
            focus:ring-cosmic-purple transition-all btn-hover-effect disabled:opacity-70 disabled:cursor-not-allowed"
        >          
            Login
          </button>
        </form>

        <p className="mt-6 text-sm text-center text-gray-400">
          Forgot your password?{" "}
          <button onClick={() => alert("Verification code sent! 📧")} className="text-purple-400 font-bold hover:drop-shadow-glow">
            Resend Code
          </button>
        </p>
      </div>
    </div>
  );
};

export default Login;
