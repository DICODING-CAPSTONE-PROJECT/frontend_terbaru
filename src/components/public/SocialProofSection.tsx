import { Arrow } from "./Icons";

export function SocialProofSection() {
  return (
    <section id="about" className="scroll-mt-20 bg-white py-24 md:py-40">
      <div className="page-grid">
        <div className="grid gap-8 border-b border-black pb-10 md:grid-cols-12 md:items-end md:pb-14">
          <div className="md:col-span-7">
            <p className="eyebrow mb-5">04 &middot; About the atelier</p>
            <h2 className="font-serif text-5xl leading-[0.95] tracking-[-0.045em] md:text-7xl">
              Flowers, made
              <br />
              personal.
            </h2>
          </div>
          <p className="max-w-md text-sm leading-7 text-black/55 md:col-span-4 md:col-start-9">
            Studio dan toko bunga modern di Surabaya yang merangkai bunga segar dengan pendekatan
            elegan, estetik, dan penuh perhatian.
          </p>
        </div>

        <div className="mt-12 grid gap-12 md:mt-20 md:grid-cols-12 md:items-center">
          <div className="relative md:col-span-5">
            <div className="aspect-[4/5] overflow-hidden bg-[#F4EFE9]">
              <img
                className="h-full w-full object-cover"
                src="https://images.unsplash.com/photo-1531058240690-006c446962d8?auto=format&fit=crop&w=1200&q=88"
                alt="Florist arranging fresh flowers at a studio worktable"
                loading="lazy"
              />
            </div>
            <div className="absolute -bottom-5 right-0 bg-[#6B1D2F] px-5 py-4 text-white md:-right-10 md:bottom-10 md:px-7 md:py-5">
              <p className="font-script text-3xl leading-none md:text-4xl">Rooted in Surabaya</p>
              <p className="mt-2 text-[8px] uppercase tracking-[0.2em] text-white/65">
                Flowers &middot; People &middot; Everyday moments
              </p>
            </div>
          </div>

          <div className="md:col-span-6 md:col-start-7">
            <p className="font-serif text-2xl leading-[1.5] tracking-[-0.025em] md:text-4xl md:leading-[1.4]">
              Kalerose percaya bahwa bunga bukan sekadar hadiah, tetapi cara yang lembut untuk
              menyampaikan rasa dan menandai sebuah momen.
            </p>
            <div className="mt-8 grid gap-6 text-sm leading-7 text-black/55 sm:grid-cols-2 md:mt-10">
              <p>
                Setiap bouquet, bloom box, dan dekorasi dirancang dengan komposisi yang personal,
                memadukan bunga segar dengan karakter penerimanya.
              </p>
              <p>
                Dari pesanan sehari-hari hingga event styling, tim kami menghadirkan pengalaman
                floral yang hangat dan relevan untuk Surabaya.
              </p>
            </div>
            <a
              className="button-outline mt-9"
              href="https://www.instagram.com/kaleroseflorist/"
              target="_blank"
              rel="noreferrer"
            >
              @kaleroseflorist <Arrow diagonal />
            </a>
          </div>
        </div>

        <div className="mt-24 md:mt-36">
          <div className="grid gap-6 md:grid-cols-12 md:items-end">
            <div className="md:col-span-5">
              <p className="eyebrow mb-4 text-[#6B1D2F]">What we do</p>
              <h3 className="font-serif text-4xl tracking-[-0.04em] md:text-6xl">
                From daily gestures
                <br />
                to grand occasions.
              </h3>
            </div>
            <p className="max-w-sm text-sm leading-7 text-black/55 md:col-span-4 md:col-start-9">
              Layanan floral yang dapat disesuaikan untuk kebutuhan personal, perayaan, maupun
              pengalaman kreatif bersama.
            </p>
          </div>

          <div className="mt-10 grid border-t border-black md:mt-14 md:grid-cols-2">
            {[
              [
                "01",
                "Bespoke Flowers",
                "Custom flower bouquet dan bloom box yang dirangkai sesuai momen, warna, dan cerita Anda.",
              ],
              [
                "02",
                "Same-day Delivery",
                "Pemesanan dan pengiriman di hari yang sama untuk wilayah Surabaya dan sekitarnya.",
              ],
              [
                "03",
                "Event Styling",
                "Dekorasi floral untuk intimate gathering, brand event, wedding, dan berbagai perayaan.",
              ],
              [
                "04",
                "Flower Classes",
                "Daily flower class dan creative experience interaktif untuk belajar merangkai bersama.",
              ],
            ].map(([number, title, description]) => (
              <article
                className="grid grid-cols-[44px_1fr] gap-4 border-b border-black py-7 md:gap-7 md:px-7 md:py-9 md:odd:border-r md:odd:pl-0"
                key={number}
              >
                <span className="font-serif text-xs text-[#6B1D2F]">{number}</span>
                <div>
                  <h4 className="font-serif text-2xl">{title}</h4>
                  <p className="mt-3 max-w-md text-xs leading-6 text-black/55">{description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="mt-20 grid bg-[#F9F5F0] md:mt-28 md:grid-cols-12">
          <div className="border-b border-black/15 p-7 md:col-span-5 md:border-b-0 md:border-r md:p-10 lg:p-12">
            <p className="eyebrow text-[#6B1D2F]">Visit Kalerose</p>
            <h3 className="mt-5 font-serif text-3xl leading-tight md:text-4xl">
              Our floral home
              <br />
              in Gubeng, Surabaya.
            </h3>
            <div className="mt-8 text-sm leading-7">
              <div>
                <p className="text-[9px] uppercase tracking-[0.17em] text-black/40">Gubeng</p>
                <p className="mt-1">
                  Jl. Raya Gubeng No. 47 &middot; No. 316 Space
                  <br />
                  Gubeng, Surabaya
                </p>
              </div>
            </div>
          </div>

          <div className="grid md:col-span-7 sm:grid-cols-2">
            <div className="border-b border-black/15 p-7 sm:border-b-0 sm:border-r md:p-10 lg:p-12">
              <p className="eyebrow text-black/40">Opening hours</p>
              <p className="mt-6 font-serif text-3xl">08.00 &mdash; 21.00</p>
              <p className="mt-2 text-xs leading-6 text-black/50">Setiap hari &middot; WIB</p>
              <a
                className="mt-8 inline-flex items-center gap-4 border-b border-black pb-2 text-[9px] uppercase tracking-[0.16em]"
                href="tel:+6285174140768"
              >
                0851-7414-0768 <Arrow diagonal />
              </a>
            </div>
            <div className="p-7 md:p-10 lg:p-12">
              <p className="eyebrow text-black/40">As featured in</p>
              <p className="mt-6 font-serif text-2xl leading-snug">Tugu Jatim</p>
              <p className="mt-2 font-serif text-2xl leading-snug">Kompas Surabaya</p>
              <p className="mt-6 text-xs leading-6 text-black/50">
                Diulas sebagai florist muda favorit dan ruang creative experience di Surabaya.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}