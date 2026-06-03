const express = require('express');
const router = express.Router();
const db = require('../db');

// Get resources by category or all
router.get('/', async (req, res) => {
    const { category } = req.query;
    try {
        let query = 'SELECT * FROM resources';
        let params = [];
        if (category) {
            query += ' WHERE category = $1';
            params.push(category);
        }
        query += ' ORDER BY id ASC';
        const result = await db.query(query, params);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch resources' });
    }
});

module.exports = router;
