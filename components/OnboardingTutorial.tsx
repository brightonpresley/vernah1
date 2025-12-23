
import React, { useState } from 'react';

interface OnboardingTutorialProps {
  onComplete: () => void;
}

const OnboardingTutorial: React.FC<OnboardingTutorialProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0);

  const slides = [
    {
      title: "SECURE YOUR CRIB",
      subtitle: "High-Aura Housing",
      description: "Find safe, student-verified boarding houses near your campus. Check in, verify your status, and unlock exclusive house chats.",
      icon: "🏠",
      aura: "LEGENDARY",
      color: "from-orange-500 to-amber-500"
    },
    {
      title: "THE PLUG",
      subtitle: "Student Marketplace",
      description: "From midnight snacks to tech drops. Our runner network ensures high-speed fulfillment directly to your crib's door.",
      icon: "🔌",
      aura: "GOD-TIER",
      color: "from-blue-500 to-indigo-500"
    },
    {
      title: "MATCH WITH PROS",
      subtitle: "The Ultimate Squad",
      description: "Find roommates with matching vibes or hire expert student agents for university errands. Build your campus reputation.",
      icon: "🤝",
      aura: "HIGH AURA",
      color: "from-emerald-500 to-teal-500"
    }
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
    <div className="fixed inset-0 z-[200] bg-black flex items-center justify-center p-6 overflow-hidden">
      {/* Dynamic Background Glow */}
      <div className={`absolute inset-0 bg-gradient-to-br ${currentSlide.color} opacity-10 blur-[150px] transition-all duration-1000`} />
      
      <div className="max-w-md w-full glass rounded-[48px] p-10 border border-white/10 space-y-12 relative animate-in zoom-in duration-500 text-center">
        {/* Progress Bar */}
        <div className="flex gap-2 justify-center">
          {slides.map((_, i) => (
            <div 
              key={i} 
              className={`h-1.5 rounded-full transition-all duration-500 ${i === step ? 'w-8 bg-[#ff6b00]' : 'w-2 bg-white/10'}`}
            />
          ))}
        </div>

        <div className="space-y-8 py-4">
          <div className="relative inline-block">
            <div className="w-32 h-32 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-6xl shadow-2xl animate-bounce">
              {currentSlide.icon}
            </div>
            <div className="absolute -bottom-2 -right-2 glass px-3 py-1 rounded-full border border-white/20">
              <span className="text-[8px] font-black uppercase tracking-widest text-[#ff6b00]">{currentSlide.aura}</span>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-[#ff6b00] text-[10px] font-black uppercase tracking-[0.4em]">{currentSlide.subtitle}</p>
            <h2 className="text-3xl font-black italic tracking-tighter uppercase">{currentSlide.title}</h2>
            <p className="text-gray-400 text-sm leading-relaxed max-w-xs mx-auto">
              {currentSlide.description}
            </p>
          </div>
        </div>

        <div className="space-y-4 pt-4">
          <button 
            onClick={handleNext}
            className="w-full orange-gradient py-5 rounded-[28px] font-black uppercase tracking-[0.3em] text-xs shadow-xl shadow-orange-500/20 hover:scale-[1.02] active:scale-95 transition-all"
          >
            {step === slides.length - 1 ? "Get Started" : "Next Vibe"}
          </button>
          
          <button 
            onClick={onComplete}
            className="text-[10px] font-black text-gray-500 uppercase tracking-widest hover:text-white transition-colors"
          >
            Skip Tutorial
          </button>
        </div>

        <div className="text-[8px] text-gray-800 font-black uppercase tracking-[0.5em] pt-4">
          Vernah Onboarding Protocol v1.0
        </div>
      </div>
    </div>
  );
};

export default OnboardingTutorial;
