import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function Support() {
  const [resources, setResources] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [activeGuide, setActiveGuide] = useState(null);

  const ambulanceContacts = ["0738237746", "0725390952"];

  useEffect(() => {
    const fetchResources = async () => {
      try {
        const res = await axios.get('/api/support');
        setResources(res.data);
      } catch (err) {
        console.error('Failed to load support resources', err);
      } finally {
        setLoading(false);
      }
    };
    fetchResources();
  }, []);

  const filteredResources = resources.filter(r => {
    const matchesSearch = r.name.toLowerCase().includes(search.toLowerCase()) || 
                         r.location.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'All' || r.category === filter;
    return matchesSearch && matchesFilter;
  });

  const handleEmergencyCall = (number) => {
    window.location.href = `tel:${number}`;
  };

  return (
    <div className="space-y-10 animate-fade-in-up pb-20">
      {/* Emergency Section */}
      <section className="bg-gradient-to-r from-red-500 to-rose-600 rounded-3xl p-8 shadow-xl text-white relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center space-x-4 mb-4">
            <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-md">
              <span className="text-3xl">🆘</span>
            </div>
            <h2 className="text-3xl font-bold">Emergency Support</h2>
          </div>
          <p className="text-rose-100 mb-8 max-w-2xl text-lg">
            If you are in immediate need of medical assistance or emergency transport, please use the "Help Me Now" button below to connect with school-based ambulance services.
          </p>
          <div className="flex flex-wrap gap-4">
            {ambulanceContacts.map((num, idx) => (
              <button 
                key={idx}
                onClick={() => handleEmergencyCall(num)}
                className="bg-white text-red-600 hover:bg-rose-50 px-8 py-4 rounded-2xl font-bold shadow-lg transition-all duration-300 transform hover:scale-105 active:scale-95 flex items-center space-x-3"
              >
                <span>📞</span>
                <span>Help Me Now ({num})</span>
              </button>
            ))}
          </div>
        </div>
        <div className="absolute -bottom-10 -right-10 text-9xl opacity-10 rotate-12">🚑</div>
      </section>

      {/* Resource Directory */}
      <section>
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-800">Support Directory</h2>
            <p className="text-gray-500 mt-1">Verified organizations and health centers in Kisumu & Maseno</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <input 
              type="text" 
              placeholder="Search by name or location..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="px-5 py-3 rounded-2xl border border-pink-100 focus:ring-2 focus:ring-pink-300 outline-none w-full sm:w-64 shadow-sm"
            />
            <select 
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="px-5 py-3 rounded-2xl border border-pink-100 focus:ring-2 focus:ring-pink-300 outline-none bg-white shadow-sm"
            >
              <option value="All">All Categories</option>
              <option value="NGO">NGOs</option>
              <option value="Health">Health Centers</option>
              <option value="Product">Sanitary Products</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-500"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredResources.map((res) => (
              <div key={res.resource_id} className="bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-pink-50 hover:shadow-md transition-all duration-300 flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${res.category === 'NGO' ? 'bg-blue-100 text-blue-600' : 'bg-emerald-100 text-emerald-600'}`}>
                      {res.category}
                    </span>
                    <span className="text-xs text-emerald-500 flex items-center font-medium">
                      <span className="mr-1">✓</span> {res.verification_status}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">{res.name}</h3>
                  <p className="text-gray-500 text-sm mb-4 flex items-center">
                    <span className="mr-2">📍</span> {res.location}
                  </p>
                </div>
                <div className="pt-4 border-t border-pink-50 mt-4 flex items-center justify-between">
                  <div className="text-xs text-gray-400">
                    <p className="font-medium text-gray-500">Contact Details:</p>
                    <p className="truncate max-w-[150px]">{res.contact_details}</p>
                  </div>
                  <button 
                    onClick={() => {
                      if (res.contact_details.includes('@')) {
                        window.location.href = `mailto:${res.contact_details}`;
                      } else {
                        window.location.href = `tel:${res.contact_details.replace(/\s/g, '')}`;
                      }
                    }}
                    className="bg-pink-100 text-pink-600 hover:bg-pink-200 p-3 rounded-2xl transition-colors shadow-sm"
                  >
                    {res.contact_details.includes('@') ? '✉️' : '📞'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Sanitary Product Access */}
      <section className="bg-pink-50/50 rounded-3xl p-8 border border-pink-100">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Sanitary Product Access</h2>
        <p className="text-gray-600 mb-6 leading-relaxed">
          The Directorate Students Affairs and SOMU (Students Organisation of Maseno University) occasionally provide subsidized or free sanitary products through university wellness programs. Visit their offices at the Student Centre for more information.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-pink-100">
            <h4 className="font-bold text-pink-600">Directorate Students Affairs</h4>
            <p className="text-sm text-gray-500">Maseno University, Main Campus</p>
          </div>
          <div className="bg-white p-4 rounded-2xl shadow-sm border border-pink-100">
            <h4 className="font-bold text-pink-600">SOMU Office</h4>
            <p className="text-sm text-gray-500">Student Centre, Maseno</p>
          </div>
        </div>
      </section>

      {/* Educational Modules & Interactive Guides */}
      <section>
        <div className="flex items-center space-x-3 mb-8">
          <div className="bg-pink-100 p-3 rounded-2xl">
            <span className="text-2xl">🧼</span>
          </div>
          <h2 className="text-3xl font-bold text-gray-800">Hygiene Management</h2>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Interactive Guides */}
          <div className="bg-white rounded-3xl p-8 shadow-sm border border-pink-100 flex flex-col h-full">
            <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
               <span className="mr-2">📖</span> Interactive Usage Guides
            </h3>
            <div className="space-y-4">
              {[
                { 
                  id: 'towels', title: 'Towels & Tampons', icon: '🩸',
                  steps: ['Change every 4-6 hours.', 'Wrap used products in waste paper.', 'Dispose only in designated bins.', 'Wash hands with soap before/after.'] 
                },
                { 
                  id: 'reusable', title: 'Reusable Pads', icon: '🌿',
                  steps: ['Soak in cold water for 30 mins.', 'Wash with soap and clean water.', 'Dry in direct sunlight (natural bleach).', 'Ensure fully dry before next use.'] 
                },
                { 
                  id: 'cups', title: 'Menstrual Cups', icon: '🍶',
                  steps: ['Sterilize in boiling water before cycle.', 'Rinse with clean water during use.', 'Wash hands thoroughly before insertion.', 'Empty every 8-12 hours.'] 
                }
              ].map((guide) => (
                <div key={guide.id} className="border border-gray-50 rounded-2xl overflow-hidden">
                  <button 
                    onClick={() => setActiveGuide(activeGuide === guide.id ? null : guide.id)}
                    className="w-full flex items-center justify-between p-4 bg-gray-50/50 hover:bg-pink-50/30 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <span>{guide.icon}</span>
                      <span className="font-semibold text-gray-700">{guide.title}</span>
                    </div>
                    <span className={`text-xs text-pink-400 font-bold transition-transform duration-300 ${activeGuide === guide.id ? 'rotate-180' : ''}`}>▼</span>
                  </button>
                  <div className={`overflow-hidden transition-all duration-300 ${activeGuide === guide.id ? 'max-h-64 opacity-100 p-4 bg-white' : 'max-h-0 opacity-0'}`}>
                    <ul className="space-y-2">
                      {guide.steps.map((step, i) => (
                        <li key={i} className="text-sm text-gray-600 flex items-start">
                          <span className="text-pink-400 mr-2">•</span> {step}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Educational Modules */}
          <div className="space-y-6">
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 hover:border-pink-200 transition-colors group">
              <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300 inline-block">🚰</div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">Cleanliness Routines</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Personal cleanliness is the foundation of MHM. Use clean water and mild soap for daily bathing. Focus on washing the external areas and keeping the genital area dry.
              </p>
            </div>
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100 hover:border-pink-200 transition-colors group">
              <div className="text-4xl mb-4 group-hover:scale-110 transition-transform duration-300 inline-block">🧵</div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">DIY Hygiene Management</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                Access MOH-approved guides on making safe reusable pads from absorbent cotton materials for low-resource settings.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Disposal Map */}
      <section className="bg-slate-900 rounded-3xl p-8 shadow-2xl text-white relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center space-x-4 mb-6">
            <div className="bg-emerald-500/20 p-3 rounded-2xl">
              <span className="text-2xl">📍</span>
            </div>
            <h2 className="text-3xl font-bold">Safe Disposal Map</h2>
          </div>
          <p className="text-slate-400 mb-8 max-w-2xl">
            Correct disposal protects the environment and community health. Use the facilities below for discrete and safe menstrual waste management.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { name: 'Amphitheatre Bathrooms', type: 'Designated Bins', campus: 'Maseno Main' },
              { name: 'New Library Washrooms', type: 'Incinerators', campus: 'Maseno Main' },
              { name: 'University Health Centre', type: 'Medical Waste Bins', campus: 'Maseno' }
            ].map((loc, i) => (
              <div key={i} className="bg-white/5 border border-white/10 p-5 rounded-2xl hover:bg-white/10 transition-all">
                <h4 className="font-bold text-pink-400 mb-1">{loc.name}</h4>
                <p className="text-xs text-slate-300 mb-2">{loc.type}</p>
                <div className="inline-flex items-center px-2 py-0.5 bg-slate-800 rounded-md text-[10px] font-bold uppercase tracking-tighter text-slate-500">
                   {loc.campus}
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-8 pt-6 border-t border-white/10 flex items-center space-x-2 text-emerald-400 text-xs font-bold uppercase tracking-widest">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
            <span>MOH Verified Disposal Standards</span>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-[100px] rounded-full"></div>
      </section>

      {/* Privacy Notice */}
      <footer className="text-center bg-gray-50 rounded-3xl p-6 border border-gray-100">
        <p className="text-xs text-gray-400 font-medium">
          <span className="mr-2">🛡️</span> Privacy First: Browsing this directory is completely anonymous. We do not track your location or the resources you view. 
        </p>
      </footer>
    </div>
  );
}
