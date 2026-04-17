import React, { useState, useEffect } from 'react';

const ARTICLES = [
  {
    id: 'a1',
    category: 'Period Poverty',
    title: 'The Hidden Cost of Menstruation: Poverty vs Education',
    source: 'Global Health Review',
    readTime: '6 min read',
    description: 'An in-depth article exploring the economic burden of menstrual products and its impact on education and workforce participation.',
    content: 'Menstrual products are not a luxury, yet they are taxed as such in many regions. This "period tax" combined with low wages leads to period poverty, where individuals must choose between food and sanitary products. In schools, this often results in missed days, hindering educational progress for young girls. Global initiatives are now pushing for free access to menstrual products in public spaces and educational institutions to ensure equity and dignity for all.',
    tags: ['Economics', 'Policy']
  },
  {
    id: 'a2',
    category: 'Understanding Cramps',
    title: 'Nutritional Strategies for Menstrual Relief: What to Eat',
    source: 'Dietary Science Journal',
    readTime: '8 min read',
    description: 'How adjusting your diet and incorporating specific anti-inflammatory foods can significantly reduce the severity of period cramps.',
    content: 'Prostaglandins are the primary cause of menstrual cramps, leading to muscle contractions in the uterus. Research suggests that an anti-inflammatory diet rich in Omega-3 fatty acids (found in salmon, walnuts, and flaxseeds) can help counteract these effects. Additionally, increasing magnesium intake through dark chocolate, bananas, and leafy greens can relax the uterine muscles. Reducing caffeine and salt in the days leading up to your period can also decrease bloating and discomfort.',
    tags: ['Nutrition', 'Holistic Health']
  },
  {
    id: 'a3',
    category: 'Mental Health & Periods',
    title: 'Recognizing the Signs of PMDD: Beyond Simple Mood Swings',
    source: 'Psychology Today',
    readTime: '5 min read',
    description: 'Premenstrual Dysphoric Disorder is more than just PMS. Learn the symptoms, how it affects mental well-being, and treatment options.',
    content: 'PMDD is a severe, sometimes disabling extension of PMS. While it also causes physical and emotional symptoms, PMDD causes extreme mood shifts that can disrupt work and damage relationships. Symptoms typically include extreme irritability, anxiety, or depression. It is believed to be related to abnormal reactions to hormonal changes. Treatment often involves lifestyle changes, therapy, or medication. If you feel your monthly cycles are significantly impacting your ability to function, consult a healthcare provider.',
    tags: ['PMDD', 'Psychology']
  },
  {
    id: 'a4',
    category: 'Breaking Stigma',
    title: 'Redefining the Menstrual Narrative in Modern Media',
    source: 'Feminist Perspectives',
    readTime: '10 min read',
    description: 'A cultural critique of how media portrays menstruation and why adopting a body-positive approach is essential for the next generation.',
    content: 'For decades, menstrual product advertisements used blue liquid and focused on "discretion" and "freshness," reinforcing the idea that menstruation is something to be hidden or is "unclean." Modern movements are shattering these taboos by using realistic imagery and open language. By normalizing menstruation in media and education, we empower young people to understand their bodies without shame. This shift is crucial for improving public health outcomes and fostering a more inclusive society.',
    tags: ['Media', 'Body Positivity']
  }
];

const FAQ_DATA = [
  {
    question: "Why is my cycle irregular?",
    answer: "Irregular cycles can be caused by various factors including stress, significant changes in diet or exercise, and hormonal imbalances like PCOS or thyroid issues. Tracking these patterns over time helps identify persistent trends."
  },
  {
    question: "How does the AI predict my dates?",
    answer: "Our engine uses your historical cycle data patterns to calculate averages and apply statistical models. The more data you log, the more it understands your unique individual rhythm."
  },
  {
    question: "Is my data safe?",
    answer: "Absolutely. We prioritize a local-first approach where possible, with high-level encryption for all sensitive health logs. Your privacy is our foundation."
  },
  {
    question: "What is the 'ovulation window'?",
    answer: "The ovulation window is the time in your cycle when an egg is released, usually around the middle of your cycle. This is when fertility is at its highest."
  },
  {
    question: "Can stress affect my period?",
    answer: "Yes, extreme stress can delay or even cause you to miss a period by affecting the part of your brain that regulates hormones."
  },
  {
    question: "When should I see a doctor about my cycle?",
    answer: "You should consult a healthcare provider if your periods suddenly stop, become significantly heavier, or if you experience severe pain that disrupts your daily life."
  }
];

const CATEGORIES = ['All', ...Array.from(new Set(ARTICLES.map((a) => a.category)))];

