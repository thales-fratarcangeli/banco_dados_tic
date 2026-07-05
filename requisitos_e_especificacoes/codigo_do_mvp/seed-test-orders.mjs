import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: process.env.DATABASE_URL?.split('@')[1]?.split('/')[0] || 'localhost',
  user: process.env.DATABASE_URL?.split('://')[1]?.split(':')[0] || 'root',
  password: process.env.DATABASE_URL?.split(':')[2]?.split('@')[0] || '',
  database: process.env.DATABASE_URL?.split('/').pop() || 'test',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

async function seedOrders() {
  const connection = await pool.getConnection();
  
  try {
    // Get the next order code
    const [rows] = await connection.query(
      'SELECT code FROM orders ORDER BY id DESC LIMIT 1'
    );
    
    let nextCode = 1;
    if (rows.length > 0) {
      const lastCode = rows[0].code;
      nextCode = parseInt(lastCode) + 1;
    }

    // Get a user ID (or use 1 as default)
    const [users] = await connection.query('SELECT id FROM users LIMIT 1');
    const userId = users.length > 0 ? users[0].id : 1;

    // Create 7 test orders
    const clientNames = [
      'Cliente A - Pedido 1',
      'Cliente B - Pedido 2',
      'Cliente C - Pedido 3',
      'Cliente D - Pedido 4',
      'Cliente E - Pedido 5',
      'Cliente F - Pedido 6',
      'Cliente G - Pedido 7',
    ];

    for (let i = 0; i < 7; i++) {
      const code = String(nextCode + i).padStart(3, '0');
      const clientName = clientNames[i];

      // Insert order
      const [result] = await connection.query(
        'INSERT INTO orders (code, clientName, status, createdByUserId, createdAt, updatedAt) VALUES (?, ?, ?, ?, NOW(), NOW())',
        [code, clientName, 'FINALIZADO', userId]
      );

      const orderId = result.insertId;

      // Insert occurrence
      await connection.query(
        'INSERT INTO occurrences (orderId, type, userId, createdAt) VALUES (?, ?, ?, NOW())',
        [orderId, 'FINALIZADO', userId]
      );

      console.log(`✓ Created order #${code} - ${clientName}`);
    }

    console.log('\n✅ Successfully created 7 test orders in FINALIZADO status');
  } catch (error) {
    console.error('❌ Error seeding orders:', error);
    process.exit(1);
  } finally {
    await connection.release();
    await pool.end();
  }
}

seedOrders();
