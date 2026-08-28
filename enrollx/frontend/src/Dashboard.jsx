import React, { useState, useEffect } from 'react';
import './Dashboard.css';
import API_BASE from './config';

export default function Dashboard() {
    const [stats, setStats] = useState({ totalCourses: 0, totalUsers: 0, totalRegistrations: 0 });
    const [registeredCourses, setRegisteredCourses] = useState([]);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isNotifOpen, setIsNotifOpen] = useState(false);
    
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : { name: 'Student', rollNumber: '' };

    const [showMessageModal, setShowMessageModal] = useState(false);
    const [messageText, setMessageText] = useState('');

    const handleLogout = () => {
        localStorage.removeItem('user');
        window.location.href = '/';
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!messageText.trim()) return;

        try {
            const res = await fetch(`${API_BASE}/api/messages`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: user._id, messageText })
            });

            if (res.ok) {
                alert("Message sent to Admin successfully!");
                setShowMessageModal(false);
                setMessageText('');
            } else {
                alert("Failed to send message.");
            }
        } catch (error) {
            console.error("Error sending message:", error);
            alert("Error sending message.");
        }
    };

    useEffect(() => {
        if (!user.rollNumber) return;

        // Fetch student's registered courses
        fetch(`${API_BASE}/api/my-courses/${user.rollNumber}`)
            .then(res => res.json())
            .then(data => {
                setRegisteredCourses(data);
            })
            .catch(err => console.error("Error fetching dashboard courses:", err));
    }, [user.rollNumber]);

    // Calculate total credits
    const totalCredits = registeredCourses.reduce((sum, rc) => sum + (rc.courseId?.credits || 0), 0);
    const maxCredits = 24;
    const creditPercent = Math.min(Math.round((totalCredits / maxCredits) * 100), 100);

    // Calculate electives
    const electivesCount = registeredCourses.filter(rc => rc.courseId && rc.courseId.type === 'Elective').length;
    const maxElectives = 2;
    const electivePercent = Math.min(Math.round((electivesCount / maxElectives) * 100), 100);

    return (
        <>
            {/* Mobile Drawer Mask */}
            <div 
                className="mobile-mask" 
                id="mobileMask"
                style={{ display: isMobileMenuOpen ? 'block' : 'none' }}
                onClick={() => setIsMobileMenuOpen(false)}
            ></div>

            {/* ================= SIDEBAR NAVIGATION ================= */}
            <aside className={`sidebar ${isMobileMenuOpen ? 'active' : ''}`} id="sidebarNav">
                {/* Logo */}
                <a href="/" className="brand">
                    <div className="brand-logo-icon">
                        <i className="fa-solid fa-graduation-cap"></i>
                    </div>
                    <span className="brand-name">EnrollX</span>
                </a>

                {/* Menu Links */}
                <ul className="nav-menu">
                    <li className="nav-item active">
                        <a href="/dashboard">
                            <i className="fa-solid fa-house"></i>
                            <span>Dashboard</span>
                        </a>
                    </li>
                    <li className="nav-item">
                        <a href="/courses">
                            <i className="fa-solid fa-book-open"></i>
                            <span>Course Catalog</span>
                        </a>
                    </li>
                    <li className="nav-item">
                        <a href="/my-courses">
                            <i className="fa-solid fa-layer-group"></i>
                            <span>My Courses</span>
                        </a>
                    </li>
                    <li className="nav-item">
                        <a href="#" onClick={(e) => { e.preventDefault(); window.dispatchEvent(new Event('openChatWidget')); }}>
                            <i className="fa-brands fa-whatsapp" style={{ color: '#25d366', fontSize: '18px' }}></i>
                            <span>Chat Support</span>
                        </a>
                    </li>
                    <li className="nav-item" style={{ marginTop: 'auto' }}>
                        <a href="#" onClick={(e) => { e.preventDefault(); handleLogout(); }}>
                            <i className="fa-solid fa-right-from-bracket"></i>
                            <span>Logout</span>
                        </a>
                    </li>
                </ul>

                {/* Need Help Support Card */}
                <div className="sidebar-help" id="supportDeskBtn">
                    <div className="help-icon-wrap">
                        <i className="fa-solid fa-headset"></i>
                    </div>
                    <div className="help-text">
                        <h5>Need Help?</h5>
                        <p>Contact Support</p>
                    </div>
                </div>
            </aside>

            {/* ================= MAIN APP WRAPPER ================= */}
            <div className="main-container">
                {/* Top Navbar */}
                <header className="navbar">
                    <button className="mobile-toggle" onClick={() => setIsMobileMenuOpen(true)}>
                        <i className="fa-solid fa-bars"></i>
                    </button>

                    {/* Search Field */}
                    <div className="nav-search-bar">
                        <i className="fa-solid fa-magnifying-glass"></i>
                        <input type="text" id="courseSearch" placeholder="Search courses..." autoComplete="off" />
                    </div>

                    {/* Profile & Notification Actions */}
                    <div className="navbar-right">
                        <div style={{ position: 'relative' }}>
                            <button 
                                className="notif-btn" 
                                onClick={() => setIsNotifOpen(!isNotifOpen)}
                                style={{ background: 'none', border: 'none', fontSize: '20px', color: '#64748b', cursor: 'pointer', marginRight: '16px', position: 'relative' }}
                            >
                                <i className="fa-regular fa-bell"></i>
                                <span style={{ position: 'absolute', top: '-4px', right: '-4px', background: '#ef4444', color: 'white', fontSize: '10px', borderRadius: '50%', padding: '2px 5px', fontWeight: 'bold' }}>3</span>
                            </button>
                            
                            {isNotifOpen && (
                                <div style={{ position: 'absolute', top: '40px', right: '0', width: '280px', background: 'white', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', border: '1px solid #e2e8f0', zIndex: 100 }}>
                                    <div style={{ padding: '12px 16px', borderBottom: '1px solid #e2e8f0', fontWeight: 'bold' }}>Notifications</div>
                                    <div style={{ padding: '12px 16px', fontSize: '13px', color: '#475569', borderBottom: '1px solid #e2e8f0' }}>Welcome to EnrollX! 🚀</div>
                                    <div style={{ padding: '12px 16px', fontSize: '13px', color: '#475569', borderBottom: '1px solid #e2e8f0' }}>Registration for Fall 2024 is open.</div>
                                    <div style={{ padding: '12px 16px', fontSize: '13px', color: '#475569' }}>You enrolled in a new course.</div>
                                </div>
                            )}
                        </div>

                        <div className="profile-badge">
                            <img className="profile-avatar" src={`https://ui-avatars.com/api/?name=${(user.name || 'Student').replace(' ', '+')}&background=2563eb&color=fff`} alt={user.name || 'Student'} />
                                <div className="profile-info">
                                    <span className="profile-name">{user.name || 'Student'}</span>
                                    <span className="profile-roll">{user.rollNumber}</span>
                                </div>
                        </div>
                    </div>
                </header>

                {/* Main Dashboard Content */}
                <main className="main-content">
                    {/* Welcome Heading */}
                    <div className="welcome-box">
                        <h1>Welcome back, {(user.name || 'Student').split(' ')[0]}! 👋</h1>
                        <p>Student Portal</p>
                    </div>

                    {/* Top 4 KPI Stat Cards */}
                    <section className="kpi-row">
                        {/* Card 1: Total Credits */}
                        <div className="kpi-card">
                            <div className="kpi-header">
                                <span className="kpi-label">Total Credits</span>
                                <div className="kpi-icon-box icon-blue">
                                    <i className="fa-solid fa-book-bookmark"></i>
                                </div>
                            </div>
                            <div className="kpi-value-row">
                                <span className="kpi-main-val">{totalCredits}</span>
                                <span className="kpi-sub-val">/ {maxCredits}</span>
                            </div>
                            <div className="kpi-footer-wrap">
                                <span className="kpi-footer-text">{creditPercent}% of limit</span>
                                <div className="credit-progress-track">
                                    <div className="credit-progress-bar" style={{width: `${creditPercent}%`}}></div>
                                </div>
                            </div>
                        </div>

                        {/* Card 2: Registered Courses */}
                        <div className="kpi-card">
                            <div className="kpi-header">
                                <span className="kpi-label">Registered Courses</span>
                                <div className="kpi-icon-box icon-green">
                                    <i className="fa-solid fa-box-archive"></i>
                                </div>
                            </div>
                            <div className="kpi-value-row">
                                <span className="kpi-main-val">{registeredCourses.length}</span>
                            </div>
                            <div className="kpi-footer-wrap">
                                <span className="kpi-footer-text">This Semester</span>
                            </div>
                        </div>

                        {/* Card 3: Electives Enrolled */}
                        <div className="kpi-card">
                            <div className="kpi-header">
                                <span className="kpi-label">Electives Enrolled</span>
                                <div className="kpi-icon-box" style={{backgroundColor: '#fef08a', color: '#eab308'}}>
                                    <i className="fa-solid fa-star"></i>
                                </div>
                            </div>
                            <div className="kpi-value-row">
                                <span className="kpi-main-val">{electivesCount}</span>
                                <span className="kpi-sub-val">/ {maxElectives}</span>
                            </div>
                            <div className="kpi-footer-wrap">
                                <span className="kpi-footer-text">Maximum 2 Allowed</span>
                                <div className="credit-progress-track">
                                    <div className="credit-progress-bar" style={{width: `${electivePercent}%`, backgroundColor: '#eab308'}}></div>
                                </div>
                            </div>
                        </div>

                        {/* Card 4: Registration Ends */}
                        <div className="kpi-card">
                            <div className="kpi-header">
                                <span className="kpi-label">Registration Ends</span>
                                <div className="kpi-icon-box icon-red">
                                    <i className="fa-regular fa-calendar-check"></i>
                                </div>
                            </div>
                            <div className="kpi-value-row">
                                <span className="kpi-main-val" style={{ fontSize: "21px" }}>25 May 2024</span>
                            </div>
                            <div className="kpi-footer-wrap">
                                <span className="kpi-footer-text">11:59 PM</span>
                            </div>
                        </div>
                    </section>

                    {/* Bottom Lower Grid */}
                    <section className="bottom-grid">
                        {/* Left: My Registered Courses */}
                        <div className="dashboard-panel">
                            <div className="panel-title-bar">
                                <h2 className="panel-heading">My Registered Courses</h2>
                                <a href="/my-courses" className="panel-view-all">View All</a>
                            </div>
                            
                            <div className="table-responsive">
                                <table className="courses-list-table">
                                    <thead>
                                        <tr>
                                            <th>Course</th>
                                            <th>Credits</th>
                                            <th>Schedule</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {registeredCourses.length === 0 ? (
                                            <tr>
                                                <td colSpan="4" style={{ textAlign: 'center', padding: '20px', color: '#64748b' }}>
                                                    You are not registered for any courses yet.
                                                </td>
                                            </tr>
                                        ) : (
                                            registeredCourses.map((rc) => (
                                                <tr key={rc._id}>
                                                    <td>
                                                        <span className="course-code-name">
                                                            {rc.courseId?.code} - {rc.courseId?.title}
                                                        </span>
                                                    </td>
                                                    <td>{rc.courseId?.credits}</td>
                                                    <td>{rc.courseId?.schedule || 'N/A'}</td>
                                                    <td>
                                                        <span className={`status-badge-${rc.status.toLowerCase()}`}>
                                                            {rc.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        {/* Right: Alerts & Notifications */}
                        <div className="dashboard-panel">
                            <div className="panel-title-bar">
                                <h2 className="panel-heading">Alerts & Notifications</h2>
                                <a href="#" className="panel-view-all">View All</a>
                            </div>
                            
                            <div className="notifications-container">
                                {registeredCourses.length === 0 ? (
                                    <div className="notif-item">
                                        <div className="notif-icon-circle notif-info">
                                            <i className="fa-solid fa-circle-info"></i>
                                        </div>
                                        <div className="notif-body">
                                            <div className="notif-top">
                                                <span className="notif-title">Getting Started</span>
                                            </div>
                                            <p className="notif-desc">Go to the Course Catalog to register for classes.</p>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="notif-item">
                                        <div className="notif-icon-circle notif-success" style={{ backgroundColor: '#d1fae5', color: '#10b981' }}>
                                            <i className="fa-regular fa-circle-check"></i>
                                        </div>
                                        <div className="notif-body">
                                            <div className="notif-top">
                                                <span className="notif-title">Registered in {registeredCourses.length} courses</span>
                                            </div>
                                            <p className="notif-desc">You are successfully registered for this semester.</p>
                                        </div>
                                    </div>
                                )}
                                
                                <div className="notif-item">
                                    <div className="notif-icon-circle notif-info">
                                        <i className="fa-solid fa-circle-info"></i>
                                    </div>
                                    <div className="notif-body">
                                        <div className="notif-top">
                                            <span className="notif-title">Registration open</span>
                                        </div>
                                        <p className="notif-desc">You can register for up to 24 credits maximum.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                </main>
            </div>

            {/* Message Modal */}
            {showMessageModal && (
                <div style={{
                    position: 'fixed',
                    top: 0, left: 0, right: 0, bottom: 0,
                    backgroundColor: 'rgba(15, 23, 42, 0.6)',
                    backdropFilter: 'blur(4px)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 2000
                }}>
                    <div style={{
                        backgroundColor: '#fff',
                        borderRadius: '16px',
                        padding: '32px',
                        width: '90%',
                        maxWidth: '480px',
                        boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h2 style={{ fontSize: '18px', fontWeight: 'bold', color: '#0f172a', margin: 0 }}>Message Administration</h2>
                            <button onClick={() => { setShowMessageModal(false); setMessageText(''); }} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', color: '#64748b' }}>
                                <i className="fa-solid fa-xmark"></i>
                            </button>
                        </div>
                        <form onSubmit={handleSendMessage}>
                            <div style={{ marginBottom: '20px' }}>
                                <label style={{ display: 'block', fontSize: '13px', fontWeight: 'bold', color: '#475569', marginBottom: '8px' }}>Your Query / Message</label>
                                <textarea 
                                    required 
                                    value={messageText} 
                                    onChange={(e) => setMessageText(e.target.value)} 
                                    rows="5" 
                                    placeholder="Type your message here..."
                                    style={{
                                        width: '100%',
                                        padding: '12px',
                                        borderRadius: '8px',
                                        border: '1px solid #cbd5e1',
                                        fontSize: '14px',
                                        fontFamily: 'inherit',
                                        resize: 'vertical',
                                        outline: 'none',
                                        boxSizing: 'border-box'
                                    }}
                                ></textarea>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                                <button type="button" onClick={() => { setShowMessageModal(false); setMessageText(''); }} style={{ padding: '10px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', color: '#475569', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px' }}>Cancel</button>
                                <button type="submit" style={{ padding: '10px 16px', borderRadius: '8px', border: 'none', background: '#2563eb', color: '#fff', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px' }}>Send Message</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}