function Modal({ isOpen, onClose, title, children }) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-[#1E293B] rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-8 relative shadow-2xl border border-white/10">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <h2 className="text-2xl font-bold text-slate-100 mb-6">{title}</h2>
        <div className="text-slate-400 text-base leading-relaxed space-y-4">
          {children}
        </div>
      </div>
    </div>
  );
}

function FAQSection() {
  const [openIndex, setOpenIndex] = useState(null);

  return (
    <div className="bg-[#1E293B]/40 backdrop-blur-sm border border-white/5 rounded-3xl p-8 space-y-6">
      <div className="space-y-2">
        <h3 className="text-purple-400 font-bold uppercase tracking-widest text-xs">Knowledge Base</h3>
        <p className="text-slate-100 text-2xl font-bold">Frequently Asked Questions</p>
      </div>
      
      <div className="space-y-4">
        {FAQ_DATA.map((faq, index) => (
          <div 
            key={index}
            className="border-b border-white/5 last:border-0 pb-4"
          >
            <button
              onClick={() => setOpenIndex(openIndex === index ? null : index)}
              className="w-full flex items-center justify-between text-left group"
            >
              <span className="text-slate-200 font-medium group-hover:text-pink-300 transition-colors py-2">
                {faq.question}
              </span>
              <svg 
                className={`w-5 h-5 text-slate-500 transition-transform duration-300 ${openIndex === index ? 'rotate-180 text-pink-400' : ''}`}
                fill="none" stroke="currentColor" viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            <div className={`overflow-hidden transition-all duration-300 ${openIndex === index ? 'max-h-40 opacity-100 mt-2' : 'max-h-0 opacity-0'}`}>
              <p className="text-slate-400 text-sm leading-relaxed pb-2">
                {faq.answer}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ArticleCard({ article, onReadMore }) {
  return (
    <div className="group relative bg-[#1E293B]/60 backdrop-blur-md rounded-2xl border border-white/5 overflow-hidden transition-all duration-500 hover:shadow-[0_8px_30px_rgb(236,72,153,0.15)] hover:bg-[#1E293B]/80 p-6 flex flex-col h-full min-h-[320px]">
      <div className="flex flex-col flex-1">
        <div className="flex items-center justify-between mb-4">
          <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400 bg-purple-400/10 px-2.5 py-1 rounded-md">
            {article.category}
          </span>
          <span className="text-xs text-slate-500 font-medium bg-slate-800/50 px-2 py-0.5 rounded-full">
            {article.readTime}
          </span>
        </div>
        <h3 className="font-semibold text-slate-100 text-xl leading-tight mb-3 group-hover:text-purple-300 transition-colors line-clamp-2 min-h-[3.5rem] w-full" title={article.title}>
          {article.title}
        </h3>
        <h4 className="text-sm font-medium text-slate-400 mb-4 uppercase tracking-wide">
          {article.source}
        </h4>
        <p className="text-slate-400 text-sm leading-relaxed line-clamp-3 flex-1 mb-6">
          {article.description}
        </p>
        <button 
          onClick={() => onReadMore(article)}
          className="mt-auto w-full text-center py-2.5 rounded-xl border border-purple-500/30 text-purple-400 hover:bg-purple-500 hover:text-white transition-all duration-300 font-semibold"
        >
          Read More
        </button>
      </div>
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 to-pink-500 transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 ease-out" />
    </div>
  );
}

export default function Resources() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedArticle, setSelectedArticle] = useState(null);

  const filteredArticles = ARTICLES.filter((a) => {
    const matchCat = activeCategory === 'All' || a.category === activeCategory;
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      a.title.toLowerCase().includes(q) ||
      a.description.toLowerCase().includes(q) ||
      a.tags.some((t) => t.toLowerCase().includes(q));
    return matchCat && matchSearch;
  });

  return (
    <div className="min-h-screen bg-[#0B1120] pb-24 pt-8 px-4 sm:px-6 lg:px-8 selection:bg-pink-500/30 overflow-x-hidden">
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* Header Section */}
        <div className="relative overflow-hidden pt-12 rounded-3xl">
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
            <div className="w-full max-w-[800px] aspect-[2/1] bg-gradient-to-r from-pink-600 to-purple-600 blur-[120px] rounded-full -translate-y-1/2" />
          </div>
          
          <div className="relative text-center space-y-6 pb-12">
            <div className="inline-flex items-center justify-center border border-white/10 bg-white/5 backdrop-blur-sm rounded-full px-4 py-1.5 shadow-xl">
              <span className="text-slate-300 text-[10px] font-bold tracking-[0.2em] uppercase">Knowledge Hub</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-200 to-slate-400 tracking-tight leading-[1.1]">
              Knowledge &<br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-pink-400 to-purple-500">
                Empowerment
              </span>
            </h1>
            <p className="text-slate-400 font-light text-lg max-w-2xl mx-auto leading-relaxed px-4">
              Explore interactive tools, educational articles, and our knowledge base designed to help you understand your body and navigate menstrual health.
            </p>
          </div>
        </div>

        {/* Top Section: Breathing & Featured */}
        <div className="grid lg:grid-cols-2 gap-8">
          <BreathingBubble />
          <div className="bg-gradient-to-br from-purple-900/40 to-slate-900/40 backdrop-blur-sm border border-white/5 rounded-3xl p-8 flex flex-col justify-center space-y-6 relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
              <svg className="w-32 h-32 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
              </svg>
            </div>
            <span className="text-purple-400 font-bold uppercase tracking-widest text-xs">Spotlight</span>
            <h2 className="text-3xl font-bold text-white leading-tight">Your Health, <br/> Your Priority.</h2>
            <p className="text-slate-400 leading-relaxed max-w-md">
              Combining ancient mindfulness with modern AI to provide a holistic view of your menstrual wellness.
            </p>
            <div className="pt-4">
              <button 
                onClick={() => setSelectedArticle(ARTICLES[0])}
                className="px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-white font-semibold transition-all"
              >
                Featured Read
              </button>
            </div>
          </div>
        </div>

        {/* Content Controls */}
        <div className="bg-[#1E293B]/40 backdrop-blur-sm border border-white/5 p-4 rounded-2xl flex flex-col space-y-6 lg:space-y-0 lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex flex-col md:flex-row gap-4 items-center flex-1 min-w-0">
            <div className="flex overflow-x-auto hide-scrollbar gap-2 max-w-full pb-2 md:pb-0 px-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider whitespace-nowrap transition-all duration-300 border ${
                    activeCategory === cat
                      ? 'bg-pink-500/20 text-pink-400 border-pink-500/40 shadow-[0_0_15px_rgba(236,72,153,0.1)]'
                      : 'bg-slate-900/50 text-slate-500 border-white/5 hover:border-slate-600 hover:text-slate-300'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            
            <div className="relative w-full md:w-72 lg:w-80 shrink-0">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                placeholder="Search articles..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-slate-900/80 border border-slate-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-pink-500/40 focus:border-pink-500/40 text-sm text-slate-200 placeholder-slate-500 transition-all shadow-inner"
              />
            </div>
          </div>
        </div>

        {/* Dynamic Content Grid */}
        <div className="min-h-[400px]">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredArticles.map((a) => (
              <ArticleCard key={a.id} article={a} onReadMore={setSelectedArticle} />
            ))}
            {filteredArticles.length === 0 && (
              <div className="col-span-full flex flex-col items-center justify-center py-24 text-center border border-white/5 rounded-3xl bg-white/[0.02]">
                <p className="text-slate-400 text-lg">No articles found for your search.</p>
                <button onClick={() => { setSearch(''); setActiveCategory('All'); }} className="mt-4 text-pink-400 hover:text-pink-300 text-sm font-semibold transition-colors">
                  Reset filters
                </button>
              </div>
            )}
          </div>
        </div>

        {/* FAQ Section */}
        <FAQSection />

        {/* Footer Disclaimer */}
        <div className="mt-16 border-t border-white/5 pt-8">
          <div className="bg-slate-900/50 rounded-2xl p-6 text-center max-w-3xl mx-auto border border-white/5">
            <p className="text-xs text-slate-500 leading-relaxed">
              <span className="font-bold text-slate-400 uppercase tracking-wider mr-2">Disclaimer:</span> 
              The content provided in the Educational Hub is for informational purposes only. It is not intended to be a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition.
            </p>
          </div>
        </div>

        <Modal 
          isOpen={!!selectedArticle} 
          onClose={() => setSelectedArticle(null)} 
          title={selectedArticle?.title}
        >
          <div className="flex items-center space-x-2 text-[11px] font-bold text-purple-400 uppercase mb-4">
            <span>{selectedArticle?.category}</span>
            <span className="text-white/20">•</span>
            <span className="text-slate-500">{selectedArticle?.source}</span>
          </div>
          <p className="mb-4 font-medium text-slate-200">{selectedArticle?.description}</p>
          <div className="prose prose-invert max-w-none text-slate-400 text-sm">
            {selectedArticle?.content}
          </div>
          <div className="pt-6 mt-6 border-t border-white/5 flex flex-wrap gap-2">
            {selectedArticle?.tags.map(tag => (
              <span key={tag} className="px-2.5 py-1 bg-slate-800 text-slate-400 rounded-md text-[10px] border border-white/5 uppercase font-bold tracking-wider">
                #{tag}
              </span>
            ))}
          </div>
        </Modal>

      </div>
      <style dangerouslySetInnerHTML={{__html: `
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none; /* IE and Edge */
          scrollbar-width: none; /* Firefox */
        }
      `}} />
    </div>
  );
}
