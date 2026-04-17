import React, { useState } from 'react';
import axios from 'axios';

export default function Settings({ onLogout }) {
  const [status, setStatus] = useState('');

  const handleDownload = async () => {
    try {
      const res = await axios.get('/api/cycles/export', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'my_health_data.json');
      document.body.appendChild(link);
      link.click();
      link.remove();
      setStatus('Data downloaded securely.');
    } catch (err) {
      setStatus('Error downloading data.');
    }
  };

  const handleDelete = async () => {
    if(!window.confirm('Are you sure you want to permanently delete your account, logs, and AI models? This cannot be undone.')) return;
    try {
      await axios.delete('/api/auth/account');
      alert('Account and data permanently deleted.');
      onLogout();
    } catch (err) {
      setStatus('Error deleting account.');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fade-in-up">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-gray-800 tracking-tight">Data <span className="text-pink-500">Sovereignty</span></h1>
        <p className="text-gray-500 mt-2 font-light text-lg">You own your data. Manage it below.</p>
      </div>

      {status && <div className="text-center text-sm font-medium text-pink-500">{status}</div>}

      <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-pink-50 flex flex-col space-y-6">
        <div className="flex items-center justify-between border-b border-gray-100 pb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-800">Export My Data</h3>
            <p className="text-sm text-gray-500 mt-1">Download all your raw logs in JSON format. The backend decrypts your notes so you can read them locally.</p>
          </div>
          <button onClick={handleDownload} className="bg-blue-100 text-blue-700 hover:bg-blue-200 px-6 py-2.5 rounded-full transition-all duration-300 font-medium">
            Download .JSON
          </button>
        </div>

        <div className="flex items-center justify-between pt-2">
          <div>
            <h3 className="text-lg font-semibold text-red-600">The "Kill Switch"</h3>
            <p className="text-sm text-gray-500 mt-1">Permanently CASCADE DELETE your user account, logs, and any custom AI models directly from the local server.</p>
          </div>
          <button onClick={handleDelete} className="bg-red-100 text-red-700 hover:bg-red-200 px-6 py-2.5 rounded-full transition-all duration-300 font-medium">
            Delete Account
          </button>
        </div>
      </div>
    </div>
  );
}
