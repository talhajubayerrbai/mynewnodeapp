const router = require('express').Router();
const { randomUUID } = require('crypto');

// In-memory store (resets on process restart)
const todos = [];

// GET /api/todos  — list all, optional ?completed=true|false filter
router.get('/', (req, res) => {
  let result = todos;
  if (req.query.completed !== undefined) {
    const want = req.query.completed === 'true';
    result = todos.filter(t => t.completed === want);
  }
  res.json(result);
});

// POST /api/todos  — create  { "text": "Buy milk" }
router.post('/', (req, res) => {
  const text = (req.body.text || '').trim();
  if (!text) {
    return res.status(400).json({ error: 'text is required' });
  }
  const todo = {
    id:        randomUUID(),
    text,
    completed: false,
    createdAt: new Date().toISOString(),
  };
  todos.push(todo);
  res.status(201).json(todo);
});

// PATCH /api/todos/:id  — update text and/or toggle completed
router.patch('/:id', (req, res) => {
  const todo = todos.find(t => t.id === req.params.id);
  if (!todo) return res.status(404).json({ error: 'Todo not found' });

  if (req.body.text !== undefined) {
    const text = req.body.text.trim();
    if (!text) return res.status(400).json({ error: 'text cannot be empty' });
    todo.text = text;
  }
  if (req.body.completed !== undefined) {
    todo.completed = Boolean(req.body.completed);
  }
  todo.updatedAt = new Date().toISOString();
  res.json(todo);
});

// DELETE /api/todos/:id
router.delete('/:id', (req, res) => {
  const idx = todos.findIndex(t => t.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Todo not found' });
  const [removed] = todos.splice(idx, 1);
  res.json(removed);
});

module.exports = router;
