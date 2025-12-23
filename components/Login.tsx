
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Role, User } from '../types';

interface LoginProps {
  onLogin: (user: User) => void;
  onEnroll: () => void;
  onBack?: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin, onEnroll, onBack }) => {
  const [loginMethod, setLoginMethod] = useState<'credentials' | 'studentId'>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [studentId, setStudentId] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [failedTaps, setFailedTaps] = useState(0);
  
  // Runaway Button State
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [screenSize, setScreenSize] = useState({ width: window.innerWidth, height: window.innerHeight });
  const [isShaking, setIsShaking] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Validation Logic (Immediate for UI feedback)
  const validation = useMemo(() => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const isEmailOk = emailRegex.test(email);
    const hasUpper = /[A-Z]/.test(password);
    const hasNum = /[0-9]/.test(password);
    const isPasswordOk = password.length >= 8 && hasUpper && hasNum;
    const isStudentIdOk = studentId.trim().length > 5;
    
    const isValid = loginMethod === 'credentials' 
      ? (isEmailOk && isPasswordOk) 
      : isStudentIdOk;

    return {
      email: isEmailOk,
      password: isPasswordOk,
      passwordLength: password.length >= 8,
      passwordUpper: hasUpper,
      passwordNum: hasNum,
      studentId: isStudentIdOk,
      isValid
    };
  }, [email, password, studentId, loginMethod]);

  // Handle Resize
  useEffect(() => {
    const handleResize = () => setScreenSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Avoidance Algorithm
  const calculateAvoidancePosition = (
    cursorX: number,
    cursorY: number,
    btnCenterX: number,
    btnCenterY: number
  ): { newX: number; newY: number } => {
    const dx = cursorX - btnCenterX;
    const dy = cursorY - btnCenterY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    if (distance < 50) {
      // Calculate opposite direction vector
      const avoidX = position.x - (dx / distance) * 150;
      const avoidY = position.y - (dy / distance) * 150;
      
      // Clamp to viewport boundaries (relative to original center)
      // We want to keep the global position within [20, screenWidth-100]
      // Global button position is approximately screenCenter + position.x
      const globalBtnX = (screenSize.width / 2) + avoidX;
      const globalBtnY = (screenSize.height / 2) + avoidY;

      let clampedX = avoidX;
      let clampedY = avoidY;

      if (globalBtnX < 100) clampedX = avoidX + 200;
      if (globalBtnX > screenSize.width - 100) clampedX = avoidX - 200;
      if (globalBtnY < 100) clampedY = avoidY + 200;
      if (globalBtnY > screenSize.height - 100) clampedY = avoidY - 200;

      // Max absolute movement of 300px from center
      return {
        newX: Math.max(-300, Math.min(300, clampedX)),
        newY: Math.max(-300, Math.min(300, clampedY))
      };
    }
    return position;
  };

  // Track Mouse Movement for Avoidance
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      // Requirements: Invalid state, not submitting, not success, not mobile
      if (validation.isValid || isLoading || isSuccess || window.innerWidth < 768) return;

      const btn = buttonRef.current;
      if (!btn) return;

      const rect = btn.getBoundingClientRect();
      const btnCenterX = rect.left + rect.width / 2;
      const btnCenterY = rect.top + rect.height / 2;

      const distance = Math.hypot(e.clientX - btnCenterX, e.clientY - btnCenterY);

      if (distance < 50) {
        const newPos = calculateAvoidancePosition(e.clientX, e.clientY, btnCenterX, btnCenterY);
        setPosition(newPos);
      }
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [validation.isValid, isLoading, isSuccess, position, screenSize]);

  // Keyboard shortcut: Ctrl+Enter
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'Enter' && validation.isValid) {
        handleInitialSubmit(new Event('submit') as any);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [validation.isValid]);

  // Reset position when valid
  useEffect(() => {
    if (validation.isValid) {
      setPosition({ x: 0, y: 0 });
    }
  }, [validation.isValid]);

  const handleInitialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validation.isValid) {
      if (window.innerWidth < 768) {
        setIsShaking(true);
        setTimeout(() => setIsShaking(false), 500);
        setFailedTaps(prev => prev + 1);
      }
      return;
    }
    
    setError(null);
    setIsLoading(true);

    setTimeout(() => {
      const users: User[] = JSON.parse(localStorage.getItem('vern_users') || '[]');
      let account: User | undefined;

      if (loginMethod === 'credentials') {
        account = users.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (!account || account.password !== password) {
          setError("CREDENTIALS MISMATCH: Registry node not found.");
          setIsLoading(false);
          setFailedAttempts(prev => prev + 1);
          setPosition({ x: 0, y: 0 }); 
        } else {
          setIsLoading(false);
          setIsSuccess(true);
          setTimeout(() => onLogin(account!), 1000);
        }
      } else {
        account = users.find(u => u.studentId === studentId);
        if (!account) {
          setError("ID NODE NOT FOUND: Access denied.");
          setIsLoading(false);
          setFailedAttempts(prev => prev + 1);
          setPosition({ x: 0, y: 0 });
        } else {
          setIsLoading(false);
          setIsSuccess(true);
          setTimeout(() => onLogin(account!), 1000);
        }
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-black relative overflow-hidden selection:bg-[#ff6b00] selection:text-white">
      {/* Background Ambience */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-[#ff6b0010] via-transparent to-transparent opacity-40" />
      
      <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-center z-50">
        <div className="flex items-center gap-3">
          <img src="input_file_0.png" className="w-10 h-10 object-contain drop-shadow-[0_0_15px_rgba(255,107,0,0.3)]" alt="Logo" />
          <span className="font-extrabold text-xl tracking-tighter text-white uppercase">VERNAH</span>
        </div>
        {onBack && (
          <button 
            onClick={onBack}
            className="glass px-5 py-2 rounded-full border border-white/10 text-[10px] font-black uppercase tracking-widest hover:bg-white/5 transition-all"
          >
            ← Return to Base
          </button>
        )}
      </div>

      <div className="max-w-md w-full glass p-8 rounded-[48px] space-y-10 animate-in fade-in zoom-in duration-500 mt-12 relative border border-white/5">
        <div className="text-center flex flex-col items-center">
          <div className="relative group mb-4">
            <div className="absolute inset-0 bg-[#ff6b0020] blur-2xl rounded-full group-hover:bg-[#ff6b0040] transition-all duration-1000" />
            <img src="input_file_0.png" className="w-20 h-20 object-contain relative z-10 animate-in slide-in-from-top duration-700" alt="Logo" />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tighter text-white mb-2 italic">VERNAH</h1>
          <p className="text-gray-500 text-[9px] tracking-[0.4em] font-black uppercase">Institutional Access Protocol</p>
        </div>

        <div className="space-y-6">
          <div className="flex gap-2 p-1.5 bg-white/5 rounded-3xl border border-white/5">
            <button 
              onClick={() => setLoginMethod('credentials')}
              className={`flex-1 py-3 rounded-2xl text-[9px] font-black uppercase tracking-widest transition-all duration-500 ${loginMethod === 'credentials' ? 'orange-gradient text-white shadow-lg' : 'text-gray-500'}`}
            >
              Credentials
            </button>
            <button 
              onClick={() => setLoginMethod('studentId')}
              className={`flex-1 py-3 rounded-2xl text-[9px] font-black uppercase tracking-widest transition-all duration-500 ${loginMethod === 'studentId' ? 'orange-gradient text-white shadow-lg' : 'text-gray-500'}`}
            >
              Student ID
            </button>
          </div>

          <form onSubmit={handleInitialSubmit} className="space-y-6">
            {loginMethod === 'credentials' ? (
              <>
                <div className="space-y-2">
                  <label className="block text-[9px] font-black text-gray-500 uppercase tracking-widest ml-1">Registry Email</label>
                  <input 
                    type="email" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`w-full bg-white/[0.03] border rounded-2xl px-6 py-4 focus:outline-none focus:border-[#ff6b00] transition-all text-sm font-bold text-white placeholder:text-gray-700 ${!validation.email && email.length > 0 ? 'border-red-500/50' : 'border-white/10'}`}
                    placeholder="student@node.com"
                    required
                  />
                  {!validation.email && email.length > 0 && <p className="text-[8px] text-red-400 font-bold uppercase ml-1 animate-in fade-in">Email format is invalid</p>}
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center ml-1">
                    <label className="block text-[9px] font-black text-gray-500 uppercase tracking-widest">Access Key</label>
                    <button type="button" className="text-[8px] font-black text-[#ff6b00] uppercase tracking-widest hover:underline">Forgot?</button>
                  </div>
                  <div className="relative">
                    <input 
                      type={showPassword ? "text" : "password"} 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`w-full bg-white/[0.03] border rounded-2xl px-6 py-4 focus:outline-none focus:border-[#ff6b00] transition-all text-sm font-bold text-white ${!validation.password && password.length > 0 ? 'border-red-500/50' : 'border-white/10'}`}
                      placeholder="••••••••"
                      required
                    />
                    <button 
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-600 hover:text-white transition-colors"
                    >
                      {showPassword ? '👁️' : '👁️‍🗨️'}
                    </button>
                  </div>
                  {!validation.password && password.length > 0 && (
                    <div className="space-y-1 mt-1 ml-1 animate-in fade-in">
                      {!validation.passwordLength && <p className="text-[8px] text-red-400 font-bold uppercase">Password must be at least 8 characters</p>}
                      {(!validation.passwordUpper || !validation.passwordNum) && <p className="text-[8px] text-red-400 font-bold uppercase">Password needs uppercase letter and number</p>}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="space-y-2">
                <label className="block text-[9px] font-black text-gray-500 uppercase tracking-widest ml-1">Student ID Node</label>
                <input 
                  type="text" 
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className={`w-full bg-white/[0.03] border rounded-2xl px-6 py-4 focus:outline-none focus:border-[#ff6b00] transition-all text-sm font-black italic tracking-widest text-white ${!validation.studentId && studentId.length > 0 ? 'border-red-500/50' : 'border-white/10'}`}
                  placeholder="UNZA-2024-XXXX"
                  required
                />
                {!validation.studentId && studentId.length > 0 && <p className="text-[8px] text-red-400 font-bold uppercase ml-1 animate-in fade-in">Please enter your 5+ character student ID</p>}
              </div>
            )}

            {error && <p className="text-[9px] text-red-500 font-black uppercase text-center animate-shake">{error}</p>}

            {/* Runaway Button Container */}
            <div className="relative h-32 flex items-center justify-center">
              <button 
                ref={buttonRef}
                type="submit"
                disabled={isLoading || isSuccess}
                style={{
                  transform: `translate(${position.x}px, ${position.y}px)`,
                  backgroundColor: isSuccess ? '#00FF88' : isLoading ? '#FF6B00' : validation.isValid ? '#FF6B00' : '#FF4444',
                  color: isSuccess ? '#000000' : '#ffffff',
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  marginLeft: '-96px', // Half of w-48
                  marginTop: '-28px'   // Half of h-14
                }}
                className={`
                  w-48 h-14 rounded-full font-bold text-lg
                  transition-all duration-400 cubic-bezier(0.34, 1.56, 0.64, 1)
                  flex items-center justify-center gap-2 uppercase
                  backdrop-blur-sm bg-white/10
                  ${!validation.isValid ? 'shadow-xl shadow-red-500/20 border-2 border-red-400/50 animate-avoid-pulse cursor-not-allowed' : 'shadow-lg shadow-orange-500/20 hover:scale-105 active:scale-95 cursor-pointer'}
                  ${isLoading ? 'animate-pulse' : ''}
                  ${isShaking ? 'animate-shake' : ''}
                `}
                aria-label={validation.isValid ? "Submit login" : "Login button, currently disabled due to form errors"}
                aria-disabled={!validation.isValid}
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    PROCESSING
                  </>
                ) : isSuccess ? (
                  'SYNCED ✓'
                ) : validation.isValid ? (
                  'LOCK IN ✓'
                ) : (
                  <>
                    ✗ FIX ERRORS
                    <div className="w-2 h-2 bg-white rounded-full animate-ping" />
                  </>
                )}
              </button>
              
              {/* Help text that appears when button is avoiding */}
              {!validation.isValid && (position.x !== 0 || position.y !== 0) && (
                <div className="absolute top-0 text-[10px] font-black uppercase tracking-[0.2em] text-red-300 animate-pulse text-center w-full">
                  ✨ Fix errors to catch me!
                </div>
              )}

              {/* Tooltip on failed mobile taps */}
              {failedTaps >= 3 && !validation.isValid && (
                <div className="absolute bottom-0 text-[8px] font-black uppercase text-red-500 tracking-widest text-center w-full animate-bounce">
                  Please fix form errors above
                </div>
              )}
            </div>
          </form>

          <div className="text-center pt-2">
            <button 
              type="button"
              onClick={onEnroll}
              className="text-[9px] font-black uppercase tracking-widest text-gray-600 hover:text-[#ff6b00] transition-colors"
            >
              No registry node? <span className="text-[#ff6b00]">Enroll now</span>
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translate(var(--tx, 0), 0); }
          25% { transform: translate(calc(var(--tx, 0) - 10px), 0); }
          75% { transform: translate(calc(var(--tx, 0) + 10px), 0); }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
        @keyframes avoid-pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(255, 68, 68, 0.4); }
          50% { box-shadow: 0 0 0 12px rgba(255, 68, 68, 0); }
        }
        .animate-avoid-pulse {
          animation: avoid-pulse 2s infinite ease-in-out;
        }
        @media (prefers-reduced-motion: reduce) {
          .transition-all, .animate-shake, .animate-avoid-pulse {
            animation: none !important;
            transition: none !important;
            transform: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export default Login;
