
import React, { useState } from 'react';
import { ZAMBIAN_SCHOOLS } from '../constants';
import FileUploadZone from '../components/FileUploadZone';
import { FileNode, SchoolApplication } from '../types';

interface SchoolApplicationViewProps {
  onBack: () => void;
}

const SchoolApplicationView: React.FC<SchoolApplicationViewProps> = ({ onBack }) => {
  const [applicantName, setApplicantName] = useState('');
  const [selectedSchool, setSelectedSchool] = useState('');
  const [interest, setInterest] = useState('');
  const [verificationFile, setVerificationFile] = useState<FileNode | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applicantName || !selectedSchool || !interest) {
      alert("V-SEC: Please complete all required fields for institutional sync.");
      return;
    }
    
    setIsSubmitting(true);
    setTimeout(() => {
      const newApp: SchoolApplication = {
        id: 'app-' + Date.now(),
        applicantName,
        schoolName: selectedSchool,
        major: interest,
        document: verificationFile || undefined,
        status: 'pending',
        timestamp: new Date().toLocaleString()
      };

      const existingApps = JSON.parse(localStorage.getItem('vern_school_apps') || '[]');
      localStorage.setItem('vern_school_apps', JSON.stringify([newApp, ...existingApps]));

      setIsSubmitting(false);
      alert("V-SEC: School Application node synchronized. Verification team (Agents) has been pinged for fast review.");
      onBack();
    }, 2500);
  };

  const handleWhatsApp = () => {
    const text = encodeURIComponent(`Hello Vernah Team, I'm ${applicantName || 'a student'} and I'm interested in applying to ${selectedSchool || 'a university'} through the fast-track system. Please assist me with the next steps!`);
    window.open(`https://wa.me/260971234567?text=${text}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-black text-white p-6 md:p-12 flex flex-col items-center justify-center relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 orange-gradient opacity-50" />
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-orange-600/10 blur-[120px] rounded-full" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-orange-800/10 blur-[120px] rounded-full" />

      <div className="max-w-2xl w-full glass p-8 md:p-12 rounded-[48px] border border-white/10 space-y-8 relative z-10 animate-in slide-in-from-bottom duration-500 overflow-y-auto max-h-[90vh] scrollbar-hide">
        <div className="flex justify-between items-start">
          <div className="space-y-2">
             <h1 className="text-4xl font-black tracking-tighter italic uppercase leading-none">Fast Track Application</h1>
             <p className="text-[10px] text-[#ff6b00] font-black uppercase tracking-[0.4em]">Get synchronized with your institution in hours.</p>
          </div>
          <button onClick={onBack} className="w-12 h-12 rounded-full glass flex items-center justify-center hover:bg-white/5 transition-all">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
           <div className="space-y-4">
              <div className="space-y-2">
                 <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-2">Full Legal Name</label>
                 <input 
                    type="text" 
                    placeholder="Enter your name..."
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-[#ff6b00] font-bold text-sm"
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                 />
              </div>

              <div className="space-y-2">
                 <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-2">Target Institution</label>
                 <select 
                    value={selectedSchool}
                    onChange={(e) => setSelectedSchool(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-[#ff6b00] font-black uppercase text-xs tracking-widest appearance-none cursor-pointer"
                 >
                    <option value="" disabled>Select Target Node</option>
                    {ZAMBIAN_SCHOOLS.map(s => <option key={s} value={s} className="bg-black">{s}</option>)}
                 </select>
              </div>

              <div className="space-y-2">
                 <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-2">Proposed Major</label>
                 <input 
                    type="text" 
                    placeholder="e.g. Law, Medicine, Computer Science..."
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-[#ff6b00] font-bold text-sm"
                    value={interest}
                    onChange={(e) => setInterest(e.target.value)}
                 />
              </div>

              <div className="space-y-2">
                 <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-2">Supporting Documents (NRC / Result Slip)</label>
                 <FileUploadZone 
                    label="Attach Academic Node" 
                    onComplete={(file) => setVerificationFile(file)} 
                 />
              </div>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
              <button 
                type="button"
                onClick={handleWhatsApp}
                className="w-full bg-green-500 text-black py-5 rounded-3xl font-black text-[10px] uppercase tracking-[0.3em] shadow-xl shadow-green-500/10 hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <span>💬</span> Fast Track via WhatsApp
              </button>
              <button 
                type="submit"
                disabled={!selectedSchool || isSubmitting}
                className="w-full orange-gradient text-white py-5 rounded-3xl font-black text-[10px] uppercase tracking-[0.3em] shadow-xl shadow-orange-500/20 active:scale-95 transition-all disabled:opacity-20 flex items-center justify-center gap-2"
              >
                {isSubmitting ? <div className="w-4 h-4 border-2 border-white border-t-transparent animate-spin rounded-full" /> : "Commit Application"}
              </button>
           </div>
        </form>

        <div className="flex flex-col items-center gap-4 text-center opacity-40 pt-4">
           <p className="text-[9px] font-black uppercase tracking-[0.4em]">VERN-INSTITUTION-SYNC PROTOCOL v3.0</p>
           <p className="text-[8px] text-gray-500 font-medium max-w-xs leading-relaxed">By submitting, you authorize Vernah and its verified Agents to act as your liaison nodes for application verification and response acceleration.</p>
        </div>
      </div>
    </div>
  );
};

export default SchoolApplicationView;
