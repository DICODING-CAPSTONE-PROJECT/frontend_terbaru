import { Arrow } from "./Icons";

export function Footer() {
  return (
    <footer id="contact" className="scroll-mt-20 bg-black py-16 text-white md:py-24">
      <div className="page-grid">
        <div className="grid gap-12 border-b border-white/20 pb-16 md:grid-cols-12 md:pb-24">
          <div className="md:col-span-7">
            <p className="font-serif text-4xl leading-tight md:text-6xl">
              Let flowers say
              <br />
              what words cannot.
            </p>
            <a
              className="mt-8 inline-flex items-center gap-5 border-b border-white pb-2 text-[10px] uppercase tracking-[0.18em]"
              href="https://wa.me/6285174140768?text=Halo%20Kalerose"
              target="_blank"
              rel="noreferrer"
            >
              Talk to our florist <Arrow diagonal />
            </a>
          </div>
          <div className="grid grid-cols-2 gap-8 text-xs leading-6 md:col-span-4 md:col-start-9">
            <div>
              <p className="mb-4 text-[9px] uppercase tracking-[0.2em] text-white/40">Visit</p>
              <p>Jl. Raya Gubeng No. 47</p>
              <p>No. 316 Space &middot; Surabaya</p>
              <p className="mt-2">Setiap hari &middot; 08:00 &mdash; 21:00 WIB</p>
              <a className="mt-2 block hover:text-white/60" href="tel:+6285174140768">
                0851-7414-0768
              </a>
            </div>
            <div>
              <p className="mb-4 text-[9px] uppercase tracking-[0.2em] text-white/40">Follow</p>
              <a
                className="block hover:text-white/60"
                href="https://www.instagram.com/kaleroseflorist/"
                target="_blank"
                rel="noreferrer"
              >
                @kaleroseflorist
              </a>
              <a
                className="block hover:text-white/60"
                href="https://www.tiktok.com/@kaleroseflorist"
                target="_blank"
                rel="noreferrer"
              >
                TikTok
              </a>
              <a className="block hover:text-white/60" href="mailto:hello@kalerose.id">
                Email
              </a>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-5 pt-8 md:flex-row md:items-end md:justify-between">
          <img
            className="h-auto w-[230px] md:w-[340px]"
            src="/images/kalerose-logo-white.png"
            alt="Kalerose Florist"
          />
          <div className="flex gap-8 text-[8px] uppercase tracking-[0.18em] text-white/40">
            <span>&copy; 2025 Kalerose</span>
            <a href="#privacy">Privacy</a>
          </div>
        </div>
      </div>
    </footer>
  );
}