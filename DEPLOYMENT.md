# Water Delivery System - Deployment Guide

## Prerequisites
- Node.js (v16 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Database Setup

### 1. Install PostgreSQL
```bash
# macOS
brew install postgresql
brew services start postgresql

# Ubuntu/Debian
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql

# Windows
# Download from https://www.postgresql.org/download/windows/
```

### 2. Create Database and User
```bash
# Connect to PostgreSQL
sudo -u postgres psql

# Create database and user
CREATE DATABASE water_delivery;
CREATE USER your_username WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE water_delivery TO your_username;
\q
```

## Backend Setup

### 1. Navigate to backend directory
```bash
cd backend
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Copy `.env.example` to `.env` and update:
```env
PORT=3001
DB_HOST=localhost
DB_PORT=5432
DB_NAME=water_delivery
DB_USER=your_username
DB_PASSWORD=your_password
JWT_SECRET=your-secure-random-secret-key-here
```

### 4. Initialize database
```bash
npm run setup
```

### 5. Start backend server
```bash
npm start
# or for development
npm run dev
```

## Frontend Setup

### 1. Navigate to project root
```bash
cd ..
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure API URL (if needed)
Update `.env` file:
```env
VITE_API_URL=http://localhost:3001/api
```

### 4. Start frontend
```bash
npm run dev
```

## Default Admin Account
- **Email**: mgmg@gmail.com
- **Password**: 2122

## Verification
1. Open browser to `http://localhost:5173`
2. Login with admin credentials
3. Create a supplier account
4. Login as supplier and create a customer
5. Test water bottle requests

## Production Deployment
- Use environment variables for sensitive data
- Set up reverse proxy (nginx)
- Use PM2 for process management
- Configure SSL certificates
- Set up database backups