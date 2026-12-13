const Pool = require('pg').Pool;
const pool = new Pool({
    user: process.env.PGUSER || "postgres",
    password: process.env.PGPASSWORD || "postgres",
    database: process.env.PGDATABASE || "hw4",
    host: process.env.PGHOST || "localhost",
    port: Number(process.env.PGPORT || 5432)
});

const execute = async (query) => {
    try {
        await pool.query(query);   // pool võtab ühenduse ise ja vabastab selle pärast
        return true;
    } catch (error) {
        console.error(error.stack);
        return false;
    }
};

// Kasutajate tabel
const createUsersTblQuery = `
    CREATE TABLE IF NOT EXISTS "users" (
        id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(200) NOT NULL UNIQUE,
        password VARCHAR(200) NOT NULL
    );`;

// Postituste tabel – kasutaja sisestab ainult body, kuupäev pannakse automaatselt
const createPostsTblQuery = `
    CREATE TABLE IF NOT EXISTS "posts" (
        id SERIAL PRIMARY KEY,
        body TEXT NOT NULL,
        date TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    );`;

// Tabelid luuakse automaatselt, kui server käivitub
execute(createUsersTblQuery).then(result => {
    if (result) console.log('Table "users" is created');
});

execute(createPostsTblQuery).then(result => {
    if (result) console.log('Table "posts" is created');
});

module.exports = pool;