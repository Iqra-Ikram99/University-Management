const express = require('express');
const router = express.Router();
const Student = require('../models/Student');

// CREATE - Add new student
router.post('/', async (req, res) => {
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

// READ - Get all students
router.get('/', async (req, res) => {
  try {
    const students = await Student.find().populate('department', 'name');
    console.log('Sending students:', students.length);
    res.json(students);
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({ error: error.message });
  }
});

// UPDATE - Update student
router.put('/:id', async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    ).populate('department', 'name');
    res.json(student);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE - Delete student
router.delete('/:id', async (req, res) => {
  try {
    await Student.findByIdAndDelete(req.params.id);
    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;