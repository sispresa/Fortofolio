import { useRef } from 'react';

interface FooterProps {
  brandName: string;
  onNavigateSection: (id: string) => void;
  onSecretAdminTrigger: () => void;
}

export function Footer({
  brandName,
  onNavigateSection,
  onSecretAdminTrigger,
}: FooterProps) {
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Hidden owner trigger: 5 rapid taps on the copyright notice opens Admin stealthily on any device
  const handleCopyrightTap = () => {
    tapCountRef.current += 1;
    if (tapTimerRef.current) clearTimeout(tapTimerRef.current);

    if (tapCountRef.current >= 5) {
      tapCountRef.current = 0;
      onSecretAdminTrigger();
      return;
    }

    tapTimerRef.current = setTimeout(() => {
      tapCountRef.current = 0;
    }, 1500);
  };

  return (
    <footer className="border-t border-violet-300/10 bg-[#0b0916] py-10">
      <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-6 px-6 text-sm text-zinc-400">
        <p
          onClick={handleCopyrightTap}
          className="font-medium text-zinc-300 select-none"
        >
          © {new Date().getFullYear()} {brandName}. Seluruh hak cipta dilindungi.
        </p>

        <div className="flex flex-wrap items-center gap-6">
          <button
            type="button"
            onClick={() => onNavigateSection('home')}
            className="hover:text-white transition-colors"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('about')}
            className="hover:text-white transition-colors"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('portfolio')}
            className="hover:text-white transition-colors"
          >
            Portfolio
          </button>
          <button
            type="button"
            onClick={() => onNavigateSection('contact')}
            className="hover:text-white transition-colors"
          >
            Contact
          </button>
        </div>
      </div>
    </footer>
  );
}
