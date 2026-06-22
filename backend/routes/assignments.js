// routes/assignments.js
const express = require('express');
const router = express.Router();
const pool = require('../config/db');

// Shared SELECT that joins subject name in, and auto-flags overdue Pending as Late on read
const BASE_SELECT = `
  SELECT
    a.id, a.title, a.subject_id, s.name AS subject,
    a.due_date, a.status, a.created_at, a.updated_at
  FROM assignments a
  JOIN subjects s ON a.subject_id = s.id
`;

// GET /api/assignments  -> all assignments (optional ?subject=Mathematics filter)
router.get('/', async (req, res) => {
  try {
    const { subject } = req.query;
    let sql = BASE_SELECT;
    const params = [];
    if (subject && subject !== 'All') {
      sql += ' WHERE s.name = ?';
      params.push(subject);
    }
    sql += ' ORDER BY a.created_at DESC';
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/assignments/stats  -> dashboard counts
router.get('/stats', async (req, res) => {
  try {
    const [[row]] = await pool.query(`
      SELECT
        COUNT(*) AS total,
        SUM(status = 'Submitted') AS submitted,
        SUM(status = 'Pending')   AS pending,
        SUM(status = 'Late')      AS late
      FROM assignments
    `);
    res.json({
      total: row.total || 0,
      submitted: row.submitted || 0,
      pending: row.pending || 0,
      late: row.late || 0
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/assignments/:id  -> single assignment
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query(`${BASE_SELECT} WHERE a.id = ?`, [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Assignment not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/assignments  -> create new assignment
router.post('/', async (req, res) => {
  try {
    const { title, subject_id, due_date, status } = req.body;
    if (!title || !title.trim() || !subject_id || !due_date) {
      return res.status(400).json({ error: 'title, subject_id and due_date are required' });
    }
    const [result] = await pool.query(
      'INSERT INTO assignments (title, subject_id, due_date, status) VALUES (?, ?, ?, ?)',
      [title.trim(), subject_id, due_date, status || 'Pending']
    );
    const [rows] = await pool.query(`${BASE_SELECT} WHERE a.id = ?`, [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/assignments/:id  -> update assignment (title/subject/date/status)
router.put('/:id', async (req, res) => {
  try {
    const { title, subject_id, due_date, status } = req.body;
    const [existing] = await pool.query('SELECT * FROM assignments WHERE id = ?', [req.params.id]);
    if (existing.length === 0) return res.status(404).json({ error: 'Assignment not found' });

    const updated = {
      title: title ?? existing[0].title,
      subject_id: subject_id ?? existing[0].subject_id,
      due_date: due_date ?? existing[0].due_date,
      status: status ?? existing[0].status
    };

    await pool.query(
      'UPDATE assignments SET title = ?, subject_id = ?, due_date = ?, status = ? WHERE id = ?',
      [updated.title, updated.subject_id, updated.due_date, updated.status, req.params.id]
    );
    const [rows] = await pool.query(`${BASE_SELECT} WHERE a.id = ?`, [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH /api/assignments/:id/status  -> quick status-only update
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['Pending', 'Submitted', 'Late'].includes(status)) {
      return res.status(400).json({ error: 'status must be Pending, Submitted, or Late' });
    }
    const [result] = await pool.query('UPDATE assignments SET status = ? WHERE id = ?', [status, req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Assignment not found' });
    const [rows] = await pool.query(`${BASE_SELECT} WHERE a.id = ?`, [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/assignments/:id
router.delete('/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM assignments WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Assignment not found' });
    res.json({ message: 'Assignment deleted', id: req.params.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
