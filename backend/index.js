const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// Models
const Course = require('./models/Course');
const User = require('./models/User');
const Message = require('./models/Message');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
        
        // Seed users if missing
        const seedStudents = [
            { name: "John Doe", rollNumber: "2023CSB101", password: "password123" },
            { name: "Sarah Jenkins", rollNumber: "2023CSB102", password: "password123" },
            { name: "Michael Chang", rollNumber: "2023CSB103", password: "password123" }
        ];

        for (const s of seedStudents) {
            const exists = await User.findOne({ rollNumber: s.rollNumber });
            if (!exists) {
                await User.create({ ...s, role: "student" });
                console.log(`Seeded student: ${s.rollNumber}`);
            }
        }
        
        let admin = await User.findOne({ rollNumber: 'admin' });
        if (!admin) {
            await User.create({
                name: "Admin User",
                rollNumber: "admin",
                password: "admin123",
                role: "admin"
            });
            console.log("Seeded test admin.");
        }
        
    } catch (error) {
        console.error(`Error connecting to MongoDB: ${error.message}`);
        process.exit(1);
    }
};

connectDB();

// ================= API ROUTES =================

// Auth: Register New Student / User
app.post('/api/auth/register', async (req, res) => {
    try {
        const { name, rollNumber, password, role } = req.body;
        if (!rollNumber || !password) {
            return res.status(400).json({ message: 'Roll number and password are required' });
        }
        let existing = await User.findOne({ rollNumber });
        if (existing) {
            return res.status(400).json({ message: 'Roll number already exists' });
        }
        const user = await User.create({
            name: name || rollNumber,
            rollNumber,
            password,
            role: role || 'student',
            registeredCourses: []
        });
        res.status(201).json({
            _id: user._id,
            name: user.name,
            rollNumber: user.rollNumber,
            role: user.role
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Auth: Login
app.post('/api/auth/login', async (req, res) => {
    try {
        const { rollNumber, password } = req.body;
        const user = await User.findOne({ rollNumber, password });
        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }
        res.json({
            _id: user._id,
            name: user.name,
            rollNumber: user.rollNumber,
            role: user.role
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 1. Get all courses
app.get('/api/courses', async (req, res) => {
    try {
        const courses = await Course.find({});
        res.json(courses);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 2. Seed/Create a course (For testing/admin purposes)
app.post('/api/courses', async (req, res) => {
    try {
        const course = new Course(req.body);
        const createdCourse = await course.save();
        res.status(201).json(createdCourse);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// 2b. Edit/Update a course
app.put('/api/courses/:id', async (req, res) => {
    try {
        const course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!course) return res.status(404).json({ message: 'Course not found' });
        res.json({ message: 'Course updated successfully', course });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 3. Register for a course (Atomic Tatkal Booking Style)
app.post('/api/register', async (req, res) => {
    try {
        const { rollNumber, userId, courseId } = req.body;
        
        let user;
        if (userId) {
            user = await User.findById(userId);
        } else if (rollNumber) {
            user = await User.findOne({ rollNumber });
        }
        
        if (!user) return res.status(404).json({ message: 'User not found' });
        
        // Check if already registered
        const alreadyRegistered = user.registeredCourses.find(rc => rc.courseId && rc.courseId.toString() === courseId);
        if (alreadyRegistered) {
            return res.status(400).json({ message: 'Already registered for this course' });
        }
        
        // Elective limit check
        const courseToRegister = await Course.findById(courseId);
        if (!courseToRegister) return res.status(404).json({ message: 'Course not found' });

        if (courseToRegister.type === 'Elective') {
            const userCourseIds = user.registeredCourses.map(rc => rc.courseId);
            const currentElectivesCount = await Course.countDocuments({ _id: { $in: userCourseIds }, type: 'Elective' });
            if (currentElectivesCount >= 2) {
                return res.status(400).json({ message: 'Maximum elective limit (2) reached' });
            }
        }
        
        // Atomically claim a seat if seatsAvailable > 0
        const updatedCourse = await Course.findOneAndUpdate(
            { _id: courseId, seatsAvailable: { $gt: 0 } },
            { $inc: { seatsAvailable: -1 } },
            { new: true }
        );
        
        if (!updatedCourse) {
            return res.status(400).json({ message: 'Course is full' });
        }
        
        // Add course to user registration list
        try {
            user.registeredCourses.push({ courseId });
            await user.save();
            res.status(200).json({ message: 'Successfully registered for ' + updatedCourse.code, user });
        } catch (saveError) {
            // Rollback seat count if registration save failed
            await Course.updateOne(
                { _id: courseId },
                { $inc: { seatsAvailable: 1 } }
            );
            res.status(500).json({ message: 'Failed to complete registration: ' + saveError.message });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 3b. Drop/Withdraw from a course
app.post('/api/drop', async (req, res) => {
    try {
        const { rollNumber, userId, courseId } = req.body;
        
        let user;
        if (userId) {
            user = await User.findById(userId);
        } else if (rollNumber) {
            user = await User.findOne({ rollNumber });
        }
        
        if (!user) return res.status(404).json({ message: 'User not found' });
        
        // Remove course from registered courses
        const initialCount = user.registeredCourses.length;
        user.registeredCourses = user.registeredCourses.filter(rc => rc.courseId && rc.courseId.toString() !== courseId);
        
        if (user.registeredCourses.length === initialCount) {
            return res.status(400).json({ message: 'Student is not registered for this course' });
        }
        
        await user.save();
        
        // Return 1 seat to the course
        await Course.findByIdAndUpdate(courseId, { $inc: { seatsAvailable: 1 } });
        
        res.status(200).json({ message: 'Successfully dropped course', user });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 4. Get a student's registered courses
app.get('/api/my-courses/:rollNumber', async (req, res) => {
    try {
        const user = await User.findOne({ rollNumber: req.params.rollNumber }).populate('registeredCourses.courseId');
        if (!user) return res.status(404).json({ message: 'User not found' });
        
        // Filter out any null courses (in case a course was deleted)
        const validCourses = user.registeredCourses.filter(rc => rc.courseId != null);
        res.json(validCourses);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 5. Admin: Get system stats
app.get('/api/admin/stats', async (req, res) => {
    try {
        const totalCourses = await Course.countDocuments();
        const users = await User.find({});
        const totalUsers = users.length;
        
        let totalRegistrations = 0;
        users.forEach(u => {
            totalRegistrations += u.registeredCourses.length;
        });

        res.json({ totalCourses, totalUsers, totalRegistrations });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 6. Admin: Get all users and their enrollments
app.get('/api/users', async (req, res) => {
    try {
        const users = await User.find({}).populate('registeredCourses.courseId');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 7. Admin: Delete a course
app.delete('/api/courses/:id', async (req, res) => {
    try {
        const course = await Course.findByIdAndDelete(req.params.id);
        if (!course) return res.status(404).json({ message: 'Course not found' });
        res.json({ message: 'Course deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 8. Messages: Send a message (Student or Admin)
app.post('/api/messages', async (req, res) => {
    try {
        const { userId, senderRole, messageText } = req.body;
        if (!userId || !messageText) {
            return res.status(400).json({ message: 'Missing userId or messageText' });
        }
        const message = new Message({
            senderId: userId,
            senderRole: senderRole || 'student',
            messageText
        });
        await message.save();
        res.status(201).json({ message: 'Message sent successfully', data: message });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 9. Messages: Get student chat thread
app.get('/api/messages/student/:userId', async (req, res) => {
    try {
        const messages = await Message.find({ senderId: req.params.userId }).sort({ createdAt: 1 });
        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 10. Messages: Get all messages (Admin)
app.get('/api/messages', async (req, res) => {
    try {
        const messages = await Message.find({}).populate('senderId', 'name rollNumber').sort({ createdAt: 1 });
        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 11. Messages: Delete/Dismiss a message
app.delete('/api/messages/:id', async (req, res) => {
    try {
        const message = await Message.findByIdAndDelete(req.params.id);
        if (!message) return res.status(404).json({ message: 'Message not found' });
        res.json({ message: 'Message deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Health check
app.get('/', (req, res) => {
    res.send('API is running...');
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
