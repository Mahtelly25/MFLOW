const pool = require('./db.js');

async function migrate() {
    try {
        await pool.query(`
            ALTER TABLE users 
            ADD COLUMN IF NOT EXISTS age INT,
            ADD COLUMN IF NOT EXISTS typical_cycle_length INT DEFAULT 28,
            ADD COLUMN IF NOT EXISTS health_goals TEXT;
        `);
        console.log('User table updated with profile fields.');
        process.exit(0);
    } catch (err) {
        console.error('Migration failed:', err);
        process.exit(1);
    }
}

migrate();
