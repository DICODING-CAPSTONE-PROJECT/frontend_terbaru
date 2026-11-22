import type { Dispatch, SetStateAction } from "react";
import { Arrow } from "./Icons";

interface NavbarProps {
  menuOpen: boolean;
  setMenuOpen: Dispatch<SetStateAction<boolean>>;
  closeMenu: () => void;
}

export function Navbar({ menuOpen, setMenuOpen, closeMenu }: NavbarProps) {
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-black/10 bg-[#F9F5F0]/90 backdrop-blur-md">
      <div className="page-grid relative flex h-[72px] items-center justify-between lg:h-[86px]">
        <nav className="hidden items-center gap-8 lg:flex" aria-label="Primary">
          <a className="nav-link" href="#home">
            Home
          </a>
          <a className="nav-link" href="#catalog">
            Catalog
          </a>
          <a className="nav-link" href="#custom">
            Custom Order
          </a>
        </nav>

        <button
          className="flex size-10 items-center justify-center lg:hidden"
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="relative block h-3.5 w-6">
            <span
              className={`absolute left-0 top-0 h-px w-6 bg-black transition-transform ${menuOpen ? "translate-y-[6px] rotate-45" : ""}`}
            />
            <span
              className={`absolute bottom-0 left-0 h-px w-6 bg-black transition-transform ${menuOpen ? "-translate-y-[7px] -rotate-45" : ""}`}
            />
          </span>
        </button>

        <a
          className="absolute left-1/2 flex -translate-x-1/2 items-center justify-center"
          href="#home"
          aria-label="Kalerose home"
        >
          <img
            className="h-auto w-[118px] lg:w-[148px]"
            src="/images/kalerose-logo-black.png"
            alt="Kalerose Florist"
          />
        </a>

        <nav className="hidden items-center gap-8 lg:flex" aria-label="Secondary">
          <a className="nav-link" href="#events">
            Events
          </a>
          <a className="nav-link" href="#about">
            About
          </a>
          <a className="nav-link" href="#contact">
            Contact
          </a>
        </nav>

        <a
          className="flex size-10 items-center justify-end lg:hidden"
          href="https://wa.me/6285174140768?text=Halo%20Kalerose"
          aria-label="Chat with Kalerose on WhatsApp"
        >
          <Arrow diagonal />
        </a>
      </div>

      {menuOpen && (
        <nav
          className="page-grid flex h-[calc(100vh-72px)] flex-col bg-[#F9F5F0] py-10 lg:hidden"
          aria-label="Mobile"
        >
          {[
            ["Home", "#home"],
            ["Catalog", "#catalog"],
            ["Custom Order", "#custom"],
            ["Events", "#events"],
            ["About", "#about"],
            ["Contact", "#contact"],
          ].map(([label, href], index) => (
            <a
              className="font-serif flex items-center justify-between border-b border-black/15 py-4 text-3xl"
              href={href}
              key={href}
              onClick={closeMenu}
            >
              {label}
              <span className="font-sans text-[10px] tracking-[0.2em]">0{index + 1}</span>
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}