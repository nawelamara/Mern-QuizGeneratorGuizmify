/* eslint-disable no-unused-vars */
import React from "react";
import { useNavigate } from "react-router-dom";

function Home() {
  const navigate = useNavigate();

  return (
    <div className="relative bg-[#1a1a2e] flex flex-col min-h-screen bg-gradient-to-br from-black via-gray-900 to-purple-900 text-white overflow-hidden">
      {/* Background animation */}
      
      {/* Main Content */}
      <main className="relative z-10 flex flex-col flex-grow items-center justify-center space-y-6">
        <h2 className="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500 animate-pulse text-center px-4">
          “Knowledge is power.”
        </h2>  
        <button onClick={() => navigate("/login")} 
        className="px-6 py-3 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg text-lg shadow-lg transition-all hover:scale-105">
      Start Quiz</button>
      </main>
    </div>
  );
}

export default Home;
