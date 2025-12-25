import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { ZAMBIAN_SCHOOLS } from '../constants';
import FileUploadZone from '../components/FileUploadZone';

const OwnerDashboard: React.FC<{ user: User }> = ({ user }) => {
  const [activeTab, setActiveTab] = useState<
    'finance' | 'residents' | 'agents' | 'alerts' | 'rules'
  >('finance');
  const [requests, setRequests] = useState<RepresentationRequest[]>([]);
  const [reports, setReports] = useState<IssueReport[]>([]);
  const [houses, setHouses] = useState<BoardingHouse[]>([]);
  const [isAddingCrib, setIsAddingCrib] = useState(false);

  const [newCribForm, setNewCribForm] = useState({
    name: '',
    price: '',
    location: '',
    school: ZAMBIAN_SCHOOLS[0],
    maxOccupancy: '1',
    amenities: '',
    rules: '',
  });

  useEffect(() => {
    // Load local storage data
    const savedReps = localStorage.getItem('vern_rep_requests');
    if (savedReps) setRequests(JSON.parse(savedReps));

    const savedReports = localStorage.getItem('vern_issue_reports');
    if (savedReports) setReports(JSON.parse(savedReports));

    const savedHouses = localStorage.getItem('vern_houses');
    if (savedHouses) {
      const allHouses: BoardingHouse[] = JSON.parse(savedHouses);
      setHouses(allHouses.filter((h) => h.ownerId === user.id));
    }
  }, [user.id, user.email]);

  const updateGlobalHouses = (updatedOwnerHouses: BoardingHouse[]) => {
    const allHouses: BoardingHouse[] = JSON.parse(localStorage.getItem('vern_houses') || '[]');
    const otherHouses = allHouses.filter((h) => h.ownerId !== user.id);
    localStorage.setItem('vern_houses', JSON.stringify([...otherHouses, ...updatedOwnerHouses]));
    setHouses(updatedOwnerHouses);
  };

  const handleAddCrib = () => {
    const newHouse: BoardingHouse = {
      id: 'h-' + Date.now(),
      name: newCribForm.name,
      ownerId: user.id,
      price: parseInt(newCribForm.price),
      location: newCribForm.location,
      schoolProximity: newCribForm.school,
      amenities: newCribForm.amenities.split(',').map((s) => s.trim()),
      rules: newCribForm.rules.split(',').map((s) => s.trim()),
      occupancy: 0,
      maxOccupancy: parseInt(newCribForm.maxOccupancy),
      aura: 5.0,
      views: 0,
      images: ['https://picsum.photos/seed/' + Date.now() + '/800/600'],
      status: 'pending',
      residents: [],
    };

    updateGlobalHouses([newHouse, ...houses]);
    setIsAddingCrib(false);
    alert('V-SEC: New Crib Node injected into registry. Awaiting Governance Audit.');
  };

  const handleRequestAction = (requestId: string, action: 'approved' | 'rejected') => {
    const updated = requests.map((r) => (r.id === requestId ? { ...r, status: action } : r));
    setRequests(updated);
    localStorage.setItem('vern_rep_requests', JSON.stringify(updated));
    alert(`V-SEC: Agent status updated to ${action}.`);
  };

  const handleResolveReport = (reportId: string) => {
    const updated = reports.map((r) =>
      r.id === reportId ? { ...r, status: 'resolved' as const } : r,
    );
    setReports(updated);
    localStorage.setItem('vern_issue_reports', JSON.stringify(updated));
  };

  const handleAddRule = (houseId: string, rule: string) => {
    if (!rule.trim()) return;
    const updated = houses.map((h) => (h.id === houseId ? { ...h, rules: [...h.rules, rule] } : h));
    updateGlobalHouses(updated);
    alert('House protocol updated.');
  };

  const handleAddStudent = (houseId: string) => {
    const studentId = prompt('Enter Student ID Node (e.g., UNZA-2024-001):');
    if (!studentId) return;

    // Check if student exists in local registry for better simulation
    const allUsers: User[] = JSON.parse(localStorage.getItem('vern_users') || '[]');
    const student = allUsers.find((u) => u.studentId === studentId || u.id === studentId);

    const updated = houses.map((h) => {
      if (h.id === houseId) {
        if (h.occupancy >= h.maxOccupancy) {
          alert('V-SEC ERROR: Maximum occupancy node threshold reached.');
          return h;
        }
        const residents = h.residents || [];
        if (residents.includes(studentId)) {
          alert('V-SEC: Student node already synced to this crib.');
          return h;
        }
        return {
          ...h,
          residents: [...residents, studentId],
          occupancy: h.occupancy + 1,
        };
      }
      return h;
    });

    updateGlobalHouses(updated);
    alert(`Student ${student?.name || studentId} synced to house ledger.`);
  };

  const handleRemoveStudent = (houseId: string, studentId: string) => {
    if (
      !window.confirm(
        `V-SEC: Sever sync with resident ${studentId}? Access credentials will be revoked.`,
      )
    )
      return;

    const updated = houses.map((h) => {
      if (h.id === houseId) {
        const residents = (h.residents || []).filter((id) => id !== studentId);
        return {
          ...h,
          residents,
          occupancy: Math.max(0, h.occupancy - 1),
        };
      }
      return h;
    });

    updateGlobalHouses(updated);
    alert('Resident node purged from house ledger.');
  };

  return (
    <div className="p-6 md:p-12 max-w-7xl mx-auto space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-5xl font-black tracking-tighter uppercase italic leading-none">
            Command Center
          </h1>
          <p className="text-gray-500 text-[10px] font-black uppercase tracking-[0.4em]">
            Ecosystem Authority: {user.name}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setIsAddingCrib(true)}
            className="px-6 py-4 rounded-[20px] text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-3 orange-gradient border border-transparent shadow-xl hover:brightness-110"
          >
            <span>🏠</span> + Add New Crib
          </button>
          {[
            { id: 'finance', label: 'Financial Hub', icon: '💰' },
            { id: 'residents', label: 'Residents', icon: '👥' },
            { id: 'agents', label: 'Agents', icon: '🤝' },
            {
              id: 'alerts',
              label: 'Alerts',
              icon: '⚠️',
              badge: reports.filter((r) => r.status === 'pending').length,
            },
            { id: 'rules', label: 'House Rules', icon: '📜' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() =>
                setActiveTab(tab.id as 'finance' | 'residents' | 'agents' | 'alerts' | 'rules')
              }
              className={`px-6 py-4 rounded-[20px] text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-3 border ${
                activeTab === tab.id
                  ? 'orange-gradient border-transparent shadow-xl'
                  : 'glass border-white/5 opacity-60 hover:opacity-100'
              }`}
            >
              <span>{tab.icon}</span>
              {tab.label}
              {tab.badge ? (
                <span className="bg-red-500 text-white w-5 h-5 rounded-full flex items-center justify-center text-[8px] animate-pulse">
                  {tab.badge}
                </span>
              ) : null}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'finance' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass p-8 rounded-[40px] border border-white/5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 blur-[60px]" />
              <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">
                Total Rent Collected
              </p>
              <p className="text-5xl font-black italic tracking-tighter">K42,500</p>
              <p className="text-[9px] text-green-500 font-black mt-4">
                ↑ 12% GROWTH VS LAST PERIOD
              </p>
            </div>
            <div className="glass p-8 rounded-[40px] border border-white/5">
              <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-1">
                V-SEC Platform Fees
              </p>
              <p className="text-5xl font-black italic tracking-tighter">K1,062</p>
              <p className="text-[9px] text-gray-500 font-black mt-4">2.5% ECOSYSTEM FLAT RATE</p>
            </div>
            <div className="glass p-8 rounded-[40px] border border-[#ff6b00]/20 bg-[#ff6b00]/5">
              <p className="text-[10px] font-black text-[#ff6b00] uppercase tracking-widest mb-1">
                Net Withdrawals
              </p>
              <p className="text-5xl font-black italic tracking-tighter">K41,438</p>
              <button className="mt-6 w-full py-4 rounded-2xl bg-[#ff6b00] text-white font-black text-[10px] uppercase tracking-widest hover:brightness-110 active:scale-95 transition-all">
                Settle to Airtel/MTN
              </button>
            </div>
          </div>

          <div className="glass rounded-[48px] border border-white/5 overflow-hidden">
            <div className="p-8 border-b border-white/5 bg-white/[0.02]">
              <h3 className="font-black uppercase tracking-widest text-sm italic">
                Live Payment Registry
              </h3>
            </div>
            <div className="divide-y divide-white/5">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className="p-6 flex items-center justify-between hover:bg-white/[0.01] transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-green-500/10 text-green-500 flex items-center justify-center text-lg">
                      💸
                    </div>
                    <div>
                      <p className="font-black text-sm uppercase">Resident #{i + 102}</p>
                      <p className="text-[9px] text-gray-500 font-black uppercase tracking-widest">
                        Rent Sync • Airtel Money • Today
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-black italic text-green-500">K1,500</p>
                    <p className="text-[8px] text-gray-700 font-black uppercase tracking-widest">
                      VERIFIED SYNC
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'residents' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
          <div className="flex justify-between items-center px-4">
            <h2 className="text-2xl font-black uppercase italic tracking-tight">
              Ecosystem Residents
            </h2>
            <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">
              Targeting: {houses.length} Active Cribs
            </p>
          </div>

          <div className="space-y-12">
            {houses.length === 0 ? (
              <div className="p-20 text-center glass rounded-[48px] border border-dashed border-white/10 opacity-30">
                <p className="text-[10px] font-black uppercase tracking-[0.4em]">
                  No houses found in your portfolio
                </p>
              </div>
            ) : (
              houses.map((house) => (
                <div key={house.id} className="space-y-6">
                  <div className="flex justify-between items-end px-4 border-b border-white/5 pb-4">
                    <div>
                      <h3 className="text-2xl font-black italic uppercase tracking-tighter">
                        {house.name}
                      </h3>
                      <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">
                        Sync Capacity: {house.occupancy}/{house.maxOccupancy} Nodes
                      </p>
                    </div>
                    <button
                      onClick={() => handleAddStudent(house.id)}
                      className="px-6 py-3 rounded-2xl glass border border-[#ff6b00]/30 text-[#ff6b00] text-[10px] font-black uppercase tracking-widest hover:bg-[#ff6b00]/5 transition-all"
                    >
                      + Add Resident
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {(house.residents || []).length > 0 ? (
                      (house.residents || []).map((studentId) => (
                        <div
                          key={studentId}
                          className="glass p-8 rounded-[40px] border border-white/5 space-y-4 hover:border-white/20 transition-all relative group"
                        >
                          <div className="absolute top-6 right-6 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => handleRemoveStudent(house.id, studentId)}
                              className="w-8 h-8 rounded-lg bg-red-500/10 text-red-500 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all"
                            >
                              ✕
                            </button>
                          </div>
                          <div className="flex justify-between items-center">
                            <div className="w-14 h-14 rounded-2xl orange-gradient flex items-center justify-center text-xl font-black shadow-lg">
                              {studentId.charAt(0)}
                            </div>
                            <div className="text-right">
                              <p className="text-xs font-black italic text-green-500 uppercase">
                                Synced
                              </p>
                              <p className="text-[8px] text-gray-500 font-black uppercase tracking-widest mt-1">
                                Tenant v.2.1
                              </p>
                            </div>
                          </div>
                          <div>
                            <h3 className="text-xl font-black italic uppercase tracking-tighter truncate pr-8">
                              {studentId}
                            </h3>
                            <p className="text-[9px] text-gray-500 font-black uppercase tracking-widest mt-1">
                              Rent Sync: K{house.price} / Month
                            </p>
                          </div>
                          <div className="flex gap-2 pt-2 border-t border-white/5">
                            <button className="flex-1 py-3 rounded-xl glass border border-white/5 text-[9px] font-black uppercase hover:bg-white/5">
                              View Profile
                            </button>
                            <button className="flex-1 py-3 rounded-xl glass border border-white/5 text-[9px] font-black uppercase hover:bg-white/5">
                              Message
                            </button>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="col-span-full py-12 text-center glass rounded-[40px] border border-dashed border-white/5 opacity-40">
                        <p className="text-[10px] font-black uppercase tracking-widest">
                          No active residents in this crib node.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'agents' && (
        <div className="space-y-6 animate-in slide-in-from-bottom-4 duration-500">
          <h2 className="text-2xl font-black uppercase italic tracking-tight">
            Agent Representation
          </h2>
          <div className="grid grid-cols-1 gap-4">
            {requests.length === 0 ? (
              <div className="p-20 text-center glass rounded-[48px] border border-dashed border-white/10 opacity-30">
                <p className="text-[10px] font-black uppercase tracking-[0.4em]">
                  No agent pings detected
                </p>
              </div>
            ) : (
              requests.map((req) => (
                <div
                  key={req.id}
                  className="glass p-8 rounded-[40px] border border-white/5 flex flex-col md:flex-row items-center justify-between gap-6 hover:border-orange-500/30 transition-all"
                >
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 rounded-2xl orange-gradient flex items-center justify-center text-2xl font-black shadow-xl">
                      A
                    </div>
                    <div>
                      <h3 className="text-2xl font-black italic uppercase tracking-tighter leading-none">
                        {req.agentName}
                      </h3>
                      <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mt-2">
                        Target House: {req.houseName}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span
                      className={`text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full ${
                        req.status === 'approved'
                          ? 'bg-green-500/10 text-green-500'
                          : req.status === 'rejected'
                            ? 'bg-red-500/10 text-red-500'
                            : 'bg-orange-500/10 text-orange-500'
                      }`}
                    >
                      {req.status}
                    </span>
                    {req.status === 'pending' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleRequestAction(req.id, 'approved')}
                          className="px-6 py-3 rounded-xl bg-green-500 text-black font-black text-[10px] uppercase hover:scale-105 active:scale-95 transition-all"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleRequestAction(req.id, 'rejected')}
                          className="px-6 py-3 rounded-xl glass border border-red-500/30 text-red-500 font-black text-[10px] uppercase hover:bg-red-500/5"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                    {req.status === 'approved' && (
                      <button
                        onClick={() => handleRequestAction(req.id, 'rejected')}
                        className="px-6 py-3 rounded-xl glass border border-red-500/30 text-red-500 font-black text-[10px] uppercase hover:bg-red-500/5"
                      >
                        Revoke Access
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {activeTab === 'rules' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
          <h2 className="text-2xl font-black uppercase italic tracking-tight">House Protocol</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {houses.map((house) => (
              <div
                key={house.id}
                className="glass p-10 rounded-[48px] border border-white/5 space-y-8"
              >
                <div>
                  <h3 className="text-3xl font-black italic uppercase tracking-tighter leading-none">
                    {house.name}
                  </h3>
                  <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mt-2">
                    Active Rules Ledger
                  </p>
                </div>
                <div className="space-y-3">
                  {house.rules.map((rule, idx) => (
                    <div
                      key={idx}
                      className="p-4 bg-white/5 rounded-2xl border border-white/5 flex justify-between items-center group"
                    >
                      <p className="text-xs font-bold text-gray-300">{rule}</p>
                      <button className="opacity-0 group-hover:opacity-100 text-red-500 text-xs font-black transition-opacity">
                        DELETE
                      </button>
                    </div>
                  ))}
                  <div className="pt-4 flex gap-3">
                    <input
                      id={`new-rule-${house.id}`}
                      placeholder="Enter new house protocol..."
                      className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-xs font-bold outline-none focus:border-[#ff6b00]"
                    />
                    <button
                      onClick={() => {
                        const input = document.getElementById(
                          `new-rule-${house.id}`,
                        ) as HTMLInputElement;
                        handleAddRule(house.id, input.value);
                        input.value = '';
                      }}
                      className="px-8 py-4 rounded-2xl orange-gradient text-white font-black text-[10px] uppercase tracking-widest shadow-lg"
                    >
                      Update
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'alerts' && (
        <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-500">
          <div className="flex justify-between items-center px-4">
            <h2 className="text-2xl font-black uppercase italic tracking-tight italic">
              Support & Reports Inbox
            </h2>
            <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">
              Ecosystem Monitoring Active
            </p>
          </div>

          <div className="space-y-4">
            {reports.length === 0 ? (
              <div className="p-32 text-center glass rounded-[48px] border border-dashed border-white/10 flex flex-col items-center opacity-30">
                <span className="text-6xl mb-6 grayscale">📭</span>
                <p className="text-[10px] font-black uppercase tracking-[0.5em]">
                  No student incidents logged
                </p>
              </div>
            ) : (
              reports.map((report) => (
                <div
                  key={report.id}
                  className={`glass p-8 rounded-[40px] border flex flex-col md:flex-row items-center justify-between gap-8 transition-all ${
                    report.status === 'resolved'
                      ? 'border-white/5 opacity-50 grayscale'
                      : report.type === 'Emergency'
                        ? 'border-red-500 bg-red-500/5 shadow-[0_0_30px_rgba(239,68,68,0.2)]'
                        : 'border-orange-500/20'
                  }`}
                >
                  <div className="flex items-center gap-6">
                    <div
                      className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-xl ${
                        report.type === 'Emergency'
                          ? 'bg-red-500 text-white animate-pulse'
                          : 'orange-gradient text-white'
                      }`}
                    >
                      {report.type === 'Emergency'
                        ? '🚨'
                        : report.type === 'Maintenance'
                          ? '🔧'
                          : '⚠️'}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <h3 className="text-xl font-black italic uppercase tracking-tighter">
                          {report.type}
                        </h3>
                        <span className="text-[8px] font-black uppercase bg-white/5 px-2 py-0.5 rounded border border-white/10">
                          {report.timestamp}
                        </span>
                      </div>
                      <p className="text-sm font-bold leading-relaxed max-w-lg">
                        {report.description}
                      </p>
                      <p className="text-[9px] text-gray-500 font-black uppercase tracking-widest mt-2">
                        Reported by: {report.studentName}
                      </p>
                    </div>
                  </div>
                  {report.status === 'pending' && (
                    <div className="flex gap-3 shrink-0">
                      <button
                        onClick={() => handleResolveReport(report.id)}
                        className="px-10 py-4 rounded-2xl bg-green-500 text-black font-black text-[10px] uppercase tracking-widest shadow-xl hover:scale-105 transition-all"
                      >
                        Resolve Node
                      </button>
                      <button className="px-10 py-4 rounded-2xl glass border border-white/10 text-[10px] font-black uppercase tracking-widest hover:bg-white/5">
                        Reply DM
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Add Crib Modal */}
      {isAddingCrib && (
        <div className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-black/95 backdrop-blur-md animate-in fade-in duration-300">
          <div className="glass max-w-2xl w-full rounded-[48px] border border-white/10 p-10 space-y-8 animate-in zoom-in duration-300 relative overflow-hidden flex flex-col max-h-[90vh]">
            <div className="absolute top-0 left-0 w-full h-1 orange-gradient" />
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-3xl font-black italic uppercase tracking-tighter">
                  Inject New Crib
                </h2>
                <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mt-1">
                  Registry Node Setup v1.0
                </p>
              </div>
              <button
                onClick={() => setIsAddingCrib(false)}
                className="w-10 h-10 rounded-full glass flex items-center justify-center hover:bg-white/10 transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-6 pr-2 scrollbar-hide">
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest ml-2">
                      Display Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. The Silver Node"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 font-bold text-sm outline-none focus:border-[#ff6b00]"
                      value={newCribForm.name}
                      onChange={(e) => setNewCribForm({ ...newCribForm, name: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest ml-2">
                      Monthly Rent (K)
                    </label>
                    <input
                      type="number"
                      placeholder="1200"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 font-bold text-sm outline-none focus:border-[#ff6b00]"
                      value={newCribForm.price}
                      onChange={(e) => setNewCribForm({ ...newCribForm, price: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest ml-2">
                    Precise Location
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Handsworth, Kitwe"
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 font-bold text-sm outline-none focus:border-[#ff6b00]"
                    value={newCribForm.location}
                    onChange={(e) => setNewCribForm({ ...newCribForm, location: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest ml-2">
                      Institution Proximity
                    </label>
                    <select
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 font-black uppercase text-[10px] tracking-widest outline-none focus:border-[#ff6b00]"
                      value={newCribForm.school}
                      onChange={(e) => setNewCribForm({ ...newCribForm, school: e.target.value })}
                    >
                      {ZAMBIAN_SCHOOLS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest ml-2">
                      Max Capacity
                    </label>
                    <input
                      type="number"
                      className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 font-bold text-sm outline-none focus:border-[#ff6b00]"
                      value={newCribForm.maxOccupancy}
                      onChange={(e) =>
                        setNewCribForm({ ...newCribForm, maxOccupancy: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest ml-2">
                    Amenities (Comma separated)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Wi-Fi, Starlink, Guard, Pool..."
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 font-bold text-sm outline-none focus:border-[#ff6b00] resize-none"
                    value={newCribForm.amenities}
                    onChange={(e) => setNewCribForm({ ...newCribForm, amenities: e.target.value })}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest ml-2">
                    House Rules (Comma separated)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="No visitors after 8PM, No smoking..."
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 font-bold text-sm outline-none focus:border-[#ff6b00] resize-none"
                    value={newCribForm.rules}
                    onChange={(e) => setNewCribForm({ ...newCribForm, rules: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[9px] font-black text-gray-500 uppercase tracking-widest ml-2">
                    Listing Asset (Image)
                  </label>
                  <FileUploadZone label="Attach Primary Listing Image" onComplete={() => {}} />
                </div>
              </div>
            </div>

            <div className="pt-4">
              <button
                onClick={handleAddCrib}
                disabled={!newCribForm.name || !newCribForm.price}
                className="w-full orange-gradient py-6 rounded-3xl font-black uppercase tracking-[0.4em] text-xs shadow-xl shadow-orange-500/20 active:scale-95 transition-all disabled:opacity-20"
              >
                Broadcast to Registry
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OwnerDashboard;
