import React from 'react';

interface FooterProps {
  name: string;
  isConnected: boolean;
  onOpenAdmin?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ name, isConnected }) => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--border)] py-9 bg-[#faf9f7]/80">
      <div className="max-w-[1080px] mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--ink-faint)]">
        <div>
          © {currentYear} {name || 'Moghith B K'}. All rights reserved.
        </div>

        <div className="flex items-center gap-6">
          <div className="font-mono text-[0.66rem] tracking-wider uppercase flex items-center gap-2">
            <span
              className={`w-2 h-2 rounded-full ${
                isConnected ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
            <span>{isConnected ? 'Live • Supabase connected' : 'Powered by Supabase Cloud'}</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
