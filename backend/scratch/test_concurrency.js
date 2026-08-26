require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Course = require('../models/Course');

async function runTest() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to MongoDB.");

        // 1. Create/find a test course
        let course = await Course.findOne({ code: 'CSE301' });
        if (!course) {
            course = await Course.create({
                code: 'CSE301',
                title: 'Database Management Systems',
                credits: 4,
                seatsTotal: 2,
                seatsAvailable: 2
            });
        } else {
            course.seatsTotal = 2;
            course.seatsAvailable = 2;
            await course.save();
        }
        console.log(`Test course set up: ${course.code} with ${course.seatsAvailable} seats.`);

        // 2. Create 10 temporary student users
        const testUsers = [];
        for (let i = 1; i <= 10; i++) {
            const roll = `TEST_STUDENT_${i}`;
            let user = await User.findOne({ rollNumber: roll });
            if (user) {
                user.registeredCourses = [];
                await user.save();
            } else {
                user = await User.create({
                    name: `Test Student ${i}`,
                    rollNumber: roll,
                    password: 'password123',
                    role: 'student'
                });
            }
            testUsers.push(user);
        }
        console.log(`Created/Reset 10 test students.`);

        // 3. Make 10 concurrent requests to the local registration server (port 5000)
        console.log("Launching 10 concurrent registration requests...");
        const promises = testUsers.map(async (u) => {
            try {
                const res = await fetch('http://localhost:5000/api/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        userId: u._id.toString(),
                        courseId: course._id.toString()
                    })
                });
                const data = await res.json();
                return { status: res.status, data };
            } catch (err) {
                return { status: 500, error: err.message };
            }
        });

        const results = await Promise.all(promises);

        // 4. Analyze results
        let successes = 0;
        let failures = 0;
        results.forEach((r, index) => {
            if (r.status === 200) {
                successes++;
                console.log(`Student ${index + 1}: SUCCESS - Enrolled`);
            } else {
                failures++;
                console.log(`Student ${index + 1}: FAILED - ${r.data?.message || r.error}`);
            }
        });

        // 5. Verify database counts
        const finalCourse = await Course.findById(course._id);
        console.log("\n--- Verification Results ---");
        console.log(`Success Count: ${successes} (Expected: 2)`);
        console.log(`Failure Count: ${failures} (Expected: 8)`);
        console.log(`Remaining Seats in DB: ${finalCourse.seatsAvailable} (Expected: 0)`);

        // Clean up
        await User.deleteMany({ rollNumber: { $regex: /^TEST_STUDENT_/ } });
        console.log("Cleaned up test students from DB.");

        if (successes === 2 && finalCourse.seatsAvailable === 0) {
            console.log("\nSUCCESS: Concurrency protection (first-come first-served) works perfectly!");
            process.exit(0);
        } else {
            console.log("\nFAILURE: Concurrency check failed!");
            process.exit(1);
        }
    } catch (error) {
        console.error("Test execution failed:", error);
        process.exit(1);
    }
}

runTest();
