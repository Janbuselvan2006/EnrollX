const mongoose = require('mongoose');
const User = require('../models/User');
const Course = require('../models/Course');

const MONGO_URI = 'mongodb+srv://janbuselvan2006_db_user:aobuRDOsPdoKXaoG@cluster0.nmmtjx9.mongodb.net/?appName=Cluster0';

async function setup() {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB Atlas');

    // Create Student 1 if not exists
    let s1 = await User.findOne({ rollNumber: 'CS202601' });
    if (!s1) {
        s1 = await User.create({
            name: 'Rahul Sharma (Student 1)',
            rollNumber: 'CS202601',
            password: 'password123',
            role: 'student',
            registeredCourses: []
        });
        console.log('Created Student 1:', s1.rollNumber);
    } else {
        s1.registeredCourses = [];
        await s1.save();
        console.log('Reset Student 1 courses');
    }

    // Create Student 2 if not exists
    let s2 = await User.findOne({ rollNumber: 'CS202602' });
    if (!s2) {
        s2 = await User.create({
            name: 'Priya Patel (Student 2)',
            rollNumber: 'CS202602',
            password: 'password123',
            role: 'student',
            registeredCourses: []
        });
        console.log('Created Student 2:', s2.rollNumber);
    } else {
        s2.registeredCourses = [];
        await s2.save();
        console.log('Reset Student 2 courses');
    }

    // Create or Reset a course with EXACTLY 1 SEAT for testing Tatkal booking
    let course = await Course.findOne({ code: 'TATKAL101' });
    if (!course) {
        course = await Course.create({
            code: 'TATKAL101',
            title: 'High-Concurrency Tatkal Lab',
            credits: 4,
            type: 'Core',
            department: 'Computer Science',
            instructor: 'Dr. Tatkal',
            schedule: 'Mon/Wed 9:00 AM',
            room: 'Lab 5',
            seatsTotal: 1,
            seatsAvailable: 1,
            description: 'Special 1-seat test course for high concurrency booking'
        });
        console.log('Created Course TATKAL101 with 1 seat available');
    } else {
        course.seatsTotal = 1;
        course.seatsAvailable = 1;
        await course.save();
        console.log('Reset TATKAL101 seatsAvailable to 1');
    }

    // List all students
    const students = await User.find({ role: 'student' }, 'name rollNumber password');
    console.log('\n--- Available Student Accounts ---');
    students.forEach(s => {
        console.log(`Name: ${s.name} | Roll: ${s.rollNumber} | Password: ${s.password}`);
    });

    await mongoose.disconnect();
}

setup().catch(console.error);
