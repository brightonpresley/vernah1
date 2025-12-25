import React, { useState, useEffect, useRef } from 'react';
import { User, Role } from '../types';

interface DashboardLayoutProps {
  children: React.ReactNode;
  currentView: string;
  setView: (view: string) => void;
  user: User | null;
  onLogout: () => void;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
  currentView,
  setView,
  user,
  onLogout,
}) => {
  const [showNav, setShowNav] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const mainRef = useRef<HTMLElement>(null);

  if (!user) return null;

  const isAdmin = user.role === Role.ADMIN || user.role === Role.SUPER_ADMIN;

  // Handle scroll logic to hide/show navigation
  const handleScroll = () => {
    if (!mainRef.current) return;
    const currentScrollY = mainRef.current.scrollTop;

    // Threshold for hiding: Scroll down more than 10px
    if (currentScrollY > lastScrollY && currentScrollY > 10) {
      setShowNav(false);
    } else {
      setShowNav(true);
    }
    setLastScrollY(mainRef.current.scrollTop);
  };

  // Ensure nav shows up when changing views
  useEffect(() => {
    setShowNav(true);
  }, [currentView]);

  const NavItem = ({ id, label, icon }: { id: string; label: string; icon: string }) => (
    <button
      onClick={() => setView(id)}
      className={`flex flex-col items-center justify-center p-2 transition-all duration-300 ${currentView === id ? 'text-[#ff6b00] scale-110' : 'text-gray-500 hover:text-gray-300'}`}
    >
      <span className="text-xl mb-1">{icon}</span>
      <span className="hidden sm:block text-[10px] font-black uppercase tracking-tighter">
        {label}
      </span>
    </button>
  );

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      {/* Top Header */}
      <header className="glass h-20 flex items-center justify-between px-4 md:px-8 shrink-0 border-b border-white/5 z-50">
        <button
          onClick={() => setView('dashboard')}
          className="flex items-center gap-4 group hover:opacity-90 transition-all"
        >
          <div className="relative w-8 h-8 md:w-12 md:h-12 flex items-center justify-center">
            <div className="absolute inset-0 border-2 border-[#ff6b00]/10 rounded-xl group-hover:rotate-90 transition-transform duration-1000" />
            <img
              src="logo1.png"
              className="w-6 h-6 md:w-10 md:h-10 object-contain relative z-10 group-hover:scale-110 transition-transform duration-500 drop-shadow-[0_0_15px_rgba(255,107,0,0.3)]"
              alt="VERNAH Logo"
            />
            <div className="absolute inset-0 border border-[#ff6b00] rounded-xl animate-ping opacity-10" />
          </div>
          <div className="flex flex-col items-start">
            <span className="font-black text-xl tracking-tighter text-white leading-none">
              VERNAH
            </span>
            <span className="text-[8px] font-black text-[#ff6b00] tracking-[0.5em] uppercase opacity-60">
              STAY DIFFERENT.
            </span>
          </div>
        </button>

        <div className="flex items-center gap-2 md:gap-4">
          <div
            onClick={() => setView('profile')}
            className="flex items-center gap-3 glass px-4 py-2 rounded-2xl border-white/10 hover:border-[#ff6b00]/40 transition-all cursor-pointer group"
          >
            <div className="flex flex-col items-end hidden sm:flex">
              <span className="text-[10px] font-black uppercase tracking-tight leading-none mb-1 text-white group-hover:text-[#ff6b00] transition-colors">
                {user.name}
              </span>
              <div className="flex items-center gap-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-[#ff6b00] animate-pulse" />
                <span className="text-[9px] text-gray-500 font-black uppercase tracking-widest">
                  Aura: {user.aura}
                </span>
              </div>
            </div>
            <div className="w-8 h-8 md:w-10 md:h-10 rounded-full orange-gradient flex items-center justify-center text-xs md:text-xs font-black border-2 border-white/10 overflow-hidden text-white group-hover:border-[#ff6b00]/50 transition-all shadow-xl">
              {user.avatar ? (
                <img src={user.avatar} className="w-full h-full object-cover" />
              ) : (
                user.name.charAt(0)
              )}
            </div>
          </div>

          <button
            onClick={onLogout}
            className="group relative flex items-center justify-center w-8 h-8 md:w-12 md:h-12 glass rounded-2xl border border-white/10 hover:border-red-500/50 transition-all duration-500 overflow-hidden"
            title="Logout"
          >
            <span className="absolute inset-0 bg-red-500/10 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
            <span className="relative z-10 group-hover:scale-125 transition-transform duration-300 flex items-center justify-center text-xl">
              👋
            </span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main
        ref={mainRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto pb-24 md:pb-0 scroll-smooth relative"
      >
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 glass rounded-[32px] px-4 sm:px-6 md:px-8 py-3 flex items-center gap-4 sm:gap-6 md:gap-10 border border-white/10 z-[100] shadow-2xl backdrop-blur-3xl ring-1 ring-white/5 max-w-[95vw] transition-all duration-500 transform ${
          showNav
            ? 'translate-y-0 opacity-100 scale-100'
            : 'translate-y-32 opacity-0 scale-90 pointer-events-none'
        }`}
      >
        <NavItem id="dashboard" label="Me" icon="👤" />
        <NavItem id="social" label="Feed" icon="🌐" />
        <NavItem id="housing" label="Cribs" icon="🏠" />
        <NavItem id="plug" label="Plug" icon="🔌" />
        <NavItem id="dms" label="DMs" icon="💬" />
        {isAdmin && <NavItem id="admin_control" label="Control" icon="⚙️" />}
      </nav>
    </div>
  );
};

export default DashboardLayout;
