# Backend API for Coding Test

A complete REST API backend built with Express.js and PostgreSQL for managing records with the following fields:
- First Name
- Last Name
- Phone
- Email
- Address
- State
- District
- City
- Zip Code

## Features

- ✅ **CRUD Operations**: Create, Read, Update, Delete records
- ✅ **Pagination**: Get records with pagination support
- ✅ **Search**: Search records by name, email, or city
- ✅ **Validation**: Input validation and error handling
- ✅ **Security**: Helmet for security headers, CORS enabled
- ✅ **Logging**: Request logging with Morgan
- ✅ **Database**: PostgreSQL with proper indexing and triggers

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL database
- npm or yarn

## Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables** (create a `.env` file):
   ```env
   DB_USER=postgres
   DB_HOST=localhost
   DB_NAME=coding_test_db
   DB_PASSWORD=your_password
   DB_PORT=5432
   PORT=3000
   ```

3. **Create PostgreSQL database:**
   ```sql
   CREATE DATABASE coding_test_db;
   ```

4. **Run database setup:**
   ```bash
   npm run setup-db
   ```

5. **Start the server:**
   ```bash
   npm start
   # or for development with auto-reload:
   npm run dev
   ```

## API Endpoints

### Records API

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/records` | Get all records with pagination |
| `GET` | `/api/records/search?q=term` | Search records |
| `GET` | `/api/records/:id` | Get single record by ID |
| `POST` | `/api/records` | Create new record |
| `PUT` | `/api/records/:id` | Update existing record |
| `DELETE` | `/api/records/:id` | Delete record |

### Query Parameters

- **Pagination**: `?page=1&limit=10`
- **Search**: `?q=search_term&page=1&limit=10`

### Request Body Example (POST/PUT)

```json
{
  "first_name": "John",
  "last_name": "Doe",
  "phone": "(475) 632-5896",
  "email": "john.doe@example.com",
  "address": "2443 Sierra Nevada Road",
  "state": "CA",
  "district": "CA",
  "city": "Mammoth Lake",
  "zip_code": "93546"
}
```

### Response Format

```json
{
  "success": true,
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 25,
    "totalPages": 3
  }
}
```

## Database Schema

The `records` table includes:
- Auto-incrementing ID
- All form fields (first_name, last_name, phone, email, address, state, district, city, zip_code)
- Timestamps (created_at, updated_at)
- Automatic updated_at trigger
- Indexes on email, phone, city, and state for performance

## Error Handling

The API returns consistent error responses:
- `400` - Bad Request (validation errors)
- `404` - Not Found (record not found)
- `409` - Conflict (duplicate email)
- `500` - Internal Server Error

## Development

- **Auto-reload**: Use `npm run dev` for development
- **Database setup**: Run `npm run setup-db` to initialize database
- **Logs**: All requests are logged with Morgan
- **Security**: Helmet provides security headers

## Testing the API

1. **Health check**: `GET http://localhost:3000/health`
2. **Create record**: `POST http://localhost:3000/api/records`
3. **Get records**: `GET http://localhost:3000/api/records`
4. **Search**: `GET http://localhost:3000/api/records/search?q=john`

## Project Structure

```
backend/
├── config/
│   └── database.js          # Database configuration
├── controllers/
│   └── recordController.js  # Request handlers
├── migrations/
│   └── 001_create_records_table.sql  # Database schema
├── models/
│   └── Record.js            # Data model and database operations
├── routes/
│   └── recordRoutes.js      # API route definitions
├── server.js                # Main server file
├── setup-db.js             # Database initialization script
├── package.json            # Dependencies and scripts
└── README.md               # This file
```
