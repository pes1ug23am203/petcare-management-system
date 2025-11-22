import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config({ path: './server/.env' });

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
});

async function seedPets() {
  try {
    const conn = await pool.getConnection();

    // Check if customers exist, if not create sample customers
    const [customers] = await conn.query('SELECT COUNT(*) as count FROM customer');
    if (customers[0].count === 0) {
      console.log('Creating sample customers...');
      await conn.execute(`
        INSERT INTO customer (name, email, phone) VALUES 
        ('John Doe', 'john@example.com', '1234567890'),
        ('Jane Smith', 'jane@example.com', '0987654321'),
        ('Mike Johnson', 'mike@example.com', '5555555555')
      `);
      console.log('✓ Sample customers created');
    }

    // Get first customer
    const [customerResult] = await conn.query('SELECT customer_id FROM customer LIMIT 1');
    const customerId = customerResult[0]?.customer_id;

    if (!customerId) {
      console.log('No customers found');
      conn.release();
      return;
    }

    // Check if pets already exist for this customer
    const [existingPets] = await conn.query('SELECT COUNT(*) as count FROM pets WHERE customer_id = ?', [customerId]);
    
    if (existingPets[0].count === 0) {
      console.log('Creating sample pets...');
      // Insert sample pets
    const pets = [
      [customerId, 'Fluffy', 'Cat', 'Persian', 3, 'Female', 'Up to date'],
      [customerId, 'Max', 'Dog', 'Golden Retriever', 5, 'Male', 'Up to date'],
      [customerId, 'Buddy', 'Dog', 'Labrador', 2, 'Male', 'Due'],
    ];

      console.log('Inserting sample pets...');
      for (const pet of pets) {
        await conn.execute(
          'INSERT INTO pets (customer_id, name, type, breed, age, gender, vaccination_status) VALUES (?, ?, ?, ?, ?, ?, ?)',
          pet
        );
      }

      console.log('✅ Sample pets inserted successfully!');
    } else {
      console.log('✓ Pets already exist for this customer');
    }
    
    // Show what was inserted
    const [result] = await conn.query('SELECT * FROM pets WHERE customer_id = ?', [customerId]);
    console.log('Pets in database:', result);

    conn.release();
    await pool.end();
  } catch (err) {
    console.error('❌ Error seeding pets:', err);
    process.exit(1);
  }
}

seedPets();
