async function test() {
    const res1 = await fetch('https://enrollx-j4ok.onrender.com/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rollNumber: '2023CSB101', password: 'password123' })
    });
    console.log('Student 2023CSB101 login:', res1.status, await res1.json());

    const res2 = await fetch('https://enrollx-j4ok.onrender.com/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rollNumber: 'admin', password: 'admin123' })
    });
    console.log('Admin login:', res2.status, await res2.json());
}
test();
