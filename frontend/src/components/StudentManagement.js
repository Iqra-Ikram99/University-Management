import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'https://university-management-2khp.onrender.com/api';

function StudentManagement() {
  const [students, setStudents] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    rollNumber: '',
    semester: '',
    address: { street: '', city: '', state: '', pincode: '' },
    department: ''
  });
  const [editingId, setEditingId] = useState(null);

  // Fetch data on component mount
  useEffect(() => {
    fetchStudents();
    fetchDepartments();
  }, []);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/students`);
      setStudents(response.data);
      setError('');
    } catch (error) {
      console.error('Error fetching students:', error);
      setError('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await axios.get(`${API_URL}/departments`);
      setDepartments(response.data);
    } catch (error) {
      console.error('Error fetching departments:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.name || !formData.rollNumber || !formData.semester || !formData.department) {
      setError('Please fill all required fields');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      if (editingId) {
        // Update existing student
        await axios.put(`${API_URL}/students/${editingId}`, formData);
        setSuccess('Student updated successfully!');
        setEditingId(null);
      } else {
        // Add new student
        const response = await axios.post(`${API_URL}/students`, formData);
        console.log('Student added:', response.data);
        setSuccess('Student added successfully!');
      }
      
      // Reset form and refresh list
      resetForm();
      await fetchStudents();
      
      // Clear success message after 3 seconds
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('Error saving student:', error);
      if (error.response?.data?.error) {
        setError(error.response.data.error);
      } else {
        setError('Failed to save student. Please check all fields.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (student) => {
    setEditingId(student._id);
    setFormData({
      name: student.name,
      rollNumber: student.rollNumber,
      semester: student.semester,
      address: student.address || { street: '', city: '', state: '', pincode: '' },
      department: student.department?._id || student.department
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete student "${name}"?`)) {
      setLoading(true);
      try {
        await axios.delete(`${API_URL}/students/${id}`);
        setSuccess('Student deleted successfully!');
        await fetchStudents();
        setTimeout(() => setSuccess(''), 3000);
      } catch (error) {
        console.error('Error deleting student:', error);
        setError('Failed to delete student');
      } finally {
        setLoading(false);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      rollNumber: '',
      semester: '',
      address: { street: '', city: '', state: '', pincode: '' },
      department: ''
    });
    setEditingId(null);
    setError('');
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAddressChange = (e) => {
    setFormData({
      ...formData,
      address: { ...formData.address, [e.target.name]: e.target.value }
    });
  };

  return (
    <div>
      <h2>📚 Student Management</h2>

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

      {/* Add/Edit Student Form */}
      <div className="form-container">
        <h3>{editingId ? '✏️ Edit Student' : '➕ Add New Student'}</h3>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="name"
            placeholder="Full Name"
            value={formData.name}
            onChange={handleChange}
            required
          />
          <input
            type="text"
            name="rollNumber"
            placeholder="Roll Number"
            value={formData.rollNumber}
            onChange={handleChange}
            required
          />
          <input
            type="number"
            name="semester"
            placeholder="Semester"
            value={formData.semester}
            onChange={handleChange}
            required
          />
          
          <h4>📍 Address </h4>
          <input
            type="text"
            name="street"
            placeholder="Street"
            value={formData.address.street}
            onChange={handleAddressChange}
          />
          <input
            type="text"
            name="city"
            placeholder="City"
            value={formData.address.city}
            onChange={handleAddressChange}
          />
          <input
            type="text"
            name="state"
            placeholder="State"
            value={formData.address.state}
            onChange={handleAddressChange}
          />
          <input
            type="text"
            name="pincode"
            placeholder="Pincode"
            value={formData.address.pincode}
            onChange={handleAddressChange}
          />
          
          <select
            name="department"
            value={formData.department}
            onChange={handleChange}
            required
          >
            <option value="">Select Department</option>
            {departments.map(dept => (
              <option key={dept._id} value={dept._id}>
                {dept.name}
              </option>
            ))}
          </select>
          
          <button type="submit" disabled={loading}>
            {loading ? '⏳ Processing...' : (editingId ? '✏️ Update Student' : '➕ Add Student')}
          </button>
          {editingId && (
            <button type="button" onClick={resetForm}>
              ❌ Cancel
            </button>
          )}
        </form>
      </div>

      {/* Students List */}
      <div className="data-table">
        <h3>📋 Students List</h3>
        {loading && students.length === 0 ? (
          <div className="loading">Loading students...</div>
        ) : students.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Roll No</th>
                <th>Semester</th>
                <th>Address</th>
                <th>Department</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {students.map(student => (
                <tr key={student._id}>
                  <td>{student.name}</td>
                  <td>{student.rollNumber}</td>
                  <td>{student.semester}</td>
                  <td>
                    <div className="address-block">
                      🏠 {student.address?.street}<br/>
                      📍 {student.address?.city}, {student.address?.state}<br/>
                      📮 {student.address?.pincode}
                    </div>
                  </td>
                  <td>
                    <span className="department-badge">
                      {student.department?.name || 'Not Assigned'}
                    </span>
                  </td>
                  <td>
                    <button onClick={() => handleEdit(student)}>✏️ Edit</button>
                    <button onClick={() => handleDelete(student._id, student.name)}>🗑️ Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">📚</div>
            <p>No students added yet</p>
            <small>Use the form above to add your first student</small>
          </div>
        )}
      </div>
    </div>
  );
}

export default StudentManagement;