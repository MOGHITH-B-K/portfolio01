import React, { useState } from 'react';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { ADMIN_PW, SESSION_KEY } from '../../services/supabase';

interface AdminLoginProps {
  onLoginSuccess: () => void;
  onBackToSite: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onLoginSuccess, onBackToSite }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PW) {
      sessionStorage.setItem(SESSION_KEY, '1');
      setError(false);
      onLoginSuccess();
    } else {
      setError(true);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6"
      style={{
        background:
          'radial-gradient(700px 400px at 85% -10%, var(--accent-soft), transparent 65%), radial-gradient(600px 380px at -10% 110%, var(--sage-soft), transparent 65%), var(--bg)'
      }}
    >
      <div className="w-full max-w-md bg-white border border-[var(--border)] rounded-3xl p-8 sm:p-10 shadow-2xl animate-fade-up">
        {/* Label */}
        <div className="font-mono text-xs tracking-widest uppercase text-[var(--ink-dim)] flex items-center gap-2 mb-3">
          <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
          Restricted Area
        </div>

        <h1 className="font-display font-normal text-3xl sm:text-4xl text-[var(--ink)] mb-2">
          Admin Console
        </h1>

        <p className="text-sm text-[var(--ink-dim)] mb-6">
          Sign in to manage your portfolio content and Supabase sync.
        </p>

        {error && (
          <div className="flex items-center gap-2 p-3.5 mb-5 text-xs font-semibold text-red-700 bg-red-50 border border-red-200 rounded-xl">
            <AlertCircle size={16} />
            <span>Incorrect password. Please try again.</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[var(--ink)] mb-1.5">
              Admin Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError(false);
              }}
              placeholder="Enter admin password"
              autoFocus
              required
              className="w-full px-4 py-3 rounded-xl border border-[var(--border)] bg-[#faf9f7] text-[var(--ink)] text-sm focus:outline-none focus:border-[var(--accent)] focus:ring-2 focus:ring-[var(--accent)]/15 transition-all"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 px-6 rounded-full text-sm font-semibold text-white flex items-center justify-center gap-2 transition-transform hover:-translate-y-0.5"
            style={{
              background: 'linear-gradient(180deg, #35322d, #141210 65%)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.14), 0 1px 3px rgba(20,18,16,0.22)'
            }}
          >
            Unlock Console
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-black/5 text-center">
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--ink-dim)] hover:text-[var(--ink)] transition-colors"
          >
            <ArrowLeft size={14} />
            Back to Main Portfolio Site
          </button>
        </div>
      </div>
    </div>
  );
};
