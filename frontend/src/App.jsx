/* eslint-disable no-unused-vars */
import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import { AuthProvider } from "./components/AuthContext";
import Navbar from "./components/Navbar";
import QuizBuild from "./pages/Teacher/QuizBuild"; // Admin Dashboard
import QuizzesArea from "./pages/Teacher/QuizzesArea"; // Admin Dashboard
import QuizStart from "./pages/Student/QuizStart"; // User Dashboard
import EditQuiz from "./pages/Teacher/EditQuiz";
import AdminDashboard from "./pages/Admin/AdminDashboard"; // Admin Dashboard
import QuizPlay from "./pages/Student/QuizPlay"; // User Dashboard
import UserProfile from "./components/UserProfile"; // User Dashboard
import "./App.css"; 
import ManageQuizzes from "./pages/Admin/ManageQuizzes"; // Admin Dashboard
import ManageUsers from "./pages/Admin/ManageUsers";
import StudentDashboard from "./pages/Student/StudentDashboard"; // User Dashboard
import TakeQuiz from "./pages/Student/TakeQuiz";
import TeacherDashboard from "./pages/Teacher/TeacherDashboard"; // Teacher Dashboard
import CreateVoucher from "./pages/Teacher/CreateVoucher";


const getUserRole = () => localStorage.getItem("role");

const App = () => {
  const isAuthenticated = () => !!localStorage.getItem("token");
  const role = getUserRole();

  return (
    <AuthProvider>
      {/* Use flex-col to stack items vertically, with 'flex-grow' on Routes */}
      <div className="min-h-screen flex flex-col bg-gray-900 text-white">
        <Navbar />
        <div className="flex-grow"> {/* This will push the footer to the bottom */}
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
=            <Route path="/quiz-build" element={<QuizBuild />} />
            <Route path="/edit-quiz/:id" element={<EditQuiz />} />
            <Route path="/quiz/:id" element={<QuizPlay />} />
           <Route path="/take-quiz/:id" element={<TakeQuiz />} />
            <Route path="/profile" element={<UserProfile />} />
<Route path="/manage-quizzes" element={<ManageQuizzes />} />
<Route path="/manage-users" element={<ManageUsers />} />
      <Route path="/quizzes" element={<QuizStart />} />
      <Route path="/vouchers" element={<CreateVoucher />} />
            {/* Protect routes based on user role */}
            <Route
              path="/teacher-dashboard"
              element={isAuthenticated() && role === "teacher" ? <TeacherDashboard /> : <Navigate to="/login" />}
            />
            <Route
              path="/student-dashboard"
              element={isAuthenticated() && role === "user" ? <StudentDashboard /> : <Navigate to="/login" />}
            />
             <Route
              path="/admin-dashboard"
              element={isAuthenticated() && role === "admin" ? <AdminDashboard /> : <Navigate to="/login" />}
            />
          </Routes>
        </div>
      </div>
    </AuthProvider>
  );
};


export default App;
