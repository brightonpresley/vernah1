import React, { useState, useEffect, useRef, useMemo } from 'react';
import { User } from '../types';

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

  // Track failed attempts for UI feedback
  const [showAttemptWarning, setShowAttemptWarning] = useState(false);
  const [failedTaps, setFailedTaps] = useState(0);

  // Runaway Button State
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [screenSize, setScreenSize] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
    height: typeof window !== 'undefined' ? window.innerHeight : 0,
  });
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

    // Button should be clickable if either method has valid input
    let isValid = false;
    if (loginMethod === 'credentials') {
      isValid = isEmailOk && isPasswordOk;
    } else if (loginMethod === 'studentId') {
      isValid = isStudentIdOk;
    }

    return {
      email: isEmailOk,
      password: isPasswordOk,
      passwordLength: password.length >= 8,
      passwordUpper: hasUpper,
      passwordNum: hasNum,
      studentId: isStudentIdOk,
      isValid,
    };
  }, [email, password, studentId, loginMethod]);

  // Handle Resize
  useEffect(() => {
    const handleResize = () =>
      setScreenSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Avoidance Algorithm
  const calculateAvoidancePosition = (
    cursorX: number,
    cursorY: number,
    btnCenterX: number,
    btnCenterY: number,
  ): { newX: number; newY: number } => {
    const dx = cursorX - btnCenterX;
    const dy = cursorY - btnCenterY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < 50) {
      // Calculate opposite direction vector
      const avoidX = position.x - (dx / distance) * 150;
      const avoidY = position.y - (dy / distance) * 150;

      // Clamp to viewport boundaries (relative to original center)
      const globalBtnX = screenSize.width / 2 + avoidX;
      const globalBtnY = screenSize.height / 2 + avoidY;

      let clampedX = avoidX;
      let clampedY = avoidY;

      if (globalBtnX < 100) clampedX = avoidX + 200;
      if (globalBtnX > screenSize.width - 100) clampedX = avoidX - 200;
      if (globalBtnY < 100) clampedY = avoidY + 200;
      if (globalBtnY > screenSize.height - 100) clampedY = avoidY - 200;

      // Max absolute movement of 300px from center
      return {
        newX: Math.max(-300, Math.min(300, clampedX)),
        newY: Math.max(-300, Math.min(300, clampedY)),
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
        handleInitialSubmit();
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

  const handleInitialSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!validation.isValid) {
      if (window.innerWidth < 768) {
        setIsShaking(true);
        setTimeout(() => setIsShaking(false), 500);
        setFailedTaps((prev) => prev + 1);
      }
      return;
    }

    setError(null);
    setIsLoading(true);

    setTimeout(() => {
      const users: User[] = JSON.parse(localStorage.getItem('vern_users') || '[]');
      let account: User | undefined;

      if (loginMethod === 'credentials') {
        account = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
        if (!account || account.password !== password) {
          setError('CREDENTIALS MISMATCH: Registry node not found.');
          setIsLoading(false);
          setFailedAttempts((prev) => prev + 1);
          setShowAttemptWarning(true);
          setTimeout(() => setShowAttemptWarning(false), 3000);
          setPosition({ x: 0, y: 0 });
        } else {
          setIsLoading(false);
          setIsSuccess(true);
          setTimeout(() => onLogin(account!), 1000);
        }
      } else {
        account = users.find((u) => u.studentId === studentId);
        if (!account) {
          setError('ID NODE NOT FOUND: Access denied.');
          setIsLoading(false);
          setFailedAttempts((prev) => prev + 1);
          setShowAttemptWarning(true);
          setTimeout(() => setShowAttemptWarning(false), 3000);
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
      {/* Enhanced Background Ambience */}
      <div className="absolute inset-0">
        {/* Multi-layer radial gradients for depth */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_rgba(255,107,0,0.15)_0%,_transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_rgba(255,107,0,0.1)_0%,_transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(255,107,0,0.05)_0%,_transparent_70%)]" />

        {/* Animated floating orbs */}
        <div className="absolute top-20 left-20 w-96 h-96 bg-orange-500/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-20 right-20 w-80 h-80 bg-orange-600/8 rounded-full blur-[100px] animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-orange-400/6 rounded-full blur-[80px] animate-pulse delay-500" />
      </div>

      {/* Glass morphism header */}
      <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-center z-50">
        <div className="flex items-center gap-3 glass px-6 py-3 rounded-2xl border border-white/10 backdrop-blur-md bg-white/5 shadow-xl">
          <div className="w-10 h-10 rounded-full glass shadow-[0_0_20px_rgba(255,107,0,0.2)] flex items-center justify-center overflow-hidden border border-white/5">
            <img src="logo1.png" alt="Logo" className="w-8 h-8 object-contain" />
          </div>
          <span className="font-extrabold text-xl tracking-tighter text-white">VERNAH</span>
        </div>
        {onBack && (
          <button
            onClick={onBack}
            className="glass px-5 py-2 rounded-full border border-white/10 text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all backdrop-blur-md bg-white/5 shadow-lg"
          >
            ← Return to Base
          </button>
        )}
      </div>

      {/* Enhanced Glass Login Container */}
      <div
        ref={containerRef}
        className="max-w-md w-full glass p-10 rounded-[56px] space-y-10 animate-in fade-in zoom-in duration-500 mt-12 relative border border-white/10 backdrop-blur-xl bg-white/[0.03] shadow-2xl shadow-black/30"
      >
        {/* Glass reflection effect */}
        <div className="absolute inset-0 rounded-[56px] bg-gradient-to-br from-white/10 via-transparent to-transparent pointer-events-none" />

        {/* Glass border highlight */}
        <div className="absolute inset-0 rounded-[56px] border border-white/20 shadow-[inset_0_0_20px_rgba(255,255,255,0.1)] pointer-events-none" />

        <div className="text-center flex flex-col items-center relative z-10">
          <div className="relative group mb-6">
            {/* Enhanced logo glow */}
            <div className="absolute inset-0 bg-[#ff6b0030] blur-3xl rounded-full group-hover:bg-[#ff6b0050] transition-all duration-1000" />
            <div className="absolute inset-0 bg-gradient-to-br from-orange-500/20 to-orange-600/10 blur-2xl rounded-full group-hover:from-orange-500/30 group-hover:to-orange-600/20 transition-all duration-1000" />

            {/* Logo glass container */}
            <div className="w-24 h-24 md:w-28 md:h-28 rounded-3xl glass p-2 border border-white/20 backdrop-blur-md bg-white/10 shadow-xl relative overflow-hidden group-hover:scale-105 transition-transform duration-500">
              <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent rounded-2xl" />
              <img
                src="logo1.png"
                alt="Logo"
                className="w-full h-full object-contain relative z-10 animate-in slide-in-from-top duration-700"
              />
            </div>
          </div>
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tighter text-white mb-3 italic bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
            VERNAH
          </h1>
          <p className="text-gray-400 text-[10px] tracking-[0.4em] font-black uppercase glass px-4 py-2 rounded-full border border-white/10 backdrop-blur-sm bg-white/5">
            Institutional Access Protocol
          </p>
        </div>

        <div className="space-y-6 relative z-10">
          <div className="flex gap-2 p-1.5 glass rounded-3xl border border-white/10 backdrop-blur-md bg-white/5 shadow-xl">
            <button
              onClick={() => setLoginMethod('credentials')}
              className={`flex-1 py-3 rounded-2xl text-[9px] font-black uppercase tracking-widest transition-all duration-500 ${loginMethod === 'credentials' ? 'orange-gradient text-white shadow-lg' : 'text-gray-500 hover:text-white hover:bg-white/10'}`}
            >
              Credentials
            </button>
            <button
              onClick={() => setLoginMethod('studentId')}
              className={`flex-1 py-3 rounded-2xl text-[9px] font-black uppercase tracking-widest transition-all duration-500 ${loginMethod === 'studentId' ? 'orange-gradient text-white shadow-lg' : 'text-gray-500 hover:text-white hover:bg-white/10'}`}
            >
              Student ID
            </button>
          </div>

          <form onSubmit={handleInitialSubmit} className="space-y-6">
            {loginMethod === 'credentials' ? (
              <>
                <div className="space-y-2">
                  <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1 glass px-3 py-1 rounded-full border border-white/10 backdrop-blur-sm bg-white/5 inline-block">
                    Registry Email
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={`w-full glass rounded-2xl px-6 py-4 focus:outline-none transition-all text-sm font-bold text-white placeholder:text-gray-600 backdrop-blur-md bg-white/[0.05] border ${!validation.email && email.length > 0 ? 'border-red-500/30 bg-red-500/5' : 'border-white/10 hover:border-white/20'} shadow-lg`}
                      placeholder="student@node.com"
                      required
                    />
                    {/* Glass input highlight */}
                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/5 via-transparent to-transparent pointer-events-none" />
                  </div>
                  {!validation.email && email.length > 0 && (
                    <p className="text-[8px] text-red-400 font-bold uppercase ml-1 animate-in fade-in glass px-2 py-1 rounded border border-red-500/20 bg-red-500/5">
                      Email format is invalid
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1 glass px-3 py-1 rounded-full border border-white/10 backdrop-blur-sm bg-white/5 inline-block">
                    Access Password
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className={`w-full glass rounded-2xl px-6 py-4 pr-14 focus:outline-none transition-all text-sm font-bold text-white placeholder:text-gray-600 backdrop-blur-md bg-white/[0.05] border ${!validation.password && password.length > 0 ? 'border-red-500/30 bg-red-500/5' : 'border-white/10 hover:border-white/20'} shadow-lg`}
                      placeholder="•••••"
                      required
                    />
                    {/* Glass input highlight */}
                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/5 via-transparent to-transparent pointer-events-none" />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white transition-colors glass w-10 h-10 rounded-xl border border-white/10 backdrop-blur-sm bg-white/5 flex items-center justify-center"
                    >
                      {showPassword ? '👁️' : '👁️‍🗨️'}
                    </button>
                  </div>
                  {!validation.password && password.length > 0 && (
                    <div className="space-y-1 mt-1 ml-1 animate-in fade-in">
                      {!validation.passwordLength && (
                        <p className="text-[8px] text-red-400 font-bold uppercase glass px-2 py-1 rounded border border-red-500/20 bg-red-500/5">
                          Password must be at least 8 characters
                        </p>
                      )}
                      {(!validation.passwordUpper || !validation.passwordNum) && (
                        <p className="text-[8px] text-red-400 font-bold uppercase glass px-2 py-1 rounded border border-red-500/20 bg-red-500/5">
                          Password needs uppercase letter and number
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="space-y-2">
                  <label className="block text-[9px] font-black text-gray-400 uppercase tracking-widest ml-1 glass px-3 py-1 rounded-full border border-white/10 backdrop-blur-sm bg-white/5 inline-block">
                    Student ID
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={studentId}
                      onChange={(e) => setStudentId(e.target.value)}
                      className={`w-full glass rounded-2xl px-6 py-4 focus:outline-none transition-all text-sm font-bold text-white placeholder:text-gray-600 backdrop-blur-md bg-white/[0.05] border ${!validation.studentId && studentId.length > 0 ? 'border-red-500/30 bg-red-500/5' : 'border-white/10 hover:border-white/20'} shadow-lg`}
                      placeholder="1234567890"
                      required
                    />
                    {/* Glass input highlight */}
                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-white/5 via-transparent to-transparent pointer-events-none" />
                  </div>
                  {!validation.studentId && studentId.length > 0 && (
                    <p className="text-[8px] text-red-400 font-bold uppercase ml-1 animate-in fade-in glass px-2 py-1 rounded border border-red-500/20 bg-red-500/5">
                      Student ID is invalid
                    </p>
                  )}
                </div>
              </>
            )}
          </form>
          {error && (
            <p className="text-[9px] text-red-500 font-black uppercase text-center animate-shake glass px-4 py-2 rounded-2xl border border-red-500/20 bg-red-500/5 backdrop-blur-md">
              {error}
            </p>
          )}

          {showAttemptWarning && failedAttempts >= 3 && (
            <div className="text-[8px] text-orange-400 font-black uppercase text-center animate-pulse glass px-3 py-2 rounded-2xl border border-orange-500/20 bg-orange-500/5 backdrop-blur-md">
              ⚠️ Multiple failed attempts detected. Please check your credentials or contact
              support.
            </div>
          )}

          {/* Runaway Button Container */}
          <div className="relative h-32 flex items-center justify-center">
            <button
              ref={buttonRef}
              type="submit"
              disabled={isLoading || isSuccess}
              style={{
                transform: `translate(${position.x}px, ${position.y}px)`,
                backgroundColor: isSuccess
                  ? '#00FF88'
                  : isLoading
                    ? '#FF6B00'
                    : validation.isValid
                      ? '#FF6B00'
                      : '#FF4444',
                color: isSuccess ? '#000000' : '#ffffff',
                position: 'absolute',
                left: '50%',
                top: '50%',
                marginLeft: '-80px', // Half of w-40 (mobile)
                marginTop: '-24px', // Half of h-12 (mobile)
              }}
              className={`
                w-40 h-12 md:w-48 md:h-14 rounded-full font-bold text-sm md:text-lg
                transition-all duration-400 cubic-bezier(0.34, 1.56, 0.64, 1)
                flex items-center justify-center gap-2 uppercase
                glass backdrop-blur-md bg-white/[0.08] border border-white/20
                ${!validation.isValid ? 'shadow-xl shadow-red-500/30 border-red-400/50 animate-avoid-pulse cursor-not-allowed' : 'shadow-lg shadow-orange-500/30 hover:scale-105 active:scale-95 cursor-pointer hover:bg-white/[0.12]'}
                ${isLoading ? 'animate-pulse' : ''}
                ${isShaking ? 'animate-shake' : ''}
              `}
              aria-label={
                validation.isValid
                  ? 'Submit login'
                  : 'Login button, currently disabled due to form errors'
              }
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
                'Lock In ✓'
              ) : (
                <>
                  ✗ FIX ERRORS
                  <div className="w-2 h-2 bg-white rounded-full animate-ping" />
                </>
              )}
            </button>

            {/* Help text that appears when button is avoiding */}
            {!validation.isValid && (position.x !== 0 || position.y !== 0) && (
              <div className="absolute top-0 text-[10px] font-black uppercase tracking-[0.2em] text-red-300 animate-pulse text-center w-full glass px-3 py-1 rounded-full border border-red-500/20 bg-red-500/5 backdrop-blur-sm">
                ✨ Fix errors to catch me!
              </div>
            )}

            {/* Tooltip on failed mobile taps */}
            {failedTaps >= 3 && !validation.isValid && (
              <div className="absolute bottom-0 text-[8px] font-black uppercase text-red-500 tracking-widest text-center w-full animate-bounce glass px-3 py-1 rounded-full border border-red-500/20 bg-red-500/5 backdrop-blur-sm">
                Please fix form errors above
              </div>
            )}
          </div>
        </div>

        <div className="text-center pt-2">
          <button
            type="button"
            onClick={onEnroll}
            className="text-[9px] font-black uppercase tracking-widest text-gray-600 hover:text-[#ff6b00] transition-all glass px-4 py-2 rounded-full border border-white/10 backdrop-blur-sm bg-white/5 hover:bg-white/10 hover:border-white/20"
          >
            No registry node? <span className="text-[#ff6b00]">Enroll now</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Login;
