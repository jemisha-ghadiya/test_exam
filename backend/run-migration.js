import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pool from './config/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runMigration() {
  try {
    console.log('🚀 Running Database Migration...');
    
    // Read the migration file
    const migrationPath = path.join(__dirname, 'migrations', '001_create_records_table.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    console.log('📋 Executing migration: 001_create_records_table.sql');
    
    // Execute the entire migration as one query
    try {
      await pool.query(migrationSQL);
      console.log('✅ Migration SQL executed successfully');
    } catch (error) {
      console.error('❌ SQL execution error:', error.message);
      throw error;
    }
    
    console.log('✅ Migration completed successfully!');
    console.log('🎉 Your records table is now ready!');
    
    // Verify the table was created
    try {
      const result = await pool.query("SELECT COUNT(*) as count FROM records");
      console.log(`📊 Total records in table: ${result.rows[0].count}`);
    } catch (error) {
      console.log('⚠️  Could not verify record count, but table should be created');
    }
    
  } catch (error) {
    console.error('❌ Migration failed:', error.message);
    console.log('💡 Please check:');
    console.log('   - PostgreSQL is running');
    console.log('   - Database credentials are correct');
    console.log('   - Database exists');
  } finally {
    await pool.end();
  }
}

// Run the migration
runMigration();
