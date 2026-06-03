const pool = require('./db.js');

const mohResources = [
    {
        category: 'Education',
        title: 'Pillar One: Breaking the Silence',
        source: 'MHM Handbook 2022 / MoH Kenya',
        read_time: '4 min read',
        description: 'Demystifying menstruation as a normal biological process to end stigma.',
        content: 'Menstruation is a natural biological process occurring monthly as the uterine lining sheds. It is a sign of healthy reproductive development. \n\nDebunking Common Myths in Kenya:\n- Myth: You shouldn\'t cook while menstruating. Fact: It is perfectly safe to cook and handle food.\n- Myth: Menstruating women shouldn\'t touch plants. Fact: Menstruation does not affect plant growth.\n- Myth: Menstruation is "dirty". Fact: It is a clean, natural process of the body.',
        tags: ['MoH', 'Education', 'Anti-Stigma']
    },
    {
        category: 'Hygiene',
        title: 'Pillar Two: Safe & Hygienic Management',
        source: 'MHM Policy 2019-2030 / MoH Kenya',
        read_time: '6 min read',
        description: 'Interactive guides on correct usage, cleaning, and personal cleanliness routines.',
        content: 'Maintaining cleanliness prevents reproductive tract infections (RTIs). \n\nProduct Care Guidelines:\n- Sanitary Towels: Change every 4-6 hours. Never flush; use designated bins.\n- Reusable Pads: Wash with soap and clean water. Dry in direct sunlight for natural sterilization.\n- Menstrual Cups: Sterilize in boiling water before the first use of your cycle. Rinse with clean water when emptying.\n- Personal Hygiene: Wash hands with soap before and after changing any product. Ensure daily bathing with clean water.',
        tags: ['Hygiene', 'MoH', 'Practical Tips']
    },
    {
        category: 'Disposal',
        title: 'Pillar Three: Safe & Discrete Disposal',
        source: 'Environmental Health Policy / MoH Kenya',
        read_time: '5 min read',
        description: 'Protecting the environment through proper disposal of menstrual waste.',
        content: 'Discrete disposal is key to dignity and environmental health. \n\nDisposal Facility Locations (Maseno/Kisumu):\n- Maseno University: Amphitheatre bathrooms (designated bins).\n- New Library: Specialized washroom incinerators.\n- University Health Centre: Medical waste bins for sanitary products.\n\nBest Practices:\n- Wrap used pads in waste paper before placing in the bin.\n- Never dispose of products in pit latrines or toilets as they cause blockages.\n- Advocate for incinerators in public spaces.',
        tags: ['Disposal', 'Environment', 'Maseno']
    }
];

async function migrate() {
    try {
        await pool.query(`
            CREATE TABLE IF NOT EXISTS resources (
                id SERIAL PRIMARY KEY,
                category VARCHAR(50) NOT NULL,
                title VARCHAR(255) UNIQUE NOT NULL,
                source VARCHAR(255),
                read_time VARCHAR(50),
                description TEXT,
                content TEXT,
                tags TEXT[]
            );
        `);
        console.log('Table resources created with unique constraint.');

        for (const res of mohResources) {
            await pool.query(`
                INSERT INTO resources (category, title, source, read_time, description, content, tags)
                VALUES ($1, $2, $3, $4, $5, $6, $7)
                ON CONFLICT (title) DO NOTHING;
            `, [res.category, res.title, res.source, res.read_time, res.description, res.content, res.tags]);
        }
        console.log('MOH resources seeded.');
        process.exit(0);
    } catch (err) {
        console.error('Migration failed:', err);
        process.exit(1);
    }
}

migrate();
