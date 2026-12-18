import React, { useState, useEffect } from 'react';
import { ArrowDown, FileText, Sparkles } from 'lucide-react';
import { Profile, Experience, Project, Certificate, SocialLink } from '../../types/portfolio';

interface HeroProps {
  profile: Profile;
  experience: Experience[];
  projects: Project[];
  certificates: Certificate[];
  socials: SocialLink[];
}

export const Hero: React.FC<HeroProps> = ({ profile, experience, projects, certificates, socials }) => {
  const [typedRole, setTypedRole] = useState(profile.role);
  const effects = profile.effects || { typewriter: true, slides: true, blink: true };

  // Typewriter effect
  useEffect(() => {
    if (!effects.typewriter || !profile.role) {
      setTypedRole(profile.role);
      return;
    }

    let currentIdx = 0;
    let isDeleting = false;
    let timeoutId: ReturnType<typeof setTimeout>;

    const fullText = profile.role;

    const tick = () => {
      if (!isDeleting) {
        currentIdx++;
        setTypedRole(fullText.slice(0, currentIdx));
        if (currentIdx >= fullText.length) {
          isDeleting = true;
          timeoutId = setTimeout(tick, 2400); // pause at end
          return;
        }
        timeoutId = setTimeout(tick, 90);
      } else {
        currentIdx--;
        setTypedRole(fullText.slice(0, currentIdx));
        if (currentIdx <= 0) {
          isDeleting = false;
          timeoutId = setTimeout(tick, 600); // pause before re-typing
          return;
        }
        timeoutId = setTimeout(tick, 45);
      }
    };

    timeoutId = setTimeout(tick, 300);
    return () => clearTimeout(timeoutId);
  }, [profile.role, effects.typewriter]);

  const initials = (profile.name || 'M B')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 3)
    .toUpperCase();

  return (
    <div className="relative overflow-hidden pt-16 pb-20 border-b border-black/5">
      {/* Background glow circle */}
      <div
        className="absolute -top-36 -right-28 w-[520px] h-[520px] rounded-full pointer-events-none opacity-70"
        style={{
          background: 'radial-gradient(circle, var(--accent-soft) 0%, transparent 70%)'
        }}
      />

      <div className="max-w-[1080px] mx-auto px-6 relative">
        <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_0.9fr] gap-12 lg:gap-14 items-center">
          {/* Left Text Column */}
          <div className="animate-fade-up">
            {/* Availability Pill */}
            <div className="inline-flex items-center gap-2.5 font-mono text-xs tracking-wider uppercase text-[#5c5954] bg-[#e7e7e5] border border-black/20 rounded-full px-4 py-1.5 mb-5 font-semibold">
              <span
                className={`w-2 h-2 rounded-full bg-[#1a1a1a] ${
                  effects.blink ? 'animate-pulse-dot' : ''
                }`}
              />
              Available for hire
            </div>

            <h1 className="font-display font-normal text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.08] text-[var(--ink)]">
              Hi, I'm <em className="italic text-[var(--accent)] font-normal">{profile.name}</em>
            </h1>

            {/* Role with Typewriter */}
            <div
              className={`font-mono text-sm tracking-widest uppercase text-[var(--accent)] font-medium my-4 ${
                effects.typewriter ? 'typing-cursor' : ''
              }`}
            >
              {typedRole}
            </div>

            <p className="text-base sm:text-lg text-[var(--ink-dim)] max-w-[46ch] leading-relaxed">
              {profile.tagline || 'I build clean, reliable web experiences — from idea to deployment.'}
            </p>

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-3.5 mt-8">
              <a
                href="#contact"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"
                style={{
                  background: 'linear-gradient(180deg, #d4551c, #c2410c 65%)',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.22), 0 1px 3px rgba(194,65,12,0.35)'
                }}
              >
                Get in touch
                <ArrowDown size={16} />
              </a>

              {profile.resume && (
                <a
                  href={profile.resume}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-[var(--ink)] border border-[var(--border-strong)] bg-transparent hover:bg-white transition-all hover:-translate-y-0.5"
                >
                  <FileText size={16} />
                  Download CV
                </a>
              )}
            </div>

            {/* Quick Stats Banner */}
            <div className="flex items-center mt-9 bg-white border border-[var(--border)] rounded-2xl shadow-sm overflow-hidden w-fit">
              <div className="px-5 py-3 text-center border-r border-[var(--border)]">
                <b className="block font-display text-2xl font-normal leading-tight text-[var(--ink)]">
                  {experience.length}
                </b>
                <span className="font-mono text-[0.62rem] tracking-widest uppercase text-[var(--ink-faint)]">
                  Roles
                </span>
              </div>
              <div className="px-5 py-3 text-center border-r border-[var(--border)]">
                <b className="block font-display text-2xl font-normal leading-tight text-[var(--ink)]">
                  {projects.length}
                </b>
                <span className="font-mono text-[0.62rem] tracking-widest uppercase text-[var(--ink-faint)]">
                  Projects
                </span>
              </div>
              <div className="px-5 py-3 text-center">
                <b className="block font-display text-2xl font-normal leading-tight text-[var(--ink)]">
                  {certificates.length}
                </b>
                <span className="font-mono text-[0.62rem] tracking-widest uppercase text-[var(--ink-faint)]">
                  Certs
                </span>
              </div>
            </div>

            {/* Quick Hero Socials */}
            {socials.length > 0 && (
              <div className="flex flex-wrap gap-2.5 mt-6">
                {socials.map((s, idx) => (
                  <a
                    key={idx}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-[var(--ink-dim)] border border-[var(--border)] bg-white/70 hover:bg-white hover:text-[var(--ink)] transition-colors"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Right Photo Column */}
          <div className="flex justify-center lg:justify-end">
            <div className="relative group mr-3 mb-3">
              {profile.photo ? (
                <img
                  src={profile.photo}
                  alt={profile.name}
                  className="w-[260px] sm:w-[280px] h-[260px] sm:h-[280px] rounded-2xl object-cover object-top border-4 border-white shadow-[14px_16px_0_-2px_var(--ink),16px_20px_44px_rgba(26,26,26,0.18)] transition-all duration-200 group-hover:-translate-x-1 group-hover:-translate-y-1 group-hover:shadow-[19px_21px_0_-2px_var(--ink),20px_24px_48px_rgba(26,26,26,0.2)]"
                />
              ) : (
                <div className="w-[260px] sm:w-[280px] h-[260px] sm:h-[280px] rounded-2xl flex items-center justify-center font-display text-6xl text-white bg-gradient-to-br from-[#141210] to-[#4a4036] border-4 border-white shadow-[14px_16px_0_-2px_var(--ink)]">
                  {initials}
                </div>
              )}

              {/* Status Badge Tag */}
              <div
                className="absolute -bottom-3 -left-3 z-10 text-white rounded-full px-3.5 py-1.5 font-mono text-[0.64rem] tracking-wider uppercase font-semibold flex items-center gap-2 shadow-lg"
                style={{
                  background: 'linear-gradient(180deg, #35322d, #141210 70%)',
                  border: '1px solid rgba(255,255,255,0.14)',
                  boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12)'
                }}
              >
                <Sparkles size={13} className="text-amber-400" />
                Available for hire
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
