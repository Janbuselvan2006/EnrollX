import React, { useState, useEffect } from 'react';
import './My-course.css';
import API_BASE from './config';

export default function MyCourse() {
    const [myCourses, setMyCourses] = useState([]);
    
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : { name: 'Student', rollNumber: '', _id: '' };

    const handleLogout = () => {
        localStorage.removeItem('user');
        window.location.href = '/';
    };

    const [showMessageModal, setShowMessageModal] = useState(false);
    const [messageText, setMessageText] = useState('');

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

    // Interactivity States
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState('All');
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isNotifOpen, setIsNotifOpen] = useState(false);

    const handleDropCourse = async (courseId) => {
        if (!window.confirm("Are you sure you want to withdraw from this course?")) return;
        
        try {
            const res = await fetch(`${API_BASE}/api/drop`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: user._id, courseId })
            });
            const data = await res.json();
            if (res.ok) {
                alert("Successfully dropped course!");
                // Refresh list
                setMyCourses(prev => prev.filter(item => item.courseId && item.courseId._id !== courseId));
            } else {
                alert(data.message || "Failed to drop course");
            }
        } catch (error) {
            console.error("Error dropping course:", error);
            alert("Error dropping course");
        }
    };

    useEffect(() => {
        if (!user.rollNumber) return;
        
        // Fetch student's registered courses
        fetch(`${API_BASE}/api/my-courses/${user.rollNumber}`)
            .then(res => res.json())
            .then(data => {
                // Filter out rejected courses completely from UI
                setMyCourses(data.filter(item => item.status !== 'Rejected'));
            })
            .catch(err => console.error(err));
    }, []);

    // Filter Logic
    const filteredCourses = myCourses.filter(item => {
        const course = item.courseId;
        if (!course) return false;

        const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            course.code.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesStatus = activeFilter === 'All' ||
            (activeFilter === 'Active' && item.status === 'Registered') ||
            (activeFilter === 'Completed' && item.status === 'Completed');

        return matchesSearch && matchesStatus;
    });

    const activeCount = myCourses.filter(i => i.status === 'Registered').length;
    const completedCount = myCourses.filter(i => i.status === 'Completed').length;

    return (
        <>
            {/* Mobile Navigation Mask */}
            <div
                className="mobile-mask"
                id="mobileMask"
                style={{ display: isMobileMenuOpen ? 'block' : 'none' }}
                onClick={() => setIsMobileMenuOpen(false)}
            ></div>

            {/* ================= SIDEBAR NAVIGATION ================= */}
            <aside className={`sidebar ${isMobileMenuOpen ? 'active' : ''}`} id="sidebarNav">
                <a href="/" className="brand">
                    <div className="brand-logo-icon">
                        <i className="fa-solid fa-graduation-cap"></i>
                    </div>
                    <span className="brand-name">EnrollX</span>
                </a>

                <ul className="nav-menu">
                    <li className="nav-item">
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
                    <li className="nav-item active">
                        <a href="/my-courses">
                            <i className="fa-solid fa-layer-group"></i>
                            <span>My Courses</span>
                        </a>
                    </li>
                    <li className="nav-item">
                        <a href="#" onClick={(e) => { e.preventDefault(); window.dispatchEvent(new Event('openChatWidget')); }} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                            <i className="fa-brands fa-whatsapp" style={{ color: '#25d366', fontSize: '18px' }}></i>
                            <span>Chat Support</span>
                        </a>
                    </li>
                    <li className="nav-item">
                        <a href="#" onClick={(e) => { e.preventDefault(); handleLogout(); }}>
                            <i className="fa-solid fa-right-from-bracket"></i>
                            <span>Logout</span>
                        </a>
                    </li>
                </ul>
            </aside>

            <div className="main-container">
                <header className="navbar">
                    <button className="mobile-toggle" onClick={() => setIsMobileMenuOpen(true)}>
                        <i className="fa-solid fa-bars"></i>
                    </button>

                    <div className="nav-search-bar">
                        <i className="fa-solid fa-magnifying-glass"></i>
                        <input
                            type="text"
                            placeholder="Search my courses..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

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

                <main className="main-content">
                    <div className="page-header">
                        <h1 className="page-title">My Courses</h1>
                        <div className="breadcrumb">
                            <span className="current">Enrolled</span>
                        </div>
                    </div>

                    <div className="kpi-row">
                        <div className="kpi-card">
                            <div className="kpi-header">
                                <span className="kpi-label">Registered Courses</span>
                            </div>
                            <div className="kpi-value-row">
                                <span className="kpi-main-val">{myCourses.length}</span>
                            </div>
                        </div>
                        <div className="kpi-card">
                            <div className="kpi-header">
                                <span className="kpi-label">Total Credits</span>
                            </div>
                            <div className="kpi-value-row">
                                <span className="kpi-main-val">
                                    {myCourses.reduce((sum, item) => sum + (item.courseId?.credits || 0), 0)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Top Quick Filters */}
                    <div className="quick-filters" style={{ display: 'flex', gap: '12px', margin: '24px 0' }}>
                        {['All', 'Active', 'Completed'].map(filter => (
                            <button
                                key={filter}
                                className={`filter-chip ${activeFilter === filter ? 'active' : ''}`}
                                onClick={() => setActiveFilter(filter)}
                                style={{
                                    padding: '8px 16px',
                                    borderRadius: '20px',
                                    border: activeFilter === filter ? '1px solid #2563eb' : '1px solid #cbd5e1',
                                    background: activeFilter === filter ? '#eff6ff' : '#fff',
                                    color: activeFilter === filter ? '#2563eb' : '#475569',
                                    fontWeight: 'bold',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s'
                                }}
                            >
                                {filter} ({filter === 'All' ? myCourses.length : (filter === 'Active' ? activeCount : completedCount)})
                            </button>
                        ))}
                    </div>

                    <div className="courses-list" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
                        {filteredCourses.length === 0 ? (
                            <div className="empty-state" style={{ gridColumn: '1 / -1', padding: '40px', textAlign: 'center', background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                <h3 style={{ fontSize: '18px', marginBottom: '8px' }}>No Courses Found</h3>
                                <p style={{ color: '#64748b' }}>{myCourses.length === 0 ? "You are not registered for any courses yet." : "No courses match your filter."}</p>
                            </div>
                        ) : (
                            filteredCourses.map(item => {
                                const course = item.courseId;
                                if (!course) return null;
                                return (
                                    <div key={course._id} className="course-card" style={{ padding: '24px', borderRadius: '12px', border: '1px solid #e2e8f0', backgroundColor: '#fff', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', display: 'flex', flexDirection: 'column' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                                            <span style={{ fontWeight: 'bold', color: '#2563eb', padding: '4px 10px', background: '#eff6ff', borderRadius: '6px', fontSize: '13px' }}>{course.code}</span>
                                            <span style={{ fontSize: '12px', padding: '4px 10px', borderRadius: '20px', backgroundColor: item.status === 'Completed' ? '#f1f5f9' : '#ecfdf5', color: item.status === 'Completed' ? '#64748b' : '#10b981', fontWeight: 'bold' }}>{item.status}</span>
                                        </div>
                                        <h3 style={{ fontSize: '17px', marginBottom: '16px', color: '#0f172a', lineHeight: '1.4' }}>{course.title}</h3>
                                        <div style={{ fontSize: '13.5px', color: '#64748b', display: 'flex', flexDirection: 'column', gap: '10px', flex: 1 }}>
                                            <div style={{ display: 'flex', alignItems: 'center' }}><i className="fa-regular fa-user" style={{ width: '24px' }}></i> {course.instructor}</div>
                                            <div style={{ display: 'flex', alignItems: 'center' }}><i className="fa-regular fa-clock" style={{ width: '24px' }}></i> {course.schedule}</div>
                                            <div style={{ display: 'flex', alignItems: 'center' }}><i className="fa-solid fa-location-dot" style={{ width: '24px' }}></i> {course.room}</div>
                                        </div>

                                        <div style={{ marginTop: '24px', display: 'flex', gap: '12px' }}>
                                            <button style={{ flex: 1, padding: '10px', borderRadius: '6px', border: 'none', background: '#2563eb', color: 'white', fontWeight: 'bold', cursor: 'pointer' }}>Go to Class</button>
                                            <button 
                                                onClick={() => handleDropCourse(course._id)}
                                                style={{ padding: '10px 14px', borderRadius: '6px', border: 'none', background: '#ef4444', color: 'white', fontWeight: 'bold', cursor: 'pointer' }}
                                            >
                                                Drop
                                            </button>
                                            <button style={{ padding: '10px 16px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#fff', color: '#475569', fontWeight: 'bold', cursor: 'pointer' }}><i className="fa-solid fa-download"></i></button>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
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
