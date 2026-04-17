const db = require('./db');

async function insertMockUser() {
    try {
        // Check if user exists first
        const check = await db.query('SELECT * FROM users WHERE id = 1');
        if (check.rows.length > 0) {
            console.log('User with id=1 already exists:', check.rows[0]);
        } else {
            // Force insert with explicit id using OVERRIDING SYSTEM VALUE for SERIAL
            const result = await db.query(`
                INSERT INTO users (id, email, password)
                VALUES (1, 'mockuser@mflo.com', 'mock_password_123')
                RETURNING *;
            `);
            console.log('Mock user created:', result.rows[0]);

            // Reset the serial sequence so future inserts start after id=1
            await db.query(`SELECT setval('users_id_seq', (SELECT MAX(id) FROM users));`);
        }
    } catch (err) {
        console.error('Error:', err.message);
    } finally {
        process.exit();
    }
}

insertMockUser();
