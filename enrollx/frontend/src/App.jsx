import React, { useState, useEffect } from 'react';
import Dashboard from './Dashboard';
import Course from './Course';
import MyCourse from './My-course';
import Admin from './Admin';
import Login from './Login';
import ChatWidget from './ChatWidget';

function App() {
  const [currentPath, setCurrentPath] = useState(window.location.pathname);

  useEffect(() => {
    const handleLocationChange = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  // Simple router based on window.location.pathname
  let ComponentToRender = Login;
  
  // Auth Check
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  // Protect Admin Route
  if (currentPath === '/admin') {
      if (!user || user.role !== 'admin') {
          window.location.href = '/';
          return null; // Return null to prevent rendering before redirect
      }
      ComponentToRender = Admin;
  } 
  // Protect Student Routes
  else if (currentPath === '/dashboard' || currentPath === '/courses' || currentPath === '/my-courses') {
      if (!user || user.role !== 'student') {
          window.location.href = '/';
          return null;
      }
      if (currentPath === '/dashboard') ComponentToRender = Dashboard;
      else if (currentPath === '/courses') ComponentToRender = Course;
      else if (currentPath === '/my-courses') ComponentToRender = MyCourse;
  } 
  // Login Route Logic
  else if (currentPath === '/') {
      if (user) {
          // If already logged in, redirect to correct dashboard
          window.location.href = user.role === 'admin' ? '/admin' : '/dashboard';
          return null;
      }
  }

  return (
    <>
      <ComponentToRender />
      <ChatWidget />
    </>
  );
}

export default App;
