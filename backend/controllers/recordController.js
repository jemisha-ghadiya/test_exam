import Record from '../models/Record.js';

// Get all records with pagination, search, and sorting
export const getRecords = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 8, 
      search = '', 
      sortBy = '', 
      sortOrder = 'asc' 
    } = req.query;
    
    const result = await Record.findAll(
      parseInt(page), 
      parseInt(limit), 
      search, 
      sortBy, 
      sortOrder
    );
    
    res.status(200).json({
      success: true,
      data: result.records,
      pagination: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages
      }
    });
  } catch (error) {
    console.error('Error fetching records:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch records',
      message: error.message
    });
  }
};

// Get single record by ID
export const getRecordById = async (req, res) => {
  try {
    const { id } = req.params;
    const record = await Record.findById(id);
    
    if (!record) {
      return res.status(404).json({
        success: false,
        error: 'Record not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: record
    });
  } catch (error) {
    console.error('Error fetching record:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch record',
      message: error.message
    });
  }
};

// Create new record
export const createRecord = async (req, res) => {
  try {
    const { first_name, last_name, phone, email, address, state, district, city, zip_code } = req.body;
    
    // Validation
    if (!first_name || !last_name || !phone || !email || !address || !state || !district || !city || !zip_code) {
      return res.status(400).json({
        success: false,
        error: 'All fields are required'
      });
    }
    
    // Check if email already exists
    const existingRecord = await Record.findByEmail(email);
    if (existingRecord) {
      return res.status(409).json({
        success: false,
        error: 'Email already exists'
      });
    }
    
    const recordData = {
      first_name,
      last_name,
      phone,
      email,
      address,
      state,
      district,
      city,
      zip_code
    };
    
    const newRecord = await Record.create(recordData);
    
    res.status(201).json({
      success: true,
      message: 'Record created successfully',
      data: newRecord
    });
  } catch (error) {
    console.error('Error creating record:', error);
    
    if (error.code === '23505') { // Unique constraint violation
      return res.status(409).json({
        success: false,
        error: 'Email already exists'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to create record',
      message: error.message
    });
  }
};

// Update record
export const updateRecord = async (req, res) => {
  try {
    const { id } = req.params;
    const { first_name, last_name, phone, email, address, state, district, city, zip_code } = req.body;
    
    // Validation
    if (!first_name || !last_name || !phone || !email || !address || !state || !district || !city || !zip_code) {
      return res.status(400).json({
        success: false,
        error: 'All fields are required'
      });
    }
    
    // Check if record exists
    const existingRecord = await Record.findById(id);
    if (!existingRecord) {
      return res.status(404).json({
        success: false,
        error: 'Record not found'
      });
    }
    
    // Check if email is being changed and if it already exists
    if (email !== existingRecord.email) {
      const emailExists = await Record.findByEmail(email);
      if (emailExists) {
        return res.status(409).json({
          success: false,
          error: 'Email already exists'
        });
      }
    }
    
    const updateData = {
      first_name,
      last_name,
      phone,
      email,
      address,
      state,
      district,
      city,
      zip_code
    };
    
    const updatedRecord = await Record.update(id, updateData);
    
    res.status(200).json({
      success: true,
      message: 'Record updated successfully',
      data: updatedRecord
    });
  } catch (error) {
    console.error('Error updating record:', error);
    
    if (error.code === '23505') { // Unique constraint violation
      return res.status(409).json({
        success: false,
        error: 'Email already exists'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to update record',
      message: error.message
    });
  }
};

// Delete record
export const deleteRecord = async (req, res) => {
  try {
    const { id } = req.params;
    
    // Check if record exists
    const existingRecord = await Record.findById(id);
    if (!existingRecord) {
      return res.status(404).json({
        success: false,
        error: 'Record not found'
      });
    }
    
    const deletedRecord = await Record.delete(id);
    
    res.status(200).json({
      success: true,
      message: 'Record deleted successfully',
      data: deletedRecord
    });
  } catch (error) {
    console.error('Error deleting record:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to delete record',
      message: error.message
    });
  }
};

// Search records
export const searchRecords = async (req, res) => {
  try {
    const { q, page = 1, limit = 10 } = req.query;
    
    if (!q) {
      return res.status(400).json({
        success: false,
        error: 'Search query is required'
      });
    }
    
    const result = await Record.search(q, parseInt(page), parseInt(limit));
    
    res.status(200).json({
      success: true,
      data: result.records,
      pagination: {
        page: result.page,
        limit: result.limit,
        total: result.total,
        totalPages: result.totalPages
      }
    });
  } catch (error) {
    console.error('Error searching records:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to search records',
      message: error.message
    });
  }
};
