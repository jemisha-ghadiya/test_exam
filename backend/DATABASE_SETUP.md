# Database Setup Guide

## PostgreSQL Connection Issue Resolution

If you're seeing "❌ Database: Connection failed", follow these steps:

### 1. Check if PostgreSQL is Running

**On macOS:**
```bash
brew services list | grep postgresql
```

**On Linux:**
```bash
sudo systemctl status postgresql
```

**On Windows:**
Check Services app for PostgreSQL service

### 2. Start PostgreSQL (if not running)

**On macOS:**
```bash
brew services start postgresql
```

**On Linux:**
```bash
sudo systemctl start postgresql
```

### 3. Connect to PostgreSQL and Create Database

```bash
# Connect as postgres user
psql -U postgres

# Create database (if it doesn't exist)
CREATE DATABASE coding_test_db;

# Exit psql
\q
```

### 4. Set Environment Variables

Create a `.env` file in the backend folder:

```env
DB_USER=postgres
DB_HOST=localhost
DB_NAME=coding_test_db
DB_PASSWORD=your_actual_password
DB_PORT=5432
PORT=3000
```

### 5. Common Default Passwords

- **macOS (Homebrew)**: Usually no password (empty)
- **Linux**: Usually `postgres` or your system password
- **Windows**: Whatever you set during installation

### 6. Test Connection

```bash
# Test if you can connect manually
psql -U postgres -d coding_test_db -h localhost
```

### 7. Update Database Config

If you have a different password, update `backend/config/database.js`:

```javascript
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'coding_test_db',
  password: process.env.DB_PASSWORD || 'your_password_here',
  port: process.env.DB_PORT || 5432,
});
```

### 8. Run Database Setup

After successful connection:

```bash
npm run setup-db
```

## Quick Fix Commands

```bash
# Start PostgreSQL (macOS)
brew services start postgresql

# Create database
createdb coding_test_db

# Test connection
psql -U postgres -d coding_test_db
```

## Still Having Issues?

1. Check PostgreSQL logs
2. Verify port 5432 is not blocked
3. Try connecting with a different client (pgAdmin, DBeaver)
4. Reset PostgreSQL password if needed
