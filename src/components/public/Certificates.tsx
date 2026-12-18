import React from 'react';
import { Award, ExternalLink } from 'lucide-react';
import { Certificate } from '../../types/portfolio';
import { sortByOrder } from '../../utils/order';

interface CertificatesProps {
  certificates: Certificate[];
}

export const Certificates: React.FC<CertificatesProps> = ({ certificates }) => {
  // Sort certificates orderly based on assigned admin number, without displaying the number
  const sortedCertificates = sortByOrder(certificates);

  return (
    <section id="certificates" className="py-16 border-b border-black/5">
      <div className="max-w-[1080px] mx-auto px-6">
        {/* Section Header */}
        <div className="mb-10 flex items-end justify-between gap-4 flex-wrap">
          <div>
            <div className="font-mono text-xs tracking-widest uppercase text-[var(--ink-dim)] flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />
              Credentials
            </div>
            <h2 className="font-display font-normal text-3xl sm:text-4xl text-[var(--ink)]">
              Certificates & Honors
            </h2>
          </div>
          <div className="font-mono text-xs text-[var(--ink-faint)]">
            {sortedCertificates.length} {sortedCertificates.length === 1 ? 'certificate' : 'certificates'}
          </div>
        </div>

        {sortedCertificates.length === 0 ? (
          <div className="p-12 text-center border-2 border-dashed border-[var(--border-strong)] rounded-2xl text-[var(--ink-faint)] text-sm">
            No certificates added yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {sortedCertificates.map((cert) => {
              const link = (cert.link || '').trim();
              const hasLink = Boolean(link);

              const content = (
                <div
                  className={`bg-white border border-[var(--border)] border-l-[3.5px] border-l-[#8e8b86] rounded-xl p-5 flex gap-4 items-start shadow-sm transition-all duration-150 ${
                    hasLink ? 'hover:shadow-md hover:border-l-[var(--accent)] cursor-pointer' : ''
                  }`}
                >
                  {/* Thumbnail / Icon */}
                  {cert.image ? (
                    <img
                      src={cert.image}
                      alt={cert.title}
                      className="w-14 h-14 rounded-xl object-cover border border-[var(--border)] flex-shrink-0 shadow-sm"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#f0efec] to-[#dcdad6] flex items-center justify-center text-[#8e8b86] flex-shrink-0">
                      <Award size={22} />
                    </div>
                  )}

                  {/* Body */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-base text-[var(--ink)] leading-snug line-clamp-2">
                      {cert.title}
                    </h3>
                    <div className="text-xs text-[var(--ink-dim)] mt-1 flex items-center gap-1.5 flex-wrap">
                      <span>{cert.issuer}</span>
                      {cert.date && (
                        <>
                          <span className="text-[var(--ink-faint)]">•</span>
                          <span>{cert.date}</span>
                        </>
                      )}
                    </div>

                    {(cert.cred_id || cert.credId) && (
                      <div className="font-mono text-[0.7rem] text-[var(--ink-faint)] mt-1">
                        ID: {cert.cred_id || cert.credId}
                      </div>
                    )}

                    {hasLink && (
                      <div className="font-mono text-[0.7rem] uppercase tracking-wider font-semibold text-[var(--accent)] mt-2 inline-flex items-center gap-1 hover:underline">
                        View full certificate
                        <ExternalLink size={12} />
                      </div>
                    )}
                  </div>
                </div>
              );

              return hasLink ? (
                <a
                  key={cert.id}
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-inherit no-underline"
                >
                  {content}
                </a>
              ) : (
                <div key={cert.id}>{content}</div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
