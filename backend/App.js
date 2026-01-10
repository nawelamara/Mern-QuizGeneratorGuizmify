const express = require('express');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const cors = require('cors');

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();

// ✅ CORS (allow deployed frontend)
app.use(cors({
  origin: [
    'http://localhost:5173',        // local dev
    'https://frontendquiz-jet.vercel.app/' // deployed frontend
  ],
  credentials: true
}));

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
const userRoutes = require('./routes/userRoutes');
const quizRoutes = require('./routes/quizRoutes');

app.use('/users', userRoutes);
app.use('/quizzes', quizRoutes);

// Health check
app.get('/', (req, res) => {
  res.send('Backend is running 🚀');
});

// Database connection
mongoose
  .connect(process.env.DATABASE)
  .then(() => console.log('DB connected successfully'))
  .catch(err => console.error('DB connection error:', err));

// Start server
const port = process.env.PORT || 7777;
app.listen(port, () => {
  console.log(`App is running on port ${port}...`);
});
