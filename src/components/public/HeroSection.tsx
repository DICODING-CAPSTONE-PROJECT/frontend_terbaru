import { Arrow } from "./Icons";

export function HeroSection() {
  return (
    <section
      id="home"
      className="page-grid grid min-h-[900px] scroll-mt-20 items-end gap-10 pb-12 pt-32 md:min-h-screen md:grid-cols-12 md:pb-8 md:pt-36"
    >
      <div className="relative z-10 md:col-span-7 md:pb-24">
        <p className="eyebrow mb-10">Floral atelier &middot; Surabaya</p>
       <h1 className="font-display max-w-[760px] text-6xl leading-[0.92] tracking-[-0.04em] sm:text-7xl md:text-8xl">
  Kalerose
  <span className="block md:ml-[12%]">Floral Art</span>
</h1>
        <div className="mt-12 max-w-xl md:ml-[16%] md:mt-16">
          <p className="font-serif max-w-md text-xl leading-relaxed md:text-2xl">
            Bunga yang dirangkai pelan, untuk cerita yang ingin dikenang.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <a className="button-primary" href="#catalog">
              Lihat Katalog <Arrow />
            </a>
            <a className="button-outline" href="#custom">
              Custom Order <Arrow diagonal />
            </a>
          </div>
        </div>
      </div>

      <div className="relative md:col-span-5 md:h-[73vh] md:min-h-[580px]">
        <div className="h-[510px] overflow-hidden md:h-full">
          <img
            className="h-full w-full object-cover"
            src="https://images.unsplash.com/photo-1659519677228-4ae11f3f79d7?auto=format&fit=crop&w=1200&q=90"
            alt="Florist holding a romantic seasonal bouquet"
          />
        </div>
        <div className="absolute -left-5 bottom-8 bg-white px-5 py-4 md:-left-16 md:bottom-12 md:px-7">
          <p className="font-script text-3xl leading-none text-[#6B1D2F] md:text-4xl">
            Made in bloom
          </p>
          <p className="mt-2 text-[9px] uppercase tracking-[0.2em] text-black/55">
            Seasonal &middot; Personal &middot; Thoughtful
          </p>
        </div>
      </div>
    </section>
  );
}