/* eslint-disable react-refresh/only-export-components */
/* eslint-disable react/prop-types */
/* eslint-disable no-unused-vars */
import React, { createContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom"; // Import navigation
import jwt_decode from 'jwt-decode';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const navigate = useNavigate(); // Use navigate to trigger redirection

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    
  
    if (token) {
      const decodedToken = jwt_decode(token);
  
      if (decodedToken && decodedToken._id && decodedToken.name && decodedToken.email) {
        setUser({
          token,
          role,
          _id: decodedToken._id, // ✅ Include _id
          name: decodedToken.name,
          email: decodedToken.email
        });
      } else {
        console.error("Decoded token is missing _id, name, or email");
      }
    }
  }, []);
  
  

  const login = (token, role, name, email, _id) => {
    localStorage.setItem("token", token);
    localStorage.setItem("role", role);
    localStorage.setItem("name", name);
    localStorage.setItem("email", email);
    localStorage.setItem("_id", _id); // optional
  
    setUser({
      token,
      name,
      email,
      role,
      _id // ✅ set _id
    });
  
    setTimeout(() => {
      window.location.reload();
    }, 100);
  };
  

  const logout = () => {
    localStorage.clear();
    setUser(null);

    // ✅ Ensure the user is fully logged out
    setTimeout(() => {
      navigate("/login");
      window.location.reload();
    }, 100);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};


export default AuthProvider;
