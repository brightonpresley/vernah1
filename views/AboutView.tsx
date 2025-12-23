
import React from 'react';

interface AboutViewProps {
  onBack: () => void;
}

const AboutView: React.FC<AboutViewProps> = ({ onBack }) => {
  return (
    <div className="min-h-screen bg-black text-white p-6 md:p-12 flex flex-col items-center justify-center relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 orange-gradient opacity-50" />
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-orange-600/10 blur-[120px] rounded-full" />
      
      <div className="max-w-3xl w-full glass p-8 md:p-16 rounded-[56px] border border-white/10 space-y-12 relative z-10 animate-in zoom-in duration-500 overflow-y-auto max-h-[90vh] scrollbar-hide">
        <div className="flex justify-between items-start">
          <div className="space-y-2">
            <h1 className="text-5xl font-black tracking-tighter italic uppercase leading-none">About Vernah</h1>
            <p className="text-[10px] text-[#ff6b00] font-black uppercase tracking-[0.5em]">The Student Living Authority</p>
          </div>
          <button onClick={onBack} className="w-12 h-12 rounded-full glass flex items-center justify-center hover:bg-white/5 transition-all">✕</button>
        </div>

        <div className="space-y-10 text-gray-300 leading-relaxed font-medium">
          <section className="space-y-4">
            <h2 className="text-xl font-black italic uppercase text-white tracking-tight">Our Mission</h2>
            <p>
              Vernah is Zambia's premier student housing platform, designed to eliminate the stress of finding safe, 
              verified boarding houses. We believe every student deserves a crib that supports their ambition, 
              not just a place to sleep.
            </p>
          </section>

          <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="glass p-6 rounded-3xl border border-white/5 space-y-3">
              <span className="text-3xl">🛡️</span>
              <h3 className="font-black uppercase tracking-tight text-white">Verified Nodes</h3>
              <p className="text-xs text-gray-400">Every property on our registry undergoes a rigorous V-SEC security audit to ensure resident safety.</p>
            </div>
            <div className="glass p-6 rounded-3xl border border-white/5 space-y-3">
              <span className="text-3xl">⚡</span>
              <h3 className="font-black uppercase tracking-tight text-white">Instant Sync</h3>
              <p className="text-xs text-gray-400">Manage rent, marketplace drops, and social connections in one unified, high-res ecosystem.</p>
            </div>
          </section>

          <section className="space-y-4 pt-6 border-t border-white/5">
            <h2 className="text-xl font-black italic uppercase text-white tracking-tight">Stay Different.</h2>
            <p className="text-sm">
              Born from the need for a modern, secure solution in Lusaka, Kitwe, and across Zambia, 
              Vernah leverages agent networks and decentralized verification to keep the clique connected.
            </p>
          </section>
        </div>

        <div className="text-center pt-8 opacity-20">
           <p className="text-[10px] font-black uppercase tracking-[0.5em]">V-SEC CORE ARCHITECTURE v4.0</p>
        </div>
      </div>
    </div>
  );
};

export default AboutView;
