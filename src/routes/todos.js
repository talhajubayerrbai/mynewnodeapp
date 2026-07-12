const router = require('express').Router();
const db = require('../db');

// GET /api/todos  — list all, optional ?completed=true|false filter
router.get('/', async (req, res, next) => {
  try {
    let sql = 'SELECT * FROM todos ORDER BY created_at ASC';
    const params = [];

    if (req.query.completed !== undefined) {
      sql = 'SELECT * FROM todos WHERE completed = $1 ORDER BY created_at ASC';
      params.push(req.query.completed === 'true');
    }

    const { rows } = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

// POST /api/todos  — create  { "text": "Buy milk" }
router.post('/', async (req, res, next) => {
  try {
    const text = (req.body.text || '').trim();
    if (!text) {
      return res.status(400).json({ error: 'text is required' });
    }

    const { rows } = await db.query(
      `INSERT INTO todos (text) VALUES ($1)
       RETURNING *`,
      [text]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/todos/:id  — update text and/or toggle completed
router.patch('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    // Build dynamic SET clause
    const fields = [];
    const params = [];

    if (req.body.text !== undefined) {
      const text = req.body.text.trim();
      if (!text) return res.status(400).json({ error: 'text cannot be empty' });
      params.push(text);
      fields.push(`text = $${params.length}`);
    }

    if (req.body.completed !== undefined) {
      params.push(Boolean(req.body.completed));
      fields.push(`completed = $${params.length}`);
    }

    if (fields.length === 0) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    fields.push(`updated_at = NOW()`);
    params.push(id);

    const sql = `UPDATE todos SET ${fields.join(', ')} WHERE id = $${params.length} RETURNING *`;
    const { rows } = await db.query(sql, params);

    if (rows.length === 0) return res.status(404).json({ error: 'Todo not found' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/todos/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const { rows } = await db.query(
      'DELETE FROM todos WHERE id = $1 RETURNING *',
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Todo not found' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
