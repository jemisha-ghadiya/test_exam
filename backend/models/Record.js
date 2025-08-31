import pool from '../config/database.js';

class Record {
  // Create a new record
  static async create(recordData) {
    const { first_name, last_name, phone, email, address, state, district, city, zip_code } = recordData;
    
    const query = `
      INSERT INTO records (first_name, last_name, phone, email, address, state, district, city, zip_code)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;
    
    const values = [first_name, last_name, phone, email, address, state, district, city, zip_code];
    
    try {
      const result = await pool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw error;
    }
  }

  // Get all records with pagination, search, and sorting
  static async findAll(page = 1, limit = 8, search = '', sortBy = '', sortOrder = 'asc') {
    const offset = (page - 1) * limit;
    
    // Build WHERE clause for search
    let whereClause = '';
    let searchParams = [];
    let paramIndex = 1;
    
    if (search && search.trim()) {
      whereClause = `WHERE (
        first_name ILIKE $${paramIndex} OR 
        last_name ILIKE $${paramIndex} OR 
        email ILIKE $${paramIndex} OR 
        phone ILIKE $${paramIndex} OR 
        address ILIKE $${paramIndex} OR 
        city ILIKE $${paramIndex} OR 
        state ILIKE $${paramIndex} OR 
        district ILIKE $${paramIndex} OR 
        zip_code ILIKE $${paramIndex}
      )`;
      searchParams.push(`%${search.trim()}%`);
      paramIndex++;
    }
    
    // Build ORDER BY clause for sorting
    let orderClause = 'ORDER BY created_at DESC';
    const validSortColumns = ['first_name', 'last_name', 'phone', 'email', 'city', 'zip_code', 'created_at'];
    const validSortOrders = ['asc', 'desc'];
    
    if (sortBy && validSortColumns.includes(sortBy) && validSortOrders.includes(sortOrder.toLowerCase())) {
      orderClause = `ORDER BY ${sortBy} ${sortOrder.toUpperCase()}`;
    }
    
    const query = `
      SELECT * FROM records 
      ${whereClause}
      ${orderClause}
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;
    
    const countQuery = `
      SELECT COUNT(*) FROM records 
      ${whereClause}
    `;
    
    const queryParams = [...searchParams, limit, offset];
    const countParams = [...searchParams];
    
    try {
      const [recordsResult, countResult] = await Promise.all([
        pool.query(query, queryParams),
        pool.query(countQuery, countParams)
      ]);
      
      return {
        records: recordsResult.rows,
        total: parseInt(countResult.rows[0].count),
        page,
        limit,
        totalPages: Math.ceil(parseInt(countResult.rows[0].count) / limit)
      };
    } catch (error) {
      throw error;
    }
  }

  // Get record by ID
  static async findById(id) {
    const query = 'SELECT * FROM records WHERE id = $1';
    
    try {
      const result = await pool.query(query, [id]);
      return result.rows[0] || null;
    } catch (error) {
      throw error;
    }
  }

  // Get record by email
  static async findByEmail(email) {
    const query = 'SELECT * FROM records WHERE email = $1';
    
    try {
      const result = await pool.query(query, [email]);
      return result.rows[0] || null;
    } catch (error) {
      throw error;
    }
  }

  // Update record
  static async update(id, updateData) {
    const { first_name, last_name, phone, email, address, state, district, city, zip_code } = updateData;
    
    const query = `
      UPDATE records 
      SET first_name = $1, last_name = $2, phone = $3, email = $4, 
          address = $5, state = $6, district = $7, city = $8, zip_code = $9
      WHERE id = $10
      RETURNING *
    `;
    
    const values = [first_name, last_name, phone, email, address, state, district, city, zip_code, id];
    
    try {
      const result = await pool.query(query, values);
      return result.rows[0] || null;
    } catch (error) {
      throw error;
    }
  }

  // Delete record
  static async delete(id) {
    const query = 'DELETE FROM records WHERE id = $1 RETURNING *';
    
    try {
      const result = await pool.query(query, [id]);
      return result.rows[0] || null;
    } catch (error) {
      throw error;
    }
  }

  // Search records
  static async search(searchTerm, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    
    const query = `
      SELECT * FROM records 
      WHERE first_name ILIKE $1 OR last_name ILIKE $1 OR email ILIKE $1 OR city ILIKE $1
      ORDER BY created_at DESC 
      LIMIT $2 OFFSET $3
    `;
    
    const countQuery = `
      SELECT COUNT(*) FROM records 
      WHERE first_name ILIKE $1 OR last_name ILIKE $1 OR email ILIKE $1 OR city ILIKE $1
    `;
    
    const searchPattern = `%${searchTerm}%`;
    
    try {
      const [recordsResult, countResult] = await Promise.all([
        pool.query(query, [searchPattern, limit, offset]),
        pool.query(countQuery, [searchPattern])
      ]);
      
      return {
        records: recordsResult.rows,
        total: parseInt(countResult.rows[0].count),
        page,
        limit,
        totalPages: Math.ceil(parseInt(countResult.rows[0].count) / limit)
      };
    } catch (error) {
      throw error;
    }
  }
}

export default Record;
