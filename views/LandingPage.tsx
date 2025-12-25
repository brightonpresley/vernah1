import React, { useState, useEffect } from 'react';

interface LandingPageProps {
  onStart: () => void;
  onEnroll: () => void;
  onEcoCash: () => void;
  onEnterEcosystem?: () => void;
  onNavigate: (view: string) => void;
}

const LandingPage: React.FC<LandingPageProps> = ({
  onStart,
  onEnroll,
  onEcoCash,
  onEnterEcosystem,
  onNavigate,
}) => {
  const [isSplashing, setIsSplashing] = useState(true);
  const [syncStatus, setSyncStatus] = useState('Initializing V-SEC...');

  useEffect(() => {
    const statusSequence = [
      'Establishing Secure Tunnel...',
      'Syncing Campus Registries...',
      'Verifying Proximity Protocols...',
      'V-SEC Love Sync Active...',
      'Ecosystem Ready.',
    ];

    let i = 0; // eslint-disable-line @typescript-eslint/no-unused-vars
    const interval = setInterval(() => {
      if (i < statusSequence.length) {
        setSyncStatus(statusSequence[i]);
        i++;
      }
    }, 500);

    const timer = setTimeout(() => setIsSplashing(false), 5000);
    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, []);

  const steps = [
    {
      id: '01',
      title: 'IDENTITY SYNC',
      desc: 'Enroll your student node. Link your university credentials for a verified registry status.',
      icon: '👤',
    },
    {
      id: '02',
      title: 'SCAN PROXIMITY',
      desc: 'Scan for cribs verified within a 5KM radius of your campus gate. High-res imagery only.',
      icon: '📡',
    },
    {
      id: '03',
      title: 'SETTLE FLOW',
      desc: 'Pay rent via EcoCash, Airtel, or MTN. Secured by V-SEC for instant owner confirmation.',
      icon: '💳',
    },
    {
      id: '04',
      title: 'LOCK IN',
      desc: 'Enter your house chat, match with pros, and plug into the campus marketplace.',
      icon: '🏘️',
    },
  ];

  return (
    <div className="min-h-screen relative bg-black selection:bg-[#ff6b00] selection:text-white overflow-x-hidden scroll-smooth">
      {/* Cinematic Splash Overlay */}
      {isSplashing && (
        <div className="fixed inset-0 z-[1000] bg-black flex flex-col items-center justify-center animate-out fade-out blur-out duration-1000 fill-mode-forwards">
          <div className="relative group">
            <div className="absolute inset-0 orange-gradient opacity-20 blur-[100px] animate-pulse rounded-full" />
            <img
              src="logo1.png"
              className="w-64 md:w-[500px] object-contain relative z-10 animate-in zoom-in duration-1000 drop-shadow-[0_0_80px_rgba(255,107,0,0.3)]"
              alt="VERNAH Logo"
            />
            <div className="mt-12 space-y-3 relative z-10">
              <div className="w-48 h-1 bg-white/5 rounded-full overflow-hidden mx-auto border border-white/5">
                <div className="h-full orange-gradient animate-[loading_2s_ease-in-out_infinite] w-1/3" />
              </div>
              <p className="text-[10px] font-black text-[#ff6b00] uppercase tracking-[0.6em] animate-pulse">
                {syncStatus}
              </p>
              {syncStatus === 'Ecosystem Ready.' && (
                <p className="text-[8px] font-bold text-pink-400 uppercase tracking-[0.4em] mt-4 animate-pulse">
                  From babe (creator of hub) to love of his life 💕
                </p>
              )}
            </div>
          </div>
          <style>{`
          @keyframes loading {
            0% { transform: translateX(-100%); }
            100% { transform: translateX(300%); }
          }
        `}</style>
        </div>
      )}
      {/* Top Header for Landing */}
      <header className="fixed top-0 left-0 w-full p-6 flex justify-between items-center z-50 backdrop-blur-md bg-black/10">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full glass shadow-[0_0_20px_rgba(255,107,0,0.2)] flex items-center justify-center overflow-hidden border border-white/5">
            <img src="logo1.png" className="w-8 h-8 object-contain" />
          </div>
          <span className="font-extrabold text-2xl tracking-tighter text-white">VERNAH</span>
        </div>

        {/* Navigation row for Info */}
        <nav className="hidden md:flex items-center gap-8 mr-12">
          <button
            onClick={() => onNavigate('about')}
            className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 hover:text-[#ff6b00] transition-colors"
          >
            About
          </button>
          <a
            href="#protocol"
            className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 hover:text-[#ff6b00] transition-colors"
          >
            Protocol
          </a>
          <button
            onClick={() => onNavigate('contact')}
            className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 hover:text-[#ff6b00] transition-colors"
          >
            Report
          </button>
        </nav>

        <div className="flex gap-2 md:gap-3">
          <button
            onClick={onStart}
            className="px-4 py-2 md:px-6 md:py-2.5 rounded-full border border-[#ff6b00] text-[#ff6b00] text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] hover:bg-[#ff6b00] hover:text-white transition-all active:scale-95"
          >
            Log In
          </button>
          <button
            onClick={onEcoCash}
            className="px-4 py-2 md:px-6 md:py-2.5 rounded-full orange-gradient text-white text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] hover:brightness-110 transition-all shadow-[0_4px_20px_rgba(255,107,0,0.3)] active:scale-95"
          >
            EcoCash
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="min-h-screen flex flex-col items-center justify-center p-6 text-center relative">
        <div className="absolute top-0 -left-20 w-96 h-96 bg-orange-600/10 blur-[120px] rounded-full animate-pulse pointer-events-none" />
        <div className="absolute bottom-0 -right-20 w-96 h-96 bg-orange-800/10 blur-[120px] rounded-full pointer-events-none" />

        <div className="max-w-4xl relative z-10 space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
          <div className="inline-block glass px-4 py-1.5 rounded-full border border-white/20 mb-4 animate-bounce">
            <span className="text-xs font-bold tracking-[0.3em] uppercase text-gradient">
              safe stays, smart choices
            </span>
          </div>

          <h1 className="text-6xl md:text-9xl font-[900] tracking-tighter leading-tight text-white uppercase italic">
            SYNC YOUR <br />
            <span className="text-gradient">CAMPUS CRIB.</span>
          </h1>

          <p className="text-gray-400 text-lg md:text-xl font-light max-w-2xl mx-auto leading-relaxed">
            The ultimate high-res ecosystem for Zambian students. Find safe boarding houses{' '}
            <span className="text-[#ff6b00] font-bold">verified by distance</span> to your campus
            gate.
          </p>

          <div className="flex flex-col md:flex-row items-center justify-center gap-4 mt-12">
            <button
              onClick={onEnterEcosystem || onStart}
              className="w-full md:w-auto orange-gradient text-white px-12 py-5 rounded-2xl font-black text-lg tracking-widest hover:scale-105 transition-transform shadow-[0_0_40px_-10px_rgba(255,107,0,0.5)]"
            >
              FIND SCHOOL
            </button>
            <button
              onClick={onEnroll}
              className="w-full md:w-auto glass px-12 py-5 rounded-2xl font-black text-lg tracking-widest hover:bg-white/5 transition-colors border border-white/10"
            >
              JOIN THE CLIQUE
            </button>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-50 animate-bounce cursor-pointer"
          onClick={() => document.getElementById('protocol')?.scrollIntoView()}
        >
          <span className="text-[10px] font-black uppercase tracking-[0.4em] text-gray-400">
            The Protocol
          </span>
          <div className="w-1 h-6 bg-gradient-to-b from-[#ff6b00] to-transparent rounded-full" />
        </div>
      </section>

      {/* How It Works Section */}
      <section id="protocol" className="min-h-screen py-32 px-6 bg-black relative">
        <div className="max-w-6xl mx-auto space-y-24">
          <div className="text-center space-y-4">
            <p className="text-[#ff6b00] text-xs font-black uppercase tracking-[0.8em]">
              Operational Flow
            </p>
            <h2 className="text-5xl md:text-7xl font-black italic tracking-tighter uppercase text-white">
              HOW VERNAH <span className="text-gradient">WORKS.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map(
              (
                step,
                idx, // eslint-disable-line @typescript-eslint/no-unused-vars
              ) => (
                <div
                  key={step.id}
                  className="glass p-10 rounded-[48px] border border-white/5 flex flex-col items-center text-center space-y-8 group hover:border-[#ff6b00]/30 transition-all hover:-translate-y-2 duration-500 relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 p-8 opacity-5 font-black text-6xl text-white group-hover:opacity-10 transition-opacity italic">
                    {step.id}
                  </div>

                  <div className="w-20 h-20 rounded-[30px] glass flex items-center justify-center text-4xl shadow-2xl group-hover:scale-110 transition-transform duration-500 border border-white/10">
                    {step.icon}
                  </div>

                  <div className="space-y-3 relative z-10">
                    <h3 className="text-xl font-black italic uppercase tracking-tighter text-[#ff6b00]">
                      {step.title}
                    </h3>
                    <p className="text-gray-400 text-sm font-medium leading-relaxed">{step.desc}</p>
                  </div>

                  <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden mt-4">
                    <div
                      className={`h-full orange-gradient w-0 group-hover:w-full transition-all duration-700 delay-100`}
                    />
                  </div>
                </div>
              ),
            )}
          </div>

          <div className="glass p-12 rounded-[56px] border border-[#ff6b00]/10 flex flex-col md:flex-row items-center justify-between gap-10">
            <div className="space-y-4 flex-1">
              <h3 className="text-3xl font-black italic uppercase tracking-tighter text-white">
                READY TO SYNC?
              </h3>
              <p className="text-gray-500 text-sm font-medium max-w-xl">
                Thousands of Zambian students are already using the V-SEC protocol to secure their
                living experience. Don&apos;t be left at the gate.
              </p>
            </div>
            <button
              onClick={onStart}
              className="w-full md:w-auto orange-gradient text-white px-12 py-5 rounded-2xl font-black text-lg tracking-widest hover:scale-105 transition-transform"
            >
              LOCK IN NOW
            </button>
          </div>
        </div>

        {/* Ambient background for this section */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] bg-orange-500/5 blur-[150px] rounded-full pointer-events-none" />
      </section>

      {/* Footer License */}
      <footer className="p-12 border-t border-white/5 bg-black flex flex-col md:flex-row justify-between items-center gap-8">
        <div className="flex flex-col items-center md:items-start gap-2">
          <div className="flex items-center gap-2">
            <img src="input_file_0.png" className="w-6 h-6 object-contain" />
            <span className="font-extrabold text-xl tracking-tighter text-white uppercase italic">
              VERNAH
            </span>
          </div>
        </div>

        <div className="flex gap-8">
          <button
            onClick={() => onNavigate('about')}
            className="text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-white"
          >
            About
          </button>
          <button
            onClick={() => onNavigate('how_to_use')}
            className="text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-white"
          >
            How to Use
          </button>
          <button
            onClick={() => onNavigate('contact')}
            className="text-[10px] font-black uppercase tracking-widest text-gray-500 hover:text-white"
          >
            Report Node
          </button>
        </div>

        <p className="text-[10px] text-gray-800 font-black uppercase tracking-widest">
          &copy; Presstech. Think Smart, Stay Safe.
        </p>
      </footer>
    </div>
  );
};

export default LandingPage;
