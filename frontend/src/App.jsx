import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Dashboard from './components/Dashboard';
import CycleTracker from './components/CycleTracker';
import Auth from './components/Auth';
import Settings from './components/Settings';
import Resources from './components/Resources';

// Set up axios interceptor once
axios.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

function MainLayout({ user, onLogout }) {
  const navigate = useNavigate();
  
  const handleLogout = () => {
    onLogout();
    navigate('/');
  };

  return (
    <div className="min-h-screen">
      <nav className="bg-white/70 backdrop-blur-md border-b border-pink-100 sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <div className="text-2xl font-bold bg-gradient-to-r from-pink-500 to-rose-400 bg-clip-text text-transparent tracking-wide">
              M'FLO
            </div>
            <div className="text-xs text-gray-500 font-medium px-3 py-1 bg-gray-100 rounded-full border border-gray-200">
              Welcome back, {user?.username}
            </div>
          </div>
          <div className="space-x-6 text-sm font-medium flex items-center">
            <Link to="/" className="text-gray-600 hover:text-pink-500 transition-colors duration-300">Dashboard</Link>
            <Link to="/resources" className="text-gray-600 hover:text-pink-500 transition-colors duration-300">📖 Resources</Link>
            <Link to="/settings" className="text-gray-600 hover:text-pink-500 transition-colors duration-300">Settings</Link>
            <Link to="/track" className="bg-pink-100 text-pink-600 hover:bg-pink-200 px-5 py-2.5 rounded-full transition-all duration-300 shadow-sm">Track Cycle</Link>
            <button onClick={handleLogout} className="text-red-400 hover:text-red-500 underline ml-4">Logout</button>
          </div>
        </div>
      </nav>
      <div className="p-6 md:p-8 max-w-5xl mx-auto">
        <Routes>
          <Route path="/" element={<Dashboard user={user} />} />
          <Route path="/track" element={<CycleTracker />} />
          <Route path="/resources" element={<Resources />} />
          <Route path="/settings" element={<Settings onLogout={handleLogout} />} />
        </Routes>
      </div>
    </div>
  );
}

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <Router>
      {!user ? <Auth onLogin={setUser} /> : <MainLayout user={user} onLogout={handleLogout} />}
    </Router>
  );
}

export default App;
