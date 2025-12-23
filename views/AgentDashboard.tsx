
import React, { useState, useEffect } from 'react';
import { User, RepresentationRequest, Role, SchoolApplication } from '../types';

const AgentDashboard: React.FC<{ user: User }> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<'gigs' | 'runner' | 'representations' | 'wallet' | 'admissions'>('gigs');
  const [isWithdrawing, setIsWithdrawing] = useState(false);
  const [withdrawalProvider, setWithdrawalProvider] = useState<'airtel' | 'mtn' | null>(null);
  const [currentBalance, setCurrentBalance] = useState(user.walletBalance || 3450);
  
  // New States
  const [isOnline, setIsOnline] = useState(true);
  const [isScanning, setIsScanning] = useState(false);
  const [acceptedGigs, setAcceptedGigs] = useState<string[]>([]);
  const [representations, setRepresentations] = useState<RepresentationRequest[]>([]);
  const [schoolApps, setSchoolApps] = useState<SchoolApplication[]>([]);
  const [leads, setLeads] = useState<any[]>([]);

  // Simulation of Runner Fees tracking (Calculated: K15 Base + K5 per KM)
  const [runnerGigs, setRunnerGigs] = useState([
    { id: 'r1', distance: 2.5, fee: 15 + (2.5 * 5), status: 'completed', timestamp: '2h ago' },
    { id: 'r2', distance: 5.0, fee: 15 + (5.0 * 5), status: 'completed', timestamp: '5h ago' },
    { id: 'r3', distance: 1.2, fee: 15 + (1.2 * 5), status: 'active', timestamp: 'Just Now' },
  ]);

  const completedRunnerEarnings = runnerGigs
    .filter(g => g.status === 'completed')
    .reduce((acc, curr) => acc + curr.fee, 0);

  useEffect(() => {
    const savedReps = localStorage.getItem('vern_rep_requests');
    if (savedReps) {
      const allReps: RepresentationRequest[] = JSON.parse(savedReps);
      setRepresentations(allReps.filter(r => r.agentId === user.id));
    }

    const savedLeads = localStorage.getItem('vern_recommendations');
    if (savedLeads) {
      const allLeads = JSON.parse(savedLeads);
      setLeads(allLeads.filter((l: any) => l.agentId === user.id));
    }

    const savedApps = localStorage.getItem('vern_school_apps');
    if (savedApps) {
      setSchoolApps(JSON.parse(savedApps));
    }
  }, [user.id]);

  const handleWithdraw = () => {
    if (!withdrawalProvider) {
      alert("V-SEC: Select a payout network node (Airtel/MTN).");
      return;
    }
    
    const totalWithdrawable = currentBalance + completedRunnerEarnings;
    if (totalWithdrawable <= 0) {
      alert("V-SEC: Insufficient nodes for withdrawal.");
      return;
    }

    setIsWithdrawing(true);
    setTimeout(() => {
      const amount = totalWithdrawable;
      setCurrentBalance(0);
      setRunnerGigs(prev => prev.map(g => ({ ...g, status: 'settled' }))); // Simulate settling
      setIsWithdrawing(false);
      
      const savedUser = JSON.parse(localStorage.getItem('vern_user') || '{}');
      if (savedUser.id === user.id) {
        savedUser.walletBalance = 0;
        localStorage.setItem('vern_user', JSON.stringify(savedUser));
      }

      alert(`V-SEC SUCCESS: K${amount.toLocaleString()} disbursed to ${withdrawalProvider.toUpperCase()} wallet (+260...). Funds will arrive within 2 hours.`);
      setWithdrawalProvider(null);
    }, 2500);
  };

  const toggleStatus = () => {
    setIsOnline(!isOnline);
  };

  const scanProximity = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      alert("V-SEC: Scan Complete. 2 New Runner pings detected in your radius.");
    }, 3000);
  };

  const acceptGig = (gigId: string) => {
    setAcceptedGigs(prev => [...prev, gigId]);
    alert("V-SEC: Gig Node Locked. Job Chat established. Direct payment collection authorized.");
  };

  const handleUpdateAppStatus = (appId: string, status: 'reviewing' | 'completed') => {
    const updated = schoolApps.map(a => a.id === appId ? { ...a, status } : a);
    setSchoolApps(updated);
    localStorage.setItem('vern_school_apps', JSON.stringify(updated));
    alert(`V-SEC: Application status updated to ${status.toUpperCase()}.`);
  };

  const handleDownloadDoc = (url?: string) => {
    if (!url) return;
    window.open(url, '_blank');
  };

  return (
    <div className="p-6 md:p-12 max-w-7xl mx-auto space-y-10 pb-32">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-4xl font-black tracking-tighter uppercase italic leading-none">Agent Node</h1>
          <div className="flex flex-wrap gap-2 mt-6">
            {['gigs', 'runner', 'admissions', 'representations', 'wallet'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border border-white/5 ${
                  activeTab === tab ? 'orange-gradient shadow-lg shadow-orange-500/20' : 'glass hover:bg-white/5 opacity-60'
                }`}
              >
                {tab === 'admissions' ? 'School Apps' : tab}
              </button>
            ))}
          </div>
        </div>
        <button 
          onClick={toggleStatus}
          className={`glass p-5 rounded-[24px] flex items-center gap-4 border transition-all ${isOnline ? 'border-green-500/30' : 'border-red-500/30 grayscale opacity-60'}`}
        >
          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm ${isOnline ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
            {isOnline ? '✓' : '✕'}
          </div>
          <div className="text-left">
            <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest leading-none mb-1">Status</p>
            <p className="text-xs font-black uppercase italic">{isOnline ? 'Online & Listening' : 'Deep Sleep'}</p>
          </div>
        </button>
      </div>

      {activeTab === 'gigs' && (
        <div className="space-y-6 animate-in fade-in duration-500">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-black tracking-tighter uppercase italic">Open University Gigs</h2>
            <button 
              onClick={scanProximity}
              disabled={isScanning || !isOnline}
              className={`text-[10px] font-black uppercase tracking-[0.3em] px-6 py-3 rounded-full border border-white/10 transition-all ${isScanning ? 'animate-pulse text-[#ff6b00]' : 'hover:bg-white/5'}`}
            >
              {isScanning ? 'Scanning Cluster...' : 'Sync Proximity'}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {['g1', 'g2'].map(i => (
              <div key={i} className="glass p-8 rounded-[40px] border border-white/5 space-y-6 hover:border-[#ff6b00]/30 transition-all relative overflow-hidden group">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-black text-xl leading-tight uppercase italic">{i === 'g1' ? 'Document Delivery' : 'Safety Verification'}</h3>
                    <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mt-1">Target: UNZA Admin Cluster</p>
                  </div>
                  <span className="text-[#ff6b00] font-black text-2xl italic">K150</span>
                </div>
                <div className="bg-white/5 p-5 rounded-3xl border border-white/5">
                  <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-2">Parameters</p>
                  <p className="text-xs leading-relaxed text-gray-300">
                    {i === 'g1' ? 'Pick up admission packets from Marshlands Gate and drop at UNZA Registrar.' : 'Inspect "Elite Heights" listing for fire safety compliance. Upload 4 high-res photos.'}
                  </p>
                </div>
                {acceptedGigs.includes(i) ? (
                  <div className="w-full bg-green-500/10 border border-green-500/30 py-5 rounded-[24px] flex items-center justify-center gap-2">
                    <span className="text-green-500 text-xs font-black uppercase tracking-widest italic">✓ Sync Accepted</span>
                  </div>
                ) : (
                  <button 
                    onClick={() => acceptGig(i)}
                    disabled={!isOnline}
                    className="w-full orange-gradient py-5 rounded-[24px] font-black text-xs uppercase tracking-widest hover:brightness-110 transition-all shadow-lg shadow-orange-500/10 disabled:opacity-30"
                  >
                    Accept Gig
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'admissions' && (
        <div className="space-y-6 animate-in fade-in duration-500">
          <h2 className="text-2xl font-black tracking-tighter uppercase italic">Institutional Applications</h2>
          <div className="grid grid-cols-1 gap-4">
            {schoolApps.length === 0 ? (
              <div className="glass p-16 rounded-[48px] border border-dashed border-white/10 text-center flex flex-col items-center opacity-30">
                <span className="text-5xl mb-4">🏫</span>
                <p className="text-[10px] font-black uppercase tracking-[0.4em]">No Fast-Track Applications Received</p>
              </div>
            ) : (
              schoolApps.map(app => (
                <div key={app.id} className="glass p-8 rounded-[40px] border border-white/5 flex flex-col md:flex-row items-center justify-between gap-6 hover:border-[#ff6b00]/30 transition-all">
                  <div className="flex items-center gap-6 flex-1">
                    <div className="w-16 h-16 rounded-2xl orange-gradient flex items-center justify-center text-2xl font-black shadow-lg">🎓</div>
                    <div>
                      <h3 className="text-2xl font-black italic uppercase tracking-tighter leading-none">{app.applicantName}</h3>
                      <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mt-2">{app.schoolName} • {app.major}</p>
                      <p className="text-[8px] text-gray-700 font-black uppercase tracking-[0.2em] mt-1">Submitted: {app.timestamp}</p>
                    </div>
                  </div>
                  
                  <div className="flex flex-wrap gap-2 items-center">
                    {app.document && (
                      <button 
                        onClick={() => handleDownloadDoc(app.document?.url)}
                        className="px-6 py-3 rounded-xl glass border border-white/10 text-[9px] font-black uppercase tracking-widest hover:bg-white/5"
                      >
                        📂 View Docs
                      </button>
                    )}
                    <span className={`px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest ${
                      app.status === 'completed' ? 'bg-green-500/10 text-green-500' : 'bg-orange-500/10 text-orange-500'
                    }`}>
                      {app.status}
                    </span>
                    {app.status === 'pending' && (
                      <button 
                        onClick={() => handleUpdateAppStatus(app.id, 'reviewing')}
                        className="px-6 py-3 rounded-xl orange-gradient text-[9px] font-black uppercase tracking-widest text-white shadow-lg"
                      >
                        Start Review
                      </button>
                    )}
                    {app.status === 'reviewing' && (
                      <button 
                        onClick={() => handleUpdateAppStatus(app.id, 'completed')}
                        className="px-6 py-3 rounded-xl bg-green-500 text-black text-[9px] font-black uppercase tracking-widest shadow-lg"
                      >
                        Complete Sync
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'runner' && (
        <div className="space-y-6 animate-in fade-in duration-500">
          <h2 className="text-2xl font-black tracking-tighter uppercase italic">Runner Pipeline</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {runnerGigs.filter(g => g.status !== 'settled').map(gig => (
              <div key={gig.id} className="glass p-8 rounded-[40px] border border-white/5 space-y-4 hover:border-[#ff6b00]/30 transition-all">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-2xl">🛵</div>
                    <div>
                      <p className="text-xs font-black uppercase tracking-widest leading-none mb-1">Drop #{gig.id}</p>
                      <p className="text-[9px] text-gray-500 font-black uppercase">{gig.distance} KM Radius • {gig.timestamp}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-black italic text-[#ff6b00]">K{gig.fee.toFixed(2)}</p>
                    <p className={`text-[8px] font-black uppercase tracking-widest ${gig.status === 'completed' ? 'text-green-500' : 'text-orange-500 animate-pulse'}`}>
                      {gig.status.toUpperCase()}
                    </p>
                  </div>
                </div>
                {gig.status === 'active' && (
                  <button onClick={() => setRunnerGigs(runnerGigs.map(g => g.id === gig.id ? {...g, status: 'completed'} : g))} className="w-full glass py-3 rounded-xl border border-white/10 text-[9px] font-black uppercase tracking-widest hover:bg-green-500 hover:text-black transition-all">Complete Drop</button>
                )}
              </div>
            ))}
          </div>
          <div className="glass p-12 rounded-[48px] border-dashed border-2 border-white/5 text-center flex flex-col items-center">
            <p className="text-gray-500 uppercase font-black tracking-[0.2em] text-xs">
              {isOnline ? 'Actively monitoring The Plug fulfillment nodes...' : 'Switch Online to receive Runner Gigs.'}
            </p>
            {isOnline && (
              <p className="text-[8px] text-[#ff6b00] font-black uppercase mt-4 tracking-widest">Fees: K15 Base + K5 per KM. Tracked in Wallet for withdrawal.</p>
            )}
          </div>
        </div>
      )}

      {activeTab === 'wallet' && (
        <div className="space-y-6 animate-in fade-in duration-500">
          <div className="flex justify-between items-center">
             <h2 className="text-2xl font-black tracking-tighter uppercase italic">Wallet Node</h2>
             <div className="flex items-center gap-3">
                <span className="text-[9px] font-black uppercase text-gray-500">Encrypted Flow</span>
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
             </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass p-10 rounded-[48px] border border-white/5 space-y-8 overflow-hidden relative">
              <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/5 blur-[100px]" />
              <div>
                <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Withdrawable Settlement</p>
                <p className="text-6xl font-black italic tracking-tighter">K{(currentBalance + completedRunnerEarnings).toLocaleString()}<span className="text-xl text-gray-500 ml-2">ZMW</span></p>
              </div>
              
              <div className="space-y-4">
                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-gray-600">Sync Payout Node (Disburse to Phone)</p>
                <div className="grid grid-cols-2 gap-3">
                   <button 
                    onClick={() => setWithdrawalProvider('airtel')}
                    className={`py-4 rounded-2xl border text-[10px] font-black uppercase tracking-widest transition-all ${withdrawalProvider === 'airtel' ? 'border-[#ff6b00] bg-[#ff6b00]/10 text-white' : 'glass border-white/5 opacity-60'}`}
                   >
                    Airtel Money
                   </button>
                   <button 
                    onClick={() => setWithdrawalProvider('mtn')}
                    className={`py-4 rounded-2xl border text-[10px] font-black uppercase tracking-widest transition-all ${withdrawalProvider === 'mtn' ? 'border-[#ff6b00] bg-[#ff6b00]/10 text-white' : 'glass border-white/5 opacity-60'}`}
                   >
                    MTN MoMo
                   </button>
                </div>
              </div>

              <button 
                onClick={handleWithdraw}
                disabled={!withdrawalProvider || isWithdrawing || (currentBalance + completedRunnerEarnings) <= 0}
                className={`w-full py-6 rounded-[28px] font-black text-sm uppercase tracking-[0.3em] transition-all flex items-center justify-center gap-3 ${
                  isWithdrawing || (currentBalance + completedRunnerEarnings) <= 0 ? 'bg-white/10 text-gray-500' : 'bg-white text-black hover:scale-[1.01] shadow-xl shadow-white/5'
                }`}
              >
                {isWithdrawing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-black border-t-transparent animate-spin rounded-full" />
                    AUDITING DISBURSEMENT...
                  </>
                ) : 'Disburse to Phone'}
              </button>
            </div>

            <div className="glass p-10 rounded-[48px] border border-white/5 space-y-6">
               <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest italic">Sync Analytics</h3>
               <div className="space-y-4">
                  {[
                    { label: 'Plug Runner Fees', val: `K${completedRunnerEarnings.toFixed(2)}`, color: 'text-[#ff6b00]' },
                    { label: 'Gig Base Commissions', val: 'K1,800', color: 'text-white' },
                    { label: 'Referral/Lead Rewards', val: 'K400', color: 'text-white' }
                  ].map(item => (
                    <div key={item.label} className="flex justify-between items-center p-5 bg-white/5 rounded-3xl border border-white/5 hover:border-white/10 transition-all">
                       <span className="text-[10px] font-black uppercase text-gray-400">{item.label}</span>
                       <span className={`text-sm font-black italic ${item.color}`}>{item.val}</span>
                    </div>
                  ))}
               </div>
               <div className="p-4 bg-orange-500/5 rounded-2xl border border-orange-500/10">
                  <p className="text-[8px] text-gray-400 font-black uppercase tracking-widest italic text-center leading-relaxed">
                    V-SEC Security Audit: Runner fees are tracked digitally but collected in CASH. The digital sync ensures tax compliance and system integrity.
                  </p>
               </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'representations' && (
        <div className="space-y-12 animate-in fade-in duration-500">
          <div className="space-y-6">
            <h2 className="text-2xl font-black tracking-tighter uppercase italic">Crib Portfolio Management</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {representations.length === 0 ? (
                <div className="glass p-12 rounded-[40px] border border-dashed border-white/10 text-center col-span-2 opacity-30">
                  <p className="text-[10px] font-black uppercase tracking-widest">No crib nodes attached</p>
                </div>
              ) : (
                representations.map(rep => (
                  <div key={rep.id} className="glass p-6 rounded-[32px] border border-white/5 flex flex-col gap-4 hover:border-white/20 transition-all">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="text-xl font-black italic uppercase tracking-tight leading-none mb-1">{rep.houseName}</p>
                        <p className={`text-[9px] font-black uppercase tracking-widest ${rep.status === 'approved' ? 'text-green-500' : 'text-orange-500'}`}>
                           {rep.status === 'approved' ? 'ACTIVE AGENT' : 'PENDING SYNC'}
                        </p>
                      </div>
                      <div className="w-10 h-10 rounded-xl glass flex items-center justify-center text-xl">🏠</div>
                    </div>
                    {rep.status === 'approved' && (
                      <div className="flex gap-2 pt-2 border-t border-white/5">
                        <button onClick={() => alert("Loading V-SEC Encrypted Property Docs...")} className="flex-1 py-3 rounded-xl orange-gradient text-[9px] font-black uppercase tracking-widest text-white">Docs Vault</button>
                        <button onClick={() => alert("Establishing sync with owner...")} className="flex-1 py-3 rounded-xl glass border border-white/5 text-[9px] font-black uppercase tracking-widest">Owner Comms</button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AgentDashboard;
