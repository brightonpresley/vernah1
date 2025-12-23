
import React, { useState } from 'react';
import { User } from '../types';

const SuperAdminDashboard: React.FC<{ user: User }> = ({ user }) => {
  const [activeModal, setActiveModal] = useState<'audit' | 'settings' | null>(null);

  return (
    <div className="p-6 md:p-12 max-w-7xl mx-auto space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-5xl font-black tracking-tighter italic uppercase italic">Gov Command</h1>
          <p className="text-[#ff6b00] font-black uppercase tracking-[0.3em] text-[10px] mt-2">Total System Control Node</p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => setActiveModal('settings')}
            className="glass px-8 py-4 rounded-2xl border border-white/10 font-black text-[10px] uppercase tracking-widest hover:bg-white/5 transition-all"
          >
            Global Settings
          </button>
          <button 
            onClick={() => setActiveModal('audit')}
            className="orange-gradient px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-orange-500/20 hover:scale-[1.02] active:scale-95 transition-all"
          >
            Financial Audit
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="glass p-8 rounded-3xl border border-white/5">
          <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Total Users</p>
          <p className="text-4xl font-black italic">12,402</p>
          <p className="text-[10px] text-green-500 font-black mt-3 tracking-widest">↑ 12% VELOCITY</p>
        </div>
        <div className="glass p-8 rounded-3xl border border-white/5">
          <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Platform Profit</p>
          <p className="text-4xl font-black italic text-[#ff6b00]">K89,200</p>
          <p className="text-[10px] text-gray-500 font-black mt-3 tracking-widest">2.5% AVG FEE</p>
        </div>
        <div className="glass p-8 rounded-3xl border border-white/5">
          <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Pending Houses</p>
          <p className="text-4xl font-black italic">45</p>
          <p className="text-[10px] text-orange-500 font-black mt-3 tracking-widest">AWAITING VERIFICATION</p>
        </div>
        <div className="glass p-8 rounded-3xl border border-white/5">
          <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">Active Gigs</p>
          <p className="text-4xl font-black italic">189</p>
          <p className="text-[10px] text-gray-500 font-black mt-3 tracking-widest">SYNCED AGENTS</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass rounded-[48px] border border-white/5 overflow-hidden">
          <div className="p-8 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
            <h2 className="font-black uppercase tracking-widest text-sm italic">Role Management</h2>
            <button className="text-[10px] font-black text-[#ff6b00] uppercase tracking-widest hover:underline">+ New Role</button>
          </div>
          <div className="p-8 space-y-4">
            {['SUPER_ADMIN', 'ADMIN', 'ECOCASH_MANAGER', 'OWNER', 'AGENT', 'STUDENT'].map(role => (
              <div key={role} className="flex items-center justify-between p-5 bg-white/5 rounded-2xl border border-white/5 hover:bg-white/10 transition-colors">
                <span className="text-[10px] font-black tracking-widest uppercase">{role}</span>
                <div className="flex gap-4">
                  <span className="text-[9px] text-gray-600 font-black uppercase tracking-widest">Status: active</span>
                  <button className="text-[9px] font-black text-gray-400 uppercase tracking-widest hover:text-white transition-colors">Configure</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="glass rounded-[48px] border border-white/5 overflow-hidden">
          <div className="p-8 border-b border-white/5 bg-white/[0.02]">
            <h2 className="font-black uppercase tracking-widest text-sm italic">Real-time System Logs</h2>
          </div>
          <div className="p-8 space-y-4 font-mono text-[10px] h-[400px] overflow-y-auto scrollbar-hide">
            <p className="text-green-500"><span className="opacity-30">14:20:01</span> [AUTH] Super Admin authorized transaction #8921X</p>
            <p className="text-gray-500"><span className="opacity-30">14:18:45</span> [APP] New house listing "Elite Hostel" submitted by Owner #092</p>
            <p className="text-red-500"><span className="opacity-30">14:15:22</span> [WARN] Failed login attempt detected from IP: 192.168.1.1</p>
            <p className="text-gray-500"><span className="opacity-30">14:10:05</span> [MARKET] Marketplace platform fee (5%) collected from order #4421</p>
            <p className="text-gray-500"><span className="opacity-30">14:05:33</span> [AGENT] Agent "Banda" completed Enrollment Gig #12</p>
            <p className="text-blue-400"><span className="opacity-30">13:58:12</span> [ECO] Corridor ZW-ZMW tunnel synchronization complete.</p>
            <p className="text-gray-500"><span className="opacity-30">13:50:44</span> [SYSTEM] Weekly backups scheduled and encrypted.</p>
          </div>
        </div>
      </div>

      {/* Global Settings Modal */}
      {activeModal === 'settings' && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/90 backdrop-blur-md animate-in fade-in duration-300">
          <div className="glass max-w-2xl w-full p-10 rounded-[48px] border border-white/10 space-y-8 animate-in zoom-in duration-300 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 orange-gradient" />
            <div className="flex justify-between items-center">
              <h3 className="text-3xl font-black italic tracking-tighter uppercase">Global Node Configuration</h3>
              <button onClick={() => setActiveModal(null)} className="w-10 h-10 rounded-full glass flex items-center justify-center hover:bg-white/10 transition-colors">✕</button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Platform Fee (%)</label>
                  <input type="number" defaultValue="2.5" className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-[#ff6b00] font-black italic" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Maintenance Mode</label>
                  <button className="w-full py-4 rounded-2xl border border-red-500/30 text-red-500 text-[10px] font-black uppercase tracking-widest hover:bg-red-500/10">Toggle Offline</button>
                </div>
              </div>
              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">System Email</label>
                  <input type="text" defaultValue="root@vernah.com" className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-[#ff6b00] font-mono text-xs" />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">V-SEC Protocol Level</label>
                  <select className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-[#ff6b00] font-black uppercase text-[10px] tracking-widest">
                    <option>Standard (V1)</option>
                    <option selected>Elite (V2)</option>
                    <option>Military Grade (V3)</option>
                  </select>
                </div>
              </div>
            </div>
            
            <button className="w-full orange-gradient py-6 rounded-3xl font-black uppercase tracking-[0.4em] text-sm shadow-xl shadow-orange-500/20 active:scale-95 transition-all">Propagate Changes</button>
          </div>
        </div>
      )}

      {/* Financial Audit Modal */}
      {activeModal === 'audit' && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 bg-black/90 backdrop-blur-md animate-in fade-in duration-300">
          <div className="glass max-w-5xl w-full h-[80vh] rounded-[48px] border border-white/10 flex flex-col animate-in zoom-in duration-300 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-green-500" />
            <div className="p-10 border-b border-white/5 flex items-center justify-between">
              <div>
                <h3 className="text-3xl font-black italic tracking-tighter uppercase">Platform Financial Audit</h3>
                <p className="text-[10px] font-black text-green-500 uppercase tracking-widest mt-1">Audit Log ID: #8821-X99-VERN-PAY</p>
              </div>
              <button onClick={() => setActiveModal(null)} className="w-10 h-10 rounded-full glass flex items-center justify-center hover:bg-white/10 transition-colors">✕</button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-10 space-y-8 scrollbar-hide">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="p-6 bg-white/[0.02] rounded-3xl border border-white/5">
                  <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-1">Inflow (24h)</p>
                  <p className="text-2xl font-black italic">K124,500.00</p>
                </div>
                <div className="p-6 bg-white/[0.02] rounded-3xl border border-white/5">
                  <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-1">Outflow (24h)</p>
                  <p className="text-2xl font-black italic">K98,200.00</p>
                </div>
                <div className="p-6 bg-white/[0.02] rounded-3xl border border-white/5">
                  <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest mb-1">Net Platform Growth</p>
                  <p className="text-2xl font-black italic text-green-500">+K26,300.00</p>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-xs font-black uppercase tracking-widest opacity-50">Detailed Transaction Ledger</h4>
                <div className="space-y-3">
                  {[...Array(10)].map((_, i) => (
                    <div key={i} className="flex items-center justify-between p-4 bg-white/[0.01] border border-white/5 rounded-2xl hover:bg-white/[0.03] transition-colors group">
                      <div className="flex items-center gap-4">
                        <span className="text-[10px] font-mono text-gray-600">#{1029 + i}</span>
                        <div>
                          <p className="text-xs font-bold uppercase">{i % 2 === 0 ? 'International EcoCash Inbound' : 'Runner Disbursement'}</p>
                          <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest">Ref: VN-TX-8921{i}</p>
                        </div>
                      </div>
                      <div className="text-right flex items-center gap-8">
                        <div>
                          <p className={`text-sm font-black italic ${i % 2 === 0 ? 'text-green-500' : 'text-gray-300'}`}>
                            {i % 2 === 0 ? '+' : '-'}K{(Math.random() * 2000 + 500).toFixed(2)}
                          </p>
                          <p className="text-[9px] font-black text-gray-700 uppercase">14:0{i}:22</p>
                        </div>
                        <button className="opacity-0 group-hover:opacity-100 p-2 glass rounded-lg text-[9px] font-black uppercase transition-opacity">Trace</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            <div className="p-8 bg-black/40 border-t border-white/5 flex justify-between items-center">
              <span className="text-[9px] font-black text-gray-600 uppercase tracking-[0.5em]">Encryption Mode: RSA-4096-AES</span>
              <button className="bg-white text-black px-8 py-3 rounded-full font-black text-[10px] uppercase tracking-widest shadow-xl hover:scale-105 active:scale-95 transition-all">Export PDF Audit</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SuperAdminDashboard;
