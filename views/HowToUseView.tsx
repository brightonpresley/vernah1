
import React from 'react';

interface HowToUseViewProps {
  onBack: () => void;
}

const HowToUseView: React.FC<HowToUseViewProps> = ({ onBack }) => {
  const steps = [
    {
      id: '01',
      title: "Join the Clique",
      desc: "Enroll as a student or owner. Link your phone node and university credentials for a verified sync.",
      icon: "👥"
    },
    {
      id: '02',
      title: "Lock In your Crib",
      desc: "Search the registry for houses near your campus. Filter by aura score, price, and amenities.",
      icon: "🏠"
    },
    {
      id: '03',
      title: "Sync your Wallet",
      desc: "Use EcoCash, Airtel Money, or MTN MoMo to settle rent instantly within the ecosystem.",
      icon: "💳"
    },
    {
      id: '04',
      title: "Plug In",
      desc: "Access the marketplace for essentials or broadcast your peeps on the social feed to stay connected.",
      icon: "🔌"
    }
  ];

  return (
    <div className="min-h-screen bg-black text-white p-6 md:p-12 flex flex-col items-center justify-center relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 orange-gradient opacity-50" />
      <div className="absolute bottom-0 -right-24 w-96 h-96 bg-orange-800/10 blur-[120px] rounded-full" />
      
      <div className="max-w-4xl w-full glass p-8 md:p-16 rounded-[56px] border border-white/10 space-y-12 relative z-10 animate-in slide-in-from-bottom duration-500 overflow-y-auto max-h-[90vh] scrollbar-hide">
        <div className="flex justify-between items-start">
          <div className="space-y-2">
            <h1 className="text-5xl font-black tracking-tighter italic uppercase leading-none">How to Use</h1>
            <p className="text-[10px] text-[#ff6b00] font-black uppercase tracking-[0.5em]">Syncing your Student Life</p>
          </div>
          <button onClick={onBack} className="w-12 h-12 rounded-full glass flex items-center justify-center hover:bg-white/5 transition-all">✕</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {steps.map(step => (
            <div key={step.id} className="glass p-8 rounded-[40px] border border-white/5 hover:border-[#ff6b00]/30 transition-all group">
              <div className="flex justify-between items-start mb-6">
                <span className="text-4xl group-hover:scale-110 transition-transform duration-500">{step.icon}</span>
                <span className="text-3xl font-black italic text-gray-800 group-hover:text-[#ff6b00]/20 transition-colors">{step.id}</span>
              </div>
              <h3 className="text-2xl font-black italic uppercase tracking-tighter mb-3">{step.title}</h3>
              <p className="text-sm text-gray-400 leading-relaxed font-medium">{step.desc}</p>
            </div>
          ))}
        </div>

        <div className="bg-[#ff6b00]/5 p-8 rounded-[36px] border border-[#ff6b00]/10 flex flex-col md:flex-row items-center justify-between gap-6">
           <div className="text-center md:text-left">
              <h4 className="font-black italic uppercase tracking-tight">Need a walkthrough?</h4>
              <p className="text-xs text-gray-500 uppercase tracking-widest mt-1">Our agents are online to assist your node.</p>
           </div>
           <button onClick={onBack} className="orange-gradient text-white px-10 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl">Get Started Now</button>
        </div>
      </div>
    </div>
  );
};

export default HowToUseView;
