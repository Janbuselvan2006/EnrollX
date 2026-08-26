import React, { useState, useEffect } from 'react';
import './Admin.css';

export default function Admin() {
    const [stats, setStats] = useState({ totalCourses: 0, totalUsers: 0, totalRegistrations: 0 });
    const [courses, setCourses] = useState([]);
    const [users, setUsers] = useState([]);
    const [activeTab, setActiveTab] = useState('dashboard');
    const [showAddModal, setShowAddModal] = useState(false);
    const [newCourse, setNewCourse] = useState({
        code: '', title: '', description: '', instructor: '', 
        credits: 3, room: '', schedule: '', seatsTotal: 50, type: 'Core'
    });
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingCourse, setEditingCourse] = useState(null);
    const [messages, setMessages] = useState([]);
    const [selectedStudentId, setSelectedStudentId] = useState(null);
    const [adminReplyText, setAdminReplyText] = useState('');

    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : { name: 'Admin User', role: 'admin' };

    const handleLogout = () => {
        localStorage.removeItem('user');
        window.location.href = '/';
    };

    const handleEditClick = (course) => {
        setEditingCourse({ ...course });
        setShowEditModal(true);
    };

    const handleEditCourse = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch(`http://localhost:5000/api/courses/${editingCourse._id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(editingCourse)
            });
            if (res.ok) {
                alert("Course updated successfully!");
                setShowEditModal(false);
                setEditingCourse(null);
                fetchData(); // Refresh data
            } else {
                alert("Failed to update course");
            }
        } catch (error) {
            console.error("Error updating course:", error);
        }
    };

    const handleDismissMessage = async (id) => {
        try {
            const res = await fetch(`http://localhost:5000/api/messages/${id}`, {
                method: 'DELETE'
            });
            if (res.ok) {
                alert("Message dismissed/marked as read successfully!");
                fetchData(); // Refresh data
            } else {
                alert("Failed to dismiss message");
            }
        } catch (error) {
            console.error("Error dismissing message:", error);
        }
    };

    const handleSendAdminReply = async (e) => {
        e.preventDefault();
        if (!adminReplyText.trim() || !selectedStudentId) return;

        try {
            const res = await fetch('http://localhost:5000/api/messages', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: selectedStudentId,
                    senderRole: 'admin',
                    messageText: adminReplyText
                })
            });

            if (res.ok) {
                setAdminReplyText('');
                fetchData(); // Refresh messages list
            }
        } catch (err) {
            console.error("Error sending admin reply:", err);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const statsRes = await fetch('http://localhost:5000/api/admin/stats');
            const statsData = await statsRes.json();
            setStats(statsData);

            const coursesRes = await fetch('http://localhost:5000/api/courses');
            const coursesData = await coursesRes.json();
            setCourses(coursesData);

            const usersRes = await fetch('http://localhost:5000/api/users');
            const usersData = await usersRes.json();
            setUsers(usersData);

            const messagesRes = await fetch('http://localhost:5000/api/messages');
            const messagesData = await messagesRes.json();
            setMessages(messagesData);
        } catch (error) {
            console.error("Error fetching admin data:", error);
        }
    };

    const handleDeleteCourse = async (id) => {
        if (!window.confirm("Are you sure you want to delete this course?")) return;
        
        try {
            const res = await fetch(`http://localhost:5000/api/courses/${id}`, {
                method: 'DELETE'
            });
            if (res.ok) {
                alert("Course deleted successfully");
                fetchData(); // Refresh data
            } else {
                alert("Failed to delete course");
            }
        } catch (error) {
            console.error("Error deleting course:", error);
        }
    };

    const handleAddCourse = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch('http://localhost:5000/api/courses', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({...newCourse, seatsAvailable: newCourse.seatsTotal})
            });
            if (res.ok) {
                alert("Course added successfully!");
                setShowAddModal(false);
                fetchData(); // Refresh data
                setNewCourse({code: '', title: '', description: '', instructor: '', credits: 3, room: '', schedule: '', seatsTotal: 50, type: 'Core'});
            } else {
                alert("Failed to add course");
            }
        } catch (error) {
            console.error("Error adding course:", error);
        }
    };

    return (
        <div className="admin-container">
            {/* Sidebar */}
            <aside className="admin-sidebar">
                <div className="admin-brand">
                    <div className="admin-brand-icon">
                        <i className="fa-solid fa-shield-halved" style={{color: 'white'}}></i>
                    </div>
                    <span>Admin Portal</span>
                </div>
                
                <ul className="admin-nav">
                    <li className={activeTab === 'dashboard' ? 'active' : ''} onClick={() => setActiveTab('dashboard')}>
                        <i className="fa-solid fa-chart-pie"></i>
                        Dashboard
                    </li>
                    <li className={activeTab === 'courses' ? 'active' : ''} onClick={() => setActiveTab('courses')}>
                        <i className="fa-solid fa-book"></i>
                        Manage Courses
                    </li>
                    <li className={activeTab === 'students' ? 'active' : ''} onClick={() => setActiveTab('students')}>
                        <i className="fa-solid fa-users"></i>
                        Student Roster
                    </li>
                    <li className={activeTab === 'messages' ? 'active' : ''} onClick={() => setActiveTab('messages')}>
                        <i className="fa-solid fa-envelope"></i>
                        Student Messages
                        {messages.length > 0 && (
                            <span style={{marginLeft: 'auto', background: '#ef4444', color: 'white', borderRadius: '50%', padding: '2px 6px', fontSize: '11px', fontWeight: 'bold'}}>{messages.length}</span>
                        )}
                    </li>
                    <li style={{ marginTop: 'auto' }}>
                        <a href="#" onClick={(e) => { e.preventDefault(); handleLogout(); }} style={{color: 'inherit', textDecoration: 'none', display: 'flex', gap: '12px', alignItems: 'center'}}>
                            <i className="fa-solid fa-right-from-bracket"></i>
                            Logout
                        </a>
                    </li>
                </ul>
            </aside>

            {/* Main Content */}
            <main className="admin-main">
                <div className="admin-header">
                    <h1>{activeTab === 'dashboard' ? 'Overview' : activeTab === 'courses' ? 'Course Management' : activeTab === 'students' ? 'Student Roster' : 'Student Messages'}</h1>
                    <div style={{display: 'flex', gap: '16px', alignItems: 'center'}}>
                        <span style={{fontWeight: 'bold', color: '#475569'}}>{user.name || 'Admin'}</span>
                        <img src={`https://ui-avatars.com/api/?name=${(user.name || 'Admin').replace(' ', '+')}&background=0f172a&color=fff`} alt={user.name || 'Admin'} style={{borderRadius: '50%', width: '40px'}} />
                    </div>
                </div>

                {activeTab === 'dashboard' && (
                    <>
                        {/* KPIs */}
                        <div className="admin-kpi-row">
                            <div className="admin-kpi-card">
                                <div className="admin-kpi-info">
                                    <h3>Total Courses</h3>
                                    <p className="kpi-value">{stats.totalCourses}</p>
                                </div>
                                <div className="admin-kpi-icon" style={{backgroundColor: '#dbeafe', color: '#2563eb'}}>
                                    <i className="fa-solid fa-book-open"></i>
                                </div>
                            </div>
                            <div className="admin-kpi-card">
                                <div className="admin-kpi-info">
                                    <h3>Total Students</h3>
                                    <p className="kpi-value">{stats.totalUsers}</p>
                                </div>
                                <div className="admin-kpi-icon" style={{backgroundColor: '#fce7f3', color: '#db2777'}}>
                                    <i className="fa-solid fa-user-graduate"></i>
                                </div>
                            </div>
                            <div className="admin-kpi-card">
                                <div className="admin-kpi-info">
                                    <h3>Total Registrations</h3>
                                    <p className="kpi-value">{stats.totalRegistrations}</p>
                                </div>
                                <div className="admin-kpi-icon" style={{backgroundColor: '#d1fae5', color: '#059669'}}>
                                    <i className="fa-solid fa-clipboard-check"></i>
                                </div>
                            </div>
                        </div>

                        {/* Recent Activity Mock */}
                        <div className="admin-section">
                            <div className="admin-section-header">
                                <h2>Recent System Activity</h2>
                            </div>
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Action</th>
                                        <th>User / Entity</th>
                                        <th>Time</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td><span className="admin-badge" style={{backgroundColor: '#d1fae5', color: '#059669'}}>Registration</span></td>
                                        <td>John Doe (2023CSB101) enrolled in CS101</td>
                                        <td>2 mins ago</td>
                                    </tr>
                                    <tr>
                                        <td><span className="admin-badge" style={{backgroundColor: '#dbeafe', color: '#2563eb'}}>System</span></td>
                                        <td>Admin Portal accessed</td>
                                        <td>10 mins ago</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </>
                )}

                {activeTab === 'courses' && (
                    <div className="admin-section">
                        <div className="admin-section-header">
                            <h2>Course Catalog</h2>
                            <button className="admin-btn admin-btn-primary" onClick={() => setShowAddModal(true)}>
                                <i className="fa-solid fa-plus"></i> Add New Course
                            </button>
                        </div>
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Code</th>
                                    <th>Title</th>
                                    <th>Instructor</th>
                                    <th>Seats</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {courses.map(course => (
                                    <tr key={course._id}>
                                        <td style={{fontWeight: 'bold', color: '#2563eb'}}>{course.code}</td>
                                        <td>{course.title}</td>
                                        <td>{course.instructor}</td>
                                        <td>{course.seatsAvailable} / {course.seatsTotal}</td>
                                        <td>
                                            <div style={{display: 'flex', gap: '8px'}}>
                                                <button className="admin-btn" style={{backgroundColor: '#f59e0b', color: 'white'}} onClick={() => handleEditClick(course)}>
                                                    <i className="fa-solid fa-pen"></i> Edit
                                                </button>
                                                <button className="admin-btn admin-btn-danger" onClick={() => handleDeleteCourse(course._id)}>
                                                    <i className="fa-solid fa-trash"></i> Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === 'students' && (
                    <div className="admin-section">
                        <div className="admin-section-header">
                            <h2>Registered Students</h2>
                        </div>
                        <table className="admin-table">
                            <thead>
                                <tr>
                                    <th>Roll Number</th>
                                    <th>Name</th>
                                    <th>Enrollments</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map(user => (
                                    <tr key={user._id}>
                                        <td style={{fontWeight: 'bold'}}>{user.rollNumber}</td>
                                        <td>{user.name}</td>
                                        <td>{user.registeredCourses.length} courses</td>
                                        <td>
                                            <button className="admin-btn admin-btn-primary" style={{backgroundColor: '#f1f5f9', color: '#475569'}}>
                                                View Details
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === 'messages' && (() => {
                    // Group messages by student
                    const studentThreads = {};
                    messages.forEach(msg => {
                        const sId = msg.senderId?._id || msg.senderId;
                        if (!sId) return;
                        if (!studentThreads[sId]) {
                            studentThreads[sId] = {
                                student: msg.senderId,
                                messages: []
                            };
                        }
                        studentThreads[sId].messages.push(msg);
                    });
                    const threadList = Object.values(studentThreads);

                    // Auto select first thread if none selected
                    if (!selectedStudentId && threadList.length > 0 && threadList[0].student?._id) {
                        setSelectedStudentId(threadList[0].student._id);
                    }

                    return (
                        <div className="admin-section" style={{ padding: 0, overflow: 'hidden', height: 'calc(100vh - 160px)', display: 'flex', border: '1px solid #e2e8f0', borderRadius: '12px', background: '#fff' }}>
                            {/* Left Pane: Student Threads List */}
                            <div style={{ width: '320px', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', background: '#f8fafc' }}>
                                <div style={{ padding: '16px', borderBottom: '1px solid #e2e8f0', fontWeight: 'bold', fontSize: '15px', color: '#0f172a', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span>Student Conversations</span>
                                    <span style={{ background: '#2563eb', color: 'white', fontSize: '12px', padding: '2px 8px', borderRadius: '12px' }}>{threadList.length}</span>
                                </div>
                                
                                <div style={{ flex: 1, overflowY: 'auto' }}>
                                    {threadList.length === 0 ? (
                                        <div style={{ padding: '20px', textAlign: 'center', color: '#64748b', fontSize: '13px' }}>No student messages yet.</div>
                                    ) : (
                                        threadList.map(({ student, messages: threadMsgs }) => {
                                            const lastMsg = threadMsgs[threadMsgs.length - 1];
                                            const sId = student?._id;
                                            const isSelected = selectedStudentId === sId;

                                            return (
                                                <div 
                                                    key={sId}
                                                    onClick={() => setSelectedStudentId(sId)}
                                                    style={{
                                                        padding: '14px 16px',
                                                        borderBottom: '1px solid #f1f5f9',
                                                        cursor: 'pointer',
                                                        backgroundColor: isSelected ? '#eff6ff' : 'transparent',
                                                        borderLeft: isSelected ? '4px solid #2563eb' : '4px solid transparent',
                                                        transition: 'all 0.2s'
                                                    }}
                                                >
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                                                        <span style={{ fontWeight: 'bold', fontSize: '14px', color: '#0f172a' }}>{student?.name || 'Student'}</span>
                                                        <span style={{ fontSize: '11px', color: '#94a3b8' }}>{new Date(lastMsg.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                                                    </div>
                                                    <div style={{ fontSize: '12px', color: '#64748b', display: 'flex', justifyContent: 'space-between' }}>
                                                        <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '200px' }}>
                                                            {lastMsg.senderRole === 'admin' ? 'You: ' : ''}{lastMsg.messageText}
                                                        </span>
                                                        <span style={{ fontWeight: 'bold', color: '#2563eb', fontSize: '11px' }}>{student?.rollNumber}</span>
                                                    </div>
                                                </div>
                                            );
                                        })
                                    )}
                                </div>
                            </div>

                            {/* Right Pane: Active Chat Window */}
                            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: '#efeae2' }}>
                                {selectedStudentId && studentThreads[selectedStudentId] ? (
                                    <>
                                        {/* Chat Header */}
                                        <div style={{ padding: '14px 20px', background: '#ffffff', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                <img src={`https://ui-avatars.com/api/?name=${(studentThreads[selectedStudentId].student?.name || 'Student').replace(' ', '+')}&background=2563eb&color=fff`} style={{ width: '40px', height: '40px', borderRadius: '50%' }} alt="Avatar" />
                                                <div>
                                                    <div style={{ fontWeight: 'bold', fontSize: '15px', color: '#0f172a' }}>{studentThreads[selectedStudentId].student?.name}</div>
                                                    <div style={{ fontSize: '12px', color: '#64748b' }}>Roll: {studentThreads[selectedStudentId].student?.rollNumber}</div>
                                                </div>
                                            </div>
                                            <button 
                                                onClick={() => {
                                                    if (window.confirm("Clear this entire chat history?")) {
                                                        studentThreads[selectedStudentId].messages.forEach(m => handleDismissMessage(m._id));
                                                    }
                                                }}
                                                style={{ padding: '6px 12px', background: '#fef2f2', border: '1px solid #fecaca', color: '#ef4444', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}
                                            >
                                                Clear Thread
                                            </button>
                                        </div>

                                        {/* Chat Body */}
                                        <div style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                            {studentThreads[selectedStudentId].messages.map((msg) => {
                                                const isAdmin = msg.senderRole === 'admin';
                                                const timeStr = new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                                                return (
                                                    <div 
                                                        key={msg._id} 
                                                        style={{
                                                            alignSelf: isAdmin ? 'flex-end' : 'flex-start',
                                                            maxWidth: '70%',
                                                            padding: '10px 14px',
                                                            borderRadius: '10px',
                                                            backgroundColor: isAdmin ? '#dcf8c6' : '#ffffff',
                                                            boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                                                            fontSize: '14px',
                                                            color: '#0f172a'
                                                        }}
                                                    >
                                                        {!isAdmin && (
                                                            <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#2563eb', marginBottom: '2px' }}>
                                                                {studentThreads[selectedStudentId].student?.name}
                                                            </div>
                                                        )}
                                                        <div style={{ wordBreak: 'break-word' }}>{msg.messageText}</div>
                                                        <div style={{ fontSize: '10px', color: '#64748b', textAlign: 'right', marginTop: '4px' }}>
                                                            {timeStr}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>

                                        {/* Chat Footer Input */}
                                        <form onSubmit={handleSendAdminReply} style={{ padding: '12px 20px', background: '#f0f2f5', display: 'flex', gap: '10px', borderTop: '1px solid #e2e8f0' }}>
                                            <input 
                                                type="text" 
                                                placeholder="Type a reply to student..." 
                                                value={adminReplyText}
                                                onChange={(e) => setAdminReplyText(e.target.value)}
                                                style={{ flex: 1, padding: '10px 16px', borderRadius: '20px', border: 'none', outline: 'none', fontSize: '14px' }}
                                            />
                                            <button type="submit" style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#2563eb', color: '#fff', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <i className="fa-solid fa-paper-plane"></i>
                                            </button>
                                        </form>
                                    </>
                                ) : (
                                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b', flexDirection: 'column', gap: '12px' }}>
                                        <i className="fa-solid fa-comments" style={{ fontSize: '48px', color: '#cbd5e1' }}></i>
                                        <span>Select a student thread on the left to view and reply to messages.</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })()}

            </main>

            {/* Add Course Modal */}
            {showAddModal && (
                <div className="admin-modal-overlay">
                    <div className="admin-modal">
                        <div className="admin-modal-header">
                            <h2>Add New Course</h2>
                            <button className="admin-modal-close" onClick={() => setShowAddModal(false)}>
                                <i className="fa-solid fa-xmark"></i>
                            </button>
                        </div>
                        <form onSubmit={handleAddCourse} className="admin-form">
                            <div className="admin-form-group">
                                <label>Course Code</label>
                                <input type="text" required value={newCourse.code} onChange={(e) => setNewCourse({...newCourse, code: e.target.value})} placeholder="e.g. CS101" />
                            </div>
                            <div className="admin-form-group">
                                <label>Course Title</label>
                                <input type="text" required value={newCourse.title} onChange={(e) => setNewCourse({...newCourse, title: e.target.value})} placeholder="e.g. Intro to Computer Science" />
                            </div>
                            <div className="admin-form-group">
                                <label>Instructor</label>
                                <input type="text" required value={newCourse.instructor} onChange={(e) => setNewCourse({...newCourse, instructor: e.target.value})} placeholder="Instructor Name" />
                            </div>
                            <div className="admin-form-row">
                                <div className="admin-form-group">
                                    <label>Credits</label>
                                    <input type="number" required value={newCourse.credits} onChange={(e) => setNewCourse({...newCourse, credits: parseInt(e.target.value)})} min="1" max="10" />
                                </div>
                                <div className="admin-form-group">
                                    <label>Total Seats</label>
                                    <input type="number" required value={newCourse.seatsTotal} onChange={(e) => setNewCourse({...newCourse, seatsTotal: parseInt(e.target.value)})} min="1" />
                                </div>
                                <div className="admin-form-group">
                                    <label>Type</label>
                                    <select value={newCourse.type} onChange={(e) => setNewCourse({...newCourse, type: e.target.value})}>
                                        <option value="Core">Core</option>
                                        <option value="Elective">Elective</option>
                                    </select>
                                </div>
                            </div>
                            <div className="admin-form-row">
                                <div className="admin-form-group">
                                    <label>Schedule</label>
                                    <input type="text" required value={newCourse.schedule} onChange={(e) => setNewCourse({...newCourse, schedule: e.target.value})} placeholder="e.g. MWF 10:00 AM" />
                                </div>
                                <div className="admin-form-group">
                                    <label>Room</label>
                                    <input type="text" required value={newCourse.room} onChange={(e) => setNewCourse({...newCourse, room: e.target.value})} placeholder="e.g. Room 302" />
                                </div>
                            </div>
                            <div className="admin-form-group">
                                <label>Description</label>
                                <textarea required value={newCourse.description} onChange={(e) => setNewCourse({...newCourse, description: e.target.value})} rows="3" placeholder="Course description..."></textarea>
                            </div>
                            <div className="admin-form-actions">
                                <button type="button" className="admin-btn" style={{backgroundColor: '#f1f5f9', color: '#475569'}} onClick={() => setShowAddModal(false)}>Cancel</button>
                                <button type="submit" className="admin-btn admin-btn-primary">Add Course</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Course Modal */}
            {showEditModal && editingCourse && (
                <div className="admin-modal-overlay">
                    <div className="admin-modal">
                        <div className="admin-modal-header">
                            <h2>Edit Course Details</h2>
                            <button className="admin-modal-close" onClick={() => { setShowEditModal(false); setEditingCourse(null); }}>
                                <i className="fa-solid fa-xmark"></i>
                            </button>
                        </div>
                        <form onSubmit={handleEditCourse} className="admin-form">
                            <div className="admin-form-group">
                                <label>Course Code</label>
                                <input type="text" required value={editingCourse.code} onChange={(e) => setEditingCourse({...editingCourse, code: e.target.value})} placeholder="e.g. CS101" />
                            </div>
                            <div className="admin-form-group">
                                <label>Course Title</label>
                                <input type="text" required value={editingCourse.title} onChange={(e) => setEditingCourse({...editingCourse, title: e.target.value})} placeholder="e.g. Intro to Computer Science" />
                            </div>
                            <div className="admin-form-group">
                                <label>Instructor</label>
                                <input type="text" required value={editingCourse.instructor} onChange={(e) => setEditingCourse({...editingCourse, instructor: e.target.value})} placeholder="Instructor Name" />
                            </div>
                            <div className="admin-form-row">
                                <div className="admin-form-group">
                                    <label>Credits</label>
                                    <input type="number" required value={editingCourse.credits} onChange={(e) => setEditingCourse({...editingCourse, credits: parseInt(e.target.value)})} min="1" max="10" />
                                </div>
                                <div className="admin-form-group">
                                    <label>Seats Available</label>
                                    <input type="number" required value={editingCourse.seatsAvailable} onChange={(e) => setEditingCourse({...editingCourse, seatsAvailable: parseInt(e.target.value)})} min="0" />
                                </div>
                                <div className="admin-form-group">
                                    <label>Total Seats</label>
                                    <input type="number" required value={editingCourse.seatsTotal} onChange={(e) => setEditingCourse({...editingCourse, seatsTotal: parseInt(e.target.value)})} min="1" />
                                </div>
                                <div className="admin-form-group">
                                    <label>Type</label>
                                    <select value={editingCourse.type} onChange={(e) => setEditingCourse({...editingCourse, type: e.target.value})}>
                                        <option value="Core">Core</option>
                                        <option value="Elective">Elective</option>
                                        <option value="Lab">Lab</option>
                                    </select>
                                </div>
                            </div>
                            <div className="admin-form-row">
                                <div className="admin-form-group">
                                    <label>Schedule</label>
                                    <input type="text" required value={editingCourse.schedule} onChange={(e) => setEditingCourse({...editingCourse, schedule: e.target.value})} placeholder="e.g. MWF 10:00 AM" />
                                </div>
                                <div className="admin-form-group">
                                    <label>Room</label>
                                    <input type="text" required value={editingCourse.room} onChange={(e) => setEditingCourse({...editingCourse, room: e.target.value})} placeholder="e.g. Room 302" />
                                </div>
                            </div>
                            <div className="admin-form-group">
                                <label>Description</label>
                                <textarea required value={editingCourse.description} onChange={(e) => setEditingCourse({...editingCourse, description: e.target.value})} rows="3" placeholder="Course description..."></textarea>
                            </div>
                            <div className="admin-form-actions">
                                <button type="button" className="admin-btn" style={{backgroundColor: '#f1f5f9', color: '#475569'}} onClick={() => { setShowEditModal(false); setEditingCourse(null); }}>Cancel</button>
                                <button type="submit" className="admin-btn admin-btn-primary">Save Changes</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
