
import React from 'react';
import { User } from '../types';

const EcoCashDashboard: React.FC<{ user: User }> = ({ user }) => {
  return (
    <div className="p-6 md:p-12 max-w-7xl mx-auto space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-black tracking-tighter text-green-500">ECOCASH FLOW</h1>
          <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">Payment Management Portal</p>
        </div>
        <div className="glass px-6 py-3 rounded-2xl border border-green-500/20">
          <span className="text-green-500 font-black">ACTIVE SESSION</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass border-l-4 border-l-green-500 p-8 rounded-3xl">
          <p className="text-xs font-bold text-gray-500 uppercase mb-2">Pending Approvals</p>
          <p className="text-4xl font-black">12</p>
        </div>
        <div className="glass border-l-4 border-l-green-500 p-8 rounded-3xl">
          <p className="text-xs font-bold text-gray-500 uppercase mb-2">Processed Today</p>
          <p className="text-4xl font-black">K24,500</p>
        </div>
        <div className="glass border-l-4 border-l-green-500 p-8 rounded-3xl">
          <p className="text-xs font-bold text-gray-500 uppercase mb-2">System Health</p>
          <p className="text-4xl font-black text-green-500">100%</p>
        </div>
      </div>

      <div className="glass rounded-[40px] border border-white/5 overflow-hidden">
        <div className="p-6 border-b border-white/5 bg-white/5">
          <h2 className="font-black uppercase tracking-widest text-sm">Incoming International Payments</h2>
        </div>
        <div className="divide-y divide-white/5">
          {[1,2,3,4].map(i => (
            <div key={i} className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-white/5 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-green-500/10 flex items-center justify-center text-green-500 text-xl font-bold">$</div>
                <div>
                  <p className="font-bold">Sender: John Smith (USA)</p>
                  <p className="text-xs text-gray-500">To: Mwila Phiri • University of Zambia</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xl font-black">$150.00</p>
                <p className="text-xs text-green-500 font-bold uppercase">→ K4,200.00 ZMW</p>
              </div>
              <div className="flex gap-2">
                <button className="px-4 py-2 rounded-xl bg-green-500 text-black font-bold text-xs uppercase">Verify</button>
                <button className="px-4 py-2 rounded-xl glass border border-white/10 text-xs font-bold uppercase">Flag</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default EcoCashDashboard;
