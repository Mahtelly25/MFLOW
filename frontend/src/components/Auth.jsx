import React, { useState } from 'react';
import axios from 'axios';

export default function Auth({ onLogin }) {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
      const res = await axios.post(endpoint, { username, password });
      
      if (!isLogin) {
        setIsLogin(true);
        setError('Registration successful! Please log in.');
        return;
      }

      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      
      onLogin(res.data.user);
    } catch (err) {
      setError(err.response?.data?.error || 'Authentication failed');
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-8 bg-white/80 backdrop-blur-md rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-pink-50">
      <h2 className="text-3xl font-bold text-center text-gray-800 mb-8">{isLogin ? 'Welcome Back' : 'Join M\'FLO'} 🌸</h2>
      
      {error && <div className="mb-4 p-3 rounded-xl bg-pink-50 text-pink-500 text-sm font-medium text-center">{error}</div>}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Username</label>
          <input type="text" required 
            className="w-full rounded-2xl border border-pink-100 bg-pink-50/30 px-5 py-3 outline-none text-gray-700"
            value={username} onChange={e => setUsername(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
          <input type="password" required 
            className="w-full rounded-2xl border border-pink-100 bg-pink-50/30 px-5 py-3 outline-none text-gray-700"
            value={password} onChange={e => setPassword(e.target.value)} />
        </div>
        
        <button type="submit" className="w-full bg-gradient-to-r from-pink-400 to-rose-400 text-white rounded-2xl py-4 shadow-md hover:-translate-y-1 transition-all duration-300 font-semibold">
          {isLogin ? 'Log In' : 'Sign Up'}
        </button>
      </form>
      
      <p className="text-center mt-6 text-sm text-gray-500">
        {isLogin ? "Don't have an account? " : "Already have an account? "}
        <button onClick={() => setIsLogin(!isLogin)} className="text-pink-500 font-semibold hover:underline">
          {isLogin ? 'Sign up' : 'Log in'}
        </button>
      </p>
    </div>
  );
}
