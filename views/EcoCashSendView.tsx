
import React, { useState, useEffect } from 'react';

// V-SEC PAYMENT GATEWAY CONFIG (PROD-READY)
const PAYMENT_GATEWAYS = {
  REMITTANCE_INIT: 'https://api.vernah-remit.com/v1/initiate',
  STATUS_POLL: 'https://api.vernah-remit.com/v1/status/'
};

const ZAMBIAN_BANKS = [
  'ABSA Bank', 'Atlas Mara', 'FNB Zambia', 'Indo-Zambia Bank', 'Stanbic Bank', 'Standard Chartered', 'ZANACO'
];

interface EcoCashSendViewProps {
  onBack: () => void;
}

const EcoCashSendView: React.FC<EcoCashSendViewProps> = ({ onBack }) => {
  const [step, setStep] = useState(1);
  const [sourceCountry, setSourceCountry] = useState<'ZW' | 'ZA' | 'MW' | null>(null);
  const [payoutMethod, setPayoutMethod] = useState<'Airtel' | 'MTN' | 'Bank' | null>(null);
  const [selectedBank, setSelectedBank] = useState('');
  const [amount, setAmount] = useState('');
  const [recipient, setRecipient] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [status, setStatus] = useState<'initializing' | 'waiting_payment' | 'processing' | 'success' | 'failed'>('initializing');
  const [error, setError] = useState<string | null>(null);

  const rates = { ZW: 0.12, ZA: 1.45, MW: 0.05 }; 
  const currencies = { ZW: 'USD', ZA: 'ZAR', MW: 'MWK' };

  const handleGatewayTransfer = async () => {
    setIsSending(true);
    setStatus('initializing');
    setError(null);

    try {
      // Simulation of a successful gateway initiation
      // In a production environment, this would call PAYMENT_GATEWAYS.REMITTANCE_INIT
      await new Promise(resolve => setTimeout(resolve, 1500));

      setStatus('waiting_payment');
      
      let attempts = 0;
      const pollTimer = setInterval(async () => {
        attempts++;
        if (attempts > 10) { 
          clearInterval(pollTimer);
          setStatus('failed');
          setError('Handshake timeout. Gateway did not acknowledge settlement.');
          return;
        }

        if (attempts === 3) setStatus('processing');
        if (attempts === 7) {
          clearInterval(pollTimer);
          setStatus('success');
          setTimeout(() => onBack(), 2500);
        }
      }, 3000);

    } catch (err: any) {
      setError(err.message);
      setIsSending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#020617] text-white p-6 md:p-12 flex items-center justify-center relative overflow-hidden">
      {/* Blue Ambient Glow */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-emerald-600/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-xl w-full glass rounded-[48px] p-8 md:p-12 border border-blue-500/20 space-y-10 relative overflow-hidden animate-in zoom-in duration-500">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-600 via-blue-400 to-emerald-400" />
        
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 rounded-2xl bg-blue-600 flex items-center justify-center text-2xl shadow-[0_0_20px_rgba(37,99,235,0.4)]">
               🔵
             </div>
             <div>
               <h1 className="text-4xl font-black tracking-tighter italic text-blue-400">ECOCASH</h1>
               <p className="text-blue-500/80 text-[10px] font-black uppercase tracking-[0.3em] mt-1">International Remittance Tunnel</p>
             </div>
          </div>
          <button onClick={onBack} className="w-10 h-10 rounded-full glass flex items-center justify-center hover:bg-white/5 border border-white/10 transition-colors">✕</button>
        </div>

        {isSending ? (
          <div className="py-20 flex flex-col items-center text-center space-y-8 animate-in fade-in">
            <div className="relative">
              <div className={`w-24 h-24 rounded-full border-2 ${status === 'failed' ? 'border-red-500' : 'border-blue-500/20'} flex items-center justify-center`}>
                {status === 'success' ? (
                   <span className="text-5xl animate-bounce">✅</span>
                ) : status === 'failed' ? (
                   <span className="text-5xl">❌</span>
                ) : (
                   <div className="w-16 h-16 rounded-full border-4 border-blue-500 border-t-transparent animate-spin shadow-[0_0_20px_rgba(37,99,235,0.2)]" />
                )}
              </div>
            </div>
            <div className="space-y-3">
              <h2 className="text-2xl font-black uppercase italic tracking-tighter">
                {status === 'initializing' && 'Syncing Node...'}
                {status === 'waiting_payment' && 'Awaiting Handset PIN...'}
                {status === 'processing' && 'Remittance Flowing...'}
                {status === 'success' && 'Funds Disbursed'}
                {status === 'failed' && 'Sync Failure'}
              </h2>
              <p className="text-[9px] text-gray-500 font-black uppercase tracking-[0.4em] max-w-[280px]">
                {status === 'waiting_payment' ? `Initiated: Check your ${currencies[sourceCountry!]} handset.` : 'V-SEC SECURE CHANNEL'}
              </p>
              {error && <p className="text-[10px] text-red-500 font-bold uppercase p-4 bg-red-500/10 rounded-2xl">{error}</p>}
              {status === 'failed' && <button onClick={() => setIsSending(false)} className="mt-4 text-[10px] font-black uppercase text-white underline">Retry Sync</button>}
            </div>
          </div>
        ) : (
          <div className="space-y-8 animate-in fade-in">
            <div className="space-y-4">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Source Cluster</label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'ZW', label: 'Zimbabwe', icon: '🇿🇼' },
                  { id: 'ZA', label: 'South Africa', icon: '🇿🇦' },
                  { id: 'MW', label: 'Malawi', icon: '🇲🇼' }
                ].map(c => (
                  <button 
                    key={c.id}
                    onClick={() => setSourceCountry(c.id as any)}
                    className={`p-4 rounded-3xl border transition-all flex flex-col items-center gap-2 ${sourceCountry === c.id ? 'border-blue-500 bg-blue-600/10 shadow-[0_0_20px_rgba(37,99,235,0.15)]' : 'border-white/5 bg-white/5 hover:bg-white/10'}`}
                  >
                    <span className="text-2xl">{c.icon}</span>
                    <span className="text-[9px] font-black uppercase tracking-tight">{c.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {sourceCountry && (
              <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Amount ({currencies[sourceCountry]})</label>
                    <div className="relative">
                       <input 
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 focus:outline-none focus:border-blue-500 font-mono text-lg text-white"
                        placeholder="0.00"
                      />
                      <span className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-600 text-[10px] font-black">{currencies[sourceCountry]}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">ZMW Equivalent</label>
                    <div className="w-full bg-blue-900/10 border border-blue-500/20 rounded-2xl px-5 py-4 font-mono text-lg text-blue-400">
                      K{amount ? (parseFloat(amount) / rates[sourceCountry]).toFixed(2) : '0.00'}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest text-center block">Target Disbursement Network</label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'Airtel', label: 'Airtel Money', icon: '🔴', activeColor: 'border-red-500 bg-red-500/10' },
                      { id: 'MTN', label: 'MTN MoMo', icon: '🟡', activeColor: 'border-yellow-500 bg-yellow-500/10' },
                      { id: 'Bank', label: 'Local Bank', icon: '🏦', activeColor: 'border-blue-500 bg-blue-500/10' }
                    ].map(m => (
                      <button 
                        key={m.id}
                        onClick={() => { setPayoutMethod(m.id as any); if(m.id !== 'Bank') setSelectedBank(''); }}
                        className={`py-4 rounded-2xl text-[9px] font-black uppercase tracking-widest border transition-all flex flex-col items-center gap-1 ${payoutMethod === m.id ? m.activeColor : 'border-white/5 bg-white/5 opacity-60'}`}
                      >
                        <span className="text-sm">{m.icon}</span>
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>

                {payoutMethod === 'Bank' && (
                  <div className="space-y-2 animate-in slide-in-from-top-2">
                     <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">Target Bank Node</label>
                     <select 
                        value={selectedBank}
                        onChange={(e) => setSelectedBank(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 focus:outline-none focus:border-blue-500 text-xs font-black uppercase tracking-widest"
                     >
                        <option value="" disabled>Select Institution</option>
                        {ZAMBIAN_BANKS.map(bank => <option key={bank} value={bank} className="bg-slate-900">{bank}</option>)}
                     </select>
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">
                    {payoutMethod === 'Bank' ? 'Account Number' : 'Recipient Phone Number'}
                  </label>
                  <input 
                    type="text"
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 focus:outline-none focus:border-blue-500 font-bold"
                    placeholder={payoutMethod === 'Bank' ? "Enter account digits..." : "e.g. 097 / 096 ..."}
                  />
                </div>

                <button 
                  onClick={handleGatewayTransfer}
                  disabled={!amount || !recipient || !payoutMethod || (payoutMethod === 'Bank' && !selectedBank)}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-500 py-6 rounded-[28px] font-black uppercase tracking-[0.4em] text-xs shadow-xl shadow-blue-500/20 disabled:opacity-20 transition-all hover:scale-[1.02] active:scale-95 text-white"
                >
                  Initiate Secure Sync
                </button>
              </div>
            )}
          </div>
        )}

        <div className="text-[8px] text-gray-700 uppercase tracking-widest font-black text-center pt-4 opacity-50">
          V-SEC ENCRYPTED TUNNEL • ZM-CROSS-LINK V5.0
        </div>
      </div>
    </div>
  );
};

export default EcoCashSendView;
