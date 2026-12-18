import React from 'react';
import { ExternalLink } from 'lucide-react';
import { Project } from '../../types/portfolio';
import { sortByOrder } from '../../utils/order';

interface ProjectsProps {
  projects: Project[];
}

export const Projects: React.FC<ProjectsProps> = ({ projects }) => {
  const sortedProjects = sortByOrder(projects);

  return (
    <section id="projects" className="py-16 border-b border-black/5">
      <div className="max-w-[1080px] mx-auto px-6">
        {/* Section Header */}
        <div className="mb-10 flex items-end justify-between gap-4 flex-wrap">
          <div>
            <div className="font-mono text-xs tracking-widest uppercase text-[var(--ink-dim)] flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
              Selected Works
            </div>
            <h2 className="font-display font-normal text-3xl sm:text-4xl text-[var(--ink)]">
              Featured Projects
            </h2>
          </div>
          <div className="font-mono text-xs text-[var(--ink-faint)]">
            {sortedProjects.length} {sortedProjects.length === 1 ? 'project' : 'projects'}
          </div>
        </div>

        {sortedProjects.length === 0 ? (
          <div className="p-12 text-center border-2 border-dashed border-[var(--border-strong)] rounded-2xl text-[var(--ink-faint)] text-sm">
            No projects showcased yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {sortedProjects.map((p) => (
              <div
                key={p.id}
                className="group bg-white border border-[var(--border)] rounded-2xl overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-1.5 hover:shadow-xl hover:border-[var(--border-strong)]"
              >
                {/* Thumbnail */}
                <div className="h-44 bg-[#edecE8] flex items-center justify-center overflow-hidden border-b border-[var(--border)] relative">
                  {p.image ? (
                    <img
                      src={p.image}
                      alt={p.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  ) : (
                    <div className="font-display text-4xl text-[var(--ink-faint)] select-none">
                      ✦
                    </div>
                  )}
                </div>

                {/* Card Body */}
                <div className="p-6 flex flex-col flex-1 gap-3">
                  <h3 className="font-bold text-lg text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                    {p.title}
                  </h3>

                  <p className="text-sm text-[var(--ink-dim)] leading-relaxed flex-1">
                    {p.description}
                  </p>

                  {/* Tech stack tags */}
                  {p.tech && p.tech.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {p.tech.map((t, idx) => (
                        <span
                          key={idx}
                          className="font-mono text-[0.68rem] px-2.5 py-1 rounded-md bg-[#e7e7e5] text-[#5c5954] font-medium"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Links */}
                  <div className="flex items-center gap-4 pt-3 mt-auto border-t border-black/5 font-mono text-xs uppercase tracking-wider font-semibold">
                    {p.link && (
                      <a
                        href={p.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[var(--accent)] hover:underline"
                      >
                        Live Demo
                        <ExternalLink size={13} />
                      </a>
                    )}
                    {p.repo && (
                      <a
                        href={p.repo}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[var(--ink-dim)] hover:text-[var(--ink)] hover:underline"
                      >
                        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
                        </svg>
                        Code
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
