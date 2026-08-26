const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    rollNumber: { type: String, required: true, unique: true },
    password: { type: String, required: true, default: 'password123' },
    role: { type: String, enum: ['student', 'admin'], default: 'student' },
    registeredCourses: [{
        courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course' },
        status: { type: String, enum: ['Registered', 'Pending', 'Rejected'], default: 'Registered' },
        registeredAt: { type: Date, default: Date.now }
    }]
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
