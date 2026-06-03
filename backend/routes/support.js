const express = require('express');
const router = express.Router();
const db = require('../db');

// Get all support resources
router.get('/', async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM support_resources ORDER BY category, name');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch support resources' });
    }
});

module.exports = router;
