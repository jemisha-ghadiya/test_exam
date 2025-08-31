#!/bin/bash

echo "🚀 Running Database Migration..."

# Database connection details
DB_USER="postgres"
DB_HOST="localhost"
DB_NAME="test_database"
DB_PORT="5432"

# Check if psql is available
if ! command -v psql &> /dev/null; then
    echo "❌ Error: psql command not found. Please install PostgreSQL client tools."
    exit 1
fi

# Run the migration
echo "📋 Executing migration: 001_create_records_table.sql"
psql -U $DB_USER -h $DB_HOST -d $DB_NAME -p $DB_PORT -f migrations/001_create_records_table.sql

if [ $? -eq 0 ]; then
    echo "✅ Migration completed successfully!"
    echo "🎉 Your records table is now ready!"
else
    echo "❌ Migration failed. Please check the error messages above."
    echo "💡 Make sure:"
    echo "   - PostgreSQL is running"
    echo "   - Database 'test_database' exists"
    echo "   - User 'postgres' has proper permissions"
fi
