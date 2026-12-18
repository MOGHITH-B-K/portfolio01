import React from 'react';
import { MapPin } from 'lucide-react';
import { Profile } from '../../types/portfolio';

interface AboutProps {
  profile: Profile;
}

export const About: React.FC<AboutProps> = ({ profile }) => {
  const bioParagraphs = (profile.bio || '')
    .split('\n')
    .filter((p) => p.trim().length > 0);

  const skills = Array.isArray(profile.skills) ? profile.skills : [];

  return (
    <section id="about" className="py-16 border-b border-black/5">
      <div className="max-w-[1080px] mx-auto px-6">
        {/* Section Header */}
        <div className="mb-10 flex items-end justify-between gap-4 flex-wrap">
          <div>
            <div className="font-mono text-xs tracking-widest uppercase text-[var(--ink-dim)] flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
              Background
            </div>
            <h2 className="font-display font-normal text-3xl sm:text-4xl text-[var(--ink)]">
              About Me
            </h2>
          </div>
          {profile.location && (
            <div className="flex items-center gap-1.5 text-sm font-medium text-[var(--ink-dim)] bg-white px-3.5 py-1.5 rounded-full border border-[var(--border)] shadow-sm">
              <MapPin size={15} className="text-[var(--accent)]" />
              <span>{profile.location}</span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-[1.2fr_0.8fr] gap-10 lg:gap-14 items-start">
          {/* Bio text */}
          <div className="space-y-4 text-base sm:text-[1.02rem] text-[var(--ink-dim)] leading-relaxed">
            {bioParagraphs.length > 0 ? (
              bioParagraphs.map((p, idx) => <p key={idx}>{p}</p>)
            ) : (
              <p>
                I'm a developer who enjoys turning problems into simple, elegant solutions.
              </p>
            )}
          </div>

          {/* Skills Cloud */}
          <div className="bg-white p-6 sm:p-7 rounded-2xl border border-[var(--border)] shadow-sm">
            <h3 className="font-mono text-xs tracking-widest uppercase text-[var(--ink-dim)] mb-4 font-semibold flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--sage)]" />
              Skills & Tech Stack
            </h3>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill, idx) => (
                <span
                  key={idx}
                  className={`font-mono text-xs px-3.5 py-1.5 rounded-full border transition-all ${
                    idx % 2 === 0
                      ? 'bg-[#e7e7e5] border-black/20 text-[#5c5954]'
                      : 'bg-white border-[var(--border)] text-[var(--ink-dim)]'
                  }`}
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
