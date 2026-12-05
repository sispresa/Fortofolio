import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, MapPin } from 'lucide-react';
import type { AboutContent, SocialLinks } from '../types/portfolio';

interface AboutSectionProps {
  about: AboutContent;
  social: SocialLinks;
}

export function AboutSection({ about, social }: AboutSectionProps) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [about.profileImageUrl]);

  const socialItems = [
    { label: 'Instagram', href: social.instagram },
    { label: 'GitHub', href: social.github },
    { label: 'LinkedIn', href: social.linkedin },
    { label: 'WhatsApp', href: social.whatsapp },
    { label: 'Email', href: social.email ? `mailto:${social.email}` : '' },
  ].filter((item) => item.href && item.href.trim().length > 0);

  const coreSkills = (about.skills || []).slice(0, 3);
  const hobbies = about.hobbies || [];
  const organizations = about.organizations || [];

  return (
    <section
      id="about"
      className="relative py-16 lg:py-24 bg-gradient-to-b from-[#0b1933] via-[#0e2144] to-[#0a1730] border-b border-sky-300/10"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 h-[320px] w-[70vw] rounded-full bg-sky-500/10 blur-[120px]"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start"
        >
          {/* Compact Profile Card: Horizontal compact on Mobile, clean sticky card on Desktop */}
          <div className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="flex flex-row lg:flex-col items-center lg:items-start gap-4 lg:gap-5 rounded-2xl border border-sky-300/15 bg-[#12264d]/80 backdrop-blur-md p-4 sm:p-5 shadow-[0_16px_40px_rgba(4,12,28,0.35)]">
              <div className="relative h-20 w-20 sm:h-24 sm:w-24 lg:h-auto lg:w-full lg:aspect-[4/4.5] shrink-0 overflow-hidden rounded-xl border border-sky-200/20 bg-[#0b1831]">
                {!imgFailed && about.profileImageUrl ? (
                  <img
                    src={about.profileImageUrl}
                    alt={about.fullName}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-sky-900/60 to-[#0b1831]">
                    <span className="font-display text-xl font-semibold text-sky-300">
                      {about.fullName.slice(0, 2).toUpperCase()}
                    </span>
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1 space-y-2">
                <div>
                  <p className="text-[11px] text-sky-300/80">Profil</p>
                  <p className="truncate text-base lg:text-lg font-semibold text-white">
                    {about.fullName}
                  </p>
                </div>

                {about.location && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-200">
                    <MapPin className="h-3.5 w-3.5 text-sky-400 shrink-0" />
                    <span className="truncate">{about.location}</span>
                  </div>
                )}

                {socialItems.length > 0 && (
                  <div className="hidden lg:flex flex-wrap gap-x-4 gap-y-1.5 pt-3 border-t border-sky-300/15">
                    {socialItems.map((item) => (
                      <a
                        key={item.label}
                        href={item.href}
                        target={item.label === 'Email' ? undefined : '_blank'}
                        rel={item.label === 'Email' ? undefined : 'noopener noreferrer'}
                        className="group inline-flex items-center gap-1 text-xs font-medium text-slate-200 hover:text-sky-300 whitespace-nowrap"
                      >
                        <span>{item.label}</span>
                        <ArrowUpRight className="h-3 w-3 text-sky-300/70 group-hover:text-sky-300" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Concise Bio, Strictly 3 Core Skills, Education, Organizations, Hobbies */}
          <div className="lg:col-span-8 space-y-9">
            {/* Tentang Saya */}
            <div className="space-y-3">
              <p className="text-xs font-medium text-sky-400">Tentang Saya</p>
              <h2 className="text-balance text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                {about.headline}
              </h2>
              <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-slate-200">
                {about.bio}
              </p>
            </div>

            {/* 3 Keahlian Inti */}
            {coreSkills.length > 0 && (
              <div className="space-y-3.5 pt-6 border-t border-sky-300/15">
                <h3 className="text-sm font-semibold text-white">Keahlian Utama</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {coreSkills.map((skill, idx) => (
                    <div
                      key={`${skill}-${idx}`}
                      className="flex items-center justify-between rounded-xl border border-sky-300/15 bg-[#12264d]/75 px-4 py-3.5 transition-colors hover:border-sky-400/50"
                    >
                      <span className="text-sm font-semibold text-white">{skill}</span>
                      <span className="font-mono text-xs text-sky-300 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Riwayat Pendidikan & Riwayat Organisasi */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-sky-300/15">
              {/* Riwayat Pendidikan */}
              <div className="rounded-2xl border border-sky-300/15 bg-[#12264d]/75 p-5 space-y-4">
                <h3 className="text-sm font-semibold text-white">Riwayat Pendidikan</h3>
                <div className="space-y-4">
                  {about.education.map((edu) => (
                    <div
                      key={edu.id}
                      className="pb-3.5 border-b border-sky-300/10 last:border-b-0 last:pb-0"
                    >
                      <p className="font-mono text-[11px] text-sky-300 tabular-nums">
                        {edu.period}
                      </p>
                      <h4 className="mt-0.5 text-sm font-semibold text-white">{edu.degree}</h4>
                      <p className="text-xs text-slate-300">{edu.institution}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Riwayat Organisasi */}
              <div className="rounded-2xl border border-sky-300/15 bg-[#12264d]/75 p-5 space-y-4">
                <h3 className="text-sm font-semibold text-white">Riwayat Organisasi</h3>
                <div className="space-y-4">
                  {organizations.length === 0 ? (
                    <p className="text-xs text-slate-400">Belum ada riwayat organisasi.</p>
                  ) : (
                    organizations.map((org) => (
                      <div
                        key={org.id}
                        className="pb-3.5 border-b border-sky-300/10 last:border-b-0 last:pb-0"
                      >
                        <p className="font-mono text-[11px] text-sky-300 tabular-nums">
                          {org.period}
                        </p>
                        <h4 className="mt-0.5 text-sm font-semibold text-white">{org.role}</h4>
                        <p className="text-xs text-slate-200">{org.organization}</p>
                        {org.description && (
                          <p className="mt-1 text-xs text-slate-300">{org.description}</p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Hobi & Minat */}
            {hobbies.length > 0 && (
              <div className="space-y-3 pt-6 border-t border-sky-300/15">
                <h3 className="text-sm font-semibold text-white">Hobi & Minat</h3>
                <div className="flex flex-wrap gap-2">
                  {hobbies.map((hobby, idx) => (
                    <span
                      key={`${hobby}-${idx}`}
                      className="rounded-xl border border-sky-300/15 bg-[#12264d]/75 px-3.5 py-2 text-xs text-slate-100"
                    >
                      {hobby}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
