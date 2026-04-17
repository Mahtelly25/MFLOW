import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

// ── Symptom catalogue with severity-aware remedies ───────────────────────────
const SYMPTOM_DATA = {
  'Mild Cramps': {
    emoji: '😣',
    category: 'pain',
    quickTip: 'Try a warm compress or light stretching.',
    remedies: [
      '🚶‍♀️ Light walking or gentle movement can ease mild cramps',
      '🧘 Try yoga poses like Child\'s Pose or Cat-Cow stretch for 10 minutes',
      '🌡️ Apply a warm heating pad to your lower abdomen for 15–20 minutes',
      '🍵 Sip chamomile or ginger tea – natural anti-inflammatories',
      '🏊 Low-impact swimming or cycling can reduce cramp intensity',
    ],
  },
  'Severe Cramps': {
    emoji: '😖',
    category: 'pain',
    quickTip: 'Consider pain relief and rest with a hot water bottle.',
    remedies: [
      '💊 Take an OTC painkiller (ibuprofen/naproxen) at the first sign of pain',
      '🏥 If cramps are debilitating, consult a doctor – could be dysmenorrhoea',
      '🛏️ Rest and apply a hot water bottle to your lower back and abdomen',
      '🚫 Avoid caffeine and salty foods which can worsen cramping',
      '🩺 Track frequency – persistent severe cramps may signal endometriosis',
    ],
  },
  'Fatigue': {
    emoji: '😴',
    category: 'energy',
    quickTip: 'Prioritise sleep and iron-rich foods today.',
    remedies: [
      '😴 Prioritise 8–9 hours of sleep during your period – your body needs it',
      '🥦 Eat iron-rich foods (spinach, lentils, red meat) to combat energy loss',
      '💧 Stay well-hydrated; dehydration worsens fatigue significantly',
      '☀️ A short 10-minute walk outdoors can re-energize without exhausting you',
      '🧘 Mindful breathing or a short nap (20 min) can restore alertness',
    ],
  },
  'Bloating': {
    emoji: '🫄',
    category: 'physical',
    quickTip: 'Sip peppermint tea and avoid salty snacks.',
    remedies: [
      '🥤 Drink peppermint or fennel tea to relieve bloating naturally',
      '🚫 Avoid carbonated drinks, beans, and high-sodium foods',
      '🏃 Light cardio (a brisk 20-minute walk) helps reduce water retention',
      '🥗 Eat smaller, frequent meals instead of large portions',
      '🧂 Reduce salt intake 2–3 days before your period starts',
    ],
  },
  'Mood Swings': {
    emoji: '🎭',
    category: 'mental',
    quickTip: 'Journal your thoughts or listen to calming music.',
    remedies: [
      '📓 Journal your feelings – externalising emotions reduces their intensity',
      '🎵 Listen to music that matches or uplifts your mood',
      '🤝 Talk to a trusted friend or family member about how you feel',
      '🧘 Practice 5-minute mindfulness or box-breathing exercises',
      '🍫 A small piece of dark chocolate can boost serotonin levels',
    ],
  },
  'Headache': {
    emoji: '🤕',
    category: 'pain',
    quickTip: 'Stay hydrated and rest in a quiet, dark room.',
    remedies: [
      '💧 Drink 2–3 extra glasses of water – hormonal headaches are often dehydration-linked',
      '🌑 Rest in a dark, quiet room if light sensitivity is present',
      '💊 Paracetamol or ibuprofen can relieve menstrual headaches effectively',
      '😌 Massage your temples and neck gently with lavender oil',
      `🍵 Limit caffeine, but if you're a regular drinker don't stop suddenly`,
    ],
  },
  'Back Pain': {
    emoji: '🔙',
    category: 'pain',
    quickTip: 'Apply gentle heat and try pelvic tilt stretches.',
    remedies: [
      '🌡️ Heat therapy on your lower back provides immediate relief',
      '🧘 Gentle stretching: knee-to-chest and pelvic tilts help a lot',
      '🛁 A warm bath with Epsom salts relaxes back muscles',
      '💊 Anti-inflammatory painkillers (ibuprofen) target menstrual back pain',
      '🪑 Check your posture – sitting for long periods worsens period back pain',
    ],
  },
  'Cravings': {
    emoji: '🍕',
    category: 'nutrition',
    quickTip: 'Snack on nuts or fruit to stabilise blood sugar.',
    remedies: [
      '🍌 Opt for magnesium-rich foods (babanas, nuts) to reduce chocolate cravings',
      '🥜 Snack on protein-rich foods to stabilise blood sugar and curb cravings',
      '🍓 Swap processed sugar for fruits to satisfy sweet cravings healthily',
      '🏋️ Exercise boosts endorphins – a natural craving suppressant',
      '🕐 Eat at regular intervals to prevent the hunger spikes that trigger cravings',
    ],
  },
  'Anxiety': {
    emoji: '😰',
    category: 'mental',
    quickTip: 'Practice 4-7-8 breathing to calm your nervous system.',
    remedies: [
      '🌬️ Try the 4-7-8 breathing technique: inhale 4s, hold 7s, exhale 8s',
      '📵 Limit social media and news – information overload amplifies anxiety',
      '🚶‍♀️ A 20-minute walk in nature significantly lowers cortisol levels',
      '📞 Reach out to a counsellor or trusted person if anxiety is severe',
      '🛁 A warm bath with calming essential oils can ease anxious feelings',
    ],
  },
  'Insomnia': {
    emoji: '🌙',
    category: 'sleep',
    quickTip: 'Avoid screens and try a body-scan meditation.',
    remedies: [
      '📵 Avoid screens at least 1 hour before bedtime',
      '🌡️ Keep your bedroom cool – body temperature drops during sleep',
      '🍵 Drink valerian root or chamomile tea before bed',
      '🧘 Try a body-scan meditation or progressive muscle relaxation',
      '📓 Write a short to-do list for tomorrow to offload mental chatter',
    ],
  },
  'Nausea': {
    emoji: '🤢',
    category: 'physical',
    quickTip: 'Sip ginger tea and eat small, bland meals.',
    remedies: [
      '🍋 Sip ginger ale or ginger tea – proven to reduce nausea',
      '🍚 Eat small, bland meals (crackers, rice, toast) when nauseous',
      '💨 Get fresh air – open a window or step outside briefly',
      '💊 Speak to a pharmacist about anti-nausea medication if persistent',
      '🛌 Rest with your head slightly elevated to reduce discomfort',
    ],
  },
  'Acne Breakout': {
    emoji: '🌋',
    category: 'skin',
    quickTip: 'Keep your skin clean and avoid touching your face.',
    remedies: [
      '🧴 Use a gentle, non-comedogenic cleanser twice daily',
      '🚫 Avoid touching your face – bacteria transfer worsens breakouts',
      '🥤 Drink more water and cut back on dairy and high-glycaemic foods',
      '🩺 Persistent hormonal acne warrants a visit to a dermatologist',
      '💤 Get adequate sleep – poor sleep spikes cortisol which triggers acne',
    ],
  },
};

