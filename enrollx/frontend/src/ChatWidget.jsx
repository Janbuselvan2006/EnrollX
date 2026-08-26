import React, { useState, useEffect, useRef } from 'react';
import './ChatWidget.css';
import API_BASE from './config';

export default function ChatWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [inputText, setInputText] = useState('');
    const chatEndRef = useRef(null);

    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;

    // Listen for custom event to open chat from sidebar
    useEffect(() => {
        const handleOpenChat = () => setIsOpen(true);
        window.addEventListener('openChatWidget', handleOpenChat);
        return () => window.removeEventListener('openChatWidget', handleOpenChat);
    }, []);

    // Poll messages thread if open and user is logged in
    useEffect(() => {
        if (!user || !user._id) return;

        const fetchThread = async () => {
            try {
                const res = await fetch(`${API_BASE}/api/messages/student/${user._id}`);
                if (res.ok) {
                    const data = await res.json();
                    setMessages(data);
                }
            } catch (err) {
                console.error("Error fetching chat thread:", err);
            }
        };

        fetchThread();

        let interval;
        if (isOpen) {
            interval = setInterval(fetchThread, 3000);
        }

        return () => clearInterval(interval);
    }, [isOpen, user?._id]);

    // Scroll to bottom when messages update
    useEffect(() => {
        if (isOpen && chatEndRef.current) {
            chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages, isOpen]);

    if (!user || user.role === 'admin') return null;

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!inputText.trim()) return;

        const text = inputText;
        setInputText('');

        try {
            const res = await fetch(`${API_BASE}/api/messages`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: user._id,
                    senderRole: 'student',
                    messageText: text
                })
            });

            if (res.ok) {
                const resData = await res.json();
                setMessages(prev => [...prev, resData.data]);
            }
        } catch (err) {
            console.error("Error sending chat message:", err);
        }
    };

    return (
        <div className="whatsapp-widget-wrapper">
            {/* Floating WhatsApp Action Button */}
            {!isOpen && (
                <button className="whatsapp-float-btn" onClick={() => setIsOpen(true)} title="Chat with Support">
                    <i className="fa-brands fa-whatsapp"></i>
                </button>
            )}

            {/* Chat Box Window */}
            {isOpen && (
                <div className="whatsapp-chat-window">
                    {/* Header */}
                    <div className="chat-header">
                        <div className="chat-header-user">
                            <img 
                                className="chat-header-avatar" 
                                src="https://ui-avatars.com/api/?name=EnrollX+Staff&background=075e54&color=fff" 
                                alt="Staff Support" 
                            />
                            <div className="chat-header-info">
                                <h4>EnrollX Staff Support</h4>
                                <span>Online</span>
                            </div>
                        </div>
                        <button className="chat-close-btn" onClick={() => setIsOpen(false)}>
                            <i className="fa-solid fa-xmark"></i>
                        </button>
                    </div>

                    {/* Messages Body */}
                    <div className="chat-body">
                        <div className="chat-date-badge">TODAY</div>

                        {messages.length === 0 ? (
                            <div style={{ textAlign: 'center', color: '#54656f', fontSize: '13px', marginTop: '20px' }}>
                                👋 Hi <strong>{user.name}</strong>! Need help with registration or courses? Send us a message below.
                            </div>
                        ) : (
                            messages.map((msg, index) => {
                                const isStudent = msg.senderRole === 'student';
                                const timeStr = new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                                return (
                                    <div key={msg._id || index} className={`chat-bubble ${isStudent ? 'outgoing' : 'incoming'}`}>
                                        {!isStudent && (
                                            <div style={{ fontSize: '11px', fontWeight: 'bold', color: '#2563eb', marginBottom: '2px' }}>
                                                Staff Admin
                                            </div>
                                        )}
                                        <div style={{ wordBreak: 'break-word' }}>{msg.messageText}</div>
                                        <div className="chat-meta">
                                            <span>{timeStr}</span>
                                            {isStudent && <i className="fa-solid fa-check-double checkmarks"></i>}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                        <div ref={chatEndRef} />
                    </div>

                    {/* Input Bar */}
                    <div className="chat-footer">
                        <form className="chat-input-form" onSubmit={handleSendMessage}>
                            <input 
                                className="chat-input"
                                type="text" 
                                placeholder="Type a message..."
                                value={inputText}
                                onChange={(e) => setInputText(e.target.value)}
                            />
                            <button type="submit" className="chat-send-btn">
                                <i className="fa-solid fa-paper-plane"></i>
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
