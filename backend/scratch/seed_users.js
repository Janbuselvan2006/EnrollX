const mongoose = require('mongoose');
const User = require('../models/User');

const uri = "mongodb+srv://janbuselvan2006_db_user:aobuRDOsPdoKXaoG@cluster0.nmmtjx9.mongodb.net/?appName=Cluster0";

async function main() {
    try {
        console.log("Connecting...");
        await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
        console.log("Connected!");

        const users = await User.find({});
        console.log("Found users in DB:", users.length);
        users.forEach(u => console.log(`- Name: ${u.name}, Roll: ${u.rollNumber}, Password: ${u.password}, Role: ${u.role}`));
        
        // Ensure student1 and student2 exist
        let s1 = await User.findOne({ rollNumber: 'student1' });
        if (!s1) {
            s1 = await User.create({
                name: 'Student One',
                rollNumber: 'student1',
                password: 'password123',
                role: 'student'
            });
            console.log("Created student1");
        }

        let s2 = await User.findOne({ rollNumber: 'student2' });
        if (!s2) {
            s2 = await User.create({
                name: 'Student Two',
                rollNumber: 'student2',
                password: 'password123',
                role: 'student'
            });
            console.log("Created student2");
        }

        // Also ensure default 2026CS101 exists
        let defStudent = await User.findOne({ rollNumber: '2026CS101' });
        if (!defStudent) {
            await User.create({
                name: 'John Doe',
                rollNumber: '2026CS101',
                password: 'password123',
                role: 'student'
            });
            console.log("Created 2026CS101");
        }

        console.log("DONE");
    } catch (e) {
        console.error("Error:", e);
    } finally {
        await mongoose.disconnect();
        process.exit(0);
    }
}
main();
