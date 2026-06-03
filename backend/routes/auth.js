const express = require('express');
const router = express.Router();
const db = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-M-FLO';

router.post('/register', async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) return res.status(400).json({ error: 'Username and password required' });

    try {
        const id = uuidv4();
        const hash = await bcrypt.hash(password, 10);
        await db.query(`INSERT INTO users (id, username, password_hash) VALUES ($1, $2, $3)`, [id, username, hash]);
        res.status(201).json({ message: 'User registered successfully', userId: id });
    } catch (err) {
        if (err.code === '23505') return res.status(409).json({ error: 'Username already exists' });
        res.status(500).json({ error: 'Database error' });
    }
});

router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    try {
        const result = await db.query(`SELECT * FROM users WHERE username = $1`, [username]);
        const user = result.rows[0];
        
        if (user && await bcrypt.compare(password, user.password_hash)) {
            const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '7d' });
            res.json({ token, user: { id: user.id, username: user.username } });
        } else {
            res.status(401).json({ error: 'Invalid credentials' });
        }
    } catch (err) {
        res.status(500).json({ error: 'Database error' });
    }
});

// Middleware for JWT Verification
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.sendStatus(401);

    jwt.verify(token, JWT_SECRET, (err, user) => {
        if (err) return res.sendStatus(403);
        req.user = user;
        next();
    });
};

router.delete('/account', authenticateToken, async (req, res) => {
    // 1. DELETE FROM users (CASCADE handles cycle_records)
    try {
        await db.query(`DELETE FROM users WHERE id = $1`, [req.user.id]);
        
        // 2. Cascade delete AI model weights locally if they exist
        const aiDir = path.join(__dirname, '../ai');
        const possibleFiles = ['regressor', 'classifier', 'scaler', 'label_encoder', 'features'].map(f => `${req.user.id}_${f}.pkl`);
        
        possibleFiles.forEach(file => {
            const filePath = path.join(aiDir, file);
            if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
            }
        });
        
        res.json({ message: 'Account, data, and AI model weights permanently deleted via CASCADE.' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to delete account' });
    }
});

// Profile Management
router.get('/profile', authenticateToken, async (req, res) => {
    try {
        const result = await db.query(`SELECT username, age, typical_cycle_length, health_goals FROM users WHERE id = $1`, [req.user.id]);
        res.json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'Database error' });
    }
});

router.put('/profile', authenticateToken, async (req, res) => {
    const { username, age, typical_cycle_length, health_goals } = req.body;
    try {
        await db.query(
            `UPDATE users SET username = $1, age = $2, typical_cycle_length = $3, health_goals = $4 WHERE id = $5`,
            [username, age, typical_cycle_length, health_goals, req.user.id]
        );
        res.json({ message: 'Profile updated successfully' });
    } catch (err) {
        res.status(500).json({ error: 'Database error' });
    }
});

module.exports = { router, authenticateToken };
