import express from 'express';
import {
  getRecords,
  getRecordById,
  createRecord,
  updateRecord,
  deleteRecord,
  searchRecords
} from '../controllers/recordController.js';

const router = express.Router();

// GET /api/records - Get all records with pagination
router.get('/', getRecords);

// GET /api/records/search - Search records
router.get('/search', searchRecords);

// GET /api/records/:id - Get single record by ID
router.get('/:id', getRecordById);

// POST /api/records - Create new record
router.post('/', createRecord);

// PUT /api/records/:id - Update record
router.put('/:id', updateRecord);

// DELETE /api/records/:id - Delete record
router.delete('/:id', deleteRecord);

export default router;
