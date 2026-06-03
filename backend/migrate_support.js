const pool = require('./db.js');

const seedData = [
    ['NGO', 'UNFPA', 'Western Kenya / Kisumu', 'hq@unfpa.org', 'Verified'],
    ['Health', 'MASENO MISSION HOSPITAL', 'Maseno', '0716 255188', 'Verified'],
    ['Health', 'VIKAM maseno health centre', 'Maseno', '0707807863', 'Verified'],
    ['Health', 'MASENO UNIVERSITY HEALTH CENTRE', 'Maseno University', '+254-20-2717077', 'Verified'],
    ['NGO', 'Directorate Students Affairs', 'Maseno University', 'Contact via Dean of Students', 'Verified'],
    ['NGO', 'Students Organisation of Maseno University (SOMU)', 'Maseno University', 'Contact via SOMU Office', 'Verified']
];

async function migrate() {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS support_resources (
                resource_id SERIAL PRIMARY KEY,
                category VARCHAR(50) NOT NULL,
                name VARCHAR(255) NOT NULL,
                location VARCHAR(255),
                contact_details TEXT,
                verification_status VARCHAR(50) DEFAULT 'Verified'
            );
        `);
        console.log('Table support_resources created or already exists.');

        for (const [category, name, location, contact, status] of seedData) {
            await pool.query(`
                INSERT INTO support_resources (category, name, location, contact_details, verification_status)
                VALUES ($1, $2, $3, $4, $5)
                ON CONFLICT DO NOTHING;
            `, [category, name, location, contact, status]);
        }
        console.log('Support resources seeded successfully.');
        process.exit(0);
    } catch (err) {
        console.error('Migration failed:', err);
        process.exit(1);
    }
}

migrate();
