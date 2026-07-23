import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'https://university-management-2khp.onrender.com/api';

function CourseRegistration() {
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [formData, setFormData] = useState({ student: '', course: '' });
  const [selectedStudent, setSelectedStudent] = useState('');
  const [studentCourses, setStudentCourses] = useState([]);
  const [showStudentCourses, setShowStudentCourses] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [courseFormData, setCourseFormData] = useState({
    name: '',
    code: '',
    credits: ''
  });

  useEffect(() => {
    fetchCourses();
    fetchStudents();
    fetchRegistrations();
  }, []);

  const fetchCourses = async () => {
    try {
      const response = await axios.get(`${API_URL}/courses`);
      setCourses(response.data);
    } catch (error) {
      console.error('Error fetching courses:', error);
      setError('Failed to load courses');
    }
  };

  const fetchStudents = async () => {
    try {
      const response = await axios.get(`${API_URL}/students`);
      setStudents(response.data);
    } catch (error) {
      console.error('Error fetching students:', error);
      setError('Failed to load students');
    }
  };

  const fetchRegistrations = async () => {
    try {
      const response = await axios.get(`${API_URL}/registrations`);
      setRegistrations(response.data);
    } catch (error) {
      console.error('Error fetching registrations:', error);
    }
  };

  const fetchStudentCourses = async (studentId) => {
    try {
      const response = await axios.get(`${API_URL}/registrations/student/${studentId}`);
      setStudentCourses(response.data);
      setShowStudentCourses(true);
    } catch (error) {
      console.error('Error fetching student courses:', error);
      setError('Failed to load student courses');
    }
  };

  // Add Course
  const handleAddCourse = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    // Validate inputs
    if (!courseFormData.name || !courseFormData.code || !courseFormData.credits) {
      setError('Please fill all course fields');
      setLoading(false);
      return;
    }

    try {
      const courseData = {
        name: courseFormData.name,
        code: courseFormData.code,
        credits: parseInt(courseFormData.credits) // Make sure credits is a number
      };
      
      console.log('Sending course data:', courseData);
      const response = await axios.post(`${API_URL}/courses`, courseData);
      console.log('Course added:', response.data);
      
      setSuccess(' Course added successfully!');
      setCourseFormData({ name: '', code: '', credits: '' });
      await fetchCourses(); 
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('Error adding course:', error.response?.data || error);
      if (error.response?.data?.error) {
        setError(` ${error.response.data.error}`);
      } else {
        setError(' Failed to add course. Please check the fields.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle Register Student
  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (!formData.student || !formData.course) {
      setError('Please select both student and course');
      setLoading(false);
      return;
    }

    try {
      await axios.post(`${API_URL}/registrations`, formData);
      setSuccess('Student registered successfully!');
      setFormData({ student: '', course: '' });
      await fetchRegistrations();
      if (selectedStudent) {
        await fetchStudentCourses(selectedStudent);
      }
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('Error registering student:', error);
      if (error.response?.data?.message) {
        setError(` ${error.response.data.message}`);
      } else {
        setError(' Failed to register student');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleViewStudentCourses = async () => {
    if (!selectedStudent) {
      setError('Please select a student first');
      return;
    }
    setLoading(true);
    await fetchStudentCourses(selectedStudent);
    setLoading(false);
  };

  const handleDeleteRegistration = async (id) => {
    if (window.confirm('Are you sure you want to cancel this registration?')) {
      setLoading(true);
      try {
        await axios.delete(`${API_URL}/registrations/${id}`);
        setSuccess(' Registration cancelled successfully!');
        await fetchRegistrations();
        if (selectedStudent) {
          await fetchStudentCourses(selectedStudent);
        }
        setTimeout(() => setSuccess(''), 3000);
      } catch (error) {
        console.error('Error cancelling registration:', error);
        setError(' Failed to cancel registration');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleCourseInputChange = (e) => {
    setCourseFormData({
      ...courseFormData,
      [e.target.name]: e.target.value
    });
  };

  const getStudentName = () => {
    const student = students.find(s => s._id === selectedStudent);
    return student ? student.name : '';
  };

  return (
    <div>
      <h2>📖 Course Registration</h2>

      {/* Success Message */}
      {success && (
        <div className="success-message">
          {success}
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      {/* Add Course Form */}
      <div className="form-container">
        <h3>➕ Add New Course</h3>
        <form onSubmit={handleAddCourse}>
          <input
            type="text"
            name="name"
            placeholder="📚 Course Name"
            value={courseFormData.name}
            onChange={handleCourseInputChange}
            required
          />
          <input
            type="text"
            name="code"
            placeholder="🔖 Course Code (e.g., CS101)"
            value={courseFormData.code}
            onChange={handleCourseInputChange}
            required
          />
          <input
            type="number"
            name="credits"
            placeholder="⭐ Credits (1-4)"
            value={courseFormData.credits}
            onChange={handleCourseInputChange}
            required
            min="1"
            max="4"
          />
          <button type="submit" disabled={loading}>
            {loading ? '⏳ Adding...' : '➕ Add Course'}
          </button>
        </form>
      </div>

      {/* Register Student in Course */}
      <div className="form-container">
        <h3>📝 Register Student in Course</h3>
        <form onSubmit={handleRegister}>
          <select
            name="student"
            value={formData.student}
            onChange={(e) => setFormData({ ...formData, student: e.target.value })}
            required
          >
            <option value="">👨‍🎓 Select Student</option>
            {students.map(s => (
              <option key={s._id} value={s._id}>
                {s.name} ({s.rollNumber})
              </option>
            ))}
          </select>
          
          <select
            name="course"
            value={formData.course}
            onChange={(e) => setFormData({ ...formData, course: e.target.value })}
            required
          >
            <option value="">📖 Select Course</option>
            {courses.map(c => (
              <option key={c._id} value={c._id}>
                {c.name} ({c.code}) - {c.credits} credits
              </option>
            ))}
          </select>
          
          <button type="submit" disabled={loading}>
            {loading ? '⏳ Registering...' : '✅ Register'}
          </button>
        </form>
      </div>

      {/* View Student's Registered Courses */}
      <div className="form-container">
        <h3>🔍 View Student's Registered Courses</h3>
        <div className="view-courses-selection">
          <select
            value={selectedStudent}
            onChange={(e) => {
              setSelectedStudent(e.target.value);
              setShowStudentCourses(false);
              setStudentCourses([]);
            }}
          >
            <option value="">👨‍🎓 Choose a student to view their courses</option>
            {students.map(s => (
              <option key={s._id} value={s._id}>
                {s.name} - Roll No: {s.rollNumber}
              </option>
            ))}
          </select>
          
          <button onClick={handleViewStudentCourses} disabled={loading}>
            {loading ? '⏳ Loading...' : '🔍 Show Registered Courses'}
          </button>
        </div>

        {/* Results Area - Courses Table */}
        {showStudentCourses && (
          <div className="student-courses-result">
            <div className="result-header">
              <h4>📚 Courses Registered by <span className="student-name">{getStudentName()}</span></h4>
            </div>
            
            {studentCourses.length > 0 ? (
              <div className="data-table">
                <table className="courses-table">
                  <thead>
                    <tr>
                      <th>📖 Course Name</th>
                      <th>🔖 Course Code</th>
                      <th>⭐ Credits</th>
                      <th>📅 Registration Date</th>
                      <th>⚙️ Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studentCourses.map(reg => (
                      <tr key={reg._id}>
                        <td>{reg.course?.name}</td>
                        <td>{reg.course?.code}</td>
                        <td>
                          <span className="credits-badge">{reg.course?.credits} credits</span>
                        </td>
                        <td>{new Date(reg.createdAt).toLocaleDateString()}</td>
                        <td>
                          <button onClick={() => handleDeleteRegistration(reg._id)}>
                            ❌ Cancel
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-courses">
                <div className="empty-icon">📭</div>
                <p>No courses registered yet for {getStudentName()}</p>
                <small>Use the registration form above to enroll this student in courses</small>
              </div>
            )}
          </div>
        )}
      </div>

      {/* All Registrations Table */}
      <div className="data-table">
        <h3>📋 All Registrations (Referencing Example)</h3>
        {registrations.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>👨‍🎓 Student Name</th>
                <th>🎫 Roll Number</th>
                <th>📚 Course Name</th>
                <th>🔖 Course Code</th>
                <th>⭐ Credits</th>
                <th>⚙️ Action</th>
              </tr>
            </thead>
            <tbody>
              {registrations.map(reg => (
                <tr key={reg._id}>
                  <td>{reg.student?.name}</td>
                  <td>{reg.student?.rollNumber}</td>
                  <td>{reg.course?.name}</td>
                  <td>{reg.course?.code}</td>
                  <td>{reg.course?.credits}</td>
                  <td>
                    <button onClick={() => handleDeleteRegistration(reg._id)}>
                      ❌ Cancel
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <p>No registrations found</p>
            <small>Register a student in a course using the form above</small>
          </div>
        )}
      </div>

      {/* Available Courses List */}
      <div className="data-table">
        <h3>📚 Available Courses</h3>
        {courses.length > 0 ? (
          <table>
            <thead>
              <tr>
                <th>📖 Course Name</th>
                <th>🔖 Course Code</th>
                <th>⭐ Credits</th>
              </tr>
            </thead>
            <tbody>
              {courses.map(c => (
                <tr key={c._id}>
                  <td>{c.name}</td>
                  <td>{c.code}</td>
                  <td>{c.credits}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <p>No courses available</p>
            <small>Add your first course using the form above</small>
          </div>
        )}
      </div>
    </div>
  );
}

export default CourseRegistration;