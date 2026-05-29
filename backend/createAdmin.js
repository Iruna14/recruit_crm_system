const bcrypt = require('bcryptjs');
const db = require('./db');

async function createAdmin() {
    try {
        const passwordHash = await bcrypt.hash('admin12345', 10);

        const [result] = await db.query(
            `INSERT INTO users 
            (full_name, email, password_hash, role, organization_id, position_name, phone, is_active)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                'Головний адміністратор',
                'admin@gmail.com',
                passwordHash,
                'admin',
                null,
                'Адміністратор системи',
                null,
                true
            ]
        );

        console.log('Адміністратора створено. ID:', result.insertId);
        process.exit();

    } catch (error) {
        console.error(error);
        process.exit(1);
    }
}

createAdmin();