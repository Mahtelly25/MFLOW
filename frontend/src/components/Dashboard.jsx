import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function Dashboard() {
  const [prediction, setPrediction] = useState(null);

  useEffect(() => {
    const fetchPrediction = async () => {
      try {
        const res = await axios.get('/api/cycles/predict');
        setPrediction(res.data);
      } catch (err) {
        console.error('Failed to load predictions', err);
      }
    };
    fetchPrediction();
  }, []);

  const featureImportances = prediction?.feature_importances 
    ? Object.entries(prediction.feature_importances)
        .map(([key, value]) => ({ name: key.replace(/_/g, ' '), value: parseFloat(value) }))
        .sort((a, b) => b.value - a.value)
    : [];

  return (
    <div className="space-y-8 animate-fade-in-up pb-10">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-gray-800 tracking-tight">Your Personal <span className="text-pink-500">Oasis</span></h1>
        <p className="text-gray-500 mt-2 font-light text-lg">Empowering insights for your well-being</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
        <Link to="/track" className="bg-pink-500 hover:bg-pink-600 text-white p-4 rounded-2xl shadow-lg transition-all duration-300 flex items-center justify-center space-x-3 group">
          <span className="text-2xl group-hover:scale-125 transition-transform">📝</span>
          <span className="font-semibold text-sm">Log Symptoms</span>
        </Link>
        <Link to="/resources" className="bg-rose-400 hover:bg-rose-500 text-white p-4 rounded-2xl shadow-lg transition-all duration-300 flex items-center justify-center space-x-3 group">
          <span className="text-2xl group-hover:scale-125 transition-transform">📖</span>
          <span className="font-semibold text-sm">Wellness Hub</span>
        </Link>
        <Link to="/analytics" className="bg-purple-500 hover:bg-purple-600 text-white p-4 rounded-2xl shadow-lg transition-all duration-300 flex items-center justify-center space-x-3 group">
          <span className="text-2xl group-hover:scale-125 transition-transform">📊</span>
          <span className="font-semibold text-sm">Detailed Reports</span>
        </Link>
      </div>
      
      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-pink-50 hover:shadow-[0_8px_30px_rgb(236,72,153,0.1) ] transition-all duration-300 transform hover:-translate-y-1 relative overflow-hidden">
          <div className="flex items-center space-x-3 mb-6 relative z-10">
            <div className="bg-pink-100 p-3 rounded-2xl">
              <span className="text-2xl">🌸</span>
            </div>
            <h2 className="text-2xl font-semibold text-gray-800">Cycle Prediction</h2>
          </div>
          {prediction ? (
            <div className="text-center bg-gradient-to-br from-pink-50 to-white p-6 rounded-2xl border border-pink-100/50 h-full flex flex-col justify-center relative z-10">
              {prediction.phase_data ? (
                <div className="mb-6">
                  <div className="relative inline-block">
                    <svg className="w-32 h-32 transform -rotate-90">
                      <circle cx="64" cy="64" r="60" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-pink-100" />
                      <circle cx="64" cy="64" r="60" stroke="currentColor" strokeWidth="8" fill="transparent" 
                        strokeDasharray={377} 
                        strokeDashoffset={377 - (377 * (prediction.phase_data.current_day / (prediction.expected_days || 28)))} 
                        className="text-pink-500 transition-all duration-1000 ease-out" 
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-3xl font-bold text-pink-600">{prediction.phase_data.days_until_next}</span>
                      <span className="text-[10px] text-pink-400 uppercase font-bold tracking-tighter">days left</span>
                    </div>
                  </div>
                  <p className="text-pink-600 font-bold mt-2 uppercase tracking-widest text-xs">{prediction.phase_data.current_phase} Phase</p>
                  <p className="text-pink-300 text-[10px] mt-1 font-medium">Day {prediction.phase_data.current_day} of {prediction.expected_days || prediction.predicted_length}</p>
                </div>
              ) : (
                <>
                  <p className="text-gray-500 uppercase tracking-widest text-xs font-semibold mb-2">expected next cycle</p>
                  <p className="text-5xl font-bold text-pink-500 mb-2 drop-shadow-sm">{prediction.expected_days || prediction.predicted_length} <span className="text-2xl font-medium text-pink-300">days</span></p>
                </>
              )}
              
              <div className="flex flex-col space-y-2 mt-2 max-w-xs mx-auto">
                <span className="text-xs text-pink-600 bg-pink-100/80 inline-flex items-center justify-center px-4 py-1.5 rounded-full font-medium shadow-sm transition-transform hover:scale-105 cursor-default">
                  ✨ Confidence: {typeof prediction.confidence === 'number' && prediction.confidence < 1 ? prediction.confidence * 100 : prediction.confidence}%
                </span>
                {prediction.irregularity_detection !== undefined && (
                  <span className={`text-[10px] px-4 py-1.5 rounded-full font-medium shadow-sm inline-flex items-center justify-center transition-transform hover:scale-105 cursor-default ${typeof prediction.irregularity_detection === 'string' && prediction.irregularity_detection.includes('Irregular') ? 'bg-amber-100 text-amber-700' : typeof prediction.irregularity_detection === 'string' && prediction.irregularity_detection.includes('Insufficient') ? 'bg-gray-100 text-gray-600' : 'bg-emerald-100 text-emerald-700'}`}>
                    {typeof prediction.irregularity_detection === 'string' && prediction.irregularity_detection.includes('Irregular') ? `⚠️ ${prediction.irregularity_detection}` : typeof prediction.irregularity_detection === 'string' && prediction.irregularity_detection.includes('Insufficient') ? '📊 More Data Needed' : '🌿 Regular Pattern'}
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="text-center p-8 bg-pink-50/50 rounded-2xl border border-pink-100/50 relative z-10">
              <div className="animate-pulse flex flex-col items-center">
                <div className="h-12 w-12 bg-pink-200 rounded-full mb-4"></div>
                <div className="h-4 bg-pink-200 rounded w-1/2"></div>
              </div>
              <p className="text-pink-400/80 mt-4 text-sm font-medium">Gathering your insights...</p>
            </div>
          )}
          <div className="absolute top-4 right-4 text-center z-20">
             <span className="text-[10px] uppercase font-bold tracking-widest text-emerald-400 bg-emerald-50 px-2 py-1 rounded-full"><span role="img" aria-label="padlock">🔒</span> E2E Encrypted</span>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-pink-50 hover:shadow-[0_8px_30px_rgb(236,72,153,0.1)] transition-all duration-300 transform hover:-translate-y-1 relative overflow-hidden">
          <div className="flex items-center space-x-3 mb-6 relative z-10">
            <div className="bg-rose-100 p-3 rounded-2xl">
              <span className="text-2xl">🧠</span>
            </div>
            <h2 className="text-2xl font-semibold text-gray-800">Psycho-social Analysis</h2>
          </div>
          {prediction?.psycho_social ? (
            <div className="flex flex-col space-y-4 relative z-10">
              <div className="bg-gradient-to-br from-rose-50 to-orange-50 p-6 rounded-2xl border border-rose-100/50">
                <div className="flex justify-between items-center mb-4">
                  <p className="text-gray-500 font-medium text-sm">Well-being Score:</p>
                  <p className="text-3xl font-bold text-rose-600">{prediction.psycho_social.well_being_score} <span className="text-lg text-rose-300 font-medium">/ 10</span></p>
                </div>
                
                <div className="pt-4 border-t border-rose-200/50 grid grid-cols-2 gap-y-3 gap-x-2 text-sm text-gray-600">
                  <div className="flex justify-between max-w-[120px]"><span>😌 Mood:</span><span className="font-semibold text-gray-800">{prediction.psycho_social.mood}/10</span></div>
                  <div className="flex justify-between max-w-[120px]"><span>⚡ Energy:</span><span className="font-semibold text-gray-800">{prediction.psycho_social.energy}/10</span></div>
                  <div className="flex justify-between max-w-[120px]"><span>🌪️ Stress:</span><span className="font-semibold text-gray-800">{prediction.psycho_social.stress}/10</span></div>
                  <div className="flex justify-between max-w-[120px]"><span>🤕 Pain:</span><span className="font-semibold text-gray-800">{prediction.psycho_social.pain}/10</span></div>
                </div>
              </div>
              
              <div className="bg-rose-50/50 p-4 rounded-xl border border-rose-100/50">
                <p className="text-rose-800 font-medium text-sm leading-relaxed">
                  <span className="font-bold">Insight: </span>{prediction.psycho_social.insight}
                </p>
              </div>
            </div>
          ) : (
            <div className="animate-pulse space-y-4 relative z-10">
              <div className="h-32 bg-gray-100 rounded-2xl"></div>
              <div className="h-16 bg-gray-100 rounded-xl"></div>
            </div>
          )}
        </div>
      </div>

      {prediction?.trendData && (
        <div className="mt-8 bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-pink-50">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="bg-blue-100 p-3 rounded-2xl">
                <span className="text-2xl">📈</span>
              </div>
              <h2 className="text-xl font-semibold text-gray-800">Mood & Stress Trends</h2>
            </div>
            <Link to="/analytics" className="text-blue-500 text-sm font-medium hover:underline">Full Analytics →</Link>
          </div>
          <div className="h-64">
            <Line 
              data={{
                labels: prediction.trendData.map(d => d.cycle),
                datasets: [
                  {
                    label: 'Mood Score',
                    data: prediction.trendData.map(d => d.mood),
                    borderColor: 'rgb(236, 72, 153)',
                    backgroundColor: 'rgba(236, 72, 153, 0.1)',
                    fill: true,
                    tension: 0.4,
                  }
                ]
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { display: false },
                  tooltip: {
                    backgroundColor: 'rgba(255, 255, 255, 0.9)',
                    titleColor: '#1f2937',
                    bodyColor: '#1f2937',
                    borderColor: '#f472b6',
                    borderWidth: 1,
                    padding: 10,
                    displayColors: false
                  }
                },
                scales: {
                  y: { min: 0, max: 10, ticks: { stepSize: 2 } },
                  x: { grid: { display: false } }
                }
              }}
            />
          </div>
        </div>
      )}

      {featureImportances.length > 0 && (
        <div className="mt-8 bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-pink-50 hover:shadow-[0_8px_30px_rgb(236,72,153,0.1)] transition-all duration-300 transform hover:-translate-y-1">
          <div className="flex items-center space-x-3 mb-6">
            <div className="bg-purple-100 p-3 rounded-2xl">
              <span className="text-2xl">⚡</span>
            </div>
            <h2 className="text-xl font-semibold text-gray-800">Impact Summary</h2>
          </div>
          <p className="text-xs text-gray-500 mb-4 px-1">Factors heavily influencing your mental well-being (Random Forest Correlation)</p>
          <div className="space-y-4">
            {featureImportances.slice(0, 5).map((feat, idx) => (
              <div key={idx}>
                <div className="flex justify-between text-xs font-semibold text-gray-600 mb-1 capitalize">
                  <span>{feat.name}</span>
                  <span className="text-purple-600">{(feat.value * 100).toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div className="bg-gradient-to-r from-purple-400 to-pink-400 h-2 rounded-full" style={{ width: `${Math.max(2, Math.min(feat.value * 100, 100))}%` }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}

