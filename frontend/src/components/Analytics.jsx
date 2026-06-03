import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Bar, Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function Analytics() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const res = await axios.get('/api/cycles/history');
        setHistory(res.data);
      } catch (err) {
        console.error('Failed to load history', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
      </div>
    );
  }

  if (history.length === 0) {
    return (
      <div className="text-center py-20 bg-white rounded-3xl shadow-sm border border-pink-50">
        <div className="text-6xl mb-4">📊</div>
        <h2 className="text-2xl font-bold text-gray-800">No Analytics Yet</h2>
        <p className="text-gray-500 mt-2">Start logging your cycles to see detailed reports and trends.</p>
      </div>
    );
  }

  const moodData = {
    labels: history.map((_, i) => `Cycle ${i + 1}`),
    datasets: [
      {
        label: 'Mood Score',
        data: history.map(d => d.mood_score),
        borderColor: 'rgb(236, 72, 153)',
        backgroundColor: 'rgba(236, 72, 153, 0.1)',
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Stress Score',
        data: history.map(d => d.stress_score),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
      }
    ]
  };

  const cycleLengthData = {
    labels: history.map((_, i) => `Cycle ${i + 1}`),
    datasets: [
      {
        label: 'Cycle Length (Days)',
        data: history.map(d => d.cycle_length),
        backgroundColor: 'rgba(168, 85, 247, 0.6)',
        borderRadius: 8,
      }
    ]
  };

  return (
    <div className="space-y-8 animate-fade-in-up pb-10">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-gray-800 tracking-tight">Health <span className="text-purple-500">Analytics</span></h1>
        <p className="text-gray-500 mt-2 font-light text-lg">In-depth patterns and historical trends</p>
      </div>

      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-sm border border-pink-50">
          <h2 className="text-xl font-semibold text-gray-800 mb-6 flex items-center space-x-2">
            <span>🧠</span> <span>Mood vs. Stress Trend</span>
          </h2>
          <div className="h-64">
            <Line data={moodData} options={{ responsive: true, maintainAspectRatio: false, scales: { y: { min: 0, max: 10 } } }} />
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-sm border border-pink-50">
          <h2 className="text-xl font-semibold text-gray-800 mb-6 flex items-center space-x-2">
            <span>📅</span> <span>Cycle Length Stability</span>
          </h2>
          <div className="h-64">
            <Bar data={cycleLengthData} options={{ responsive: true, maintainAspectRatio: false }} />
          </div>
        </div>
      </div>

      <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-sm border border-pink-50">
        <h2 className="text-xl font-semibold text-gray-800 mb-6 flex items-center space-x-2">
          <span>📜</span> <span>Cycle History</span>
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-100">
                <th className="py-4 font-semibold text-gray-600">Start Date</th>
                <th className="py-4 font-semibold text-gray-600">Length</th>
                <th className="py-4 font-semibold text-gray-600">Bleeding</th>
                <th className="py-4 font-semibold text-gray-600">Mood</th>
                <th className="py-4 font-semibold text-gray-600">Stress</th>
              </tr>
            </thead>
            <tbody>
              {history.slice().reverse().map((record, idx) => (
                <tr key={idx} className="border-b border-gray-50 hover:bg-gray-50/50 transition-colors">
                  <td className="py-4 text-gray-700">{new Date(record.start_date).toLocaleDateString()}</td>
                  <td className="py-4 text-gray-700 font-medium">{record.cycle_length} days</td>
                  <td className="py-4 text-gray-700">{record.bleeding_duration} days</td>
                  <td className="py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${record.mood_score >= 7 ? 'bg-green-100 text-green-700' : record.mood_score >= 4 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                      {record.mood_score}/10
                    </span>
                  </td>
                  <td className="py-4 text-gray-700">{record.stress_score}/10</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
