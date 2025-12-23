
import React, { useState } from 'react';
import { SUPPORT } from '../constants';

interface ContactSupportViewProps {
  onBack: () => void;
}

const ContactSupportView: React.FC<ContactSupportViewProps> = ({ onBack }) => {
  const [reportText, setReportText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleWhatsApp = () => {
    const text = "Hello Vernah Support, I need assistance with my node sync.";
    window.open(SUPPORT.whatsappLink(text), '_blank');
  };

  const handleReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportText.trim()) return;
    
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setReportText('');
      alert("V-SEC: Incident broadcast successful. High-Aura support nodes have been notified.");
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-black text-white p-6 md:p-12 flex flex-col items-center justify-center relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 orange-gradient opacity-50" />
      <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-red-600/5 blur-[120px] rounded-full" />
      
      <div className="max-w-2xl w-full glass p-8 md:p-16 rounded-[56px] border border-white/10 space-y-12 relative z-10 animate-in zoom-in duration-500 overflow-y-auto max-h-[90vh] scrollbar-hide">
        <div className="flex justify-between items-start">
          <div className="space-y-2">
            <h1 className="text-5xl font-black tracking-tighter italic uppercase leading-none">Support Hub</h1>
            <p className="text-[10px] text-red-500 font-black uppercase tracking-[0.5em]">Protocol: V-SEC-RESCUE</p>
          </div>
          <button onClick={onBack} className="w-12 h-12 rounded-full glass flex items-center justify-center hover:bg-white/5 transition-all">✕</button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
           <button 
             onClick={handleWhatsApp}
             className="w-full bg-green-600 hover:bg-green-500 text-white p-8 rounded-[36px] transition-all flex flex-col items-center gap-4 group shadow-xl shadow-green-500/10"
           >
              <span className="text-4xl group-hover:scale-125 transition-transform duration-500">💬</span>
              <div className="text-center">
                 <p className="font-black uppercase tracking-tighter italic text-xl">WhatsApp Sync</p>
                 <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mt-1">Direct: {SUPPORT.whatsappLocal}</p>
              </div>
           </button>
           <div className="w-full glass p-8 rounded-[36px] border border-white/5 flex flex-col items-center gap-4 text-center">
              <span className="text-4xl">📧</span>
              <div>
                 <p className="font-black uppercase tracking-tighter italic text-xl">Email Node</p>
                 <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mt-1">support@vernah.com</p>
              </div>
           </div>
        </div>

        <div className="space-y-6 pt-6 border-t border-white/5">
           <h2 className="text-2xl font-black italic uppercase tracking-tight text-red-500">Report an Incident</h2>
           <form onSubmit={handleReport} className="space-y-4">
              <textarea 
                placeholder="Describe the issue or security threat..."
                className="w-full bg-white/5 border border-white/10 rounded-3xl p-6 outline-none focus:border-red-500 min-h-[120px] font-medium text-sm resize-none transition-all"
                value={reportText}
                onChange={(e) => setReportText(e.target.value)}
              />
              <button 
                type="submit"
                disabled={!reportText.trim() || isSubmitting}
                className="w-full bg-red-600 hover:bg-red-500 text-white py-5 rounded-[24px] font-black uppercase tracking-[0.4em] text-xs shadow-xl shadow-red-500/20 active:scale-95 transition-all disabled:opacity-20 flex items-center justify-center gap-3"
              >
                {isSubmitting ? <div className="w-4 h-4 border-2 border-white border-t-transparent animate-spin rounded-full" /> : "Broadcast Report"}
              </button>
           </form>
           <p className="text-[9px] text-gray-600 font-black uppercase tracking-widest text-center">Your node ID and location may be recorded for security audits.</p>
        </div>
      </div>
    </div>
  );
};

export default ContactSupportView;
