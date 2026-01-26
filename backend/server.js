import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool from './db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: 'http://localhost:5173', // Vite default port
  credentials: true
}));
app.use(express.json());

// Auth middleware
const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) return res.status(401).json({ error: 'No token provided' });
    
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [decoded.id]);
    req.user = result.rows[0];
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

// Routes
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];
    
    if (!user || !await bcrypt.compare(password, user.password)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET);
    res.json({ token, user: { ...user, password: undefined } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, username, full_name, address, role = 'user', created_by } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const result = await pool.query(`
      INSERT INTO users (email, password, username, full_name, address, role, created_by)
      VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *
    `, [email, hashedPassword, username, full_name, address, role, created_by]);
    
    const user = result.rows[0];
    const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET);
    res.json({ token, user: { ...user, password: undefined } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/admin/create-user', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }
    
    const { email, password, username, full_name, address, role, supplier_id } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // For customers, use supplier_id as created_by; for suppliers, use null
    const createdBy = role === 'user' && supplier_id ? supplier_id : null;
    
    const result = await pool.query(`
      INSERT INTO users (email, password, username, full_name, address, role, created_by, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, 'approved') RETURNING *
    `, [email, hashedPassword, username, full_name, address, role, createdBy]);
    
    res.json({ user: { ...result.rows[0], password: undefined } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/supplier/create-customer', auth, async (req, res) => {
  try {
    if (req.user.role !== 'supplier') {
      return res.status(403).json({ error: 'Supplier access required' });
    }
    
    const { email, password, username, full_name, address } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const result = await pool.query(`
      INSERT INTO users (email, password, username, full_name, address, role, created_by, status)
      VALUES ($1, $2, $3, $4, $5, 'user', $6, 'approved') RETURNING *
    `, [email, hashedPassword, username, full_name, address, req.user.id]);
    
    res.json({ user: { ...result.rows[0], password: undefined } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/users', auth, async (req, res) => {
  try {
    const result = await pool.query('SELECT id, email, username, full_name, address, role, status, is_suspended, created_at FROM users ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/users/suppliers', auth, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT id, email, username, full_name, address, role, status, is_suspended, created_at 
      FROM users WHERE role = 'supplier' ORDER BY created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/users/customers', auth, async (req, res) => {
  try {
    let query = `
      SELECT u.id, u.email, u.username, u.full_name, u.address, u.role, u.status, u.is_suspended, u.created_at, u.created_by,
             s.full_name as supplier_name
      FROM users u
      LEFT JOIN users s ON u.created_by = s.id
      WHERE u.role = 'user'
    `;
    let params = [];
    
    // If supplier, only show their customers
    if (req.user.role === 'supplier') {
      query += ' AND u.created_by = $1';
      params.push(req.user.id);
    }
    
    query += ' ORDER BY u.created_at DESC';
    
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/users/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    await pool.query('UPDATE users SET status = $1 WHERE id = $2', [status, req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/users/:id/suspend', auth, async (req, res) => {
  try {
    const { is_suspended } = req.body;
    await pool.query('UPDATE users SET is_suspended = $1 WHERE id = $2', [is_suspended, req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/delivery-logs', auth, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        dl.id,
        dl.request_id,
        dl.supplier_id,
        dl.delivered_quantity_liters,
        dl.delivery_date,
        dl.created_at,
        wr.user_id,
        wr.quantity_liters as ordered_quantity,
        wr.requested_date,
        wr.created_at as order_time,
        supplier.full_name as supplier_name,
        customer.full_name as customer_name,
        customer.address as customer_address
      FROM delivery_logs dl
      JOIN water_requests wr ON dl.request_id = wr.id
      JOIN users supplier ON dl.supplier_id = supplier.id
      JOIN users customer ON wr.user_id = customer.id
      ORDER BY dl.delivery_date DESC, dl.created_at DESC
    `);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/users/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'supplier') {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    await pool.query('DELETE FROM users WHERE id = $1', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/users/:id', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin' && req.user.role !== 'supplier') {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const { username, full_name, address } = req.body;
    const result = await pool.query(`
      UPDATE users SET username = $1, full_name = $2, address = $3
      WHERE id = $4 RETURNING *
    `, [username, full_name, address, req.params.id]);
    
    res.json({ user: { ...result.rows[0], password: undefined } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/water-requests', auth, async (req, res) => {
  try {
    let query = `
      SELECT wr.*, u.full_name as customer_name, u.address as customer_address
      FROM water_requests wr
      JOIN users u ON wr.user_id = u.id
    `;
    let params = [];
    
    if (req.user.role === 'supplier') {
      query += ' WHERE wr.supplier_id = $1 OR (wr.supplier_id IS NULL AND u.created_by = $1)';
      params.push(req.user.id);
    } else if (req.user.role === 'user') {
      query += ' WHERE wr.user_id = $1';
      params.push(req.user.id);
    }
    
    query += ' ORDER BY wr.created_at DESC';
    
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/water-requests', auth, async (req, res) => {
  try {
    const { quantity_liters, requested_date } = req.body;
    
    // Check supplier daily limit and availability
    const supplierResult = await pool.query('SELECT created_by FROM users WHERE id = $1', [req.user.id]);
    const supplierId = supplierResult.rows[0]?.created_by;
    
    if (supplierId) {
      // Check if service is available on requested date
      const availabilityResult = await pool.query('SELECT * FROM daily_availability WHERE supplier_id = $1 AND date = $2', [supplierId, requested_date]);
      
      // If no specific setting exists, check if it's current week (default available)
      if (availabilityResult.rows.length === 0) {
        const requestDate = new Date(requested_date + 'T00:00:00');
        const today = new Date();
        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - today.getDay());
        startOfWeek.setHours(0, 0, 0, 0);
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(startOfWeek.getDate() + 6);
        endOfWeek.setHours(23, 59, 59, 999);
        
        // If not in current week and no explicit setting, deny request
        if (requestDate < startOfWeek || requestDate > endOfWeek) {
          return res.status(400).json({ error: 'Service is not available on the selected date. Please contact supplier to set availability.' });
        }
      } else if (!availabilityResult.rows[0].is_available) {
        return res.status(400).json({ error: 'Service is not available on the selected date' });
      }
      
      // Get daily limit (from daily_availability if set, otherwise default 50 for current week)
      let dailyLimit = 50;
      if (availabilityResult.rows.length > 0) {
        dailyLimit = availabilityResult.rows[0].bottle_limit;
      }
      // For current week without explicit settings, use default 50
      
      const todayRequests = await pool.query(`
        SELECT COALESCE(SUM(quantity_liters), 0) as total
        FROM water_requests 
        WHERE supplier_id = $1 AND requested_date = $2 AND status IN ('pending', 'accepted', 'delivered')
      `, [supplierId, requested_date]);
      
      const dailyLimitLiters = dailyLimit * 20;
      const currentTotal = parseInt(todayRequests.rows[0].total) || 0;
      const newTotal = currentTotal + quantity_liters;
      
      if (newTotal > dailyLimitLiters) {
        const remainingBottles = Math.max(0, Math.floor((dailyLimitLiters - currentTotal) / 20));
        return res.status(400).json({ 
          error: `Request exceeds daily limit of ${dailyLimit} bottles. ${remainingBottles} bottles remaining for this date.` 
        });
      }
    }
    
    const result = await pool.query(`
      INSERT INTO water_requests (user_id, quantity_liters, requested_date, supplier_id)
      VALUES ($1, $2, $3, $4) RETURNING *
    `, [req.user.id, quantity_liters, requested_date, supplierId]);
    
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/water-requests/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    await pool.query('UPDATE water_requests SET status = $1 WHERE id = $2', [status, req.params.id]);
    
    if (status === 'delivered') {
      const request = await pool.query('SELECT * FROM water_requests WHERE id = $1', [req.params.id]);
      if (request.rows[0]) {
        // Get current date in Myanmar timezone (UTC+6:30)
        const now = new Date();
        const myanmarTime = new Date(now.getTime() + (6.5 * 60 * 60 * 1000));
        const deliveryDate = myanmarTime.toISOString().split('T')[0];
        
        console.log('UTC time:', now.toISOString());
        console.log('Myanmar time:', myanmarTime.toISOString());
        console.log('Delivery date:', deliveryDate);
        
        await pool.query(`
          INSERT INTO delivery_logs (request_id, supplier_id, delivered_quantity_liters, delivery_date)
          VALUES ($1, $2, $3, $4)
        `, [req.params.id, req.user.id, request.rows[0].quantity_liters, deliveryDate]);
      }
    }
    
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/supplier-settings', auth, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM supplier_settings WHERE supplier_id = $1', [req.user.id]);
    res.json(result.rows[0] || { daily_limit: 50 });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/supplier-settings', auth, async (req, res) => {
  try {
    const { daily_limit } = req.body;
    await pool.query(`
      INSERT INTO supplier_settings (supplier_id, daily_limit)
      VALUES ($1, $2)
      ON CONFLICT (supplier_id) DO UPDATE SET daily_limit = $2
    `, [req.user.id, daily_limit]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/daily-availability/:supplierId', auth, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM daily_availability WHERE supplier_id = $1', [req.params.supplierId]);
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/daily-availability', auth, async (req, res) => {
  try {
    const { date, is_available, bottle_limit } = req.body;
    await pool.query(`
      INSERT INTO daily_availability (supplier_id, date, is_available, bottle_limit)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (supplier_id, date) DO UPDATE SET is_available = $3, bottle_limit = $4
    `, [req.user.id, date, is_available, bottle_limit]);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/check-availability/:date', auth, async (req, res) => {
  try {
    const supplierResult = await pool.query('SELECT created_by FROM users WHERE id = $1', [req.user.id]);
    const supplierId = supplierResult.rows[0]?.created_by;
    
    if (!supplierId) {
      return res.json({ available: true, bottle_limit: 50 });
    }
    
    const result = await pool.query('SELECT * FROM daily_availability WHERE supplier_id = $1 AND date = $2', [supplierId, req.params.date]);
    
    if (result.rows.length === 0) {
      // Check if date is in current week (default available)
      const requestDate = new Date(req.params.date + 'T00:00:00');
      const today = new Date();
      const startOfWeek = new Date(today);
      startOfWeek.setDate(today.getDate() - today.getDay());
      startOfWeek.setHours(0, 0, 0, 0);
      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);
      endOfWeek.setHours(23, 59, 59, 999);
      
      if (requestDate >= startOfWeek && requestDate <= endOfWeek) {
        return res.json({ available: true, bottle_limit: 50 });
      } else {
        return res.json({ available: false, bottle_limit: 0 });
      }
    }
    
    res.json({ available: result.rows[0].is_available, bottle_limit: result.rows[0].bottle_limit });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});