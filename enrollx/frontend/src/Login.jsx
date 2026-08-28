import React, { useState } from 'react';
import './Login.css';
import API_BASE from './config';

export default function Login() {
    const [loginType, setLoginType] = useState('student'); // 'student' or 'admin'
    const [isLogin, setIsLogin] = useState(true);
    const [name, setName] = useState('');
    const [identifier, setIdentifier] = useState('');
    const [password, setPassword] = useState('');

    const handleLogin = async (e) => {
        e.preventDefault();
        
        const rollNumber = loginType === 'student' ? identifier : 'admin';
        const pass = password;

        if (!rollNumber || !pass) {
            return alert("Please fill in all fields.");
        }

        try {
            let endpoint = '/api/auth/login';
            let bodyData = { rollNumber, password: pass };
            
            if (loginType === 'student' && !isLogin) {
                endpoint = '/api/auth/register';
                bodyData = { name, rollNumber, password: pass, role: 'student' };
            }

            const res = await fetch(`${API_BASE}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(bodyData)
            });

            if (res.ok) {
                const data = await res.json();
                
                // Ensure correct role is logging in
                if (loginType === 'student' && data.role === 'admin') {
                    return alert("Please use the Administrator tab for admin login.");
                }
                if (loginType === 'admin' && data.role === 'student') {
                    return alert("Please use the Student tab for student login.");
                }

                localStorage.setItem('user', JSON.stringify(data));
                
                if (data.role === 'admin') {
                    window.location.href = '/admin';
                } else {
                    window.location.href = '/dashboard';
                }
            } else {
                const error = await res.json();
                alert(error.message || "Invalid credentials");
            }
        } catch (error) {
            console.error("Login error:", error);
            alert("Error connecting to server");
        }
    };

    return (
        <div className="login-container">
            <div className="login-card">
                <div className="login-header">
                    <div className="login-logo">
                        <i className="fa-solid fa-graduation-cap"></i>
                    </div>
                    <h1>Welcome to EnrollX</h1>
                    <p>The modern portal for course management.</p>
                </div>
                
                <div className="login-toggle">
                    <button 
                        className={loginType === 'student' ? 'active' : ''} 
                        onClick={() => { setLoginType('student'); setIdentifier(''); setPassword(''); setIsLogin(true); setName(''); }}
                    >
                        Student
                    </button>
                    <button 
                        className={loginType === 'admin' ? 'active' : ''} 
                        onClick={() => { setLoginType('admin'); setIdentifier(''); setPassword(''); setIsLogin(true); setName(''); }}
                    >
                        Administrator
                    </button>
                </div>

                <form className="login-form" onSubmit={handleLogin}>
                    {loginType === 'student' ? (
                        <>
                            {!isLogin && (
                                <div className="login-form-group">
                                    <label>Name</label>
                                    <div className="input-with-icon">
                                        <i className="fa-regular fa-user"></i>
                                        <input 
                                            type="text" 
                                            placeholder="e.g. John Doe" 
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            required={!isLogin}
                                        />
                                    </div>
                                </div>
                            )}
                            <div className="login-form-group">
                                <label>Roll Number</label>
                                <div className="input-with-icon">
                                    <i className="fa-regular fa-id-badge"></i>
                                    <input 
                                        type="text" 
                                        placeholder="e.g. 2023CSB101" 
                                        value={identifier}
                                        onChange={(e) => setIdentifier(e.target.value)}
                                        required 
                                    />
                                </div>
                            </div>
                            <div className="login-form-group">
                                <label>Password</label>
                                <div className="input-with-icon">
                                    <i className="fa-solid fa-lock"></i>
                                    <input 
                                        type="password" 
                                        placeholder="Enter password" 
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required 
                                    />
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="login-form-group">
                            <label>Admin Password</label>
                            <div className="input-with-icon">
                                <i className="fa-solid fa-lock"></i>
                                <input 
                                    type="password" 
                                    placeholder="Enter password" 
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required 
                                />
                            </div>
                        </div>
                    )}
                    
                    <button type="submit" className="login-submit-btn">
                        {loginType === 'student' && !isLogin ? (
                            <>Sign Up <i className="fa-solid fa-user-plus"></i></>
                        ) : (
                            <>Sign In <i className="fa-solid fa-arrow-right"></i></>
                        )}
                    </button>
                </form>
                
                {loginType === 'student' && (
                    <div className="login-toggle-mode">
                        <p>
                            {isLogin ? "Don't have an account? " : "Already have an account? "}
                            <span className="toggle-mode-link" onClick={() => setIsLogin(!isLogin)}>
                                {isLogin ? "Sign up" : "Sign in"}
                            </span>
                        </p>
                    </div>
                )}
                
                <div className="login-footer">
                    {loginType === 'student' ? (
                        <p>Demo: <b>2023CSB101</b> / <b>password123</b></p>
                    ) : (
                        <p>Demo: <b>admin</b> / <b>admin123</b></p>
                    )}
                </div>
            </div>
            
            <div className="login-background">
                <div className="shape shape-1"></div>
                <div className="shape shape-2"></div>
                <div className="shape shape-3"></div>
            </div>
        </div>
    );
}
