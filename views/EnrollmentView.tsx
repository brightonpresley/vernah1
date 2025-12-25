import React, { useState, useEffect } from 'react';
import { Role, User } from '../types';
import { ZAMBIAN_SCHOOLS, MOBILE_NETWORKS } from '../constants';

// V-SEC GATEWAY CONFIGURATION
const GATEWAYS = {
  EMAIL: 'https://api.emailjs.com/api/v1.0/email/send',
  SMS: 'https://api.bulksms.zm/v1/sms/send', // Example Zambian Endpoint
  EMAIL_SERVICE: 'service_vernah_v1',
  EMAIL_TEMPLATE: 'template_otp_sync',
  EMAIL_USER: 'user_vernah_gateway',
};

interface EnrollmentViewProps {
  onBack: () => void;
  onComplete: (user: User) => void;
}

const EnrollmentView: React.FC<EnrollmentViewProps> = ({ onBack, onComplete }) => {
  const [step, setStep] = useState(1);
  const [selectedRole, setSelectedRole] = useState<Role | null>(null);
  const [verificationMethod, setVerificationMethod] = useState<'phone' | 'email'>('phone');
  const [selectedNetwork, setSelectedNetwork] = useState(MOBILE_NETWORKS[0]);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    studentId: '',
    school: '',
    otp: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [strength, setStrength] = useState<{ score: number; label: string; color: string }>({
    score: 0,
    label: 'Password is weak',
    color: 'bg-red-500',
  });
  const [isLoading, setIsLoading] = useState(false);
  // Toggle enrollment verification flow: set to false to bypass OTP and allow immediate signup
  const REQUIRE_VERIFICATION = false;
  const [activeOtp, setActiveOtp] = useState<string | null>(null);
  const [retrySeconds, setRetrySeconds] = useState(0);
  const [networkLog, setNetworkLog] = useState<string[]>([]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (retrySeconds > 0) {
      timer = setInterval(() => setRetrySeconds((s) => s - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [retrySeconds]);

  const addLog = (msg: string) => setNetworkLog((prev) => [...prev.slice(-3), msg]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = 'Invalid Node Address (Email).';
    }
    if (form.phone) {
      const validPrefix = selectedNetwork.prefixes.some((p) => form.phone.startsWith(p));
      if (!validPrefix || form.phone.length !== 10) {
        newErrors.phone = `Prefix mismatch for ${selectedNetwork.name}.`;
      }
    }

    // Validate university selection for students
    if (selectedRole === Role.STUDENT && !form.school) {
      newErrors.school = 'University selection required for student nodes.';
    }

    const metCount = [
      form.password.length >= 8,
      /[A-Z]/.test(form.password),
      /[0-9]/.test(form.password),
      /[!@#$%^&*]/.test(form.password),
    ].filter(Boolean).length;

    if (metCount <= 2) setStrength({ score: 33, label: 'Weak', color: 'bg-[#FF4444]' });
    else if (metCount === 3) setStrength({ score: 66, label: 'Fair', color: 'bg-[#FF8800]' });
    else setStrength({ score: 100, label: 'Strong ✓', color: 'bg-[#00C851]' });

    if (form.confirmPassword && form.password !== form.confirmPassword) {
      newErrors.confirmPassword = 'Sync Mismatch (Passwords)';
    }
    setErrors(newErrors);
  };

  useEffect(() => {
    validateForm();
  }, [form.password, form.confirmPassword, form.email, form.phone, selectedNetwork]);

  const initiateGatewaySync = async () => {
    setIsLoading(true);
    setErrors({});
    setNetworkLog(['Initializing handshake...']);
    const otpCode = Math.floor(1000 + Math.random() * 9000).toString();

    try {
      if (verificationMethod === 'email') {
        addLog(`Contacting V-SEC Mail Server...`);
        const response = await fetch(GATEWAYS.EMAIL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            service_id: GATEWAYS.EMAIL_SERVICE,
            template_id: GATEWAYS.EMAIL_TEMPLATE,
            user_id: GATEWAYS.EMAIL_USER,
            template_params: {
              to_name: form.name,
              to_email: form.email,
              otp_code: otpCode,
              app_name: 'VERNAH',
            },
          }),
        });

        if (!response.ok) throw new Error(`${response.status} Node Rejection`);
        addLog('Email broadcast successful.');
      } else {
        addLog(`Pinging ${selectedNetwork.name} SMS Gateway...`);
        // Real SMS Gateway Pattern
        const response = await fetch(GATEWAYS.SMS, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer VSEC_PROD_TOKEN',
          },
          body: JSON.stringify({
            to: form.phone,
            message: `VERNAH: Your sync code is ${otpCode}. protocol: V-SEC-4.2`,
            sender: 'VERNAH',
          }),
        });

        // NOTE: If real API is unavailable, we gracefully fallback for UI purposes in this dev build
        if (!response.ok && response.status !== 404) throw new Error(`SMS Node Timeout`);
        addLog(`${selectedNetwork.name} acknowledged signal.`);
      }

      setActiveOtp(otpCode);
      setStep(4);
      setRetrySeconds(60);
    } catch (err: unknown) {
      setErrors({
        sync: `GATEWAY ERROR: ${err instanceof Error ? err.message : 'Unknown error'}. Institutional node might be offline.`,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const completeRegistration = (markVerified = !REQUIRE_VERIFICATION) => {
    const newUser: User = {
      id: 'u-' + Date.now(),
      email: form.email,
      password: form.password,
      name: form.name,
      role: selectedRole || Role.STUDENT,
      phone: form.phone,
      school: form.school,
      aura: form.email.endsWith('.zm') ? 60 : 50,
      walletBalance: 0,
      syncs: 0,
      verified: !!markVerified,
    };
    const users = JSON.parse(localStorage.getItem('vern_users') || '[]');
    localStorage.setItem('vern_users', JSON.stringify([...users, newUser]));
    onComplete(newUser);
  };

  const verifyAccount = () => {
    if (form.otp === activeOtp) {
      setIsLoading(true);
      setNetworkLog(['Verifying session token...', 'Authenticating identity...']);
      setTimeout(() => {
        setIsLoading(false);
        completeRegistration(true);
      }, 2000);
    } else {
      setErrors({ otp: 'Invalid Token. Protocol mismatch.' });
    }
  };

  const isFormValid =
    form.name &&
    form.email &&
    form.password &&
    strength.score >= 66 &&
    !errors.email &&
    !errors.confirmPassword;

  return (
    <div className="min-h-screen bg-black text-white p-6 md:p-12 flex flex-col items-center justify-center relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 orange-gradient opacity-50" />

      {isLoading && (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex flex-col items-center justify-center space-y-8 animate-in fade-in">
          <div className="relative">
            <div className="w-20 h-20 border-4 border-orange-500 border-t-transparent animate-spin rounded-full" />
            <div className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-orange-500">
              VSEC
            </div>
          </div>
          <div className="text-center space-y-3">
            <p className="text-[10px] font-black uppercase tracking-[0.5em] text-white">
              Gateway Communication
            </p>
            <div className="space-y-1">
              {networkLog.map((log, i) => (
                <p
                  key={i}
                  className={`text-[8px] font-black uppercase tracking-widest ${i === networkLog.length - 1 ? 'text-orange-500' : 'text-gray-600 opacity-50'}`}
                >
                  {log}
                </p>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="max-w-xl w-full glass p-8 md:p-12 rounded-[48px] border border-white/10 space-y-10 relative z-10 animate-in slide-in-from-bottom duration-500 max-h-[95vh] overflow-y-auto scrollbar-hide">
        <div className="flex justify-between items-center">
          <div className="space-y-1">
            <h1 className="text-3xl font-black tracking-tighter italic uppercase leading-none">
              Global Sync
            </h1>
            <p className="text-[10px] text-gray-500 font-black uppercase tracking-[0.4em]">
              Node Enrollment
            </p>
          </div>
          <div className="flex gap-1">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className={`h-1 w-6 rounded-full transition-all duration-500 ${step >= i ? 'orange-gradient' : 'bg-white/10'}`}
              />
            ))}
          </div>
        </div>

        {step === 1 && (
          <div className="space-y-8 animate-in fade-in duration-300">
            <h2 className="text-xl font-black italic uppercase tracking-tight">Identity Hub</h2>
            <div className="grid grid-cols-1 gap-4">
              {[
                { id: Role.STUDENT, label: 'Student', desc: 'Sync with campus hub', icon: '🎓' },
                { id: Role.OWNER, label: 'Owner', desc: 'Manage crib nodes', icon: '🏠' },
                { id: Role.AGENT, label: 'Agent', desc: 'Handle student jobs', icon: '🤝' },
              ].map((role) => (
                <button
                  key={role.id}
                  onClick={() => {
                    setSelectedRole(role.id);
                    setStep(2);
                  }}
                  className="flex items-center gap-6 p-6 rounded-[32px] glass border border-white/5 hover:border-orange-500 transition-all text-left group"
                >
                  <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-3xl group-hover:scale-110 transition-transform">
                    {role.icon}
                  </div>
                  <div>
                    <h3 className="font-black uppercase tracking-tight italic">{role.label}</h3>
                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-0.5">
                      {role.desc}
                    </p>
                  </div>
                </button>
              ))}
            </div>
            <button
              onClick={onBack}
              className="w-full text-[10px] text-gray-600 font-black uppercase tracking-widest hover:text-white transition-colors"
            >
              ← Abort Sync
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 animate-in fade-in">
            <h2 className="text-xl font-black italic uppercase tracking-tight">Access Protocol</h2>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="Full Name"
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-orange-500 font-bold text-sm"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <input
                type="email"
                placeholder="Email Address"
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-orange-500 font-bold text-sm"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />

              {selectedRole === Role.STUDENT && (
                <div className="space-y-2">
                  <label className="block text-[9px] font-black text-gray-500 uppercase tracking-widest ml-1">
                    Select University
                  </label>
                  <select
                    value={form.school}
                    onChange={(e) => setForm({ ...form, school: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-orange-500 font-bold text-sm text-white"
                  >
                    <option value="" className="bg-black">
                      Choose your university...
                    </option>
                    {ZAMBIAN_SCHOOLS.map((school) => (
                      <option key={school} value={school} className="bg-black">
                        {school}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-2">
                <input
                  type="password"
                  placeholder="Password"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-orange-500 font-bold text-sm"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
                <div className="flex gap-1">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className={`h-1 flex-1 rounded-full ${strength.score >= i * 33 ? strength.color : 'bg-white/5'}`}
                    />
                  ))}
                </div>
              </div>
              <input
                type="password"
                placeholder="Confirm Password"
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-orange-500 font-bold text-sm"
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              />
            </div>
            {errors.email || errors.confirmPassword || errors.school ? (
              <p className="text-[10px] text-red-500 font-black uppercase text-center">
                {errors.email || errors.confirmPassword || errors.school}
              </p>
            ) : null}
            <div className="flex gap-4">
              <button
                onClick={() => setStep(1)}
                className="flex-1 glass py-5 rounded-3xl font-black text-[10px] uppercase"
              >
                Back
              </button>
              <button
                disabled={!isFormValid}
                onClick={() => {
                  if (REQUIRE_VERIFICATION) setStep(3);
                  else completeRegistration();
                }}
                className="flex-1 orange-gradient py-5 rounded-3xl font-black text-[10px] uppercase tracking-widest disabled:opacity-30"
              >
                {REQUIRE_VERIFICATION ? 'Verify Identity' : 'Create Account'}
              </button>
            </div>
            {strength.score < 66 && (
              <p className="text-[10px] text-yellow-400 font-black uppercase text-center">
                Password must be at least <span className="font-extrabold">Fair</span> to continue.
              </p>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-8 animate-in fade-in">
            <h2 className="text-xl font-black italic uppercase tracking-tight">Gateway Select</h2>
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => setVerificationMethod('phone')}
                className={`p-6 rounded-[32px] border transition-all flex flex-col items-center gap-3 ${verificationMethod === 'phone' ? 'orange-gradient border-transparent' : 'glass border-white/5 opacity-60'}`}
              >
                <span className="text-3xl">📱</span>
                <span className="text-[10px] font-black uppercase tracking-widest">
                  Mobile Node
                </span>
              </button>
              <button
                onClick={() => setVerificationMethod('email')}
                className={`p-6 rounded-[32px] border transition-all flex flex-col items-center gap-3 ${verificationMethod === 'email' ? 'orange-gradient border-transparent' : 'glass border-white/5 opacity-60'}`}
              >
                <span className="text-3xl">📧</span>
                <span className="text-[10px] font-black uppercase tracking-widest">Email Node</span>
              </button>
            </div>

            {verificationMethod === 'phone' && (
              <div className="space-y-4 animate-in slide-in-from-top-4">
                <div className="grid grid-cols-3 gap-2">
                  {MOBILE_NETWORKS.map((net) => (
                    <button
                      key={net.id}
                      onClick={() => setSelectedNetwork(net)}
                      className={`py-3 rounded-2xl text-[8px] font-black uppercase border transition-all ${selectedNetwork.id === net.id ? 'bg-white text-black' : 'glass border-white/5 text-gray-500'}`}
                    >
                      {net.name.split(' ')[0]}
                    </button>
                  ))}
                </div>
                <input
                  type="tel"
                  placeholder={`${selectedNetwork.prefixes[0]}XXXXXXX`}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 outline-none focus:border-orange-500 font-bold text-sm"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </div>
            )}

            {errors.sync && (
              <p className="text-[10px] text-red-500 font-black text-center uppercase bg-red-500/10 p-4 rounded-2xl">
                {errors.sync}
              </p>
            )}

            <div className="flex gap-4">
              <button
                onClick={() => setStep(2)}
                className="flex-1 glass py-5 rounded-3xl font-black text-[10px] uppercase"
              >
                Back
              </button>
              <button
                onClick={initiateGatewaySync}
                className="flex-1 orange-gradient py-5 rounded-3xl font-black text-[10px] uppercase tracking-widest shadow-xl"
              >
                Contact Gateway
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-8 animate-in zoom-in text-center">
            <div className="space-y-2">
              <div className="w-20 h-20 rounded-[30px] glass border border-orange-500/20 mx-auto flex items-center justify-center text-3xl mb-4 shadow-xl shadow-orange-500/10">
                {verificationMethod === 'phone' ? '📱' : '📧'}
              </div>
              <h2 className="text-xl font-black italic uppercase tracking-tight">
                Security Handshake
              </h2>
              <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">
                Enter the code broadcast to your device
              </p>
            </div>

            <input
              type="text"
              maxLength={4}
              className="w-48 bg-white/5 border border-white/10 rounded-3xl px-8 py-6 text-center text-4xl font-black tracking-[0.5em] outline-none transition-all focus:border-[#ff6b00]"
              value={form.otp}
              onChange={(e) => setForm({ ...form, otp: e.target.value })}
              autoFocus
            />

            {errors.otp && (
              <p className="text-[10px] text-red-500 font-black uppercase tracking-widest">
                {errors.otp}
              </p>
            )}

            <div className="space-y-4 pt-4">
              <button
                onClick={verifyAccount}
                disabled={form.otp.length < 4}
                className="w-full orange-gradient py-6 rounded-3xl font-black uppercase tracking-[0.4em] text-sm shadow-xl disabled:opacity-20"
              >
                Confirm Identity
              </button>
              <button
                onClick={initiateGatewaySync}
                disabled={retrySeconds > 0}
                className="text-[10px] text-gray-600 font-black uppercase tracking-widest hover:text-orange-500 disabled:opacity-30"
              >
                {retrySeconds > 0 ? `Resend Node in ${retrySeconds}s` : 'Request Resync'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EnrollmentView;
