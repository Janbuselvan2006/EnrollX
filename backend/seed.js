const mongoose = require('mongoose');
require('dotenv').config();
const Course = require('./models/Course');
const User = require('./models/User');

const seedCourses = [
    {
        code: "CS101",
        title: "Introduction to Computer Science",
        credits: 4,
        type: "Core",
        department: "Computer Science",
        instructor: "Dr. Smith",
        schedule: "Mon/Wed 10:00 AM",
        room: "Room 401",
        seatsTotal: 60,
        seatsAvailable: 60,
        description: "An introductory course to computer science principles."
    },
    {
        code: "MATH201",
        title: "Calculus II",
        credits: 3,
        type: "Core",
        department: "Mathematics",
        instructor: "Prof. Johnson",
        schedule: "Tue/Thu 1:00 PM",
        room: "Room 305",
        seatsTotal: 50,
        seatsAvailable: 45,
        description: "Integration, series, and differential equations."
    },
    {
        code: "ENG102",
        title: "Academic Writing",
        credits: 3,
        type: "Elective",
        department: "English",
        instructor: "Dr. Lee",
        schedule: "Mon/Wed 2:00 PM",
        room: "Room 202",
        seatsTotal: 30,
        seatsAvailable: 5,
        description: "Advanced writing for academic purposes."
    }
];

const seedDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to MongoDB...");

        // Clear existing courses
        await Course.deleteMany({});
        console.log("Cleared existing courses.");

        // Insert new courses
        await Course.insertMany(seedCourses);
        console.log("Seeded courses successfully.");

        process.exit(0);
    } catch (error) {
        console.error("Error seeding:", error);
        process.exit(1);
    }
};

seedDB();
