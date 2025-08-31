'use client';

import { useState, useEffect } from 'react';
import { Edit, ChevronLeft, ChevronRight, Save, X, Loader2, AlertCircle } from 'lucide-react';

interface Record {
  id: number;
  first_name: string;
  last_name: string;
  phone: string;
  email: string;
  address: string;
  state: string;
  district: string;
  city: string;
  zip_code: string;
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface ValidationErrors {
  first_name?: string;
  last_name?: string;
  phone?: string;
  email?: string;
  address?: string;
  state?: string;
  district?: string;
  city?: string;
  zip_code?: string;
}

// Phone number formatting function
const formatPhoneNumber = (value: string): string => {
  const cleaned = value.replace(/\D/g, '');
  if (cleaned.length <= 3) return cleaned;
  if (cleaned.length <= 6) return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3)}`;
  if (cleaned.length <= 10) return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6, 10)}`;
};

// API service functions
const API_BASE_URL = 'http://localhost:3001/api';

const apiService = {
  async getRecords(page: number = 1, limit: number = 10): Promise<ApiResponse<Record[]>> {
    const response = await fetch(`${API_BASE_URL}/records?page=${page}&limit=${limit}`);
    return response.json();
  },

  async createRecord(recordData: Omit<Record, 'id'>): Promise<ApiResponse<Record>> {
    const response = await fetch(`${API_BASE_URL}/records`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(recordData),
    });
    return response.json();
  },

  async updateRecord(id: number, recordData: Omit<Record, 'id'>): Promise<ApiResponse<Record>> {
    const response = await fetch(`${API_BASE_URL}/records/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(recordData),
    });
    return response.json();
  },

  async deleteRecord(id: number): Promise<ApiResponse<Record>> {
    const response = await fetch(`${API_BASE_URL}/records/${id}`, {
      method: 'DELETE',
    });
    return response.json();
  },
};

// Validation functions
const validateField = (name: string, value: string): string | undefined => {
  switch (name) {
    case 'first_name':
      if (!value.trim()) return 'First name is required';
      if (value.trim().length < 2) return 'First name must be at least 2 characters';
      if (value.trim().length > 50) return 'First name must be less than 50 characters';
      if (!/^[a-zA-Z\s]+$/.test(value.trim())) return 'First name can only contain letters and spaces';
      break;
    
    case 'last_name':
      if (!value.trim()) return 'Last name is required';
      if (value.trim().length < 2) return 'Last name must be at least 2 characters';
      if (value.trim().length > 50) return 'Last name must be less than 50 characters';
      if (!/^[a-zA-Z\s]+$/.test(value.trim())) return 'Last name can only contain letters and spaces';
      break;
    
    case 'phone':
      if (!value.trim()) return 'Phone number is required';
      if (!/^[\+]?[1-9][\d]{0,15}$/.test(value.replace(/[\s\-\(\)]/g, ''))) {
        return 'Please enter a valid phone number';
      }
      break;
    
    case 'email':
      if (!value.trim()) return 'Email address is required';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
        return 'Please enter a valid email address';
      }
      break;
    
    case 'address':
      if (!value.trim()) return 'Address is required';
      if (value.trim().length < 10) return 'Address must be at least 10 characters';
      if (value.trim().length > 500) return 'Address must be less than 500 characters';
      break;
    
    case 'state':
      if (!value.trim()) return 'State is required';
      break;
    
    case 'district':
      if (!value.trim()) return 'District is required';
      break;
    
    case 'city':
      if (!value.trim()) return 'City is required';
      if (value.trim().length < 2) return 'City must be at least 2 characters';
      if (value.trim().length > 100) return 'City must be less than 100 characters';
      if (!/^[a-zA-Z\s]+$/.test(value.trim())) return 'City can only contain letters and spaces';
      break;
    
    case 'zip_code':
      if (!value.trim()) return 'Zip code is required';
      if (!/^\d{5}(-\d{4})?$/.test(value.trim())) {
        return 'Please enter a valid zip code (e.g., 12345 or 12345-6789)';
      }
      break;
  }
  return undefined;
};

const validateForm = (formData: Omit<Record, 'id'>): ValidationErrors => {
  const errors: ValidationErrors = {};
  
  Object.keys(formData).forEach(field => {
    const error = validateField(field, formData[field as keyof Omit<Record, 'id'>]);
    if (error) {
      errors[field as keyof ValidationErrors] = error;
    }
  });
  
  return errors;
};

export default function Home() {
  const [formData, setFormData] = useState<Omit<Record, 'id'>>({
    first_name: '',
    last_name: '',
    phone: '',
    email: '',
    address: '',
    state: 'CA',
    district: 'CA',
    city: '',
    zip_code: ''
  });

  const [records, setRecords] = useState<Record[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});
  const [touchedFields, setTouchedFields] = useState<Set<string>>(new Set());

  const [editingId, setEditingId] = useState<number | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // Fetch records on component mount and when pagination changes
  useEffect(() => {
    fetchRecords();
  }, [currentPage, entriesPerPage]);

  const fetchRecords = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await apiService.getRecords(currentPage, entriesPerPage);
      
      if (response.success) {
        setRecords(response.data);
        if (response.pagination) {
          setTotalRecords(response.pagination.total);
          setTotalPages(response.pagination.totalPages);
        }
      } else {
        setError(response.error || 'Failed to fetch records');
      }
    } catch (err) {
      setError('Network error occurred while fetching records');
      console.error('Error fetching records:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    if (name === 'phone') {
      // Format phone number as user types
      const formatted = formatPhoneNumber(value);
      setFormData((prev: typeof formData) => ({
        ...prev,
        [name]: formatted
      }));
    } else if (name === 'state') {
      // Reset district when state changes (cascading dropdown)
      setFormData((prev: typeof formData) => ({
        ...prev,
        [name]: value,
        district: ''
      }));
    } else {
      setFormData((prev: typeof formData) => ({
        ...prev,
        [name]: value
      }));
    }

    // Mark field as touched
    setTouchedFields((prev: Set<string>) => new Set(prev).add(name));

    // Clear validation error for this field
    if (validationErrors[name as keyof ValidationErrors]) {
      setValidationErrors((prev: ValidationErrors) => ({
        ...prev,
        [name]: undefined
      }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setTouchedFields((prev: Set<string>) => new Set(prev).add(name));
    
    // Validate field on blur
    const error = validateField(name, value);
    setValidationErrors((prev: ValidationErrors) => ({
      ...prev,
      [name]: error
    }));
  };

  const resetForm = () => {
    setFormData({
      first_name: '',
      last_name: '',
      phone: '',
      email: '',
      address: '',
      state: 'CA',
      district: 'CA',
      city: '',
      zip_code: ''
    });
    setIsEditing(false);
    setEditingId(null);
    setError(null);
    setSuccessMessage(null);
    setValidationErrors({});
    setTouchedFields(new Set());
  };

  const handleEdit = (record: Record) => {
    setFormData({
      first_name: record.first_name,
      last_name: record.last_name,
      phone: record.phone,
      email: record.email,
      address: record.address,
      state: record.state,
      district: record.district,
      city: record.city,
      zip_code: record.zip_code
    });
    setIsEditing(true);
    setEditingId(record.id);
    setError(null);
    setSuccessMessage(null);
    setValidationErrors({});
    setTouchedFields(new Set());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Mark all fields as touched
    const allFields = Object.keys(formData);
    setTouchedFields(new Set(allFields));
    
    // Validate entire form
    const errors = validateForm(formData);
    setValidationErrors(errors);
    
    // If there are validation errors, don't submit
    if (Object.keys(errors).length > 0) {
      setError('Please fix the validation errors before submitting');
      return;
    }
    
    try {
      setLoading(true);
      setError(null);
      setSuccessMessage(null);

      if (isEditing && editingId) {
        // Update existing record
        const response = await apiService.updateRecord(editingId, formData);
        
        if (response.success) {
          setSuccessMessage('Record updated successfully!');
          await fetchRecords(); // Refresh the list
          resetForm();
        } else {
          setError(response.error || 'Failed to update record');
        }
      } else {
        // Create new record
        const response = await apiService.createRecord(formData);
        
        if (response.success) {
          setSuccessMessage('Record created successfully!');
          await fetchRecords(); // Refresh the list
          resetForm();
        } else {
          setError(response.error || 'Failed to create record');
        }
      }
    } catch (err) {
      setError('Network error occurred. Please try again.');
      console.error('Error saving record:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this record?')) {
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const response = await apiService.deleteRecord(id);
      
      if (response.success) {
        setSuccessMessage('Record deleted successfully!');
        await fetchRecords(); // Refresh the list
        if (editingId === id) {
          resetForm();
        }
      } else {
        setError(response.error || 'Failed to delete record');
      }
    } catch (err) {
      setError('Network error occurred while deleting record');
      console.error('Error deleting record:', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  const handleEntriesPerPageChange = (newEntries: number) => {
    setEntriesPerPage(newEntries);
    setCurrentPage(1);
  };

  // Clear success message after 3 seconds
  useEffect(() => {
    if (successMessage) {
      const timer = setTimeout(() => setSuccessMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [successMessage]);

  // Helper function to check if field has error
  const hasError = (fieldName: string) => {
    return touchedFields.has(fieldName) && validationErrors[fieldName as keyof ValidationErrors];
  };

  // Helper function to get field error message
  const getFieldError = (fieldName: string) => {
    return validationErrors[fieldName as keyof ValidationErrors];
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="text-xl font-semibold text-gray-900">Coding Test</div>
            <div className="text-xl font-semibold text-gray-900">Company.com</div>
            <div className="text-xl font-semibold text-gray-900">User SA</div>
          </div>
        </div>
      </div>

      {/* Main Title */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            <h1 className="text-3xl font-bold text-center text-gray-900">Technical Test</h1>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Alert Messages */}
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md flex items-center gap-2">
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
            {error}
          </div>
        )}
        
        {successMessage && (
          <div className="mb-4 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-md flex items-center gap-2">
            <div className="h-5 w-5 flex-shrink-0 rounded-full bg-green-200 flex items-center justify-center">
              <div className="h-2 w-2 rounded-full bg-green-600"></div>
            </div>
            {successMessage}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Panel - Add/Edit Record Form */}
          <div className="lg:col-span-1 bg-white rounded-lg shadow-md p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                {isEditing ? 'Edit Record' : 'Add / Edit the single record Here'}
              </h2>
              {isEditing && (
                <button
                  onClick={resetForm}
                  className="text-gray-500 hover:text-gray-700 p-1"
                  title="Cancel Edit"
                  disabled={loading}
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* First Name and Last Name */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    First Name <span className="text-red-500 font-bold">*</span>
                  </label>
                  <input
                    type="text"
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    required
                    disabled={loading}
                    className={`w-full h-10 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors ${
                      hasError('first_name') 
                        ? 'border-red-500 focus:ring-red-500 bg-red-50' 
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                    placeholder="Enter first name"
                  />
                  {hasError('first_name') && (
                    <p className="text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4 flex-shrink-0" />
                      {getFieldError('first_name')}
                    </p>
                  )}
                </div>
                
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Last Name <span className="text-red-500 font-bold">*</span>
                  </label>
                  <input
                    type="text"
                    name="last_name"
                    value={formData.last_name}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    required
                    disabled={loading}
                    className={`w-full h-10 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors ${
                      hasError('last_name') 
                        ? 'border-red-500 focus:ring-red-500 bg-red-50' 
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                    placeholder="Enter last name"
                  />
                  {hasError('last_name') && (
                    <p className="text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4 flex-shrink-0" />
                      {getFieldError('last_name')}
                    </p>
                  )}
                </div>
              </div>

              {/* Phone */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Phone (Primary) <span className="text-red-500 font-bold">*</span>
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  required
                  disabled={loading}
                  className={`w-full h-10 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors ${
                    hasError('phone') 
                      ? 'border-red-500 focus:ring-red-500 bg-red-50' 
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                  placeholder="Enter phone number"
                />
                {hasError('phone') && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <AlertCircle className="h-4 w-4 flex-shrink-0" />
                    {getFieldError('phone')}
                  </p>
                )}
              </div>

              {/* Email */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Email <span className="text-red-500 font-bold">*</span>
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  required
                  disabled={loading}
                  className={`w-full h-10 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors ${
                    hasError('email') 
                      ? 'border-red-500 focus:ring-red-500 bg-red-50' 
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                  placeholder="Enter email address"
                />
                {hasError('email') && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <AlertCircle className="h-4 w-4 flex-shrink-0" />
                    {getFieldError('email')}
                  </p>
                )}
              </div>

              {/* Address */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Address <span className="text-red-500 font-bold">*</span>
                </label>
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleInputChange}
                  onBlur={handleBlur}
                  required
                  disabled={loading}
                  className={`w-full h-10 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors ${
                    hasError('address') 
                      ? 'border-red-500 focus:ring-red-500 bg-red-50' 
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                  placeholder="Enter full address"
                />
                {hasError('address') && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <AlertCircle className="h-4 w-4 flex-shrink-0" />
                    {getFieldError('address')}
                  </p>
                )}
              </div>

              {/* State, District, City, Zip Code */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    State <span className="text-red-500 font-bold">*</span>
                  </label>
                  <select
                    name="state"
                    value={formData.state}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    required
                    disabled={loading}
                    className={`w-full h-10 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors ${
                      hasError('state') 
                        ? 'border-red-500 focus:ring-red-500 bg-red-50' 
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <option value="CA">CA</option>
                    <option value="NY">NY</option>
                    <option value="TX">TX</option>
                    <option value="FL">FL</option>
                    <option value="IL">IL</option>
                    <option value="PA">PA</option>
                  </select>
                  {hasError('state') && (
                    <p className="text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4 flex-shrink-0" />
                      {getFieldError('state')}
                    </p>
                  )}
                </div>
                
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    District <span className="text-red-500 font-bold">*</span>
                  </label>
                  <select
                    name="district"
                    value={formData.district}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    required
                    disabled={loading}
                    className={`w-full h-10 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors ${
                      hasError('district') 
                        ? 'border-red-500 focus:ring-red-500 bg-red-50' 
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    <option value="CA">CA</option>
                    <option value="NY">NY</option>
                    <option value="TX">TX</option>
                    <option value="FL">FL</option>
                    <option value="IL">IL</option>
                    <option value="PA">PA</option>
                  </select>
                  {hasError('district') && (
                    <p className="text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4 flex-shrink-0" />
                      {getFieldError('district')}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    City <span className="text-red-500 font-bold">*</span>
                  </label>
                  <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    required
                    disabled={loading}
                    className={`w-full h-10 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors ${
                      hasError('city') 
                        ? 'border-red-500 focus:ring-red-500 bg-red-50' 
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                    placeholder="Enter city"
                  />
                  {hasError('city') && (
                    <p className="text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4 flex-shrink-0" />
                      {getFieldError('city')}
                    </p>
                  )}
                </div>
                
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Zip Code <span className="text-red-500 font-bold">*</span>
                  </label>
                  <input
                    type="text"
                    name="zip_code"
                    value={formData.zip_code}
                    onChange={handleInputChange}
                    onBlur={handleBlur}
                    required
                    disabled={loading}
                    className={`w-full h-10 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed transition-colors ${
                      hasError('zip_code') 
                        ? 'border-red-500 focus:ring-red-500 bg-red-50' 
                        : 'border-gray-300 hover:border-gray-400'
                    }`}
                    placeholder="Enter zip code"
                  />
                  {hasError('zip_code') && (
                    <p className="text-sm text-red-600 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4 flex-shrink-0" />
                      {getFieldError('zip_code')}
                    </p>
                  )}
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="pt-6 space-y-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-12 bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors flex items-center justify-center gap-2 disabled:bg-blue-400 disabled:cursor-not-allowed font-medium"
                >
                  {loading ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <Save className="h-5 w-5" />
                  )}
                  {loading ? 'Processing...' : (isEditing ? 'Update Record' : 'Save Record')}
                </button>
                
                {isEditing && (
                  <button
                    type="button"
                    onClick={resetForm}
                    disabled={loading}
                    className="w-full h-12 px-4 py-3 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors disabled:bg-gray-100 disabled:cursor-not-allowed font-medium"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Right Panel - List of Records Table */}
          <div className="lg:col-span-2 bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6 text-center">
              Show the List of records
            </h2>
            
            {loading && records.length === 0 ? (
              <div className="text-center py-12">
                <Loader2 className="h-8 w-8 animate-spin mx-auto text-blue-600 mb-4" />
                <div className="text-gray-500 text-lg">Loading records...</div>
              </div>
            ) : records.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-500 text-lg mb-2">No records found</div>
                <div className="text-gray-400 text-sm">Add your first record using the form on the left</div>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Action
                        </th>
                        <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          First Name
                        </th>
                        <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Last Name
                        </th>
                        <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Phone
                        </th>
                        <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Email
                        </th>
                        <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Address
                        </th>
                        <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          City
                        </th>
                        <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Zip
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {records.map((record: Record) => (
                        <tr key={record.id} className="hover:bg-gray-50">
                          <td className="px-3 py-4 whitespace-nowrap">
                            <div className="flex space-x-2">
                              <button 
                                onClick={() => handleEdit(record)}
                                disabled={loading}
                                className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                title="Edit Record"
                              >
                                <Edit className="h-4 w-4" />
                              </button>
                              <button 
                                onClick={() => handleDelete(record.id)}
                                disabled={loading}
                                className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                title="Delete Record"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                          <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-900">
                            {record.first_name}
                          </td>
                          <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-900">
                            {record.last_name}
                          </td>
                          <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-900">
                            {record.phone}
                          </td>
                          <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-900">
                            {record.email}
                          </td>
                          <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-900 max-w-xs truncate">
                            {record.address}
                          </td>
                          <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-900">
                            {record.city}
                          </td>
                          <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-900">
                            {record.zip_code}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between mt-6">
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-700">Show</span>
                    <select 
                      value={entriesPerPage}
                      onChange={(e: React.ChangeEvent<HTMLSelectElement>) => handleEntriesPerPageChange(Number(e.target.value))}
                      disabled={loading}
                      className="px-2 py-1 border border-gray-300 rounded text-sm disabled:bg-gray-100 disabled:cursor-not-allowed"
                    >
                      <option value={10}>10</option>
                      <option value={25}>25</option>
                      <option value={50}>50</option>
                    </select>
                    <span className="text-sm text-gray-700">entries per page</span>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-700">
                      {totalRecords > 0 ? `${((currentPage - 1) * entriesPerPage) + 1}-${Math.min(currentPage * entriesPerPage, totalRecords)} of ${totalRecords}` : '0-0 of 0'}
                    </span>
                    <div className="flex space-x-1">
                      <button 
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1 || loading}
                        className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages || loading}
                        className="p-1 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
