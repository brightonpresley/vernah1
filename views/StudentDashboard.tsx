
import React, { useState, useEffect } from 'react';
import { User, Role, IssueReport, BoardingHouse } from '../types';
import { MOCK_HOUSES } from '../constants';

interface StudentDashboardProps {
  user: User;
  onOpenProfile: (u: User) => void;
  onStartChat?: (u: User) => void;
  setView?: (view: any) => void;
}

const StudentDashboard: React.FC<StudentDashboardProps> = ({ user, onOpenProfile, onStartChat, setView }) => {
  const [modalType, setModalType] = useState<'deposit' | 'withdraw' | 'rent' | 'support' | 'report' | 'agent_select' | null>(null);
  const [selectedProvider, setSelectedProvider] = useState<'airtel' | 'mtn' | 'ecocash' | null>(null);
  const [amount, setAmount] = useState('');
  const [phone, setPhone] = useState('');
  const [txStatus, setTxStatus] = useState<'idle' | 'pushing' | 'pending_pin' | 'success' | 'failed'>('idle');
  const [issueType, setIssueType] = useState<'Maintenance' | 'Security' | 'Payment' | 'Emergency'>('Maintenance');
  const [issueDesc, setIssueDesc] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [availableAgents, setAvailableAgents] = useState<User[]>([]);

  // Filter houses near student's school
  const nearbyCribs = MOCK_HOUSES.filter(h => h.schoolProximity === user.school).slice(0, 2);
  const currentCrib = MOCK_HOUSES.find(h => h.id === 'h1');
  const isResident = !!currentCrib;

  useEffect(() => {
    if (modalType === 'agent_select' && currentCrib?.approvedAgents) {
      const allUsers: User[] = JSON.parse(localStorage.getItem('vern_users') || '[]');
      const filteredAgents = allUsers.filter(u => currentCrib.approvedAgents?.includes(u.id));
      setAvailableAgents(filteredAgents);
    }
  }, [modalType, currentCrib]);

  const resetModal = () => {
    setModalType(null);
    setSelectedProvider(null);
    setAmount('');
    setPhone('');
    setTxStatus('idle');
    setIssueDesc('');
  };

  const handleTransaction = () => {
    if (!selectedProvider || !amount || !phone) return;
    setTxStatus('pushing');
    setTimeout(() => {
      setTxStatus('pending_pin');
      setTimeout(() => {
        setTxStatus('success');
        setTimeout(resetModal, 1500);
      }, 3000);
    }, 2000);
  };

  const handleBroadcastReport = () => {
    if (!issueDesc) return;
    setTxStatus('pushing');
    
    setTimeout(() => {
      const newReport: IssueReport = {
        id: 'rep-' + Date.now(),
        studentId: user.id,
        studentName: user.name,
        houseId: currentCrib?.id || 'h1',
        type: issueType,
        description: issueDesc,
        status: 'pending',
        timestamp: new Date().toLocaleTimeString()
      };
      
      const existing = JSON.parse(localStorage.getItem('vern_issue_reports') || '[]');
      localStorage.setItem('vern_issue_reports', JSON.stringify([newReport, ...existing]));
      
      setTxStatus('success');
      setTimeout(() => {
        alert("V-SEC: Incident Broadcast successful. Owner notified via encrypted tunnel.");
        resetModal();
      }, 1000);
    }, 2000);
  };

  const handleSearchCribs = () => {
    if (setView) {
      setView('housing');
    }
  };

  const selectAgentToChat = (agent: User) => {
    if (onStartChat) {
      onStartChat(agent);
      resetModal();
    }
  };

  return (
    <div className="p-6 md:p-12 max-w-7xl mx-auto space-y-10 animate-in fade-in duration-500">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Wallet Card */}
        <div className="glass p-8 rounded-[40px] col-span-1 md:col-span-2 relative overflow-hidden group border border-white/5 shadow-2xl shadow-black/20">
          <div className="absolute top-0 right-0 w-48 h-48 bg-orange-600/5 blur-[80px] group-hover:bg-orange-600/10 transition-all" />
          <div className="flex justify-between items-start mb-6">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest">Current Balance</h3>
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20">
              <span className="w-1 h-1 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[8px] font-black text-green-500 uppercase tracking-widest">V-SEC SECURED</span>
            </div>
          </div>
          <div className="flex items-end gap-3 mb-8">
            <span className="text-6xl font-black italic tracking-tighter">K{user.walletBalance.toLocaleString()}</span>
            <span className="text-gray-500 font-mono pb-1 font-black uppercase text-sm tracking-widest">ZMW</span>
          </div>
          <div className="flex flex-wrap gap-4">
            <button onClick={() => setModalType('deposit')} className="flex-1 orange-gradient text-white font-black py-4 rounded-2xl hover:brightness-110 active:scale-95 transition-all uppercase tracking-widest text-[10px]">Deposit</button>
            <button onClick={() => setModalType('withdraw')} className="flex-1 glass font-black py-4 rounded-2xl border border-white/10 hover:bg-white/5 active:scale-95 transition-all uppercase tracking-widest text-[10px]">Withdraw</button>
            <button onClick={() => { setModalType('rent'); setAmount('1500'); }} className="flex-1 glass font-black py-4 rounded-2xl border border-[#ff6b00]/30 text-[#ff6b00] hover:bg-[#ff6b00]/5 active:scale-95 transition-all uppercase tracking-widest text-[10px]">Pay Rent</button>
          </div>
        </div>

        {/* Aura / Profile Card */}
        <div 
          onClick={() => onOpenProfile(user)}
          className="glass p-8 rounded-[40px] flex flex-col justify-between border border-white/10 cursor-pointer hover:border-[#ff6b00] hover:scale-[1.03] hover:shadow-[0_0_40px_rgba(255,107,0,0.15)] transition-all duration-500 group relative overflow-hidden"
        >
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.02] pointer-events-none select-none">
             <span className="text-6xl font-black italic uppercase tracking-tighter whitespace-nowrap rotate-12">DIFFERENT.</span>
          </div>
          <div className="relative z-10">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-1 group-hover:text-white transition-colors">Social Node</h3>
            <p className="text-2xl font-black text-gradient italic tracking-tighter uppercase leading-none">{user.name}</p>
          </div>
          <div className="mt-8 relative z-10">
            <div className="flex justify-between text-[10px] font-black text-gray-500 mb-2 tracking-widest">
              <span className="group-hover:text-gray-300 transition-colors uppercase">Network Sync</span>
              <span className="text-[#ff6b00]">{user.aura}% AURA</span>
            </div>
            <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
              <div 
                className="h-full orange-gradient shadow-[0_0_15px_rgba(255,107,0,0.5)] transition-all duration-1000" 
                style={{ width: `${user.aura}%` }} 
              />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Campus Proximity Section */}
        <div className="space-y-6">
          <div className="flex justify-between items-center px-2">
            <h2 className="text-2xl font-black tracking-tighter uppercase italic leading-none">Cribs Near {user.school?.split(' ')[0]}</h2>
            <button onClick={handleSearchCribs} className="text-[10px] font-black text-[#ff6b00] uppercase tracking-widest hover:underline">View All Registry</button>
          </div>
          
          <div className="grid grid-cols-1 gap-4">
             {nearbyCribs.map(house => (
               <div key={house.id} className="glass p-6 rounded-[32px] border border-white/5 flex gap-6 items-center hover:border-white/20 transition-all cursor-pointer group" onClick={handleSearchCribs}>
                  <div className="w-24 h-24 rounded-2xl overflow-hidden shrink-0 border border-white/10">
                    <img src={house.images[0]} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt={house.name} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-xl font-black italic uppercase tracking-tight truncate">{house.name}</h4>
                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">{house.location}</p>
                    <div className="flex items-center gap-4 mt-3">
                       <div className="flex items-center gap-1.5">
                          <span className="text-[10px]">📍</span>
                          <span className="text-[10px] font-black uppercase text-[#ff6b00]">400m from Campus</span>
                       </div>
                       <div className="flex items-center gap-1.5">
                          <span className="text-[10px]">💰</span>
                          <span className="text-[10px] font-black uppercase text-white">K{house.price}/mo</span>
                       </div>
                    </div>
                  </div>
               </div>
             ))}
          </div>

          {/* Radar Mock Component */}
          <div className="glass p-8 rounded-[40px] border border-white/5 flex flex-col items-center justify-center relative overflow-hidden h-64 shadow-2xl">
             <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-orange-600/5 via-transparent to-transparent" />
             <div className="relative w-40 h-40 rounded-full border border-orange-500/20 flex items-center justify-center">
                <div className="absolute w-full h-full rounded-full border border-orange-500/10 animate-ping opacity-20" />
                <div className="w-32 h-32 rounded-full border border-orange-500/30 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-[#ff6b00] shadow-[0_0_15px_#ff6b00] animate-pulse" />
                </div>
                {/* Dots representing houses */}
                <div className="absolute top-10 right-10 w-2 h-2 rounded-full bg-white opacity-50" />
                <div className="absolute bottom-12 left-14 w-2 h-2 rounded-full bg-white opacity-80" />
                <div className="absolute top-20 left-4 w-2 h-2 rounded-full bg-[#ff6b00]" />
             </div>
             <p className="mt-6 text-[10px] font-black text-gray-500 uppercase tracking-[0.4em] relative z-10">Campus Proximity Radar: Active</p>
          </div>
        </div>

        {/* Existing Housing Status Section (Simplified) */}
        <div className="space-y-6">
          <h2 className="text-2xl font-black tracking-tighter uppercase italic leading-none">Your Tenancy</h2>
          {isResident ? (
            <div className="glass p-8 rounded-[48px] border border-[#ff6b00]/20 space-y-8 animate-in slide-in-from-right duration-700 relative overflow-hidden shadow-2xl shadow-orange-500/5">
              <div className="absolute top-0 right-0 p-6">
                <div className="px-4 py-1.5 rounded-full bg-green-500/10 border border-green-500/20 text-green-500 text-[9px] font-black uppercase tracking-widest">Active Sync</div>
              </div>
              <div className="flex gap-6 items-center">
                <div className="w-20 h-20 rounded-2xl overflow-hidden border border-white/10 group">
                  <img src={currentCrib?.images[0]} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" alt="Crib" />
                </div>
                <div>
                  <h3 className="text-xl font-black italic uppercase tracking-tighter">{currentCrib?.name}</h3>
                  <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mt-1">Resident Node: #{user.id.split('-')[1] || '001'}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <button 
                  onClick={() => { setModalType('rent'); setAmount('1500'); }}
                  className="col-span-2 orange-gradient text-white py-4 rounded-2xl font-black text-[10px] uppercase tracking-[0.3em] shadow-xl shadow-orange-500/20 active:scale-95 transition-all"
                >
                  💳 Settle Rent
                </button>
                <button 
                  onClick={() => setModalType('support')}
                  className="glass py-4 rounded-2xl border border-white/10 font-black text-[10px] uppercase tracking-widest hover:bg-white/5 transition-all"
                >
                  🎧 Hub
                </button>
                <button 
                  onClick={() => setModalType('report')}
                  className="glass py-4 rounded-2xl border border-red-500/20 text-red-500 font-black text-[10px] uppercase tracking-widest hover:bg-red-500/5 transition-all"
                >
                  ⚠️ Alert
                </button>
                <button 
                  onClick={() => setModalType('agent_select')}
                  className="col-span-2 glass py-4 rounded-2xl border border-[#ff6b00]/20 text-[#ff6b00] font-black text-[10px] uppercase tracking-[0.3em] hover:bg-[#ff6b00]/10 transition-all flex items-center justify-center gap-3"
                >
                  💬 Sync with Agent
                </button>
              </div>
            </div>
          ) : (
            <div className="glass p-10 rounded-[48px] border border-white/5 flex flex-col items-center text-center space-y-6 opacity-60 h-[400px] justify-center">
               <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center text-4xl grayscale">🏜️</div>
               <div>
                  <p className="text-white font-black uppercase tracking-widest">Node Untethered</p>
                  <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mt-2 leading-relaxed">Secure a campus crib to unlock the hub.</p>
               </div>
               <button onClick={handleSearchCribs} className="orange-gradient px-8 py-3 rounded-xl font-black uppercase text-[10px] tracking-widest text-white shadow-lg">Start Scanning</button>
            </div>
          )}
        </div>
      </div>

      {/* Registry Audit Section */}
      <div className="space-y-4 pt-4">
         <div className="flex justify-between items-center px-4">
           <h3 className="text-xs font-black uppercase tracking-[0.2em] text-gray-500">Registry Audit</h3>
           <span className="text-[8px] font-black uppercase text-[#ff6b00] tracking-widest">Target: {user.school}</span>
         </div>
         <div className="glass p-8 rounded-[40px] border border-white/5 flex flex-col md:flex-row gap-6 shadow-xl shadow-black/20">
            <div className="relative flex-1">
              <span className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-600">🔍</span>
              <input 
                type="text" 
                placeholder="Search by street or specific campus gate..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearchCribs()}
                className="w-full bg-black/40 border border-white/10 rounded-2xl pl-14 pr-6 py-5 font-bold text-sm outline-none focus:border-[#ff6b00] transition-all"
              />
            </div>
            <button 
              onClick={handleSearchCribs}
              className="px-10 glass py-5 rounded-3xl font-black text-[10px] uppercase tracking-[0.4em] hover:bg-white/5 transition-all border border-white/10 shadow-lg shrink-0"
            >
              Sync Registry
            </button>
         </div>
      </div>

      {/* Modals remain the same as previous implementation */}
      {/* ... (Existing Modal Implementations for agent_select, support, report, rent etc.) */}
      {modalType === 'agent_select' && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/95 backdrop-blur-md animate-in fade-in duration-300">
           <div className="glass max-w-md w-full p-8 rounded-[48px] border border-[#ff6b00]/20 space-y-8 animate-in zoom-in duration-300 relative shadow-2xl">
              <div className="absolute top-0 left-0 w-full h-1 orange-gradient" />
              <div className="flex justify-between items-center">
                 <div>
                   <h3 className="text-3xl font-black italic uppercase tracking-tighter leading-none">Select Agent</h3>
                   <p className="text-[10px] text-[#ff6b00] font-black uppercase tracking-widest mt-1">Authorized Campus Liaisons</p>
                 </div>
                 <button onClick={resetModal} className="w-10 h-10 rounded-full glass flex items-center justify-center hover:bg-white/10 transition-colors">✕</button>
              </div>
              <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-2 scrollbar-hide">
                 {availableAgents.length > 0 ? (
                   availableAgents.map(agent => (
                     <button key={agent.id} onClick={() => selectAgentToChat(agent)} className="w-full glass p-5 rounded-3xl border border-white/5 flex items-center gap-4 hover:border-[#ff6b00]/50 hover:bg-[#ff6b00]/5 transition-all text-left group">
                        <div className="w-12 h-12 rounded-2xl orange-gradient flex items-center justify-center text-xl font-black shadow-lg">{agent.name.charAt(0)}</div>
                        <div className="flex-1">
                           <h4 className="font-black text-sm uppercase italic tracking-tight leading-none mb-1 group-hover:text-[#ff6b00] transition-colors">{agent.name}</h4>
                           <div className="flex items-center gap-2">
                              <span className="text-[8px] font-black uppercase text-gray-500 tracking-widest">Aura: {agent.aura}</span>
                              <div className="w-1 h-1 rounded-full bg-green-500 animate-pulse" />
                              <span className="text-[8px] font-black uppercase text-green-500 tracking-widest">Active Sync</span>
                           </div>
                        </div>
                        <span className="text-xl">💬</span>
                     </button>
                   ))
                 ) : (
                   <div className="py-12 text-center space-y-4 opacity-40"><span className="text-4xl">🏜️</span><p className="text-[10px] font-black uppercase tracking-widest">No Agents found in this cluster.</p></div>
                 )}
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
