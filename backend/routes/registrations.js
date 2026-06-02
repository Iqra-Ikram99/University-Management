const express = require('express');
const router = express.Router();
const Registration = require('../models/Registration');

// CREATE - Register student in course
router.post('/', async (req, res) => {
  try {
    const { student, course } = req.body;
    
    // Check if already registered
    const existing = await Registration.findOne({ student, course });
    if (existing) {
      return res.status(400).json({ message: 'Student already registered for this course' });
    }
    
    const registration = new Registration(req.body);
    await registration.save();
    res.status(201).json(registration);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// READ - Get all registrations with populated data (REFERENCING)
router.get('/', async (req, res) => {
  try {
    const registrations = await Registration.find()
      .populate('student', 'name rollNumber semester')
      .populate('course', 'name code credits');
    res.json(registrations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// READ - Get courses for a specific student
router.get('/student/:studentId', async (req, res) => {
  try {
    const registrations = await Registration.find({ student: req.params.studentId })
      .populate('course', 'name code credits');
    res.json(registrations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// DELETE - Remove registration
router.delete('/:id', async (req, res) => {
  try {
    await Registration.findByIdAndDelete(req.params.id);
    res.json({ message: 'Registration cancelled successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;