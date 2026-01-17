import pool from './db.js';
import bcrypt from 'bcryptjs';

const createTables = async () => {
  console.log('🚀 Starting database setup...');
  
  try {
    // Test database connection
    const client = await pool.connect();
    console.log('✅ Database connection successful');
    
    // Create tables
    console.log('📋 Creating tables...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        username VARCHAR(100) UNIQUE NOT NULL,
        full_name VARCHAR(255) NOT NULL,
        address TEXT NOT NULL,
        role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'supplier', 'admin')),
        status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
        is_suspended BOOLEAN DEFAULT false,
        created_by INTEGER REFERENCES users(id),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS water_requests (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        quantity_liters INTEGER DEFAULT 20,
        requested_date DATE NOT NULL,
        status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'delivered')),
        supplier_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
        notes TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS delivery_logs (
        id SERIAL PRIMARY KEY,
        request_id INTEGER REFERENCES water_requests(id) ON DELETE CASCADE,
        supplier_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        delivered_quantity_liters INTEGER NOT NULL,
        delivery_date DATE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS supplier_settings (
        id SERIAL PRIMARY KEY,
        supplier_id INTEGER REFERENCES users(id) ON DELETE CASCADE UNIQUE,
        daily_limit INTEGER DEFAULT 50,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS daily_availability (
        id SERIAL PRIMARY KEY,
        supplier_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        date DATE NOT NULL,
        is_available BOOLEAN DEFAULT true,
        bottle_limit INTEGER DEFAULT 50,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(supplier_id, date)
      );
    `);
    console.log('✅ Tables created successfully');

    // Create admin user
    console.log('👤 Creating admin user...');
    const hashedPassword = await bcrypt.hash('2122', 10); //change your admin password here nw hehehe
    const result = await client.query(`
      INSERT INTO users (email, password, username, full_name, address, role, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT (email) DO NOTHING
      RETURNING id
    `, ['mgmg@gmail.com', hashedPassword, 'admin', 'System Administrator', 'System', 'admin', 'approved']);
    
    if (result.rows.length > 0) {
      console.log('✅ Admin user created successfully');
    } else {
      console.log('ℹ️  Admin user already exists');
    }

    // Verify setup
    console.log('🔍 Verifying setup...');
    const tableCheck = await client.query(`
      SELECT table_name FROM information_schema.tables 
      WHERE table_schema = 'public' AND table_name IN ('users', 'water_requests', 'delivery_logs', 'supplier_settings', 'daily_availability')
    `);
    
    const adminCheck = await client.query('SELECT id FROM users WHERE role = $1', ['admin']);
    
    console.log('\n📊 Setup Summary:');
    console.log(`   Tables created: ${tableCheck.rows.length}/5`);
    console.log(`   Admin users: ${adminCheck.rows.length}`);
    console.log('\n🎉 Database setup complete!');
    console.log('\n📝 Default Admin Login:');
    console.log('   Email: mgmg@gmail.com');
    console.log('   Password: 2122');
    console.log('\n🚀 You can now start the server with: npm start');
    
    client.release();
    
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
    
    if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 Database connection failed. Please check:');
      console.log('   1. PostgreSQL is running');
      console.log('   2. Database credentials in .env file');
      console.log('   3. Database exists');
    }
    
    process.exit(1);
  } finally {
    await pool.end();
  }
};

createTables();