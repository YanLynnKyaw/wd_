import pool from './db.js';

const verifyDatabase = async () => {
  try {
    const client = await pool.connect();
    
    // Check tables
    const tables = await client.query(`
      SELECT table_name FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);
    
    console.log('📋 Database Tables:');
    tables.rows.forEach(row => console.log(`   ✅ ${row.table_name}`));
    
    // Check admin user
    const admin = await client.query('SELECT email, role FROM users WHERE role = $1', ['admin']);
    console.log('\n👤 Admin Users:');
    admin.rows.forEach(row => console.log(`   ✅ ${row.email} (${row.role})`));
    
    // Check table counts
    const counts = await client.query(`
      SELECT 
        (SELECT COUNT(*) FROM users) as users,
        (SELECT COUNT(*) FROM water_requests) as requests,
        (SELECT COUNT(*) FROM delivery_logs) as deliveries,
        (SELECT COUNT(*) FROM supplier_settings) as settings,
        (SELECT COUNT(*) FROM daily_availability) as availability
    `);
    
    console.log('\n📊 Record Counts:');
    const count = counts.rows[0];
    console.log(`   Users: ${count.users}`);
    console.log(`   Water Requests: ${count.requests}`);
    console.log(`   Delivery Logs: ${count.deliveries}`);
    console.log(`   Supplier Settings: ${count.settings}`);
    console.log(`   Daily Availability: ${count.availability}`);
    
    console.log('\n✅ Database verification complete!');
    
    client.release();
  } catch (error) {
    console.error('❌ Verification failed:', error.message);
  } finally {
    await pool.end();
  }
};

verifyDatabase();