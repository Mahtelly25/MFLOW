import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Settings from './Settings';

export default function Profile({ onLogout }) {
  const [activeTab, setActiveTab] = useState('profile');
  const [profile, setProfile] = useState({
    username: '',
    age: '',
    typical_cycle_length: 28,
    health_goals: ''
  });
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get('/api/auth/profile');
        if (res.data) {
          setProfile({
            username: res.data.username || '',
            age: res.data.age || '',
            typical_cycle_length: res.data.typical_cycle_length || 28,
            health_goals: res.data.health_goals || ''
          });
        }
      } catch (err) {
        console.error('Failed to load profile', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      await axios.put('/api/auth/profile', profile);
      setStatus('Profile updated successfully!');
      setTimeout(() => setStatus(''), 3000);
    } catch (err) {
      setStatus('Error updating profile.');
    }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in-up pb-10">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-gray-800 tracking-tight">Your <span className="text-pink-500">Identity</span></h1>
        <p className="text-gray-500 mt-2 font-light text-lg">Manage your personal health data and preferences.</p>
      </div>

      <div className="flex justify-center space-x-2 bg-gray-100/50 p-1.5 rounded-2xl w-fit mx-auto mb-8 border border-gray-100">
        <button 
          onClick={() => setActiveTab('profile')}
          className={`px-8 py-2.5 rounded-xl font-semibold transition-all duration-300 ${activeTab === 'profile' ? 'bg-white text-pink-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
        >
          My Profile
        </button>
        <button 
          onClick={() => setActiveTab('settings')}
          className={`px-8 py-2.5 rounded-xl font-semibold transition-all duration-300 ${activeTab === 'settings' ? 'bg-white text-pink-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
        >
          Account Settings
        </button>
      </div>

      {activeTab === 'profile' ? (
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-1 space-y-6">
            <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-sm border border-pink-50 text-center">
              <div className="w-24 h-24 bg-gradient-to-br from-pink-100 to-rose-100 rounded-full mx-auto mb-4 flex items-center justify-center text-4xl shadow-inner">
                👤
              </div>
              <h3 className="text-xl font-bold text-gray-800">{profile.username}</h3>
              <p className="text-sm text-gray-500 mt-1 uppercase tracking-widest font-bold text-[10px]">Active Member</p>
            </div>
            
            <div className="bg-pink-50/50 rounded-3xl p-6 border border-pink-100">
              <h4 className="font-bold text-pink-600 text-sm mb-2 uppercase tracking-wide">Privacy Note</h4>
              <p className="text-xs text-gray-500 leading-relaxed">
                Your profile data is stored on our secure local server. We only use this information to improve your AI cycle predictions.
              </p>
            </div>
          </div>

          <div className="md:col-span-2">
            <form onSubmit={handleUpdate} className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-sm border border-pink-50 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-600">Username</label>
                  <input 
                    type="text" 
                    value={profile.username}
                    onChange={(e) => setProfile({...profile, username: e.target.value})}
                    className="w-full px-4 py-3 rounded-2xl border border-gray-100 focus:ring-2 focus:ring-pink-300 outline-none transition-all"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-600">Age</label>
                  <input 
                    type="number" 
                    value={profile.age}
                    onChange={(e) => setProfile({...profile, age: e.target.value})}
                    className="w-full px-4 py-3 rounded-2xl border border-gray-100 focus:ring-2 focus:ring-pink-300 outline-none transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-600">Typical Cycle Length (Days)</label>
                <input 
                  type="number" 
                  value={profile.typical_cycle_length}
                  onChange={(e) => setProfile({...profile, typical_cycle_length: e.target.value})}
                  className="w-full px-4 py-3 rounded-2xl border border-gray-100 focus:ring-2 focus:ring-pink-300 outline-none transition-all"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-600">Health & Wellness Goals</label>
                <textarea 
                  rows="4"
                  value={profile.health_goals}
                  onChange={(e) => setProfile({...profile, health_goals: e.target.value})}
                  className="w-full px-4 py-3 rounded-2xl border border-gray-100 focus:ring-2 focus:ring-pink-300 outline-none transition-all"
                  placeholder="e.g., Track cycle regularity, manage stress, improve sleep..."
                />
              </div>

              {status && <p className="text-center text-sm font-bold text-emerald-500 animate-pulse">{status}</p>}

              <button type="submit" className="w-full bg-pink-500 hover:bg-pink-600 text-white font-bold py-4 rounded-2xl shadow-lg transition-all duration-300 transform hover:scale-[1.02] active:scale-95">
                Save Profile Changes
              </button>
            </form>
          </div>
        </div>
      ) : (
        <Settings onLogout={onLogout} />
      )}
    </div>
  );
}
