import React, { useState } from 'react';

interface OnboardingTutorialProps {
  onComplete: () => void;
}

const OnboardingTutorial: React.FC<OnboardingTutorialProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0);

  const slides = [
    {
      title: 'SECURE YOUR CRIB',
      subtitle: 'High-Aura Housing',
      description:
        'Find safe, student-verified boarding houses near your campus. Check in, verify your status, and unlock exclusive house chats.',
      icon: '🏠',
      aura: 'LEGENDARY',
      color: 'from-orange-500 to-amber-500',
    },
    {
      title: 'THE PLUG',
      subtitle: 'Student Marketplace',
      description:
        "From midnight snacks to tech drops. Our runner network ensures high-speed fulfillment directly to your crib's door.",
      icon: '🔌',
      aura: 'GOD-TIER',
      color: 'from-blue-500 to-indigo-500',
    },
    {
      title: 'MATCH WITH PROS',
      subtitle: 'The Ultimate Squad',
      description:
        'Find roommates with matching vibes or hire expert student agents for university errands. Build your campus reputation.',
      icon: '🤝',
      aura: 'HIGH AURA',
      color: 'from-emerald-500 to-teal-500',
    },
  ];

  const currentSlide = slides[step];

  const handleNext = () => {
    if (step < slides.length - 1) {
      setStep(step + 1);
    } else {
      onComplete();
    }
  };

  return (
    <div className="fixed inset-0 z-[200] bg-black/90 backdrop-blur-xl flex items-center justify-center p-6 overflow-hidden">
      {/* Dynamic Background with Enhanced Glass */}
      <div
        className={`absolute inset-0 bg-gradient-to-br ${currentSlide.color} opacity-20 blur-[200px] transition-all duration-1000 animate-pulse`}
      />

      {/* Enhanced Glass Container */}
      <div className="max-w-md w-full glass rounded-[48px] p-12 border border-white/20 backdrop-blur-2xl space-y-12 relative animate-in zoom-in duration-700 text-center shadow-2xl">
        {/* Floating Particles */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-10 left-10 w-2 h-2 bg-[#ff6b00]/30 rounded-full animate-bounce delay-75" />
          <div className="absolute top-20 right-8 w-1 h-1 bg-white/20 rounded-full animate-pulse delay-200" />
          <div className="absolute bottom-16 left-12 w-3 h-3 bg-blue-500/20 rounded-full animate-bounce delay-500" />
          <div className="absolute top-1/2 right-16 w-2 h-2 bg-emerald-500/30 rounded-full animate-ping delay-1000" />
        </div>

        {/* Enhanced Progress Bar */}
        <div className="flex gap-3 justify-center mb-4">
          {slides.map((_, i) => (
            <div
              key={i}
              className={`h-2 rounded-full transition-all duration-700 ${i === step ? 'w-12 bg-gradient-to-r from-[#ff6b00] to-[#ff9e00] shadow-lg shadow-[#ff6b00]/50' : 'w-3 bg-white/10 border border-white/20'}`}
            />
          ))}
        </div>

        <div className="space-y-10 py-6">
          <div className="relative inline-block group">
            {/* Enhanced Icon Container */}
            <div className="w-40 h-40 rounded-full bg-gradient-to-br from-white/10 to-white/5 border border-white/20 backdrop-blur-md flex items-center justify-center text-7xl shadow-2xl group-hover:scale-110 transition-all duration-500 relative overflow-hidden">
              {/* Animated Background Ring */}
              <div
                className={`absolute inset-2 rounded-full bg-gradient-to-r ${currentSlide.color} opacity-20 animate-spin-slow`}
              />
              <div className="absolute inset-4 rounded-full bg-gradient-to-br from-white/5 to-transparent border border-white/10" />
              {currentSlide.icon}
            </div>
            {/* Enhanced Aura Badge */}
            <div className="absolute -bottom-3 -right-3 glass px-4 py-2 rounded-2xl border border-white/30 backdrop-blur-md group-hover:scale-105 transition-all">
              <span className="text-[9px] font-black uppercase tracking-widest text-[#ff6b00] drop-shadow-[0_0_10px_rgba(255,107,0,0.5)]">
                {currentSlide.aura}
              </span>
            </div>
          </div>

          <div className="space-y-4">
            {/* Enhanced Typography */}
            <div className="relative">
              <p className="text-[#ff6b00] text-[11px] font-black uppercase tracking-[0.5em] mb-2 drop-shadow-[0_0_15px_rgba(255,107,0,0.3)]">
                {currentSlide.subtitle}
              </p>
              <h2 className="text-4xl font-black italic tracking-tighter uppercase mb-4 bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
                {currentSlide.title}
              </h2>
            </div>
            <p className="text-gray-300 text-sm leading-relaxed max-w-sm mx-auto glass px-6 py-4 rounded-2xl border border-white/5 backdrop-blur-sm">
              {currentSlide.description}
            </p>
          </div>
        </div>

        {/* Enhanced Button Section */}
        <div className="space-y-6 pt-6">
          <button
            onClick={handleNext}
            className="w-full bg-gradient-to-r from-[#ff6b00] to-[#ff9e00] py-6 rounded-[32px] font-black uppercase tracking-[0.3em] text-sm shadow-2xl shadow-[#ff6b00]/30 hover:scale-[1.02] hover:shadow-[#ff6b00]/50 active:scale-95 transition-all duration-300 relative overflow-hidden group"
          >
            {/* Button Animation */}
            <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <span className="relative z-10">
              {step === slides.length - 1 ? 'Get Started' : 'Next Vibe'}
            </span>
          </button>

          <button
            onClick={onComplete}
            className="text-[10px] font-black text-gray-400 uppercase tracking-widest hover:text-white hover:bg-white/5 px-4 py-2 rounded-2xl border border-white/10 backdrop-blur-sm transition-all duration-300"
          >
            Skip Tutorial
          </button>
        </div>

        {/* Enhanced Footer */}
        <div className="text-[8px] text-gray-600 font-black uppercase tracking-[0.6em] pt-6 flex items-center justify-center gap-2">
          <div className="w-2 h-2 bg-[#ff6b00]/50 rounded-full animate-pulse" />
          Vernah Onboarding Protocol v2.0
          <div className="w-2 h-2 bg-[#ff6b00]/50 rounded-full animate-pulse" />
        </div>

        {/* Custom Styles */}
        <style>{`
          @keyframes spin-slow {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          .animate-spin-slow {
            animation: spin-slow 20s linear infinite;
          }
          .bg-clip-text {
            background-clip: text;
            -webkit-background-clip: text;
          }
        `}</style>
      </div>
    </div>
  );
};

export default OnboardingTutorial;
