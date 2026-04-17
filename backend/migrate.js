const pool = require('./db.js');
pool.query(`
    ALTER TABLE cycle_records 
    ADD COLUMN IF NOT EXISTS bleeding_duration INT DEFAULT 5,
    ADD COLUMN IF NOT EXISTS flow_intensity INT DEFAULT 3,
    ADD COLUMN IF NOT EXISTS stress_score INT DEFAULT 5,
    ADD COLUMN IF NOT EXISTS social_interaction VARCHAR(50) DEFAULT 'med';
`).then(() => {
    console.log('DB updated');
    process.exit(0);
}).catch(e => {
    console.error(e);
    process.exit(1);
});
