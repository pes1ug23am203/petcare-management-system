import dotenv from 'dotenv';
import mysql from 'mysql2/promise';

dotenv.config({ path: './server/.env' });

(async () => {
  const pool = await mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
  });

  try {
    const [rows] = await pool.query("SELECT pet_id, name, age, breed FROM pets WHERE name IN ('AutomatedTestPet','CurlPet','PSPet','AutomatedTestPet2','AutomatedTestPet')");
    console.log('Found rows:', rows.length);
    console.table(rows);
  } catch (err) {
    console.error('Error', err);
  } finally {
    await pool.end();
  }
})();
