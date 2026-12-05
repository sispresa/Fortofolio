interface FooterProps {
  brandName: string;
  onNavigateSection: (id: string) => void;
  onOpenAdmin: () => void;
}

export function Footer({ brandName, onNavigateSection, onOpenAdmin }: FooterProps) {
  return (
    <footer className="border-t border-violet-300/10 bg-[#0b0916] py-10">
      <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-6 px-6 text-sm text-zinc-400">
        <p className="font-medium text-zinc-300">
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
          <button
            type="button"
            onClick={onOpenAdmin}
            className="text-blue-400 hover:text-blue-300 transition-colors"
          >
            Admin
          </button>
        </div>
      </div>
    </footer>
  );
}
