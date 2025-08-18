const express = require('express');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const path = require('path');
const cors = require('cors');
// Load environment variables
dotenv.config({ path: './.env' });

// Initialize Express app
const App = express();
App.use(cors({
  origin: 'http://localhost:5173', // allow requests from your Vite frontend
  credentials: true // if you’re sending cookies or auth headers
}));

// Middleware
App.use(express.json()); // Parse JSON requests
App.use(express.urlencoded({ extended: true })); // Parse URL-encoded requests
App.use('/quizzes', require('./routes/quizRoutes'));

// Serve static files from the frontend (if applicable)
App.use(express.static(path.join(__dirname, '../Frontend/frontend')));

// Routes
const userRoutes = require('./routes/userRoutes');
const quizRoutes = require('./routes/quizRoutes');
App.use('/users', userRoutes);
App.use('/quizzes', quizRoutes); 

// Connect to the database
const DB = process.env.DATABASE.replace('<db_password>', process.env.DATABASE_PASSWORD);
mongoose
  .connect(DB)
  .then(() => {
    console.log('DB connected successfully');
  })
  .catch((err) => {
    console.error('DB connection error:', err);
  });

// Start the server
const port = process.env.PORT || 7777; // Use environment variable for port
App.listen(port, () => {
  console.log(`App is running on port ${port}...`);
});
