# Records Management System

A full-stack application for managing records with CRUD operations, built with Node.js/Express backend and Next.js frontend.

## Features

- ✅ Create new records
- ✅ View all records with pagination
- ✅ Edit existing records
- ✅ Delete records
- ✅ Search functionality
- ✅ Responsive design
- ✅ Real-time form validation
- ✅ Loading states and error handling

## Tech Stack

### Backend
- Node.js with Express.js
- PostgreSQL database
- RESTful API
- CORS enabled
- Helmet security headers
- Morgan logging

### Frontend
- Next.js 15 with TypeScript
- Tailwind CSS for styling
- Lucide React icons
- Responsive design

## Quick Start

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL database
- npm or yarn

### 1. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file (copy from env.example)
cp env.example .env

# Update .env with your database credentials
DB_USER=postgres
DB_HOST=localhost
DB_NAME=test_database
DB_PASSWORD=your_password
DB_PORT=5432
PORT=3000

# Start PostgreSQL (macOS)
brew services start postgresql

# Create database
createdb test_database

# Run database migration
npm run migrate

# Start development server
npm run dev
```

The backend will be running on `http://localhost:3000`

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

The frontend will be running on `http://localhost:3001`

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/records` | Get all records with pagination |
| GET | `/api/records/:id` | Get single record by ID |
| POST | `/api/records` | Create new record |
| PUT | `/api/records/:id` | Update existing record |
| DELETE | `/api/records/:id` | Delete record |
| GET | `/api/records/search` | Search records |

## Database Schema

The `records` table contains the following fields:

- `id` - Primary key (auto-increment)
- `first_name` - First name (required)
- `last_name` - Last name (required)
- `phone` - Phone number (required)
- `email` - Email address (required, unique)
- `address` - Full address (required)
- `state` - State (required)
- `district` - District (required)
- `city` - City (required)
- `zip_code` - Zip code (required)
- `created_at` - Record creation timestamp
- `updated_at` - Record update timestamp

## Usage

1. **Create Record**: Fill out the form on the left panel and click "Save Record"
2. **View Records**: All records are displayed in the table on the right panel
3. **Edit Record**: Click the pencil icon (✏️) next to any record to edit it
4. **Update Record**: Modify the form data and click "Update Record"
5. **Delete Record**: Click the X icon (❌) next to any record to delete it
6. **Pagination**: Use the pagination controls at the bottom of the table

## Troubleshooting

### Backend Issues

1. **Database Connection Failed**
   - Ensure PostgreSQL is running
   - Check database credentials in `.env`
   - Verify database exists

2. **Port Already in Use**
   - Change PORT in `.env` file
   - Kill existing process: `lsof -ti:3000 | xargs kill -9`

### Frontend Issues

1. **API Connection Failed**
   - Ensure backend is running on port 3000
   - Check CORS configuration
   - Verify API_BASE_URL in `page.tsx`

2. **Build Errors**
   - Clear `.next` folder: `rm -rf .next`
   - Reinstall dependencies: `rm -rf node_modules && npm install`

## Development

### Backend Development
```bash
cd backend
npm run dev  # Start with nodemon for auto-reload
```

### Frontend Development
```bash
cd frontend
npm run dev  # Start Next.js development server
```

### Database Changes
```bash
cd backend
# Modify migration files in migrations/ folder
npm run migrate  # Apply migrations
```

## Production Deployment

1. **Backend**: Use PM2 or similar process manager
2. **Frontend**: Build and deploy to Vercel, Netlify, or static hosting
3. **Database**: Use managed PostgreSQL service (AWS RDS, Heroku Postgres, etc.)

## License

MIT License

