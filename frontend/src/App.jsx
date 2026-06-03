import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Dashboard from './components/Dashboard';
import CycleTracker from './components/CycleTracker';
import Auth from './components/Auth';
import Profile from './components/Profile';
import Resources from './components/Resources';
import Analytics from './components/Analytics';
import Support from './components/Support';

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
            <NavLink to="/" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Dashboard</NavLink>
            <NavLink to="/resources" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Resources</NavLink>
            <NavLink to="/analytics" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Analytics</NavLink>
            <NavLink to="/support" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Support</NavLink>
            <NavLink to="/profile" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>Profile</NavLink>
            <NavLink to="/track" className="bg-pink-500 text-white hover:bg-pink-600 px-6 py-2.5 rounded-full transition-all duration-300 shadow-lg hover:shadow-pink-200 ml-4 whitespace-nowrap">Track Cycle</NavLink>
            <button onClick={handleLogout} className="text-gray-400 hover:text-red-500 transition-colors duration-300 text-[10px] uppercase tracking-widest font-bold ml-2">Logout</button>
          </div>
        </div>
      </nav>
      <div className="p-6 md:p-8 max-w-5xl mx-auto">
        <Routes>
          <Route path="/" element={<Dashboard user={user} />} />
          <Route path="/track" element={<CycleTracker />} />
          <Route path="/resources" element={<Resources />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/support" element={<Support />} />
          <Route path="/profile" element={<Profile onLogout={handleLogout} />} />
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
