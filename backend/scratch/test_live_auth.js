async function testAuth() {
    const res = await fetch('https://enrollx-j4ok.onrender.com/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            rollNumber: '2026CS101',
            password: 'password123'
        })
    });
    const data = await res.json();
    console.log('Login result:', res.status, data);
}
testAuth();
