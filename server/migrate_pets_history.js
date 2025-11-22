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
    waitForConnections: true,
    connectionLimit: 5,
  });

  const ts = new Date().toISOString().replace(/[:T.-]/g, '').slice(0,14);
  const backupTable = `pets_backup_${ts}`;

  try {
    console.log('Creating backup table', backupTable);
    await pool.query(`CREATE TABLE \`${backupTable}\` LIKE pets`);
    await pool.query(`INSERT INTO \`${backupTable}\` SELECT * FROM pets`);
    const [bkCount] = await pool.query(`SELECT COUNT(*) as cnt FROM \`${backupTable}\``);
    console.log('Backup rows:', bkCount[0].cnt);
  } catch (err) {
    console.error('Backup failed', err.message);
    process.exit(1);
  }

  // Helper to attempt ALTER and ignore duplicate column errors
  async function addColumnSafe(sql) {
    try {
      await pool.query(sql);
      console.log('Executed:', sql);
    } catch (err) {
      if (err && err.code === 'ER_DUP_FIELDNAME') {
        console.log('Column already exists, skipping:', sql);
      } else {
        console.error('Error executing:', sql, err.message);
        throw err;
      }
    }
  }

  try {
    // Add columns
    await addColumnSafe("ALTER TABLE pets ADD COLUMN image_url VARCHAR(255) NULL");
    await addColumnSafe("ALTER TABLE pets ADD COLUMN vaccination_status VARCHAR(50) NULL");
    await addColumnSafe("ALTER TABLE pets ADD COLUMN last_visit DATETIME NULL");

    // Create pet_medical_history
    const createHistory = `CREATE TABLE IF NOT EXISTS pet_medical_history (
      id INT AUTO_INCREMENT PRIMARY KEY,
      pet_id INT NOT NULL,
      \`date\` DATE,
      note TEXT,
      INDEX (pet_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`;
    await pool.query(createHistory);
    console.log('Ensured table pet_medical_history exists');

    // Show results
    const [descPets] = await pool.query('DESCRIBE pets');
    console.log('\npets table columns:');
    console.table(descPets);

    const [showHistory] = await pool.query("SHOW TABLES LIKE 'pet_medical_history'");
    console.log('\npet_medical_history exists:', showHistory.length > 0);

    const [samplePets] = await pool.query('SELECT pet_id, name, breed, type, age, gender, image_url, vaccination_status, last_visit FROM pets LIMIT 10');
    console.log('\nSample pets:');
    console.table(samplePets);

  } catch (err) {
    console.error('Migration error', err);
    process.exit(1);
  } finally {
    await pool.end();
  }

  console.log('Migration completed successfully.');
})();
