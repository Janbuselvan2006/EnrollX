require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

async function fixUsers() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to MongoDB.");
        
        const res = await User.updateMany(
            { password: { $exists: false } },
            { $set: { password: 'password123', role: 'student' } }
        );
        console.log(`Updated ${res.modifiedCount} users with default passwords.`);
        
        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
}

fixUsers();
