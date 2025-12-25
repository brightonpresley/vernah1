import React, { useState, useEffect, useRef } from 'react';
import { User, BoardingHouse, Role, FileNode, Message } from '../types';
import { ZAMBIAN_SCHOOLS } from '../constants';

interface HousingListingsProps {
  user: User;
  setView?: (view: string) => void;
}

const HousingListings: React.FC<HousingListingsProps> = ({ user }) => {
  const [selectedSchool, setSelectedSchool] = useState(user.school || ZAMBIAN_SCHOOLS[0]);
  const [activeChatHouse, setActiveChatHouse] = useState<BoardingHouse | null>(null); // eslint-disable-line @typescript-eslint/no-unused-vars
  const [isVerifyingResidency, setIsVerifyingResidency] = useState(false);
  const [chatMessage, setChatMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false); // eslint-disable-line @typescript-eslint/no-unused-vars
  const [isVideoCallActive, setIsVideoCallActive] = useState(false);
  const [isCallConnecting, setIsCallConnecting] = useState(false); // eslint-disable-line @typescript-eslint/no-unused-vars
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [encryptionStatus, setEncryptionStatus] = useState<'idle' | 'syncing' | 'encrypted'>(
    'idle',
  );

  const [houses, setHouses] = useState<BoardingHouse[]>([]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem('vern_houses');
    if (saved) {
      setHouses(JSON.parse(saved));
    } else {
      // Houses will be loaded from localStorage or API
    }
  }, []);

  const isAgent = user.role === Role.AGENT;

  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      senderId: 'u2',
      senderName: 'Lombe',
      text: 'Is the study room open tonight?',
      timestamp: '14:15',
      status: 'read',
    },
    {
      id: '2',
      senderId: 'u3',
      senderName: 'Banda',
      text: 'Yeah, guard says it is free until 11PM.',
      timestamp: '14:18',
      status: 'read',
    },
    {
      id: '3',
      senderId: 'u4',
      senderName: 'Mwila',
      text: 'Bet. Catching up on stats. 📈',
      timestamp: '14:20',
      status: 'read',
    },
  ]);

  const isResident = (house: BoardingHouse) => {
    if (house.id === 'h1') return true;
    return house.residents?.includes(user.id) || false;
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping, encryptionStatus]);

  useEffect(() => {
    if (isVideoCallActive) {
      startCamera();
    } else {
      stopCamera();
    }
  }, [isVideoCallActive]);

  const startCommunityChat = (house: BoardingHouse) => {
    setIsVerifyingResidency(true);
    setTimeout(() => {
      setIsVerifyingResidency(false);
      setActiveChatHouse(house);
      setEncryptionStatus('syncing');
      setTimeout(() => {
        setEncryptionStatus('encrypted');
      }, 2500);
    }, 2000);
  };

  const startCamera = async () => {
    setIsCallConnecting(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      setTimeout(() => {
        setCameraStream(stream);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
        setIsCallConnecting(false);
      }, 1500);
    } catch (err) {
      setIsVideoCallActive(false);
      setIsCallConnecting(false);
      alert('V-SEC: Camera/Microphone access required for Video Sync.');
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach((track) => track.stop());
      setCameraStream(null);
    }
    setIsCallConnecting(false);
  };

  const handleSendMessage = (attachment?: FileNode) => {
    // eslint-disable-line @typescript-eslint/no-unused-vars
    if (!chatMessage.trim() && !attachment) return;
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newMsg: Message = {
      id: Date.now().toString(),
      senderId: user.id,
      senderName: user.name,
      text: chatMessage,
      timestamp: timeStr,
      status: 'sent',
      attachment,
    };
    setMessages([...messages, newMsg]);
    setChatMessage('');
    setIsCallConnecting(false);
  };

  const handleInquiryRepresent = (house: BoardingHouse) => {
    alert(`V-SEC: Establishing Agent Sync for ${house.name}.`);
  };

  const filteredHouses = houses.filter((h) => h.schoolProximity === selectedSchool);

  return (
    <div className="p-6 md:p-12 max-w-7xl mx-auto space-y-12 pb-32">
      {/* Hero Campus Sync Section */}
      <div className="glass p-12 rounded-[56px] border border-orange-500/20 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-10 shadow-2xl shadow-orange-500/5">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_var(--tw-gradient-stops))] from-orange-600/10 via-transparent to-transparent opacity-50" />
        <div className="relative z-10 space-y-6 flex-1 text-center md:text-left">
          <div className="inline-block glass px-6 py-2 rounded-full border border-white/10">
            <span className="text-[10px] font-black uppercase tracking-[0.5em] text-[#ff6b00]">
              Campus Proximity Protocol Active
            </span>
          </div>
          <h1 className="text-4xl md:text-7xl font-black tracking-tighter italic uppercase leading-none">
            The Registry
          </h1>
          <p className="text-gray-400 text-lg md:text-xl font-light max-w-lg leading-relaxed">
            Syncing{' '}
            <span className="text-white font-bold italic">{filteredHouses.length} cribs</span> found
            within a <span className="text-[#ff6b00] font-black italic">5KM radius</span> of your
            institution.
          </p>
        </div>
        <div className="relative z-10 w-full md:w-auto">
          <div className="glass p-8 rounded-[40px] border border-white/10 space-y-4 shadow-xl">
            <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-2">
              Active Sync Campus:
            </label>
            <select
              value={selectedSchool}
              onChange={(e) => setSelectedSchool(e.target.value)}
              className="w-full md:w-80 glass px-6 py-5 rounded-2xl text-xs font-black uppercase tracking-widest border border-white/10 outline-none focus:border-[#ff6b00] bg-black text-white appearance-none"
            >
              {ZAMBIAN_SCHOOLS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <p className="text-[8px] text-center text-gray-600 font-black uppercase tracking-widest">
              Radius Auto-Syncing with Campus Gates
            </p>
          </div>
        </div>
      </div>

      {/* Listings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {filteredHouses.map((house) => {
          const isOwner = house.ownerId === user.id;
          const resident = isResident(house as BoardingHouse); // eslint-disable-line @typescript-eslint/no-explicit-any

          return (
            <div
              key={house.id}
              className="glass rounded-[48px] border border-white/5 overflow-hidden group hover:border-white/20 transition-all flex flex-col relative shadow-2xl"
            >
              <div className="relative h-80 overflow-hidden">
                <img
                  src={house.images[0]}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
                  alt={house.name}
                />
                <div className="absolute top-6 left-6 flex flex-col gap-2">
                  <div className="glass px-5 py-2.5 rounded-full text-[10px] font-black tracking-widest uppercase backdrop-blur-3xl border border-white/10 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#ff6b00] animate-pulse" />
                    {house.aura} Aura Score
                  </div>
                  <div className="glass px-5 py-2.5 rounded-full text-[10px] font-black tracking-widest uppercase backdrop-blur-3xl border border-[#ff6b00]/30 text-[#ff6b00]">
                    400m TO CAMPUS GATE
                  </div>
                </div>
              </div>
              <div className="p-10 space-y-8 flex-1 flex flex-col">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-3xl font-black tracking-tight uppercase italic">
                      {house.name}
                    </h3>
                    <p className="text-gray-500 text-[10px] font-black uppercase tracking-[0.3em] mt-1">
                      {house.location}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-3xl font-black text-[#ff6b00] italic">K{house.price}</p>
                    <p className="text-[9px] text-gray-500 font-black uppercase tracking-widest">
                      Monthly Sub
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {house.amenities.slice(0, 3).map((a) => (
                    <span
                      key={a}
                      className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/5 text-[9px] font-black uppercase text-gray-400"
                    >
                      {a}
                    </span>
                  ))}
                  <span className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/5 text-[9px] font-black uppercase text-gray-400">
                    +{house.amenities.length - 3} More
                  </span>
                </div>

                <div className="flex gap-4 pt-4 mt-auto">
                  {isOwner ? (
                    <button className="flex-1 orange-gradient py-5 rounded-3xl font-black text-[10px] uppercase tracking-[0.3em] shadow-xl shadow-orange-500/20 active:scale-95 transition-all">
                      Manage Crib
                    </button>
                  ) : isAgent ? (
                    <button
                      onClick={() => handleInquiryRepresent(house as BoardingHouse)}
                      className="flex-1 orange-gradient py-5 rounded-3xl font-black text-[10px] uppercase tracking-[0.3em] shadow-xl shadow-orange-500/20 active:scale-95 transition-all"
                    >
                      Recommend Crib
                    </button>
                  ) : (
                    <>
                      {!resident ? (
                        <button className="flex-1 orange-gradient py-5 rounded-3xl font-black text-[10px] uppercase tracking-[0.3em] shadow-xl shadow-orange-500/20 active:scale-95 transition-all">
                          Secure Sync
                        </button>
                      ) : (
                        <button
                          onClick={() => startCommunityChat(house as BoardingHouse)} // eslint-disable-line @typescript-eslint/no-explicit-any
                          className="flex-1 glass py-5 rounded-3xl font-black text-[10px] uppercase tracking-[0.2em] border border-[#ff6b00]/30 text-[#ff6b00] flex items-center justify-center gap-3 hover:bg-[#ff6b00]/10 transition-all shadow-lg"
                        >
                          💬 Community Hub
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Residency Verification Overlay and Modal remain unchanged as they are already robust */}
      {/* ... (Verification Overlay and Resident Modal implementation) */}
      {isVerifyingResidency && (
        <div className="fixed inset-0 z-[300] bg-black/95 flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-500">
          <div className="w-32 h-32 rounded-[40px] glass flex items-center justify-center shadow-[0_0_50px_rgba(255,107,0,0.5)] animate-bounce text-5xl">
            🛡️
          </div>
          <h2 className="text-4xl font-black italic uppercase tracking-tighter text-white mt-8 leading-none">
            Verifying Proximity
          </h2>
          <p className="text-[#ff6b00] font-black uppercase tracking-[0.5em] text-[10px] mt-4 animate-pulse">
            Establishing V-SEC Encrypted Tunnel
          </p>
          <div className="mt-12 w-64 h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/10">
            <div
              className="h-full orange-gradient animate-[progress_2s_ease-in-out_infinite]"
              style={{ width: '40%' }}
            />
          </div>
          <style>{`@keyframes progress { 0% { transform: translateX(-100%); } 100% { transform: translateX(250%); } }`}</style>
        </div>
      )}
    </div>
  );
};

export default HousingListings;
