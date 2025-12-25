import React, { useState, useEffect, Suspense } from 'react';
import { Role, User } from './types';
const VerifyAccount = React.lazy(() => import('./views/VerifyAccount'));

import Login from './components/Login';
import DashboardLayout from './components/DashboardLayout';
// Lazy-load large route components to reduce initial bundle size
const StudentDashboard = React.lazy(() => import('./views/StudentDashboard'));
const OwnerDashboard = React.lazy(() => import('./views/OwnerDashboard'));
const AgentDashboard = React.lazy(() => import('./views/AgentDashboard'));
const AdminDashboard = React.lazy(() => import('./views/AdminDashboard'));
const SuperAdminDashboard = React.lazy(() => import('./views/SuperAdminDashboard')); // eslint-disable-line @typescript-eslint/no-unused-vars
const EcoCashDashboard = React.lazy(() => import('./views/EcoCashDashboard'));
const Marketplace = React.lazy(() => import('./views/Marketplace'));
const SocialFeed = React.lazy(() => import('./views/SocialFeed'));
const HousingListings = React.lazy(() => import('./views/HousingListings'));
const MessageHub = React.lazy(() => import('./views/MessageHub'));
const ProfileView = React.lazy(() => import('./views/ProfileView'));
import LandingPage from './views/LandingPage';
import EnrollmentView from './views/EnrollmentView';
import EcoCashSendView from './views/EcoCashSendView';
import OnboardingTutorial from './components/OnboardingTutorial';
import SchoolApplicationView from './views/SchoolApplicationView';
import AboutView from './views/AboutView';
import HowToUseView from './views/HowToUseView';
import ContactSupportView from './views/ContactSupportView';
import LoveLetterOverlay from './components/LoveLetterOverlay';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [view, setView] = useState<
    | 'landing'
    | 'login'
    | 'dashboard'
    | 'social'
    | 'plug'
    | 'housing'
    | 'dms'
    | 'enroll'
    | 'ecocash_send'
    | 'profile'
    | 'admin_control'
    | 'school_apply'
    | 'about'
    | 'how_to_use'
    | 'contact'
  >('landing');
  const [profileTarget, setProfileTarget] = useState<User | null>(null);
  const [chatTarget, setChatTarget] = useState<User | null>(null);
  const [showTutorial, setShowTutorial] = useState(false);
  const [isAppLoading, setIsAppLoading] = useState(true);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isGrantingAccess, setIsGrantingAccess] = useState(false);
  const [isSpecialUser, setIsSpecialUser] = useState(false);
  const [specialPhase, setSpecialPhase] = useState(1);
  const [isLoveLetterVisible, setIsLoveLetterVisible] = useState(false);

  // Production Data Initialization
  useEffect(() => {
    const initializeDatabase = () => {
      const users: User[] = JSON.parse(localStorage.getItem('vern_users') || '[]');
      const superAdminExists = users.find((u) => u.email === 'admin');
      if (!superAdminExists) {
        const superAdmin: User = {
          id: 'root-001',
          email: 'admin',
          password: 'admin1',
          studentId: 'V-ARCH-001',
          name: 'System Architect',
          role: Role.SUPER_ADMIN,
          aura: 100,
          walletBalance: 999999,
          syncs: 0,
        };
        const mockAgent1: User = {
          id: 'agent1',
          email: 'phiri@agent.com',
          name: 'Quick Agent Phiri',
          role: Role.AGENT,
          aura: 95,
          walletBalance: 1200,
          school: 'University of Zambia (UNZA)',
        };
        const mockAgent2: User = {
          id: 'agent2',
          email: 'lombe@agent.com',
          name: 'Lombe Chanda',
          role: Role.AGENT,
          aura: 88,
          walletBalance: 450,
          school: 'University of Zambia (UNZA)',
        };
        users.push(superAdmin, mockAgent1, mockAgent2);
        localStorage.setItem('vern_users', JSON.stringify(users));
      }
      if (!localStorage.getItem('vern_houses')) {
        // Houses will be created by owners through the UI
      }
      if (!localStorage.getItem('vern_posts')) {
        const initialPosts = [
          {
            id: 'p-system-1',
            authorId: 'root-001',
            authorName: 'VERNAH BOT',
            authorRole: Role.SUPER_ADMIN,
            content: 'Welcome to the production ecosystem. V-SEC Protocol is active.',
            likes: 88,
            date: 'Just now',
            status: 'active',
          },
        ];
        localStorage.setItem('vern_posts', JSON.stringify(initialPosts));
      }
    };
    initializeDatabase();
    const timer = setTimeout(() => setIsAppLoading(false), 2500);
    const savedUser = localStorage.getItem('vern_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
        setView('dashboard');
      } catch (e) {
        localStorage.removeItem('vern_user');
      }
    }
    return () => clearTimeout(timer);
  }, []);

  // Monitor navigation for special user "vernah mayakayaka"
  useEffect(() => {
    if (
      user?.name.toLowerCase().trim() === 'vernah mayakayaka' &&
      view === 'dashboard' &&
      !isGrantingAccess &&
      !isAppLoading
    ) {
      setIsLoveLetterVisible(true);
    }
  }, [view, user, isGrantingAccess, isAppLoading]);

  const triggerAccessSplash = (name: string, callback: () => void) => {
    const isSpecial = name.toLowerCase().trim() === 'vernah mayakayaka';
    setIsSpecialUser(isSpecial);
    setIsGrantingAccess(true);

    if (isSpecial) {
      setSpecialPhase(1);
      setTimeout(() => setSpecialPhase(2), 2500);
      setTimeout(() => setSpecialPhase(3), 4000);
      setTimeout(() => {
        setIsGrantingAccess(false);
        setIsSpecialUser(false);
        callback();
      }, 8000);
    } else {
      setTimeout(() => {
        setIsGrantingAccess(false);
        callback();
      }, 3000);
    }
  };

  const handleLogin = (userData: User) => {
    triggerAccessSplash(userData.name, () => {
      setUser(userData);
      localStorage.setItem('vern_user', JSON.stringify(userData));
      const tutorialSeen = localStorage.getItem('vern_tutorial_seen');
      if (!tutorialSeen && userData.role !== Role.SUPER_ADMIN) {
        setShowTutorial(true);
      }
      // If the account is not verified, redirect to verification flow
      if (!userData.verified) {
        setView('verify');
      } else {
        setView('dashboard');
      }
    });
  };

  const handleLogout = () => {
    setIsLoggingOut(true);
    setTimeout(() => {
      setUser(null);
      localStorage.removeItem('vern_user');
      setIsLoggingOut(false);
      setView('landing');
    }, 2800);
  };

  const handleUpdateUser = (updatedFields: Partial<User>) => {
    if (!user) return;
    const newUser = { ...user, ...updatedFields };
    setUser(newUser);
    localStorage.setItem('vern_user', JSON.stringify(newUser));
    const users: User[] = JSON.parse(localStorage.getItem('vern_users') || '[]');
    const updatedUsers = users.map((u) => (u.id === user.id ? newUser : u));
    localStorage.setItem('vern_users', JSON.stringify(updatedUsers));
  };

  const completeTutorial = () => {
    localStorage.setItem('vern_tutorial_seen', 'true');
    setShowTutorial(false);
  };

  const openProfile = (targetUser: User) => {
    setProfileTarget(targetUser);
    setView('profile');
  };

  const startChat = (targetUser: User) => {
    setChatTarget(targetUser);
    setView('dms');
  };

  const renderDashboardByRole = () => {
    if (!user) return null;
    switch (user.role) {
      case Role.STUDENT:
        return (
          <Suspense fallback={<div className="p-8">Loading...</div>}>
            <StudentDashboard
              user={user}
              onOpenProfile={openProfile}
              onStartChat={startChat}
              setView={setView}
            />
          </Suspense>
        );
      case Role.OWNER:
        return (
          <Suspense fallback={<div className="p-8">Loading...</div>}>
            <OwnerDashboard user={user} />
          </Suspense>
        );
      case Role.AGENT:
        return (
          <Suspense fallback={<div className="p-8">Loading...</div>}>
            <AgentDashboard user={user} />
          </Suspense>
        );
      case Role.ECOCASH_MANAGER:
        return (
          <Suspense fallback={<div className="p-8">Loading...</div>}>
            <EcoCashDashboard user={user} />
          </Suspense>
        );
      case Role.ADMIN:
      case Role.SUPER_ADMIN:
        return (
          <Suspense fallback={<div className="p-8">Loading...</div>}>
            <AdminDashboard user={user} />
          </Suspense>
        );
      default:
        return <div className="p-8">Unauthorized Role</div>;
    }
  };

  const renderView = () => {
    if (isGrantingAccess) {
      if (isSpecialUser) {
        return (
          <div className="fixed inset-0 z-[2000] bg-black flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-500">
            {specialPhase === 1 && (
              <div className="relative z-10 space-y-6 animate-in zoom-in duration-700">
                <div className="inline-block glass px-6 py-2 rounded-full border border-pink-500/30 mb-4 animate-pulse">
                  <span className="text-[10px] font-black uppercase tracking-[0.5em] text-pink-500">
                    Secret Node Detected
                  </span>
                </div>
                <h1 className="fluid-title font-black italic uppercase tracking-tighter text-white leading-tight">
                  beep boop <span className="text-pink-500">special user</span> detected.
                  <br />
                  vee, initiating awesome girlfriend protocols
                </h1>
                <div className="pt-8">
                  <div className="w-12 h-12 border-2 border-pink-500 border-t-transparent animate-spin rounded-full mx-auto" />
                </div>
              </div>
            )}
            {specialPhase === 2 && (
              <div className="absolute inset-0 bg-black animate-in fade-in duration-1000" />
            )}
            {specialPhase === 3 && (
              <div className="relative z-10 space-y-8 animate-in fade-in duration-2000">
                <div className="text-7xl animate-pulse mb-4">💖</div>
                <h1 className="text-4xl md:text-6xl font-black italic tracking-tighter text-white leading-tight">
                  to the one that makes my world <span className="text-pink-500">make sense,</span>
                  <br />
                  welcome my love
                </h1>
                <p className="text-[10px] text-gray-800 font-black uppercase tracking-[1em] mt-12 animate-pulse">
                  INFINITY SYNC: ESTABLISHED
                </p>
              </div>
            )}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-pink-600/10 via-black to-black opacity-30" />
          </div>
        );
      }
      return (
        <div className="fixed inset-0 z-[2000] bg-black flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-300">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-orange-600/20 via-black to-black opacity-60" />
          <div className="relative z-10 space-y-6">
            <div className="inline-block glass px-6 py-2 rounded-full border border-green-500/30 mb-4 animate-bounce">
              <span className="text-[10px] font-black uppercase tracking-[0.5em] text-green-500">
                Node Synchronization complete
              </span>
            </div>
            <h1 className="fluid-title font-black italic uppercase tracking-tighter text-white animate-in zoom-in slide-in-from-bottom-12 duration-700">
              VIBE CHECK <span className="text-[#ff6b00]">POSITIVE</span>
            </h1>
            <p className="text-gray-400 font-black uppercase tracking-[0.6em] text-sm animate-pulse">
              Access Granted
            </p>
            <div className="pt-12 flex justify-center">
              <div className="w-64 h-1 bg-white/5 rounded-full overflow-hidden border border-white/5">
                <div
                  className="h-full orange-gradient animate-[progress_2s_ease-in-out_infinite]"
                  style={{ width: '40%' }}
                />
              </div>
            </div>
            <p className="text-[8px] text-gray-800 font-black uppercase tracking-[0.5em] pt-4">
              V-SEC SECURITY AUDIT: CLEAR
            </p>
          </div>
          <style>{`
              @keyframes progress {
                0% { transform: translateX(-100%); }
                100% { transform: translateX(250%); }
              }
           `}</style>
        </div>
      );
    }

    if (isLoggingOut) {
      return (
        <div className="fixed inset-0 z-[1000] bg-black flex items-center justify-center overflow-hidden animate-in fade-in duration-500">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-orange-600/20 via-black to-black" />
          <div className="absolute inset-0 flex items-center justify-center opacity-[0.05] pointer-events-none select-none">
            <span className="text-[30vw] font-black italic uppercase tracking-tighter whitespace-nowrap animate-pulse">
              VERNAH
            </span>
          </div>
          <div className="relative z-10 text-center space-y-4">
            <div className="inline-block glass px-6 py-2 rounded-full border border-orange-500/30 mb-4 animate-bounce">
              <span className="text-[10px] font-black uppercase tracking-[0.5em] text-[#ff6b00]">
                Sync Disconnecting...
              </span>
            </div>
            <h1 className="fluid-title-xl font-black italic uppercase tracking-tighter text-white animate-in zoom-in slide-in-from-bottom-12 duration-700 no-wrap-hero">
              ADIÓS <br />
              <span className="text-[#ff6b00]">AMIGO.</span>
            </h1>
            <p className="text-gray-500 font-black uppercase tracking-[0.4em] text-xs pt-8 animate-pulse">
              Stay Different. See you soon.
            </p>
          </div>
        </div>
      );
    }

    if (view === 'ecocash_send')
      return <EcoCashSendView onBack={() => setView(user ? 'dashboard' : 'landing')} />;
    if (view === 'enroll')
      return (
        <EnrollmentView
          onBack={() => setView(user ? 'dashboard' : 'landing')}
          onComplete={(newUser) => handleLogin(newUser)}
        />
      );
    if (view === 'school_apply') return <SchoolApplicationView onBack={() => setView('landing')} />;
    if (view === 'about') return <AboutView onBack={() => setView('landing')} />;
    if (view === 'how_to_use') return <HowToUseView onBack={() => setView('landing')} />;
    if (view === 'contact') return <ContactSupportView onBack={() => setView('landing')} />;
    if (view === 'landing')
      return (
        <LandingPage
          onStart={() => setView('login')}
          onEnroll={() => setView('enroll')}
          onEcoCash={() => setView('ecocash_send')}
          onEnterEcosystem={() => setView('school_apply')}
          onNavigate={(target) =>
            setView(
              target as
                | 'landing'
                | 'login'
                | 'dashboard'
                | 'social'
                | 'plug'
                | 'housing'
                | 'dms'
                | 'enroll'
                | 'ecocash_send'
                | 'profile'
                | 'admin_control'
                | 'school_apply'
                | 'about'
                | 'how_to_use'
                | 'contact',
            )
          }
        />
      );
    if (view === 'login')
      return (
        <Login
          onLogin={handleLogin}
          onEnroll={() => setView('enroll')}
          onBack={() => setView('landing')}
        />
      );
    if (view === 'verify')
      return (
        <Suspense fallback={<div className="p-8">Loading verification...</div>}>
          <VerifyAccount
            user={user!}
            onVerified={() => {
              handleUpdateUser({ verified: true });
              setView('dashboard');
            }}
            onBack={() => setView('login')}
          />
        </Suspense>
      );

    return (
      <DashboardLayout
        currentView={view}
        setView={(v) => {
          setView(v);
          if (v !== 'dms') setChatTarget(null);
        }}
        user={user}
        onLogout={handleLogout}
      >
        {view === 'dashboard' && renderDashboardByRole()}
        {view === 'admin_control' && (
          <Suspense fallback={<div className="p-8">Loading...</div>}>
            <AdminDashboard user={user!} />
          </Suspense>
        )}
        {view === 'social' && (
          <Suspense fallback={<div className="p-8">Loading...</div>}>
            <SocialFeed user={user!} onOpenProfile={openProfile} />
          </Suspense>
        )}
        {view === 'plug' && (
          <Suspense fallback={<div className="p-8">Loading...</div>}>
            <Marketplace user={user!} setView={setView} />
          </Suspense>
        )}
        {view === 'housing' && (
          <Suspense fallback={<div className="p-8">Loading...</div>}>
            <HousingListings user={user!} setView={setView} />
          </Suspense>
        )}
        {view === 'dms' && (
          <Suspense fallback={<div className="p-8">Loading...</div>}>
            <MessageHub user={user!} onOpenProfile={openProfile} initialTargetUser={chatTarget} />
          </Suspense>
        )}
        {view === 'profile' && (
          <Suspense fallback={<div className="p-8">Loading...</div>}>
            <ProfileView
              user={profileTarget || user!}
              currentUser={user!}
              onBack={() => setView('dashboard')}
              onUpdateUser={handleUpdateUser}
            />
          </Suspense>
        )}
        {isLoveLetterVisible && <LoveLetterOverlay onClose={() => setIsLoveLetterVisible(false)} />}
      </DashboardLayout>
    );
  };

  return (
    <div className="min-h-screen bg-black text-white selection:bg-orange-500 selection:text-white">
      {showTutorial && <OnboardingTutorial onComplete={completeTutorial} />}
      {renderView()}
    </div>
  );
};

export default App;
