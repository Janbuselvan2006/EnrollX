import React, { useState, useEffect } from 'react';
import './Course.css';
import API_BASE from './config';

export default function Course() {
    const [courses, setCourses] = useState([]);
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [toastMessage, setToastMessage] = useState(null);
    const [myRegisteredCourses, setMyRegisteredCourses] = useState([]);
    
    // Interactivity States
    const [searchQuery, setSearchQuery] = useState('');
    const [viewMode, setViewMode] = useState('grid');
    const [activeTab, setActiveTab] = useState('description');
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : { name: 'Student', rollNumber: '', _id: '' };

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
    
    // Filter States
    const [filters, setFilters] = useState({
        department: 'All',
        semester: 'All',
        type: 'All',
        credits: 'All',
        availableOnly: false
    });

    // Fetch courses from backend
    useEffect(() => {
        fetch(`${API_BASE}/api/courses`)
            .then(res => res.json())
            .then(data => setCourses(data))
            .catch(err => console.error("Error fetching courses:", err));
            
        if (user.rollNumber) {
            fetch(`${API_BASE}/api/my-courses/${user.rollNumber}`)
                .then(res => res.json())
                .then(data => setMyRegisteredCourses(data))
                .catch(err => console.error("Error fetching my registered courses:", err));
        }
    }, [user.rollNumber]);

    const handleRegister = async () => {
        if (!selectedCourse) return;
        if (!user._id) { setToastMessage("Please login to register"); return; }

        try {
            const res = await fetch(`${API_BASE}/api/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: user._id,
                    courseId: selectedCourse._id
                })
            });

            const data = await res.json();
            if (res.ok) {
                setToastMessage(`Success: ${data.message}`);
                // Refresh courses to update seats
                const coursesRes = await fetch(`${API_BASE}/api/courses`);
                const coursesData = await coursesRes.json();
                setCourses(coursesData);
                setSelectedCourse(coursesData.find(c => c._id === selectedCourse._id));
                
                // Refresh student's enrolled courses
                if (user.rollNumber) {
                    const myRes = await fetch(`${API_BASE}/api/my-courses/${user.rollNumber}`);
                    const myData = await myRes.json();
                    setMyRegisteredCourses(myData);
                }
            } else {
                setToastMessage(`Error: ${data.message}`);
            }

            setTimeout(() => setToastMessage(null), 3000);
        } catch (error) {
            setToastMessage("Error registering for course");
            setTimeout(() => setToastMessage(null), 3000);
        }
    };

    // Filter Logic
    const filteredCourses = courses.filter(course => {
        const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                              course.code.toLowerCase().includes(searchQuery.toLowerCase());
        
        const matchesType = filters.type === 'All' || course.type === filters.type;
        const matchesCredits = filters.credits === 'All' || course.credits.toString() === filters.credits;
        const matchesAvailable = !filters.availableOnly || course.seatsAvailable > 0;
        
        return matchesSearch && matchesType && matchesCredits && matchesAvailable;
    });

    const clearFilters = () => {
        setSearchQuery('');
        setFilters({
            department: 'All',
            semester: 'All',
            type: 'All',
            credits: 'All',
            availableOnly: false
        });
    };

    return (
        <>
            {/* Mobile Navigation Mask */}
            <div 
                className="mobile-mask" 
                id="mobileMask" 
                style={{ display: isMobileMenuOpen ? 'block' : 'none' }}
                onClick={() => setIsMobileMenuOpen(false)}
            ></div>

            {/* Mobile Drawer Overlay */}
            <div className={`drawer-overlay ${selectedCourse ? 'active' : ''}`} id="drawerOverlay" onClick={() => setSelectedCourse(null)}></div>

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
                    <li className="nav-item">
                        <a href="/dashboard">
                            <i className="fa-solid fa-house"></i>
                            <span>Dashboard</span>
                        </a>
                    </li>
                    <li className="nav-item active">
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
            </aside>

            {/* ================= MAIN APP WRAPPER ================= */}
            <div className="main-container">
                {/* Top Navbar */}
                <header className="navbar">
                    <button className="mobile-toggle" onClick={() => setIsMobileMenuOpen(true)}>
                        <i className="fa-solid fa-bars"></i>
                    </button>
                    
                    <div className="nav-search-bar">
                        <i className="fa-solid fa-magnifying-glass"></i>
                        <input 
                            type="text" 
                            placeholder="Search courses by name or code..." 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>

                    <div className="navbar-right">
                        <div className="profile-badge">
                            <img className="profile-avatar" src={`https://ui-avatars.com/api/?name=${(user.name || 'Student').replace(' ', '+')}&background=2563eb&color=fff`} alt={user.name || 'Student'} />
                            <div className="profile-info">
                                <span className="profile-name">{user.name || 'Student'}</span>
                                <span className="profile-roll">{user.rollNumber}</span>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Main Courses Page Body */}
                <main className="main-content">
                    <div className="page-header">
                        <h1 className="page-title">Courses Catalog</h1>
                        <div className="breadcrumb">
                            <span className="current">Available Courses</span>
                        </div>
                    </div>

                    {/* Filter & Search Box */}
                    <div className="filter-card">
                        <div className="filter-search-row" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                <span style={{ fontWeight: 'bold' }}>Filters</span>
                            </div>
                            <button className="btn-clear-filters" onClick={clearFilters} style={{ padding: '8px 16px', background: '#f1f5f9', border: 'none', borderRadius: '6px', cursor: 'pointer', color: '#475569', fontWeight: 'bold' }}>
                                <i className="fa-solid fa-rotate-right" style={{ marginRight: '6px' }}></i>
                                Clear All
                            </button>
                        </div>

                        <div className="filter-controls-row" style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
                            {/* Course Type */}
                            <div className="filter-group">
                                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: '#64748b', fontWeight: 'bold' }}>Course Type</label>
                                <select 
                                    className="filter-select" 
                                    value={filters.type}
                                    onChange={(e) => setFilters({...filters, type: e.target.value})}
                                    style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', width: '150px' }}
                                >
                                    <option value="All">All Types</option>
                                    <option value="Elective">Elective</option>
                                    <option value="Core">Core</option>
                                    <option value="Lab">Lab</option>
                                </select>
                            </div>

                            {/* Credits */}
                            <div className="filter-group">
                                <label style={{ display: 'block', fontSize: '12px', marginBottom: '6px', color: '#64748b', fontWeight: 'bold' }}>Credits</label>
                                <select 
                                    className="filter-select" 
                                    value={filters.credits}
                                    onChange={(e) => setFilters({...filters, credits: e.target.value})}
                                    style={{ padding: '10px', borderRadius: '6px', border: '1px solid #cbd5e1', width: '150px' }}
                                >
                                    <option value="All">All Credits</option>
                                    <option value="2">2 Credits</option>
                                    <option value="3">3 Credits</option>
                                    <option value="4">4 Credits</option>
                                </select>
                            </div>

                            {/* Show Available Only */}
                            <div className="filter-checkbox-group" style={{ display: 'flex', alignItems: 'flex-end', paddingBottom: '10px' }}>
                                <input 
                                    type="checkbox" 
                                    id="chkAvailable"
                                    checked={filters.availableOnly}
                                    onChange={(e) => setFilters({...filters, availableOnly: e.target.checked})}
                                    style={{ marginRight: '8px' }}
                                />
                                <label htmlFor="chkAvailable" style={{ fontSize: '14px', fontWeight: 'bold', color: '#334155' }}>Available Only</label>
                            </div>
                        </div>
                    </div>

                    <div className="results-toolbar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '24px', marginBottom: '16px' }}>
                        <span className="results-count" style={{ fontWeight: 'bold', fontSize: '18px' }}>{filteredCourses.length} Courses Found</span>
                        <div className="view-switchers" style={{ display: 'flex', gap: '8px' }}>
                            <button 
                                className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`} 
                                onClick={() => setViewMode('grid')}
                                style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: viewMode === 'grid' ? '#2563eb' : '#fff', color: viewMode === 'grid' ? '#fff' : '#64748b', cursor: 'pointer' }}
                            >
                                <i className="fa-solid fa-table-cells-large"></i>
                            </button>
                            <button 
                                className={`view-btn ${viewMode === 'list' ? 'active' : ''}`} 
                                onClick={() => setViewMode('list')}
                                style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', background: viewMode === 'list' ? '#2563eb' : '#fff', color: viewMode === 'list' ? '#fff' : '#64748b', cursor: 'pointer' }}
                            >
                                <i className="fa-solid fa-list-ul"></i>
                            </button>
                        </div>
                    </div>

                    <div className={`catalog-container ${!selectedCourse ? 'details-closed' : ''}`} style={{ display: 'flex', gap: '24px' }}>
                        
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                            {/* Grid of Courses */}
                            {filteredCourses.length === 0 ? (
                                <div className="empty-state" style={{ padding: '40px', textAlign: 'center', background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                    <h3 style={{ fontSize: '18px', marginBottom: '8px' }}>No Courses Found</h3>
                                    <p style={{ color: '#64748b' }}>Try adjusting your search or filters.</p>
                                </div>
                            ) : (
                                <div className={viewMode === 'grid' ? 'courses-list' : 'courses-list-view'} style={{ 
                                    display: viewMode === 'grid' ? 'grid' : 'flex', 
                                    gridTemplateColumns: viewMode === 'grid' ? 'repeat(auto-fill, minmax(280px, 1fr))' : 'none', 
                                    flexDirection: viewMode === 'list' ? 'column' : 'row',
                                    gap: '20px' 
                                }}>
                                    {filteredCourses.map(course => (
                                        <div 
                                            key={course._id} 
                                            className={`course-card ${selectedCourse?._id === course._id ? 'selected' : ''}`}
                                            onClick={() => setSelectedCourse(course)}
                                            style={viewMode === 'list' ? { display: 'flex', justifyContent: 'space-between', alignItems: 'center' } : {}}
                                        >
                                            <div style={viewMode === 'list' ? { display: 'flex', alignItems: 'center', gap: '16px' } : {}}>
                                                <div className="card-top-row" style={viewMode === 'grid' ? { display: 'flex', justifyContent: 'space-between', marginBottom: '12px' } : { width: '100px' }}>
                                                    <span className={`badge-type ${course.type.toLowerCase()}`}>{course.type}</span>
                                                    {viewMode === 'grid' && <span style={{fontSize: '12px', fontWeight: 'bold', color: '#64748b'}}>{course.credits} Cr</span>}
                                                </div>
                                                <div className="card-info-col">
                                                    <span className="course-code" style={{ color: '#2563eb', fontWeight: 'bold', fontSize: '14px' }}>{course.code}</span>
                                                    <h3 className="course-title" style={{ fontSize: '16px', margin: '4px 0' }}>{course.title}</h3>
                                                </div>
                                            </div>
                                            
                                            <div className="course-meta-list" style={viewMode === 'list' ? { display: 'flex', gap: '24px' } : { marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                {viewMode === 'list' && <div className="meta-item" style={{ fontWeight: 'bold', color: '#64748b' }}>{course.credits} Cr</div>}
                                                <div className="meta-item" style={{ color: '#64748b', fontSize: '13px' }}>
                                                    <i className="fa-regular fa-user" style={{ width: '16px' }}></i> {course.instructor}
                                                </div>
                                                <div className="meta-item" style={{ color: '#64748b', fontSize: '13px' }}>
                                                    <i className="fa-solid fa-user-group" style={{ width: '16px' }}></i> {course.seatsAvailable} / {course.seatsTotal} Seats
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Right Side: Course Details Drawer */}
                        {selectedCourse && (
                            <aside className="course-details-drawer drawer-open" style={{ display: 'block', width: '380px', flexShrink: 0, background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
                                <div className="drawer-top-bar" style={{ display: 'flex', justifyContent: 'space-between', padding: '20px', borderBottom: '1px solid #e2e8f0' }}>
                                    <span className="drawer-code" style={{ fontWeight: 'bold', color: '#2563eb' }}>{selectedCourse.code}</span>
                                    <button className="btn-drawer-close" onClick={() => setSelectedCourse(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', color: '#64748b' }}>
                                        <i className="fa-solid fa-xmark"></i>
                                    </button>
                                </div>

                                <div className="drawer-header-info" style={{ padding: '20px' }}>
                                    <h2 className="drawer-title" style={{ fontSize: '20px', marginBottom: '12px' }}>{selectedCourse.title}</h2>
                                    <div className="drawer-badges-row" style={{ display: 'flex', gap: '8px' }}>
                                        <span className={`badge-type ${selectedCourse.type.toLowerCase()}`}>{selectedCourse.type}</span>
                                        <span className="badge-type" style={{backgroundColor: '#f1f5f9', color: '#475569', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold'}}>
                                            {selectedCourse.credits} Credits
                                        </span>
                                    </div>
                                </div>

                                <div className="drawer-meta-list" style={{ padding: '0 20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    <div className="drawer-meta-item" style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#475569' }}>
                                        <i className="fa-regular fa-user" style={{ width: '16px', color: '#94a3b8' }}></i>
                                        <span>{selectedCourse.instructor}</span>
                                    </div>
                                    <div className="drawer-meta-item" style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#475569' }}>
                                        <i className="fa-regular fa-clock" style={{ width: '16px', color: '#94a3b8' }}></i>
                                        <span>{selectedCourse.schedule}</span>
                                    </div>
                                    <div className="drawer-meta-item" style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#475569' }}>
                                        <i className="fa-solid fa-location-dot" style={{ width: '16px', color: '#94a3b8' }}></i>
                                        <span>{selectedCourse.room}</span>
                                    </div>
                                    <div className="drawer-meta-item seats-highlight" style={{ display: 'flex', alignItems: 'center', gap: '12px', color: '#059669', fontWeight: 'bold', background: '#ecfdf5', padding: '8px 12px', borderRadius: '8px', marginTop: '4px' }}>
                                        <i className="fa-solid fa-user-group" style={{ width: '16px' }}></i>
                                        <span>{selectedCourse.seatsAvailable} / {selectedCourse.seatsTotal} Seats Available</span>
                                    </div>
                                </div>

                                <div className="drawer-tabs-nav" style={{ display: 'flex', borderBottom: '1px solid #e2e8f0', marginTop: '20px' }}>
                                    {['description', 'syllabus', 'info'].map(tab => (
                                        <button 
                                            key={tab}
                                            className={`drawer-tab-btn ${activeTab === tab ? 'active' : ''}`}
                                            onClick={() => setActiveTab(tab)}
                                            style={{ 
                                                flex: 1, 
                                                padding: '12px 0', 
                                                background: 'none', 
                                                border: 'none', 
                                                borderBottom: activeTab === tab ? '2px solid #2563eb' : '2px solid transparent',
                                                color: activeTab === tab ? '#2563eb' : '#64748b',
                                                fontWeight: 'bold',
                                                cursor: 'pointer',
                                                textTransform: 'capitalize'
                                            }}
                                        >
                                            {tab}
                                        </button>
                                    ))}
                                </div>

                                <div className="drawer-tab-content" style={{ padding: '20px', minHeight: '150px' }}>
                                    {activeTab === 'description' && (
                                        <div className="tab-pane active">
                                            <p className="drawer-overview-text" style={{ color: '#475569', lineHeight: '1.6' }}>
                                                {selectedCourse.description || "No description provided."}
                                            </p>
                                        </div>
                                    )}
                                    {activeTab === 'syllabus' && (
                                        <div className="tab-pane active">
                                            <ul style={{ paddingLeft: '20px', color: '#475569', lineHeight: '1.8' }}>
                                                <li>Unit 1: Introduction</li>
                                                <li>Unit 2: Core Concepts</li>
                                                <li>Unit 3: Advanced Topics</li>
                                                <li>Unit 4: Final Project</li>
                                            </ul>
                                        </div>
                                    )}
                                    {activeTab === 'info' && (
                                        <div className="tab-pane active">
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', color: '#475569' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                    <strong>Course Type:</strong> <span>{selectedCourse.type}</span>
                                                </div>
                                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                    <strong>Maximum Seats:</strong> <span>{selectedCourse.seatsTotal}</span>
                                                </div>
                                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                    <strong>Credits:</strong> <span>{selectedCourse.credits}</span>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div style={{ padding: '20px', borderTop: '1px solid #e2e8f0' }}>
                                    {(() => {
                                        const isEnrolled = myRegisteredCourses.some(rc => rc.courseId && rc.courseId._id === selectedCourse._id);
                                        const currentElectivesCount = myRegisteredCourses.filter(rc => rc.courseId && rc.courseId.type === 'Elective').length;
                                        const isElective = selectedCourse.type === 'Elective';
                                        const electiveLimitReached = isElective && currentElectivesCount >= 2;
                                        
                                        let btnText = "Register for Course";
                                        let disabled = false;
                                        
                                        if (isEnrolled) {
                                            btnText = "✓ Already Registered";
                                            disabled = true;
                                        } else if (selectedCourse.seatsAvailable === 0) {
                                            btnText = "Course Full";
                                            disabled = true;
                                        } else if (electiveLimitReached) {
                                            btnText = "Elective Limit Reached (2/2)";
                                            disabled = true;
                                        }

                                        return (
                                            <button 
                                                style={{
                                                    width: '100%', 
                                                    padding: '14px', 
                                                    backgroundColor: isEnrolled ? '#10b981' : (disabled ? '#94a3b8' : '#2563eb'), 
                                                    color: 'white', 
                                                    border: 'none', 
                                                    borderRadius: '8px',
                                                    fontWeight: 'bold',
                                                    fontSize: '15px',
                                                    cursor: disabled ? 'not-allowed' : 'pointer',
                                                    transition: 'background 0.2s'
                                                }}
                                                onClick={disabled ? null : handleRegister}
                                                disabled={disabled}
                                            >
                                                {btnText}
                                            </button>
                                        );
                                    })()}
                                </div>
                            </aside>
                        )}
                    </div>
                </main>
            </div>

            {toastMessage && (
                <div className="toast-notification" style={{display: 'flex', bottom: '24px', opacity: 1}}>
                    <i className="fa-solid fa-circle-check toast-icon"></i>
                    <div>
                        <div className="toast-title">{toastMessage}</div>
                    </div>
                </div>
            )}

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