export default function CycleTracker() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    startDate: '',
    length: 28,
    moodScore: 5,
    bleedingDuration: 5,
    flowIntensity: 3,
    stressScore: 5,
    socialInteraction: 'med',
  });
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [status, setStatus] = useState('');

  const toggleSymptom = (symptom) => {
    setSelectedSymptoms((prev) =>
      prev.includes(symptom) ? prev.filter((s) => s !== symptom) : [...prev, symptom]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/cycles/log', {
        ...formData,
        symptoms: selectedSymptoms,
      });
      navigate('/');
    } catch (err) {
      console.error(err);
      setStatus('Oops! Something went wrong logging that. 🌸');
    }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white/80 backdrop-blur-md p-8 md:p-10 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-pink-50 relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-40 h-40 bg-pink-100 rounded-full blur-3xl opacity-50" />
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-rose-100 rounded-full blur-3xl opacity-50" />

        <div className="relative z-10">
          <div className="text-center mb-10">
            <h2 className="text-4xl font-bold text-gray-800 tracking-tight mb-2">
              Log Your Journey <span className="inline-block transform hover:rotate-12 transition-transform duration-300">🌷</span>
            </h2>
            <p className="text-gray-500 font-light text-lg">Embrace your rhythm.</p>
          </div>

          {status && (
            <div className="mb-8 p-4 rounded-2xl text-center font-medium shadow-sm bg-red-50/80 text-red-500 border border-red-100">
              {status}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-8">
            {/* ── Basic Info ─────────────────────────────────────────── */}
            <div className="bg-white/50 p-6 rounded-3xl border border-pink-50/50 space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2 ml-1">First day of cycle</label>
                <input
                  type="date" required
                  className="w-full rounded-2xl border border-pink-100 hover:border-pink-200 bg-pink-50/30 focus:bg-white focus:ring-2 focus:ring-pink-300 focus:border-pink-300 shadow-inner px-5 py-3.5 outline-none transition-all duration-300 text-gray-700"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2 ml-1">Typical cycle length (days)</label>
                <input
                  type="number" min="15" max="60" required
                  className="w-full rounded-2xl border border-pink-100 hover:border-pink-200 bg-pink-50/30 focus:bg-white focus:ring-2 focus:ring-pink-300 focus:border-pink-300 shadow-inner px-5 py-3.5 outline-none transition-all duration-300 text-gray-700"
                  value={formData.length}
                  onChange={(e) => setFormData({ ...formData, length: e.target.value })}
                />
              </div>
            </div>

            {/* ── Symptom Picker ─────────────────────────────────────── */}
            <div className="bg-white/50 p-6 rounded-3xl border border-pink-50/50 space-y-4">
              <h3 className="text-base font-semibold text-gray-700">How are you feeling? <span className="font-normal text-gray-400 text-sm">(select all that apply)</span></h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {Object.entries(SYMPTOM_DATA).map(([label, symptom]) => {
                  const active = selectedSymptoms.includes(label);
                  return (
                    <div key={label} className="flex flex-col space-y-2">
                      <button
                        type="button"
                        onClick={() => toggleSymptom(label)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl border text-sm font-medium transition-all duration-200 select-none w-full
                          ${active
                            ? 'bg-pink-100 border-pink-300 text-pink-700 shadow-sm scale-95'
                            : 'bg-white border-pink-100 text-gray-600 hover:border-pink-200 hover:bg-pink-50'
                          }`}
                      >
                        <span>{symptom.emoji}</span>
                        <span>{label}</span>
                      </button>
                      {active && (
                        <div className="animate-fade-in bg-white border border-pink-100 p-3 rounded-xl shadow-sm">
                          <p className="text-[12px] font-bold text-pink-600 mb-0.5">💡 Quick Tip</p>
                          <p className="text-[12px] text-gray-600 leading-tight">{symptom.quickTip}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ── Mood + Advanced Scores ─────────────────────────────── */}
            <div className="bg-white/50 p-6 rounded-3xl border border-pink-50/50 space-y-6">
              <h3 className="text-base font-semibold text-gray-700">Wellness Scores</h3>

              <div>
                <label className="flex justify-between text-sm font-semibold text-gray-700 mb-3 ml-1">
                  <span>Vibe Score (Mood)</span>
                  <span className="text-pink-600 font-bold bg-pink-100 border border-pink-200 px-4 py-1 rounded-full text-sm shadow-sm">{formData.moodScore} / 10</span>
                </label>
                <input
                  type="range" min="1" max="10"
                  className="w-full h-2 rounded-lg appearance-none cursor-pointer accent-pink-500 bg-gradient-to-r from-pink-100 to-rose-200"
                  value={formData.moodScore}
                  onChange={(e) => setFormData({ ...formData, moodScore: e.target.value })}
                />
                <div className="flex justify-between text-xs text-gray-400 mt-2 font-medium px-1">
                  <span className="bg-white/60 px-2 py-1 rounded-md">Low Energy 🌧️</span>
                  <span className="bg-white/60 px-2 py-1 rounded-md">Radiant ☀️</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1 ml-1">Flow Intensity (1-5)</label>
                  <input
                    type="number" min="1" max="5" required
                    className="w-full rounded-xl border border-pink-100 bg-pink-50/30 px-4 py-2 outline-none text-gray-700"
                    value={formData.flowIntensity}
                    onChange={(e) => setFormData({ ...formData, flowIntensity: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-500 mb-1 ml-1">Daily Stress Score (1-10)</label>
                  <input
                    type="range" min="1" max="10"
                    className="w-full h-1.5 rounded-lg appearance-none cursor-pointer accent-orange-400 bg-gradient-to-r from-yellow-100 to-orange-200"
                    value={formData.stressScore}
                    onChange={(e) => setFormData({ ...formData, stressScore: e.target.value })}
                  />
                  <div className="text-right text-xs text-orange-500 font-bold mt-1">{formData.stressScore}/10</div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1 ml-1">Social Interaction</label>
                <select
                  className="w-full rounded-xl border border-pink-100 bg-pink-50/30 px-4 py-2 outline-none text-gray-700 focus:bg-white"
                  value={formData.socialInteraction}
                  onChange={(e) => setFormData({ ...formData, socialInteraction: e.target.value })}
                >
                  <option value="low">Low (Keeping to myself)</option>
                  <option value="med">Medium (Normal daily contact)</option>
                  <option value="high">High (Very social / outgoing)</option>
                </select>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-pink-400 to-rose-400 text-white rounded-2xl py-4 shadow-[0_4px_14px_0_rgba(244,114,182,0.39)] hover:shadow-[0_6px_20px_rgba(244,114,182,0.23)] hover:from-pink-500 hover:to-rose-500 transition-all duration-300 font-semibold text-[1.1rem] hover:-translate-y-1 transform tracking-wide"
              >
                Log My Vibes 💖
              </button>
              <p className="text-center text-xs text-gray-400 mt-5 flex items-center justify-center font-medium">
                <span className="mr-1.5 text-base">🔒</span> Your data is securely encrypted &amp; private
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
