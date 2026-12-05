import { useState, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight, Check, Copy, Mail, Send } from 'lucide-react';
import { sendContactMessage } from '../lib/api';
import type { SocialLinks } from '../types/portfolio';
import { MagneticButton } from './MagneticButton';

interface ContactSectionProps {
  social: SocialLinks;
}

export function ContactSection({ social }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSent(false);
    setSubmitting(true);
    try {
      await sendContactMessage({ name, email, message });
      setSent(true);
      setName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengirim pesan.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyEmail = async () => {
    if (!social.email) return;
    try {
      await navigator.clipboard.writeText(social.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const channels = [
    { label: 'WhatsApp', value: 'Chat Langsung', href: social.whatsapp },
    { label: 'Instagram', value: 'Karya & Cerita Visual', href: social.instagram },
    { label: 'GitHub', value: 'Kode & Eksperimen', href: social.github },
    { label: 'LinkedIn', value: 'Profil Profesional', href: social.linkedin },
  ].filter((c) => c.href && c.href.trim().length > 0);

  return (
    <section
      id="contact"
      className="relative py-16 lg:py-24 overflow-hidden bg-gradient-to-b from-[#17122b] via-[#1c1535] to-[#130f24]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-[360px] w-[420px] rounded-full bg-violet-500/15 blur-[130px]"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
          {/* Left Info & Channels */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-5 space-y-6"
          >
            <div className="space-y-3">
              <p className="text-xs font-medium text-violet-300">Kontak</p>
              <h2 className="text-balance text-2xl sm:text-4xl font-semibold tracking-tight text-white">
                Mari Berkolaborasi
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-slate-300">
                Terbuka untuk proyek fotografi, desain, dan pengembangan web.
              </p>
            </div>

            {social.email && (
              <div className="rounded-2xl border border-violet-300/20 bg-[#231b42]/80 p-5 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs text-violet-200/75">Email Langsung</p>
                  <a
                    href={`mailto:${social.email}`}
                    className="mt-1 block truncate text-sm sm:text-base font-medium text-white hover:text-violet-300 transition-colors"
                  >
                    {social.email}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Salin alamat email"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-violet-300/20 bg-white/[0.06] px-3 py-2 text-xs font-medium text-slate-100 hover:bg-white/[0.12] shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Disalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Salin</span>
                    </>
                  )}
                </button>
              </div>
            )}

            <div className="space-y-3">
              {channels.map((channel, idx) => (
                <motion.a
                  key={channel.label}
                  href={channel.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  initial={{ opacity: 0, x: -12 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  whileHover={{ x: 4 }}
                  className="group flex items-center justify-between rounded-xl border border-violet-300/15 bg-[#231b42]/65 px-5 py-4 transition-colors hover:border-violet-400/50 hover:bg-[#2a214f]"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">{channel.label}</p>
                    <p className="text-xs text-slate-300">{channel.value}</p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-violet-300/70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-violet-200" />
                </motion.a>
              ))}
            </div>
          </motion.div>

          {/* Right Form */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="lg:col-span-7"
          >
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-violet-300/20 bg-[#21193f]/85 backdrop-blur-xl p-6 sm:p-8 space-y-6 shadow-[0_20px_50px_rgba(10,6,26,0.4)]"
            >
              <div className="flex items-center gap-3 pb-4 border-b border-violet-300/15">
                <Mail className="h-5 w-5 text-violet-300" />
                <h3 className="text-lg font-semibold text-white">Kirim Pesan</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-medium text-slate-200 mb-2">
                    Nama Lengkap
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Masukkan nama Anda"
                    className="w-full rounded-xl border border-violet-300/20 bg-[#120d24] px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-violet-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-xs font-medium text-slate-200 mb-2">
                    Alamat Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full rounded-xl border border-violet-300/20 bg-[#120d24] px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-violet-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-medium text-slate-200 mb-2">
                  Detail Pesan atau Kebutuhan Proyek
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ceritakan konsep, target waktu, atau pertanyaan Anda..."
                  className="w-full rounded-xl border border-violet-300/20 bg-[#120d24] px-4 py-3 text-sm text-white placeholder:text-slate-400 focus:border-violet-400 focus:outline-none resize-y"
                />
              </div>

              {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                  {error}
                </div>
              )}

              {sent && (
                <div className="flex items-center gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
                  <Check className="h-4 w-4 shrink-0" />
                  <span>Pesan Anda berhasil dikirim dan tersimpan di kotak masuk Admin.</span>
                </div>
              )}

              <div className="pt-2">
                <MagneticButton
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-7 py-3.5 text-sm font-semibold text-white shadow-[0_8px_28px_rgba(99,102,241,0.35)] transition-all hover:from-blue-500 hover:to-violet-500 disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  <span>{submitting ? 'Mengirim...' : 'Kirim Pesan'}</span>
                </MagneticButton>
              </div>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
