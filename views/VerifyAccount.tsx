import React, { useState, useEffect } from 'react';
import { User } from '../types';

interface VerifyAccountProps {
  user: User;
  onVerified: () => void;
  onBack?: () => void;
}

const STORAGE_KEY_PREFIX = 'vern_verif_';

const generateCode = () => Math.floor(100000 + Math.random() * 900000).toString(); // eslint-disable-line @typescript-eslint/no-unused-vars

const storeCode = (userId: string, code: string) => {
  // eslint-disable-line @typescript-eslint/no-unused-vars
  const expires = Date.now() + 10 * 60 * 1000; // 10 minutes
  localStorage.setItem(`${STORAGE_KEY_PREFIX}${userId}`, JSON.stringify({ code, expires }));
};

const readCode = (userId: string) => {
  // eslint-disable-line @typescript-eslint/no-unused-vars
  const raw = localStorage.getItem(`${STORAGE_KEY_PREFIX}${userId}`);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as { code: string; expires: number };
  } catch {
    return null;
  }
};

const clearCode = (userId: string) => localStorage.removeItem(`${STORAGE_KEY_PREFIX}${userId}`); // eslint-disable-line @typescript-eslint/no-unused-vars

const VerifyAccount: React.FC<VerifyAccountProps> = ({ user, onVerified, onBack }) => {
  const [sent, setSent] = useState(false);
  const [codeInput, setCodeInput] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [resendDisabledUntil, setResendDisabledUntil] = useState<number | null>(null);

  useEffect(() => {
    // If the user is already verified, immediately notify parent
    if (user.verified) {
      onVerified();
    }
  }, [user, onVerified]);

  const sendCode = async () => {
    try {
      setMessage(null);
      const apiBase = (import.meta as any).env.VITE_API_BASE || 'http://localhost:4000'; // eslint-disable-line @typescript-eslint/no-explicit-any
      const res = await fetch(`${apiBase}/api/send-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, email: user.email, phone: (user as any).phone }), // eslint-disable-line @typescript-eslint/no-explicit-any
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'send_failed');
      setSent(true);
      setResendDisabledUntil(Date.now() + 30 * 1000);
      if (data.simulated && data.code) {
        // For development only — code returned because no provider configured
        setMessage('Verification code sent (simulated).');
        // eslint-disable-next-line no-console
        console.info(`Simulated verification code: ${data.code}`);
      } else {
        setMessage('Verification code sent. Check your email or SMS.');
      }
    } catch (e: any) {
      // eslint-disable-line @typescript-eslint/no-explicit-any
      setMessage(`Send failed: ${e.message || 'unknown'}`);
    }
  };

  const tryVerify = async () => {
    try {
      setMessage(null);
      const apiBase = (import.meta as any).env.VITE_API_BASE || 'http://localhost:4000'; // eslint-disable-line @typescript-eslint/no-explicit-any
      const res = await fetch(`${apiBase}/api/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.id, code: codeInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || 'Verification failed');
        return;
      }
      setMessage('Verified successfully.');
      onVerified();
    } catch (e: any) {
      // eslint-disable-line @typescript-eslint/no-explicit-any
      setMessage(e.message || 'Verification failed');
    }
  };

  const handleResend = () => {
    if (resendDisabledUntil && Date.now() < resendDisabledUntil) return;
    sendCode();
  };

  const secondsLeft = resendDisabledUntil
    ? Math.max(0, Math.ceil((resendDisabledUntil - Date.now()) / 1000))
    : 0;

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-md w-full glass p-8 rounded-2xl border border-white/5">
        <h2 className="text-xl font-black mb-2">Verify your account</h2>
        <p className="text-sm text-gray-400 mb-4">
          We send a one-time verification code to your registered email.
        </p>

        {!sent && (
          <div className="flex gap-2">
            <button onClick={sendCode} className="orange-gradient px-4 py-2 rounded-xl font-black">
              Send code
            </button>
            <button onClick={onBack} className="glass px-4 py-2 rounded-xl">
              Back
            </button>
          </div>
        )}

        {sent && (
          <div className="space-y-3">
            <div>
              <label className="text-[11px] font-black uppercase text-gray-400">Enter code</label>
              <input
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                className="mt-2 w-full p-3 rounded-lg bg-black/60 border border-white/5"
                placeholder="123456"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={tryVerify}
                className="orange-gradient px-4 py-2 rounded-xl font-black"
              >
                Verify
              </button>
              <button
                onClick={handleResend}
                disabled={secondsLeft > 0}
                className={`px-4 py-2 rounded-xl glass ${secondsLeft > 0 ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                Resend {secondsLeft > 0 ? `(${secondsLeft}s)` : ''}
              </button>
              <button onClick={onBack} className="glass px-4 py-2 rounded-xl">
                Cancel
              </button>
            </div>
          </div>
        )}

        {message && <p className="text-[12px] mt-3 text-gray-200">{message}</p>}
      </div>
    </div>
  );
};

export default VerifyAccount;
