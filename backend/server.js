// server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');

const subjectsRoutes = require('./routes/subjects');
const assignmentsRoutes = require('./routes/assignments');

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/subjects', subjectsRoutes);
app.use('/api/assignments', assignmentsRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', message: 'Assignment Tracker API running' }));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
