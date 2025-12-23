
import React, { useState } from 'react';
import { User } from '../types';

const RoommateFinder: React.FC<{ user: User }> = ({ user }) => {
  const [matchingId, setMatchingId] = useState<string | null>(null);
  const [matchSuccess, setMatchSuccess] = useState<string | null>(null);

  const roommates = [
    { id: '1', name: 'Lombe C.', habits: ['Night Owl', 'Clean'], school: 'UNZA', aura: 45 },
    { id: '2', name: 'Banda M.', habits: ['Early Bird', 'Studious'], school: 'UNZA', aura: 38 },
    { id: '3', name: 'Gift K.', habits: ['Gamer', 'Social'], school: 'CBU', aura: 52 },
  ];

  const handleMatch = (proId: string, name: string) => {
    setMatchingId(proId);
    // Simulate algorithmic pairing
    setTimeout(() => {
      setMatchingId(null);
      setMatchSuccess(name);
      setTimeout(() => setMatchSuccess(null), 3000);
    }, 2500);
  };

  return (
    <div className="p-6 md:p-12 max-w-5xl mx-auto space-y-12 pb-32">
      <div className="flex items-center justify-between">
        <h1 className="text-4xl font-black tracking-tighter uppercase italic">The Pros</h1>
        <button className="glass px-6 py-3 rounded-2xl border border-white/10 font-bold text-[10px] uppercase tracking-widest hover:bg-white/5">
          Edit Preferences
        </button>
      </div>

      <div className="space-y-6">
        {roommates.map(pro => (
          <div key={pro.id} className="glass p-8 rounded-[40px] border border-white/5 flex flex-col md:flex-row items-center gap-8 group hover:border-[#ff6b00]/30 transition-all relative overflow-hidden">
            {matchingId === pro.id && (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm z-10 flex flex-col items-center justify-center animate-in fade-in">
                <div className="w-12 h-12 rounded-full border-4 border-[#ff6b00] border-t-transparent animate-spin mb-4" />
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#ff6b00]">Analyzing Vibe Sync...</p>
              </div>
            )}
            
            <div className="w-24 h-24 rounded-full bg-white/5 shrink-0 flex items-center justify-center text-3xl border border-white/5 relative">
              👤
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-green-500 border-4 border-black animate-pulse" />
            </div>
            
            <div className="flex-1 text-center md:text-left space-y-3">
              <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
                <h3 className="text-2xl font-black italic tracking-tight">{pro.name}</h3>
                <span className="text-[9px] font-black px-3 py-1 rounded-full orange-gradient uppercase text-white inline-block">Aura: {pro.aura}</span>
              </div>
              <p className="text-gray-500 text-xs font-bold uppercase tracking-widest leading-none">{pro.school} Student</p>
              <div className="flex flex-wrap justify-center md:justify-start gap-2 pt-2">
                {pro.habits.map(h => (
                  <span key={h} className="text-[9px] font-black text-gray-400 bg-white/5 px-3 py-1.5 rounded-xl uppercase border border-white/5 tracking-wider">{h}</span>
                ))}
              </div>
            </div>

            <div className="flex gap-3 shrink-0">
              <button className="w-14 h-14 rounded-2xl glass flex items-center justify-center text-xl hover:bg-white/10 border border-white/10 transition-all active:scale-90">💬</button>
              <button 
                onClick={() => handleMatch(pro.id, pro.name)}
                className={`px-10 py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] transition-all shadow-lg ${
                  matchSuccess === pro.name ? 'bg-green-500 text-black shadow-green-500/20' : 'orange-gradient text-white shadow-orange-500/20 active:scale-95'
                }`}
              >
                {matchSuccess === pro.name ? 'Matched! ✅' : 'Lock In Match'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {matchSuccess && (
        <div className="fixed bottom-28 left-1/2 -translate-x-1/2 glass px-10 py-5 rounded-full border border-green-500/30 text-green-500 font-black uppercase text-xs tracking-widest shadow-2xl animate-bounce">
          Successfully Paired with {matchSuccess}!
        </div>
      )}
    </div>
  );
};

export default RoommateFinder;
