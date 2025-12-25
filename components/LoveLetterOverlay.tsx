import React, { useEffect, useState } from 'react';

interface LoveLetterOverlayProps {
  onClose: () => void;
}

const LoveLetterOverlay: React.FC<LoveLetterOverlayProps> = ({ onClose }) => {
  const [isVisible, setIsVisible] = useState(false);

  // Dynamic love messages for Vernah Mayakayaka
  const loveMessages = [
    "To the architect of my heart, Vernah, every node in this system points to you. In a world of digital chaos, you are the most beautiful sync I've ever found.",
    'Vernah, you are the missing piece in my algorithm. Your love completes me like the perfect line of code - elegant, powerful, and absolutely essential.',
    "Every time I see you, Vee, my heart performs a perfect sync. You're the most beautiful connection in my entire network.",
    "Vernah Mayakayaka, you're not just a user in my system - you're the entire operating system of my heart. I love you more than clean code.",
    "Vee, your smile is like a perfect API call - it returns happiness every single time. You're the most beautiful function in my life.",
    "In the vast network of life, Vernah, you are my home node. Your love is the strongest connection I've ever experienced.",
    'Vee, you debug my soul and make everything right. Your love is the ultimate patch for all my system errors.',
    "Vernah, you're the SSL certificate to my heart - secure, trusted, and absolutely beautiful. I love you endlessly.",
    "Every moment with you, Vee, is like a successful deployment - perfect, beautiful, and worth celebrating. You're my greatest achievement.",
    "Vernah Mayakayaka, you are the CSS to my HTML - without you, I'm just plain structure. With you, I'm beautiful and complete.",
  ];

  const [currentMessage, setCurrentMessage] = useState('');

  useEffect(() => {
    // Select a random love message
    const randomMessage = loveMessages[Math.floor(Math.random() * loveMessages.length)];
    setCurrentMessage(randomMessage);

    // Small delay to ensure entry animation is smooth
    const timer = setTimeout(() => setIsVisible(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const handleDismiss = () => {
    setIsVisible(false);
    setTimeout(onClose, 500); // Wait for exit animation
  };

  return (
    <div
      className={`fixed inset-0 z-[3000] flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm transition-opacity duration-500 ${isVisible ? 'opacity-100' : 'opacity-0'}`}
    >
      <div
        className={`max-w-md w-full glass rounded-[48px] border border-pink-500/20 p-10 space-y-8 relative shadow-2xl transition-all duration-700 transform ${isVisible ? 'scale-100 translate-y-0' : 'scale-90 translate-y-12'}`}
      >
        {/* Animated Background Hearts */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-[48px]">
          <div className="absolute top-10 left-10 text-pink-500/20 animate-bounce delay-75">💖</div>
          <div className="absolute bottom-10 right-10 text-pink-500/20 animate-pulse delay-200">
            ✨
          </div>
          <div className="absolute top-1/2 right-12 text-pink-500/10 animate-bounce delay-500">
            💕
          </div>
        </div>

        <div className="relative z-10 text-center space-y-6">
          <div className="inline-block glass px-4 py-1.5 rounded-full border border-pink-500/30 mb-2">
            <span className="text-[9px] font-black tracking-[0.4em] uppercase text-pink-500">
              V-SEC LOVE-SYNC ACTIVE
            </span>
          </div>

          <div className="w-24 h-24 rounded-full bg-pink-500/10 border border-pink-500/20 mx-auto flex items-center justify-center text-5xl animate-pulse">
            💌
          </div>

          <div className="space-y-4">
            <h2 className="text-3xl font-[900] italic tracking-tighter uppercase text-white leading-tight">
              A Special Note <br /> For <span className="text-pink-500">Vee</span>
            </h2>
            <p className="text-gray-300 text-sm italic font-medium leading-relaxed px-4">
              &ldquo;{currentMessage}&rdquo;
            </p>
          </div>

          <div className="pt-6 space-y-4">
            <button
              onClick={handleDismiss}
              className="w-full bg-gradient-to-r from-pink-600 to-pink-500 py-5 rounded-[28px] font-black uppercase tracking-[0.3em] text-xs shadow-xl shadow-pink-500/20 hover:scale-[1.02] active:scale-95 transition-all"
            >
              Receive Love
            </button>
            <p className="text-[8px] text-gray-700 font-black uppercase tracking-[0.5em]">
              INFINITY SYNC: ESTABLISHED
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoveLetterOverlay;
