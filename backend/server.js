// backend/server.js
const path = require('path');
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');
const userRoutes = require('./routes/userRoutes');
const postRoutes = require('./routes/postRoutes');

// Load environment variables
dotenv.config();

// Connect to the database
connectDB();

const app = express();

// Middleware to parse JSON bodies
app.use(express.json());

// Configure CORS to allow requests from your frontend
app.use(cors({ origin: 'http://localhost:5173' }));

// --- THIS IS THE CRUCIAL CHANGE ---
// Make the 'uploads' folder static BEFORE the API routes
app.use('/uploads', express.static(path.join(__dirname, '/uploads')));

// Mount API routes
app.use('/api/users', userRoutes);
app.use('/api/posts', postRoutes);

// Simple test route for the root URL
app.get('/', (req, res) => {
  res.send('API is running...');
});

// Start the server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));