import React from "react";

interface FormattedChatTextProps {
  text: string;
  whatsappUrl?: string | null;
}

const WA_REGEX = /https?:\/\/(?:wa\.me|api\.whatsapp\.com|whatsapp\.com)[^\s)\]]*/g;

function pisahkanLinkWA(text: string) {
  const daftarLink = text.match(WA_REGEX) || [];

  let teksBersih = text.replace(WA_REGEX, "");
  teksBersih = teksBersih.replace(/\(\s*\)/g, "");
  teksBersih = teksBersih.replace(/\[([^\]]+)\]\(\s*\)/g, "$1");

  return { teksBersih, daftarLink };
}

function renderBaris(baris: string) {
  // pecah berdasarkan link
  const bagianLink = baris.split(/(https?:\/\/[^\s]+)/g);

  return bagianLink.map((bagian, i) => {
    if (bagian.startsWith("http")) {
      return (
        <a
            key={i}
            href={bagian}
            target="_blank"
            rel="noopener noreferrer"
            className="break-all text-[#6B1D2F] underline"
        >
            {bagian}
        </a>
      );
    }

    const bagianTebal = bagian.split(/(\*\*[^*]+\*\*)/g);

    return (
      <React.Fragment key={i}>
        {bagianTebal.map((teks, j) => {
          if (teks.startsWith("**") && teks.endsWith("**")) {
            return (
              <strong key={j} className="font-semibold text-black">
                {teks.slice(2, -2)}
              </strong>
            );
          }
          return <span key={j}>{teks}</span>;
        })}
      </React.Fragment>
    );
  });
}

export function FormattedChatText({ text }: FormattedChatTextProps) {
  const { teksBersih, daftarLink } = pisahkanLinkWA(text);
  const semuaBaris = teksBersih.split("\n");

  return (
    <div className="flex flex-col gap-1 leading-relaxed">
      {semuaBaris.map((baris, index) => {
        const isi = baris.trim();

        if (isi === "") {
          return <div key={index} className="h-1" />;
        }

        // baris bernomor, contoh: "1. Judul"
        if (/^\d+\.\s/.test(isi)) {
          return (
            <div key={index} className="mt-2 font-medium text-black">
              {renderBaris(isi)}
            </div>
          );
        }

        if (isi.startsWith("- ") || isi.startsWith("* ")) {
          return (
            <div key={index} className="pl-3.5 text-black/70">
              • {renderBaris(isi.slice(2))}
            </div>
          );
        }

        // baris biasa
        return <p key={index}>{renderBaris(isi)}</p>;
      })}

      {daftarLink.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2 pt-1">
          {daftarLink.map((link, i) => (
            <a
              key={i}
              href={link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 bg-[#1A3C34] px-3.5 py-2 text-[10px] font-medium uppercase tracking-[0.12em] text-white hover:bg-[#132c26]"
            >
              Pesan via WhatsApp →
            </a>
          ))}
        </div>
      )}
    </div>
  );
}