
import React, { useState, useEffect } from 'react';
import { User, Role, BoardingHouse, MarketplaceItem, Post } from '../types';

interface Partner {
  id: string;
  name: string;
  category: string;
  contact: string;
  syncDate: string;
  aura: number;
}

interface PartnerApplication {
  id: string;
  name: string;
  contact: string;
  category: 'food' | 'gadget' | 'books' | 'other';
  status: 'pending' | 'approved' | 'rejected';
  appliedDate: string;
}

const AdminDashboard: React.FC<{ user: User }> = ({ user }) => {
  const isSuperAdmin = user.role === Role.SUPER_ADMIN;
  const [activeView, setActiveView] = useState<'nodes' | 'cribs' | 'plugs' | 'moderation' | 'finance'>('nodes');
  const [moderationTab, setModerationTab] = useState<'posts' | 'cribs'>('posts');
  
  // Production Data States
  const [houses, setHouses] = useState<BoardingHouse[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [partners, setPartners] = useState<Partner[]>([]);
  const [partnerApps, setPartnerApps] = useState<PartnerApplication[]>([]);

  useEffect(() => {
    setUsers(JSON.parse(localStorage.getItem('vern_users') || '[]'));
    setHouses(JSON.parse(localStorage.getItem('vern_houses') || '[]'));
    setPosts(JSON.parse(localStorage.getItem('vern_posts') || '[]'));
  }, []);

  const handleRoleChange = (userId: string, newRole: Role) => {
    if (!isSuperAdmin) {
      alert("V-SEC: Access Denied. Super Admin Clearance Required.");
      return;
    }
    const updatedUsers = users.map(u => u.id === userId ? { ...u, role: newRole } : u);
    setUsers(updatedUsers);
    localStorage.setItem('vern_users', JSON.stringify(updatedUsers));
    alert(`System Node ${userId} reconfigured to role: ${newRole}`);
  };

  const handleDeleteUser = (userId: string) => {
    if (userId === 'root-001') {
      alert("CRITICAL: Root Node cannot be purged.");
      return;
    }
    if (window.confirm("CRITICAL: Permanently delete this user node and all associated data?")) {
      const updatedUsers = users.filter(u => u.id !== userId);
      setUsers(updatedUsers);
      localStorage.setItem('vern_users', JSON.stringify(updatedUsers));
    }
  };

  const handleUpdateHouseStatus = (houseId: string, status: 'active' | 'rejected' | 'flagged' | 'pending') => {
    const updated = houses.map(h => h.id === houseId ? { ...h, status } : h);
    setHouses(updated);
    localStorage.setItem('vern_houses', JSON.stringify(updated));
    alert(`Listing status updated to: ${status.toUpperCase()}`);
  };

  const handleUpdatePostStatus = (postId: string, status: 'active' | 'rejected' | 'flagged') => {
    const updated = posts.map(p => p.id === postId ? { ...p, status } : p);
    setPosts(updated);
    localStorage.setItem('vern_posts', JSON.stringify(updated));
    alert(`Post status updated to: ${status.toUpperCase()}`);
  };

  return (
    <div className="p-6 md:p-12 max-w-7xl mx-auto space-y-10 pb-32 relative">
      <div className="space-y-4">
        <div className="inline-block glass px-4 py-1.5 rounded-full border border-orange-500/20 mb-2">
          <span className="text-[10px] font-black tracking-[0.3em] uppercase text-[#ff6b00]">
            {isSuperAdmin ? 'Super Control Terminal' : 'Governance Node'}
          </span>
        </div>
        <h1 className="text-4xl md:text-6xl font-black tracking-tighter text-gradient uppercase italic leading-none">Command Center</h1>
        
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'nodes', label: 'Nodes', icon: '👤' },
            { id: 'cribs', label: 'Cribs', icon: '🏠' },
            { id: 'moderation', label: 'Moderation', icon: '⚖️' },
            { id: 'plugs', label: 'Plugs', icon: '🔌' },
            { id: 'finance', label: 'Ecosystem', icon: '📊' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveView(tab.id as any)}
              className={`px-6 py-4 rounded-[20px] text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 border border-white/5 ${
                activeView === tab.id ? 'orange-gradient shadow-lg shadow-orange-500/20 scale-105' : 'glass hover:bg-white/5 opacity-60'
              }`}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {activeView === 'nodes' && (
        <div className="space-y-6 animate-in fade-in duration-500">
          <div className="flex justify-between items-center bg-white/5 p-8 rounded-[40px] border border-white/5">
             <div className="space-y-1">
                <h2 className="text-2xl font-black italic tracking-tighter uppercase">Node Registry</h2>
                <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">Manage nodes & assign hierarchy</p>
             </div>
          </div>
          <div className="grid grid-cols-1 gap-4">
            {users.map(u => (
              <div key={u.id} className="glass p-6 rounded-[32px] border border-white/5 flex flex-col md:flex-row items-center justify-between gap-6 hover:border-orange-500/30 transition-all group">
                <div className="flex items-center gap-6">
                  <div className="w-14 h-14 rounded-2xl orange-gradient flex items-center justify-center text-xl font-black shadow-lg">
                    {u.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-black text-xl italic uppercase tracking-tight">{u.name}</h3>
                    <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">{u.email} • {u.id}</p>
                  </div>
                </div>
                <div className="flex gap-4 items-center">
                  <div className="flex flex-col items-end">
                    <span className="text-[9px] font-black text-[#ff6b00] uppercase tracking-[0.2em] mb-1">Set Authority</span>
                    <select 
                      disabled={!isSuperAdmin}
                      value={u.role}
                      onChange={(e) => handleRoleChange(u.id, e.target.value as Role)}
                      className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-[10px] font-black uppercase tracking-widest outline-none focus:border-[#ff6b00] disabled:opacity-50"
                    >
                      {Object.values(Role).map(role => (
                        <option key={role} value={role}>{role}</option>
                      ))}
                    </select>
                  </div>
                  <button onClick={() => handleDeleteUser(u.id)} className="w-10 h-10 rounded-xl bg-red-500/10 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all">🗑️</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeView === 'moderation' && (
        <div className="space-y-8 animate-in fade-in duration-500">
          <div className="flex justify-between items-center bg-white/5 p-8 rounded-[40px] border border-white/5">
            <div className="space-y-1">
              <h2 className="text-2xl font-black italic tracking-tighter uppercase">Content Moderation</h2>
              <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">Ensuring platform integrity & vibe checks</p>
            </div>
            <div className="flex gap-2">
              <button 
                onClick={() => setModerationTab('posts')}
                className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${moderationTab === 'posts' ? 'orange-gradient' : 'glass opacity-50'}`}
              >
                Posts
              </button>
              <button 
                onClick={() => setModerationTab('cribs')}
                className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${moderationTab === 'cribs' ? 'orange-gradient' : 'glass opacity-50'}`}
              >
                Cribs
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {moderationTab === 'posts' ? (
              posts.filter(p => p.status !== 'rejected').map(post => (
                <div key={post.id} className={`glass p-8 rounded-[40px] border flex flex-col md:flex-row items-center justify-between gap-8 transition-all ${post.status === 'flagged' ? 'border-red-500/30 bg-red-500/5' : 'border-white/5'}`}>
                  <div className="flex-1 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-lg font-black">{post.authorName.charAt(0)}</div>
                      <div>
                        <p className="font-black text-sm uppercase italic tracking-tight">{post.authorName}</p>
                        <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">{post.date}</p>
                      </div>
                      {post.status === 'flagged' && <span className="px-2 py-0.5 rounded bg-red-500 text-white text-[8px] font-black uppercase animate-pulse">Flagged</span>}
                      {post.status === 'pending' && <span className="px-2 py-0.5 rounded bg-orange-500 text-white text-[8px] font-black uppercase">Pending</span>}
                    </div>
                    <p className="text-sm font-medium leading-relaxed">{post.content}</p>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button onClick={() => handleUpdatePostStatus(post.id, 'active')} className="w-12 h-12 rounded-2xl bg-green-500/10 text-green-500 flex items-center justify-center border border-green-500/20 hover:bg-green-500 hover:text-white transition-all" title="Approve">✓</button>
                    <button onClick={() => handleUpdatePostStatus(post.id, 'flagged')} className="w-12 h-12 rounded-2xl bg-orange-500/10 text-orange-500 flex items-center justify-center border border-orange-500/20 hover:bg-orange-500 hover:text-white transition-all" title="Flag">🚩</button>
                    <button onClick={() => handleUpdatePostStatus(post.id, 'rejected')} className="w-12 h-12 rounded-2xl bg-red-500/10 text-red-500 flex items-center justify-center border border-red-500/20 hover:bg-red-500 hover:text-white transition-all" title="Reject">✕</button>
                  </div>
                </div>
              ))
            ) : (
              houses.map(house => (
                <div key={house.id} className={`glass p-8 rounded-[40px] border flex flex-col md:flex-row items-center justify-between gap-8 transition-all ${house.status === 'flagged' ? 'border-red-500/30 bg-red-500/5' : house.status === 'pending' ? 'border-orange-500/30' : 'border-white/5'}`}>
                  <div className="flex items-center gap-6 flex-1">
                    <div className="w-20 h-20 rounded-2xl overflow-hidden bg-gray-950 border border-white/5">
                      <img src={house.images[0]} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h3 className="font-black text-xl italic uppercase tracking-tight">{house.name}</h3>
                      <p className="text-[10px] text-gray-500 uppercase font-black tracking-widest">{house.location} • K{house.price}</p>
                      <div className="flex gap-2 mt-2">
                        <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded ${house.status === 'active' ? 'bg-green-500/20 text-green-500' : house.status === 'flagged' ? 'bg-red-500/20 text-red-500' : 'bg-orange-500/20 text-orange-500'}`}>
                          {house.status.toUpperCase()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <button onClick={() => handleUpdateHouseStatus(house.id, 'active')} className="px-6 py-3 rounded-xl bg-green-500/10 text-green-500 text-[10px] font-black uppercase border border-green-500/20 hover:bg-green-500 hover:text-white transition-all">Approve</button>
                    <button onClick={() => handleUpdateHouseStatus(house.id, 'flagged')} className="px-6 py-3 rounded-xl bg-orange-500/10 text-orange-500 text-[10px] font-black uppercase border border-orange-500/20 hover:bg-orange-500 hover:text-white transition-all">Flag</button>
                    <button onClick={() => handleUpdateHouseStatus(house.id, 'rejected')} className="px-6 py-3 rounded-xl bg-red-500/10 text-red-500 text-[10px] font-black uppercase border border-red-500/20 hover:bg-red-500 hover:text-white transition-all">Reject</button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      <div className="fixed bottom-1 right-2 text-[8px] text-gray-800 pointer-events-none uppercase tracking-[0.5em] font-black">
        GOV-CONTROL PRODUCTION SYNC ACTIVE | HASH: V-SEC-ROOT-SYNC
      </div>
    </div>
  );
};

export default AdminDashboard;
