require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

console.log('🔧 Starting server...');

// Get MongoDB URI from environment variable
const MONGODB_URI = process.env.MONGODB_URI;

// Check if MONGODB_URI exists
if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI is not defined in .env file');
  process.exit(1);
}

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ MongoDB Connected Successfully');
  } catch (error) {
    console.error('❌ MongoDB Connection Error:', error.message);
    process.exit(1);
  }
};

connectDB();

// Handle connection events
mongoose.connection.on('connected', () => {
  console.log('📦 MongoDB connected to database');
});

mongoose.connection.on('error', (err) => {
  console.log('📦 MongoDB connection error:', err.message);
});

// ============ SCHEMAS ============

// Department Schema
const departmentSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true }
}, { timestamps: true });

// Student Schema
const studentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  rollNumber: { type: String, required: true, unique: true },
  semester: { type: Number, required: true },
  address: {
    street: String,
    city: String,
    state: String,
    pincode: String
  },
  department: { type: mongoose.Schema.Types.ObjectId, ref: 'Department' }
}, { timestamps: true });

// Course Schema
const courseSchema = new mongoose.Schema({
  name: { type: String, required: true },
  code: { type: String, required: true, unique: true },
  credits: { type: Number, required: true }
}, { timestamps: true });

// Registration Schema
const registrationSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  registrationDate: { type: Date, default: Date.now }
}, { timestamps: true });

// Create Models
const Department = mongoose.model('Department', departmentSchema);
const Student = mongoose.model('Student', studentSchema);
const Course = mongoose.model('Course', courseSchema);
const Registration = mongoose.model('Registration', registrationSchema);

// ============ DEPARTMENT ROUTES ============
app.get('/api/departments', async (req, res) => {
  try {
    const departments = await Department.find();
    res.json(departments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/departments', async (req, res) => {
  try {
    const department = new Department({ name: req.body.name });
    await department.save();
    res.status(201).json(department);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.put('/api/departments/:id', async (req, res) => {
  try {
    const department = await Department.findByIdAndUpdate(
      req.params.id,
      { name: req.body.name },
      { new: true }
    );
    res.json(department);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.delete('/api/departments/:id', async (req, res) => {
  try {
    await Department.findByIdAndDelete(req.params.id);
    res.json({ message: 'Department deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============ STUDENT ROUTES ============
app.get('/api/students', async (req, res) => {
  try {
    const students = await Student.find().populate('department', 'name');
    res.json(students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/students', async (req, res) => {
  try {
    console.log('Received student data:', req.body);
    const student = new Student(req.body);
    await student.save();
    res.status(201).json(student);
  } catch (error) {
    console.error('Error saving student:', error);
    res.status(400).json({ error: error.message });
  }
});

app.put('/api/students/:id', async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    ).populate('department', 'name');
    res.json(student);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.delete('/api/students/:id', async (req, res) => {
  try {
    await Student.findByIdAndDelete(req.params.id);
    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============ COURSE ROUTES ==========
app.get('/api/courses', async (req, res) => {
  try {
    const courses = await Course.find();
    res.json(courses);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/courses', async (req, res) => {
  try {
    const course = new Course(req.body);
    await course.save();
    res.status(201).json(course);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.put('/api/courses/:id', async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.json(course);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.delete('/api/courses/:id', async (req, res) => {
  try {
    await Course.findByIdAndDelete(req.params.id);
    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============ REGISTRATION ROUTES ==========
app.get('/api/registrations', async (req, res) => {
  try {
    const registrations = await Registration.find()
      .populate('student', 'name rollNumber')
      .populate('course', 'name code credits');
    res.json(registrations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/registrations/student/:studentId', async (req, res) => {
  try {
    const registrations = await Registration.find({ student: req.params.studentId })
      .populate('course', 'name code credits');
    res.json(registrations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/registrations', async (req, res) => {
  try {
    const { student, course } = req.body;
    
    // Check if already registered
    const existing = await Registration.findOne({ student, course });
    if (existing) {
      return res.status(400).json({ message: 'Student already registered for this course' });
    }
    
    const registration = new Registration({ student, course });
    await registration.save();
    res.status(201).json(registration);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.delete('/api/registrations/:id', async (req, res) => {
  try {
    await Registration.findByIdAndDelete(req.params.id);
    res.json({ message: 'Registration cancelled successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============ TEST ROUTE ==========
app.get('/api/test', (req, res) => {
  res.json({ 
    message: 'Backend is working!',
    mongodb: mongoose.connection.readyState === 1 ? 'Connected ✅' : 'Disconnected ❌',
    endpoints: {
      students: 'http://localhost:5000/api/students',
      departments: 'http://localhost:5000/api/departments',
      courses: 'http://localhost:5000/api/courses',
      registrations: 'http://localhost:5000/api/registrations'
    }
  });
});

// Start server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${PORT}`);
  console.log(`📝 Test API: http://localhost:${PORT}/api/test`);
  console.log(`📚 Departments API: http://localhost:${PORT}/api/departments`);
  console.log(`👨‍🎓 Students API: http://localhost:${PORT}/api/students`);
  console.log(`📖 Courses API: http://localhost:${PORT}/api/courses`);
  console.log(`✅ Registrations API: http://localhost:${PORT}/api/registrations`);
  console.log(`💡 MongoDB Status: ${mongoose.connection.readyState === 1 ? 'Connected ✅' : 'Disconnected ❌'}\n`);
});