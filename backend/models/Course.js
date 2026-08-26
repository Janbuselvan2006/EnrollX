const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
    code: { type: String, required: true, unique: true },
    title: { type: String, required: true },
    credits: { type: Number, required: true },
    type: { type: String, enum: ['Core', 'Elective', 'Lab'], default: 'Core' },
    department: { type: String, default: 'Computer Science' },
    instructor: { type: String, default: 'TBA' },
    schedule: { type: String, default: 'TBA' },
    room: { type: String, default: 'TBA' },
    seatsTotal: { type: Number, default: 60 },
    seatsAvailable: { type: Number, default: 60 },
    prerequisites: [{ type: String }],
    description: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Course', courseSchema);
