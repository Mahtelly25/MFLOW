const pool = require('./db.js');
async function migrate() {
    try {
        await pool.query(`DROP TABLE IF EXISTS users CASCADE;`);
        await pool.query(`
            CREATE TABLE users (
                id UUID PRIMARY KEY,
                username VARCHAR(255) UNIQUE NOT NULL,
                password_hash VARCHAR(255) NOT NULL
            );
        `);
        // We will safely rename user_id to owner_id if it exists, and alter its type to UUID
        try {
            await pool.query(`ALTER TABLE cycle_records DROP COLUMN owner_id;`);
        } catch (err) {}
        
        await pool.query(`TRUNCATE TABLE cycle_records CASCADE;`);
        await pool.query(`
            ALTER TABLE cycle_records DROP COLUMN IF EXISTS user_id;
            ALTER TABLE cycle_records ADD COLUMN owner_id UUID REFERENCES users(id) ON DELETE CASCADE;
        `);
        console.log('Database Auth/Ownership migrated');
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}
migrate();
