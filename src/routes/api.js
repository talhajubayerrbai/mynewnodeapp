const router = require('express').Router();
const todos  = require('./todos');

// GET /api/info
router.get('/info', (_req, res) => {
  res.json({
    app:     'mynewnodeapp — To-Do List',
    version: process.env.npm_package_version || '1.0.0',
    db:      'in-memory',
    env:     process.env.NODE_ENV || 'development',
  });
});

// Mount todos CRUD at /api/todos
router.use('/todos', todos);

module.exports = router;
