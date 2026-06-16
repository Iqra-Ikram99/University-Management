import React, { useState } from 'react';
import { FaUserGraduate, FaBuilding, FaBookOpen } from 'react-icons/fa';
import StudentManagement from './components/StudentManagement';
import DepartmentManagement from './components/DepartmentManagement';
import CourseRegistration from './components/CourseRegistration';
import './App.css';

function App() {
  const [activeTab, setActiveTab] = useState('students');

  return (
    <div className="App">
      <h1>🏫 University Management System</h1>
      
      <div className="tabs">
        <button 
          className={activeTab === 'students' ? 'active' : ''} 
          onClick={() => setActiveTab('students')}
        >
          <FaUserGraduate style={{ marginRight: '8px' }} />
          Student Management
        </button>
        <button 
          className={activeTab === 'departments' ? 'active' : ''} 
          onClick={() => setActiveTab('departments')}
        >
          <FaBuilding style={{ marginRight: '8px' }} />
          Department Management
        </button>
        <button 
          className={activeTab === 'courses' ? 'active' : ''} 
          onClick={() => setActiveTab('courses')}
        >
          <FaBookOpen style={{ marginRight: '8px' }} />
          Course Registration
        </button>
      </div>

      <div className="content">
        {activeTab === 'students' && <StudentManagement />}
        {activeTab === 'departments' && <DepartmentManagement />}
        {activeTab === 'courses' && <CourseRegistration />}
      </div>
    </div>
  );
}

export default App;