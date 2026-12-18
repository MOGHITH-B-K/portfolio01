import React from 'react';
import { Mail, Phone, MapPin, ExternalLink } from 'lucide-react';
import { Contact as ContactType } from '../../types/portfolio';

interface ContactProps {
  contact: ContactType;
}

export const Contact: React.FC<ContactProps> = ({ contact }) => {
  return (
    <section id="contact" className="py-20">
      <div className="max-w-[1080px] mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 lg:gap-16 items-start">
          {/* Left Heading Column */}
          <div>
            <div className="font-mono text-xs tracking-widest uppercase text-[var(--ink-dim)] flex items-center gap-2 mb-3">
              <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
              Get in Touch
            </div>
            <h2 className="font-display font-normal text-4xl sm:text-5xl text-[var(--ink)] leading-tight">
              Let's build something <em className="italic text-[var(--accent)]">remarkable</em> together.
            </h2>
            <p className="text-[var(--ink-dim)] mt-4 text-base sm:text-lg max-w-[42ch] leading-relaxed">
              {contact.sub ||
                'Have a project in mind, a question, or just want to say hello? My inbox is always open.'}
            </p>

            {/* Social Links Row */}
            {contact.socials && contact.socials.length > 0 && (
              <div className="flex flex-wrap gap-3 mt-8">
                {contact.socials.map((s, idx) => (
                  <a
                    key={idx}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold border-2 border-[var(--border-strong)] text-[var(--ink)] hover:bg-[var(--ink)] hover:text-white hover:border-[var(--ink)] transition-all duration-150"
                  >
                    <span>{s.label}</span>
                    <ExternalLink size={14} />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Right Contact Info Cards */}
          <div className="space-y-3">
            {contact.email && (
              <a
                href={`mailto:${contact.email}`}
                className="flex items-center gap-4 p-4 sm:p-5 rounded-2xl border border-[var(--border)] bg-white shadow-sm hover:shadow-md transition-shadow group"
              >
                <div className="w-11 h-11 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                  <Mail size={18} />
                </div>
                <div>
                  <div className="font-mono text-[0.66rem] tracking-widest uppercase text-[var(--ink-faint)]">
                    Email
                  </div>
                  <div className="font-semibold text-base text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors break-all">
                    {contact.email}
                  </div>
                </div>
              </a>
            )}

            {contact.phone && (
              <a
                href={`tel:${contact.phone}`}
                className="flex items-center gap-4 p-4 sm:p-5 rounded-2xl border border-[var(--border)] bg-white shadow-sm hover:shadow-md transition-shadow group"
              >
                <div className="w-11 h-11 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                  <Phone size={18} />
                </div>
                <div>
                  <div className="font-mono text-[0.66rem] tracking-widest uppercase text-[var(--ink-faint)]">
                    Phone
                  </div>
                  <div className="font-semibold text-base text-[var(--ink)] group-hover:text-[var(--accent)] transition-colors">
                    {contact.phone}
                  </div>
                </div>
              </a>
            )}

            {contact.location && (
              <div className="flex items-center gap-4 p-4 sm:p-5 rounded-2xl border border-[var(--border)] bg-white shadow-sm">
                <div className="w-11 h-11 rounded-xl bg-[var(--accent-soft)] text-[var(--accent)] flex items-center justify-center flex-shrink-0">
                  <MapPin size={18} />
                </div>
                <div>
                  <div className="font-mono text-[0.66rem] tracking-widest uppercase text-[var(--ink-faint)]">
                    Location
                  </div>
                  <div className="font-semibold text-base text-[var(--ink)]">
                    {contact.location}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
