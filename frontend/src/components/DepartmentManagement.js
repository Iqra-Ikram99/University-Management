import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'https://university-management-2khp.onrender.com/api';

function DepartmentManagement() {
  const [departments, setDepartments] = useState([]);
  const [formData, setFormData] = useState({ name: '' });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Fetch departments on component mount
  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/departments`);
      setDepartments(response.data);
      setError('');
    } catch (error) {
      console.error('Error fetching departments:', error);
      setError('Failed to load departments');
    } finally {
      setLoading(false);
    }
  };

  // Handle form submit (Add or Update)
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name.trim()) {
      setError('Department name is required');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      if (editingId) {
        // UPDATE department
        await axios.put(`${API_URL}/departments/${editingId}`, formData);
        setSuccess('Department updated successfully!');
        setEditingId(null);
      } else {
        // CREATE new department
        await axios.post(`${API_URL}/departments`, formData);
        setSuccess('Department added successfully!');
      }
      
      // Reset form and refresh list
      setFormData({ name: '' });
      fetchDepartments();
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('Error saving department:', error);
      if (error.response?.data?.error) {
        setError(error.response.data.error);
      } else {
        setError('Failed to save department. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle edit button click
  const handleEdit = (dept) => {
    setEditingId(dept._id);
    setFormData({ name: dept.name });
    setError('');
    setSuccess('');
    // Scroll to form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Handle delete button click
  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete department "${name}"?`)) {
      setLoading(true);
      try {
        await axios.delete(`${API_URL}/departments/${id}`);
        setSuccess('Department deleted successfully!');
        fetchDepartments();
        setTimeout(() => setSuccess(''), 3000);
      } catch (error) {
        console.error('Error deleting department:', error);
        setError('Failed to delete department');
      } finally {
        setLoading(false);
      }
    }
  };

  // Cancel editing
  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData({ name: '' });
    setError('');
  };

  return (
    <div className="department-management">
      <h2>🏛️ Department Management</h2>
      
      {/* Success Message */}
      {success && (
        <div className="success-message">
          ✅ {success}
        </div>
      )}
      
      {/* Error Message */}
      {error && (
        <div className="error-message">
          ❌ {error}
        </div>
      )}

      {/* Add/Edit Department Form */}
      <div className="form-container">
        <h3>{editingId ? '✏️ Edit Department' : '➕ Add New Department'}</h3>
        <form onSubmit={handleSubmit}>
          <input 
            type="text" 
            name="name" 
            placeholder="Department Name (e.g., Computer Science)" 
            value={formData.name} 
            onChange={(e) => setFormData({ name: e.target.value })} 
            required 
            disabled={loading}
            autoFocus
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Processing...' : (editingId ? '✏️ Update Department' : '➕ Add Department')}
          </button>
          {editingId && (
            <button type="button" onClick={handleCancelEdit} disabled={loading}>
              ❌ Cancel
            </button>
          )}
        </form>
      </div>

      {/* Departments List */}
      <div className="data-table">
        <h3>📋 Departments List</h3>
        {loading && departments.length === 0 ? (
          <div className="loading">Loading departments...</div>
        ) : departments.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Department Name</th>
                <th>Created At</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {departments.map((dept, index) => (
                <tr key={dept._id}>
                  <td>{index + 1}</td>
                  <td>
                    <span className="department-badge">
                      🏛️ {dept.name}
                    </span>
                  </td>
                  <td>{new Date(dept.createdAt).toLocaleDateString()}</td>
                  <td>
                    <button onClick={() => handleEdit(dept)} disabled={loading}>
                      ✏️ Edit
                    </button>
                    <button onClick={() => handleDelete(dept._id, dept.name)} disabled={loading}>
                      🗑️ Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">🏛️</div>
            <p>No departments added yet</p>
            <small>Use the form above to add your first department</small>
          </div>
        )}
      </div>

      {/* Statistics */}
      {departments.length > 0 && (
        <div className="stats-card">
          <h4>📊 Statistics</h4>
          <p>Total Departments: <strong>{departments.length}</strong></p>
        </div>
      )}
    </div>
  );
}

export default DepartmentManagement;