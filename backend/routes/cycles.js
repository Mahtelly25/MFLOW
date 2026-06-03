const express = require('express');
const router = express.Router();
const { exec } = require('child_process');
const path = require('path');
const crypto = require('crypto');
const db = require('../db');
const { authenticateToken } = require('./auth');

// Application-Level Encryption for "Privacy Preserving"
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || crypto.randomBytes(32).toString('hex').substring(0,32); // Must be 32 chars
const IV_LENGTH = 16; 

function encrypt(text) {
    if(!text) return text;
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY), iv);
    let encrypted = cipher.update(text);
    encrypted = Buffer.concat([encrypted, cipher.final()]);
    return iv.toString('hex') + ':' + encrypted.toString('hex');
}

function decrypt(text) {
    if(!text || !text.includes(':')) return text; 
    try {
        const textParts = text.split(':');
        const iv = Buffer.from(textParts.shift(), 'hex');
        const encryptedText = Buffer.from(textParts.join(':'), 'hex');
        const decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY), iv);
        let decrypted = decipher.update(encryptedText);
        decrypted = Buffer.concat([decrypted, decipher.final()]);
        return decrypted.toString();
    } catch(e) {
        return "Decryption Error";
    }
}
router.post('/log', authenticateToken, async (req, res) => {
    const { startDate, length, symptoms, moodScore, bleedingDuration, flowIntensity, stressScore, socialInteraction } = req.body;
    try {
        // Encrypt symptoms (Application-Level Encryption)
        const encryptedSymptoms = encrypt(JSON.stringify(symptoms));
        const query = `
            INSERT INTO cycle_records (owner_id, start_date, cycle_length, symptoms, mood_score, bleeding_duration, flow_intensity, stress_score, social_interaction)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *;
        `;
        const values = [
            req.user.id, 
            startDate, 
            length, 
            encryptedSymptoms, 
            moodScore, 
            bleedingDuration || 5, 
            flowIntensity || 3, 
            stressScore || 5, 
            socialInteraction || 'med'
        ];
        const newRecord = await db.query(query, values);
        res.status(201).json(newRecord.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server err' });
    }
});

// Get predictions calling the Python AI model
router.get('/predict', authenticateToken, async (req, res) => {
    try {
        // Fetch last N cycle records for the user
        const records = await db.query(
            'SELECT * FROM (SELECT cycle_length, start_date, symptoms, mood_score, bleeding_duration, flow_intensity, stress_score, social_interaction FROM cycle_records WHERE owner_id = $1 ORDER BY start_date DESC LIMIT 10) as sub ORDER BY start_date ASC',
            [req.user.id]
        );
        
        // Decrypt the symptoms before passing to AI
        const decryptedRecords = records.rows.map(row => {
            row.symptoms = decrypt(row.symptoms);
            return row;
        });
        
        if (decryptedRecords.length === 0) {
            return res.json({ expected_days: 28, confidence: 50, irregularity_detection: 'Insufficient data', message: "Default prediction, generic data." });
        }

        const scriptPath = path.join(__dirname, '../ai/predict.py');
        const cycleData = Buffer.from(JSON.stringify(decryptedRecords)).toString('base64');
        
        // Prepare trend data for frontend Chart (cycle index vs mood)
        const trendData = decryptedRecords.map((row, index) => ({
            cycle: `Cycle ${index + 1}`,
            mood: row.mood_score || 8
        }));
        
        exec(`python "${scriptPath}" ${cycleData}`, (err, stdout, stderr) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: 'Prediction script failed' });
            }
            try {
                const result = JSON.parse(stdout);
                
                // Add Phase & Countdown Logic
                const lastRecord = decryptedRecords[decryptedRecords.length - 1];
                if (lastRecord && lastRecord.start_date) {
                    const startDate = new Date(lastRecord.start_date);
                    const today = new Date();
                    const diffTime = Math.abs(today - startDate);
                    const daysSinceStart = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1; // 1-indexed day
                    
                    const expectedLength = result.expected_days || 28;
                    
                    let phase = "Follicular";
                    if (daysSinceStart <= (lastRecord.bleeding_duration || 5)) phase = "Menstrual";
                    else if (daysSinceStart <= Math.floor(expectedLength / 2) - 2) phase = "Follicular";
                    else if (daysSinceStart <= Math.floor(expectedLength / 2) + 1) phase = "Ovulation";
                    else phase = "Luteal";

                    result.phase_data = {
                        current_day: daysSinceStart,
                        current_phase: phase,
                        days_until_next: Math.max(0, expectedLength - daysSinceStart),
                        last_start_date: lastRecord.start_date
                    };
                }

                result.trendData = trendData;
                res.json(result);
            } catch (parseErr) {
                console.error(parseErr);
                res.status(500).json({ error: 'Failed to parsing prediction output' });
            }
        });

    } catch (error) {
        console.error("Database access failed, returning mock prediction for UI demo:", error.message);
        const mockTrend = [
            { cycle: 'Cycle 1', mood: 7 },
            { cycle: 'Cycle 2', mood: 8 },
            { cycle: 'Cycle 3', mood: 6 }
        ];
        return res.json({ 
            expected_days: 29, 
            confidence: 88, 
            irregularity_detection: 'Regular cycle', 
            psycho_social: {
                mood: 8, energy: 7, stress: 2, pain: 4, well_being_score: 6.2, insight: "High stress levels are linked to your cycle irregularity this month."
            },
            trendData: mockTrend,
            phase_data: {
                current_day: 12,
                current_phase: "Follicular",
                days_until_next: 16,
                last_start_date: new Date().toISOString()
            },
            message: 'Mock prediction due to missing DB' 
        });
    }
});

// Get all records for analytics
router.get('/history', authenticateToken, async (req, res) => {
    try {
        const records = await db.query(
            'SELECT start_date, cycle_length, mood_score, bleeding_duration, flow_intensity, stress_score, symptoms FROM cycle_records WHERE owner_id = $1 ORDER BY start_date ASC',
            [req.user.id]
        );
        
        const decryptedRecords = records.rows.map(row => {
            row.symptoms = decrypt(row.symptoms);
            try {
                row.symptoms = JSON.parse(row.symptoms);
            } catch(e) {}
            return row;
        });

        res.json(decryptedRecords);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server err' });
    }
});

// Data Sovereignty: Download My Data
router.get('/export', authenticateToken, async (req, res) => {
    try {
        const records = await db.query('SELECT * FROM cycle_records WHERE owner_id = $1', [req.user.id]);
        
        // Decrypt so user can read their own JSON
        const readableData = records.rows.map(row => {
            row.symptoms = decrypt(row.symptoms);
            return row;
        });

        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', 'attachment; filename=my_health_data.json');
        res.status(200).send(JSON.stringify(readableData, null, 2));
    } catch (err) {
        res.status(500).json({ error: 'Failed to export data' });
    }
});

module.exports = router;
