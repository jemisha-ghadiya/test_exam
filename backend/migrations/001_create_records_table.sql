-- Migration Script for Records Table
-- Run this in pgAdmin to create the table structure

-- Create records table with all form fields
CREATE TABLE IF NOT EXISTS records (
    id SERIAL PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    address TEXT NOT NULL,
    state VARCHAR(50) NOT NULL,
    district VARCHAR(50) NOT NULL,
    city VARCHAR(100) NOT NULL,
    zip_code VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_records_email ON records(email);
CREATE INDEX IF NOT EXISTS idx_records_phone ON records(phone);
CREATE INDEX IF NOT EXISTS idx_records_city ON records(city);
CREATE INDEX IF NOT EXISTS idx_records_state ON records(state);

-- Create function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at when record is modified
CREATE TRIGGER update_records_updated_at 
    BEFORE UPDATE ON records 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Insert sample data (optional - you can comment this out if you don't want sample data)
INSERT INTO records (first_name, last_name, phone, email, address, state, district, city, zip_code) VALUES
('John', 'Doe', '(475) 632-5896', 'john.doe@example.com', '2443 Sierra Nevada Road', 'CA', 'CA', 'Mammoth Lake', '93546'),
('Jane', 'Smith', '(208) 555-0112', 'jane.smith@example.com', '738 N JORDAN ST ALLENTOWN PA 18102-1841', 'PA', 'PA', 'Allentown', '18102')
ON CONFLICT (email) DO NOTHING;

-- Verify table creation
SELECT 'Records table created successfully!' as status;

-- Check if table exists and has records
DO $$
BEGIN
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'records') THEN
        RAISE NOTICE 'Table "records" created successfully';
    ELSE
        RAISE EXCEPTION 'Table "records" was not created';
    END IF;
END $$;
