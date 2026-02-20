import { useState, useEffect } from 'react';
import { db } from '../lib/instantdb';

interface AuthProps {
  onOpenProfile?: () => void;
}

export function Auth({ onOpenProfile }: AuthProps) {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState<'idle' | 'sent' | 'verifying' | 'signed'>('idle');
  const [message, setMessage] = useState<string | null>(null);

  const auth = (db as any).auth;
  const authState = (db as any).useAuth ? (db as any).useAuth() : { isLoading: false, user: null };

  useEffect(() => {
    if (authState?.user) setStep('signed');
  }, [authState]);

  const sendCode = async () => {
    setMessage(null);
    try {
      await auth.sendMagicCode({ email });
      setStep('sent');
      setMessage('Magic code sent — check your email.');
    } catch (err: any) {
      setMessage(err?.message || 'Failed to send code');
    }
  };

  const verifyCode = async () => {
    setMessage(null);
    setStep('verifying');
    try {
      await auth.signInWithMagicCode({ email, code });
      setStep('signed');
      setMessage('Signed in');
    } catch (err: any) {
      setMessage(err?.message || 'Failed to verify code');
      setStep('sent');
    }
  };

  const signOut = async () => {
    try {
      await auth.signOut();
      setStep('idle');
      setEmail('');
      setCode('');
      setMessage('Signed out');
    } catch (err: any) {
      setMessage(err?.message || 'Failed to sign out');
    }
  };

  const user = authState?.user;

  return (
    <div className="auth">
      {user ? (
        <div className="auth-signed">
          <span>Signed in as {user.email || user?.name || user?.id}</span>
          <div style={{ display: 'flex', gap: 8 }}>
            {onOpenProfile && (
              <button onClick={onOpenProfile} className="auth-button">Profile</button>
            )}
            <button onClick={signOut} className="auth-button">Sign out</button>
          </div>
        </div>
      ) : (
        <div className="auth-form">
          {step === 'idle' && (
            <>
              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="auth-input"
              />
              <button onClick={sendCode} className="auth-button" disabled={!email}>
                Send magic code
              </button>
            </>
          )}

          {step === 'sent' && (
            <>
              <p>Code sent to {email} — enter it below</p>
              <input
                type="text"
                placeholder="123456"
                value={code}
                onChange={e => setCode(e.target.value)}
                className="auth-input"
              />
              <button onClick={verifyCode} className="auth-button" disabled={!code}>
                Verify code
              </button>
            </>
          )}

          {step === 'verifying' && <p>Verifying…</p>}
        </div>
      )}

      {message && <div className="auth-message">{message}</div>}
    </div>
  );
}

export default Auth;
