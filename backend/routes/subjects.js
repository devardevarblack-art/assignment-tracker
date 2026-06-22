// routes/subjects.js
const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// GET /api/subjects  -> list all subjects
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM subjects ORDER BY name');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/subjects  -> add a new subject
router.post('/', async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Subject name is required' });
    }
    const [result] = await pool.query('INSERT INTO subjects (name) VALUES (?)', [name.trim()]);
    res.status(201).json({ id: result.insertId, name: name.trim() });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Subject already exists' });
    }
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
