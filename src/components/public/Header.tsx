import React from 'react';
import { sanitizeSectionOrder } from '../../utils/order';

interface HeaderProps {
  onOpenAdmin?: () => void;
  brandName?: string;
  isBlinkOn?: boolean;
  sectionOrder?: string[];
}

const SECTION_NAV: Record<string, { label: string; href: string }> = {
  about: { label: 'About', href: '#about' },
  projects: { label: 'Projects', href: '#projects' },
  experience: { label: 'Experience', href: '#experience' },
  certificates: { label: 'Certificates', href: '#certificates' },
  contact: { label: 'Contact', href: '#contact' }
};

export const Header: React.FC<HeaderProps> = ({ brandName = 'Moghith B K', sectionOrder }) => {
  const activeOrder = sanitizeSectionOrder(sectionOrder);

  return (
    <header className="sticky top-0 z-50 bg-[#f5f4f1]/85 backdrop-blur-md border-b border-[rgba(22,20,17,0.12)] shadow-[0_8px_30px_-18px_rgba(22,20,17,0.25)]">
      <div className="max-w-[1080px] mx-auto px-6 h-[66px] flex items-center justify-between">
        <a
          href="#top"
          className="font-display text-2xl text-[var(--ink)] tracking-tight hover:opacity-90 transition-opacity"
        >
          {brandName}
        </a>

        <nav className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-6 text-[0.88rem] font-semibold text-[var(--ink-dim)]">
            {activeOrder.map((key) => {
              const navItem = SECTION_NAV[key];
              if (!navItem) return null;
              return (
                <a key={key} href={navItem.href} className="hover:text-[var(--ink)] transition-colors">
                  {navItem.label}
                </a>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <a
              href="#contact"
              className="text-xs sm:text-sm font-semibold text-white px-4 py-2 rounded-full transition-transform hover:-translate-y-0.5"
              style={{
                background: 'linear-gradient(180deg, #35322d, #141210 65%)',
                boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.14), 0 1px 3px rgba(20,18,16,0.22)'
              }}
            >
              Get in touch
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
};
