import React from 'react';
import { MapPin } from 'lucide-react';
import { Experience, Education } from '../../types/portfolio';
import { sortByOrder } from '../../utils/order';

interface ExperienceEducationProps {
  experience: Experience[];
  education: Education[];
}

export const ExperienceEducation: React.FC<ExperienceEducationProps> = ({ experience, education }) => {
  const sortedExperience = sortByOrder(experience);
  const sortedEducation = sortByOrder(education);

  return (
    <section id="experience" className="py-16 border-b border-black/5">
      <div className="max-w-[1080px] mx-auto px-6">
        {/* Section Header */}
        <div className="mb-12 flex items-end justify-between gap-4 flex-wrap">
          <div>
            <div className="font-mono text-xs tracking-widest uppercase text-[var(--ink-dim)] flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
              Career & Studies
            </div>
            <h2 className="font-display font-normal text-3xl sm:text-4xl text-[var(--ink)]">
              Experience & Education
            </h2>
          </div>
          <div className="font-mono text-xs text-[var(--ink-faint)]">
            {sortedExperience.length} roles • {sortedEducation.length} academic entries
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-12 lg:gap-14 items-start">
          {/* Experience Timeline */}
          <div>
            <div className="font-mono text-xs tracking-wider uppercase text-[var(--ink-dim)] flex items-center gap-2 mb-6 font-semibold">
              <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
              Work History
            </div>

            {sortedExperience.length === 0 ? (
              <div className="p-8 text-center border-2 border-dashed border-[var(--border-strong)] rounded-2xl text-[var(--ink-faint)] text-sm">
                No experience entries added yet.
              </div>
            ) : (
              <div className="relative pl-8 border-l-2 border-[var(--border)] space-y-9 ml-2">
                {sortedExperience.map((exp) => (
                  <div key={exp.id} className="relative group">
                    {/* Circle marker */}
                    <div className="absolute -left-[39px] top-1.5 w-3.5 h-3.5 rounded-full bg-[var(--bg)] border-[3px] border-[var(--accent)]" />

                    <div className="font-mono text-xs text-[var(--accent)] font-medium mb-1">
                      {exp.period}
                    </div>

                    <div className="flex items-baseline gap-2.5 flex-wrap">
                      <h3 className="text-lg font-bold text-[var(--ink)]">{exp.role}</h3>
                      {exp.org && (
                        <span className="text-sm font-semibold text-[var(--ink-dim)]">
                          @ {exp.org}
                        </span>
                      )}
                      {exp.type && (
                        <span className="font-mono text-[0.64rem] tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-[var(--accent-soft)] text-[var(--accent-deep)] font-semibold">
                          {exp.type}
                        </span>
                      )}
                    </div>

                    {exp.location && (
                      <div className="flex items-center gap-1.5 text-xs text-[var(--ink-faint)] mt-1 mb-2">
                        <MapPin size={13} />
                        <span>{exp.location}</span>
                      </div>
                    )}

                    {exp.description && (
                      <p className="text-sm text-[var(--ink-dim)] leading-relaxed mt-2 max-w-[64ch]">
                        {exp.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Education Cards */}
          <div>
            <div className="font-mono text-xs tracking-wider uppercase text-[var(--ink-dim)] flex items-center gap-2 mb-6 font-semibold">
              <span className="w-2 h-2 rounded-full bg-[var(--sage)]" />
              Academic Background
            </div>

            {sortedEducation.length === 0 ? (
              <div className="p-8 text-center border-2 border-dashed border-[var(--border-strong)] rounded-2xl text-[var(--ink-faint)] text-sm">
                No education entries added yet.
              </div>
            ) : (
              <div className="space-y-4">
                {sortedEducation.map((edu) => (
                  <div
                    key={edu.id}
                    className="relative bg-white border border-[var(--border)] border-t-[3px] border-t-[#707070] rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="pr-16">
                      <h4 className="font-bold text-base text-[var(--ink)] leading-snug">
                        {edu.degree}
                      </h4>
                      {edu.institution && (
                        <div className="text-sm font-semibold text-[var(--accent)] mt-1">
                          {edu.institution}
                        </div>
                      )}
                      {edu.period && (
                        <div className="font-mono text-xs text-[var(--ink-faint)] mt-1">
                          {edu.period}
                        </div>
                      )}
                    </div>

                    {edu.grade && (
                      <div className="absolute top-5 right-5 font-mono text-[0.66rem] px-2.5 py-1 rounded-full bg-[#e7e7e5] text-[#5c5954] font-semibold">
                        {edu.grade}
                      </div>
                    )}

                    {edu.description && (
                      <p className="text-sm text-[var(--ink-dim)] leading-relaxed mt-3 pt-3 border-t border-black/5">
                        {edu.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
