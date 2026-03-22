import { useState, useRef, useEffect } from 'react';
import { useAuthStore } from '../../store/useAuthStore';
import clsx from 'clsx';

export function LoginScreen() {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [shake, setShake] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const { login, initAuth } = useAuthStore();

  useEffect(() => {
    initAuth();
    setTimeout(() => inputRef.current?.focus(), 300);
  }, [initAuth]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!password || loading) return;

    setLoading(true);
    setError('');

    const ok = await login(password);

    if (!ok) {
      setShake(true);
      setError('Wrong password. Try again.');
      setPassword('');
      setTimeout(() => setShake(false), 500);
    }

    setLoading(false);
  }

  return (
    <div className="min-h-screen min-h-dvh bg-bg flex flex-col items-center justify-center px-4">
      {/* Background glow */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-80 h-80 bg-savings/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 left-1/3 w-60 h-60 bg-needs/5 rounded-full blur-3xl" />
      </div>

      <div className="relative w-full max-w-sm">
        {/* Logo */}
        <div className="text-center mb-10">
          <div className="text-6xl mb-4">💸</div>
          <h1 className="font-display text-4xl font-bold text-gradient mb-2">
            DoughDiary
          </h1>
          <p className="text-muted text-sm">Your strict money coach</p>
        </div>

        {/* Login card */}
        <form
          onSubmit={handleSubmit}
          className={clsx(
            'bg-surface border border-border rounded-2xl p-6 shadow-2xl',
            shake && 'animate-shake'
          )}
        >
          <h2 className="font-display text-xl font-bold text-white mb-1">
            Welcome back, Mayas!
          </h2>
          <p className="text-muted text-sm mb-6">Enter your password to continue</p>

          <div className="mb-4">
            <label className="label">Password</label>
            <input
              ref={inputRef}
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="input"
              placeholder="Enter password"
              autoComplete="current-password"
            />
          </div>

          {error && (
            <p className="text-danger text-sm mb-4 flex items-center gap-2">
              <span>⚠️</span> {error}
            </p>
          )}

          <button
            type="submit"
            disabled={!password || loading}
            className="btn-primary w-full"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="inline-block w-4 h-4 border-2 border-bg/30 border-t-bg rounded-full animate-spin" />
                Checking…
              </span>
            ) : (
              'Unlock DoughDiary'
            )}
          </button>
        </form>

        {/* Footer */}
        <p className="text-center text-xs text-muted mt-8">
          Your data stays on this device. No servers, no cloud.
        </p>
      </div>
    </div>
  );
}
