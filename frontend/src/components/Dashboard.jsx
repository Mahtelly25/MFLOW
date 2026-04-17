import React, { useState, useEffect } from 'react';
import axios from 'axios';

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
      
      <div className="grid md:grid-cols-2 gap-8">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl p-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-pink-50 hover:shadow-[0_8px_30px_rgb(236,72,153,0.1) ] transition-all duration-300 transform hover:-translate-y-1 relative overflow-hidden">
          <div className="flex items-center space-x-3 mb-6 relative z-10">
            <div className="bg-pink-100 p-3 rounded-2xl">
              <span className="text-2xl">🌸</span>
            </div>
            <h2 className="text-2xl font-semibold text-gray-800">Cycle Prediction</h2>
          </div>
          {prediction ? (
            <div className="text-center bg-gradient-to-br from-pink-50 to-white p-6 rounded-2xl border border-pink-100/50 h-full max-h-[260px] flex flex-col justify-center relative z-10">
              <p className="text-gray-500 uppercase tracking-widest text-xs font-semibold mb-2">expected next cycle</p>
              <p className="text-5xl font-bold text-pink-500 mb-2 drop-shadow-sm">{prediction.expected_days || prediction.predicted_length} <span className="text-2xl font-medium text-pink-300">days</span></p>
              <div className="flex flex-col space-y-2 mt-4 max-w-xs mx-auto">
                <span className="text-sm text-pink-600 bg-pink-100/80 inline-flex items-center justify-center px-4 py-1.5 rounded-full font-medium shadow-sm transition-transform hover:scale-105 cursor-default">
                  ✨ Confidence: {typeof prediction.confidence === 'number' && prediction.confidence < 1 ? prediction.confidence * 100 : prediction.confidence}%
                </span>
                {prediction.irregularity_detection !== undefined && (
                  <span className={`text-sm px-4 py-1.5 rounded-full font-medium shadow-sm inline-flex items-center justify-center transition-transform hover:scale-105 cursor-default ${typeof prediction.irregularity_detection === 'string' && prediction.irregularity_detection.includes('Irregular') ? 'bg-amber-100 text-amber-700' : typeof prediction.irregularity_detection === 'string' && prediction.irregularity_detection.includes('Insufficient') ? 'bg-gray-100 text-gray-600' : 'bg-emerald-100 text-emerald-700'}`}>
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

