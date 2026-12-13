﻿import React, { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Arrow, FloralChatIcon } from "./Icons";
import {
  getStoredProducts,
  suggestedChatQuestions,
  type ChatMessage,
  type Product,
} from "../../data/kaleroseData";

export const CHAT_LOADING_MARKER = "__KALEROSE_LOADING__";

interface FloralChatbotWidgetProps {
  chatOpen: boolean;
  setChatOpen: (open: boolean) => void;
  chatMessages: ChatMessage[];
  chatInput: string;
  setChatInput: (value: string) => void;
  sendChatMessage: (question: string) => void;
  submitChatMessage: (event: FormEvent<HTMLFormElement>) => void;
  isChatLoading?: boolean;
  catalogProducts?: Product[];
}

interface SelectedChatProduct {
  name: string;
  price?: string;
  details: string[];
  image: string;
  catalogTargetName: string;
}

function renderInlineMarkdown(text: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|https?:\/\/[^\s)]+)/g);
  return parts.map((part, index) => {
    if (!part) return null;
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={index} className="font-semibold text-black">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return (
        <em key={index} className="italic text-black/70">
          {part.slice(1, -1)}
        </em>
      );
    }
    if (/^https?:\/\//.test(part)) {
      return (
        <a
          key={index}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="break-all font-medium text-[#1A3C34] underline hover:text-[#6B1D2F]"
        >
          {part}
        </a>
      );
    }
    return <span key={index}>{part}</span>;
  });
}

function resolveCatalogVisual(
  productName: string,
  detailLines: string[],
  products: Product[],
  itemIndex: number
): Product | undefined {
  if (!products.length) return undefined;

  const cleanName = productName
    .replace(/\([^)]*\)/g, "")
    .trim()
    .toLowerCase();

  const exactMatch = products.find((p) => p.name.trim().toLowerCase() === cleanName);
  if (exactMatch) return exactMatch;

  const partialMatch = products.find((p) => {
    const pName = p.name.trim().toLowerCase();
    return pName.includes(cleanName) || cleanName.includes(pName);
  });
  if (partialMatch) return partialMatch;

  const combined = `${cleanName} ${detailLines.join(" ")}`.toLowerCase();
  const tokens = cleanName.split(/\s+/).filter((t) => t.length >= 3);
  if (tokens.length > 0) {
    const tokenMatch = products.find((p) =>
      tokens.some((tok) => p.name.toLowerCase().includes(tok))
    );
    if (tokenMatch) return tokenMatch;
  }

  if (combined.includes("money") || combined.includes("uang")) {
    const moneyItem = products.find((p) => p.occasion.toLowerCase().includes("money"));
    if (moneyItem) return moneyItem;
  }
  if (combined.includes("artificial") || combined.includes("palsu")) {
    const artItem = products.find((p) => p.occasion.toLowerCase().includes("artificial"));
    if (artItem) return artItem;
  }
  if (combined.includes("special") || combined.includes("vase") || combined.includes("standing")) {
    const specialItem = products.find((p) => p.occasion.toLowerCase().includes("special"));
    if (specialItem) return specialItem;
  }

  return products[itemIndex % products.length];
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-3 py-1" role="status" aria-live="polite">
      <div className="flex items-center gap-1">
        <span className="size-2 animate-bounce rounded-full bg-[#6B1D2F] [animation-delay:-0.3s]" />
        <span className="size-2 animate-bounce rounded-full bg-[#6B1D2F] [animation-delay:-0.15s]" />
        <span className="size-2 animate-bounce rounded-full bg-[#6B1D2F]" />
      </div>
      <span className="text-[11px] font-medium text-black/65">
        Floral Assistant sedang menyiapkan jawaban...
      </span>
    </div>
  );
}

function FormattedBotMessage({
  text,
  fallbackWhatsappUrl,
  catalogProducts,
  onSelectProduct,
}: {
  text: string;
  fallbackWhatsappUrl?: string | null;
  catalogProducts: Product[];
  onSelectProduct: (item: SelectedChatProduct) => void;
}) {
  if (text === CHAT_LOADING_MARKER) {
    return <TypingIndicator />;
  }

  let extractedWhatsappUrl: string | null = fallbackWhatsappUrl ?? null;
  let extractedWhatsappLabel = "HUBUNGI ADMIN VIA WHATSAPP →";

  const cleanedSource = text
    .replace(/\[([^\]]+)\]\((https?:\/\/(?:wa\.me|api\.whatsapp\.com)\/[^)]+)\)/gi, (_m, label, url) => {
      extractedWhatsappUrl = url;
      extractedWhatsappLabel = label;
      return "";
    })
    .replace(/\(?(https?:\/\/(?:wa\.me|api\.whatsapp\.com)\/[^\s)]+)\)?/gi, (_m, url) => {
      extractedWhatsappUrl = url;
      return "";
    })
    .replace(/\s+\(\s*\)/g, "")
    .replace(/[ \t]{2,}/g, " ");

  const isServiceNotice =
    /kendala antrean|server sibuk|kendala koneksi|belum dapat memproses|batas permintaan tercapai/i.test(
      cleanedSource
    );

  const normalizedText = cleanedSource
    .replace(/\s+(\d+\.\s+\*\*)/g, "\n$1")
    .replace(/\s+(\*\s+\*?(?:Koleksi|Jenis|Karakter|Harga|Cocok))/gi, "\n  $1")
    .replace(/\s+(\(Setiap pembelian)/gi, "\n\n$1")
    .replace(/\s+(Apakah ada dari pilihan|Apakah Kakak mau)/gi, "\n\n$1");

  const lines = normalizedText.split("\n");
  const blocks: ReactNode[] = [];
  let productCounter = 0;

  if (isServiceNotice) {
    blocks.push(
      <div
        key="service-notice-badge"
        className="mb-2 inline-flex items-center gap-1.5 border border-[#6B1D2F]/25 bg-[#F9F5F0] px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-[#6B1D2F]"
      >
        <span>Info Layanan Assistant</span>
      </div>
    );
  }

  lines.forEach((rawLine, idx) => {
    const line = rawLine.trim();
    if (!line) {
      blocks.push(<div key={`space-${idx}`} className="h-1.5" />);
      return;
    }

    const numberedProductMatch = line.match(/^(\d+\.)\s+(.+)$/);
    if (numberedProductMatch) {
      const numberLabel = numberedProductMatch[1];
      const restText = numberedProductMatch[2];
      const currentOrder = productCounter++;

      const cleanParts = restText.replace(/\*\*/g, "").split(/[—–-]/);
      const productName = cleanParts[0]?.trim() || restText.replace(/\*\*/g, "");
      const productPrice = cleanParts[1]?.trim();

      const detailLines: string[] = [];
      for (let lookahead = idx + 1; lookahead < lines.length; lookahead++) {
        const nextLine = lines[lookahead].trim();
        if (!nextLine) continue;
        if (/^[\*\-•]\s+/.test(nextLine)) {
          detailLines.push(
            nextLine.replace(/^[\*\-•]\s+/, "").replace(/\*\*/g, "").replace(/\*/g, "")
          );
        } else {
          break;
        }
      }

      const visualProduct = resolveCatalogVisual(
        productName,
        detailLines,
        catalogProducts,
        currentOrder
      );

      blocks.push(
        <button
          key={`prod-${idx}`}
          type="button"
          onClick={() =>
            onSelectProduct({
              name: productName,
              price: productPrice,
              details: detailLines,
              image: visualProduct?.image ?? "/images/kalerose-logo-black.png",
              catalogTargetName: visualProduct?.name ?? productName,
            })
          }
          className="group mt-3 flex w-full items-center justify-between gap-3 border border-[#6B1D2F]/25 border-l-4 border-l-[#6B1D2F] bg-[#F9F5F0] px-3 py-2.5 text-left shadow-[0_2px_8px_rgba(0,0,0,0.04)] transition-all hover:-translate-y-0.5 hover:border-[#6B1D2F] hover:bg-[#F3ECE3] hover:shadow-md"
        >
          <div className="flex min-w-0 items-center gap-3">
            {visualProduct?.image && (
              <img
                src={visualProduct.image}
                alt={productName}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = "/images/kalerose-logo-black.png";
                }}
                className="size-11 shrink-0 border border-black/10 object-cover"
              />
            )}
            <div className="min-w-0">
              <div className="text-xs font-bold tracking-[0.02em] text-black group-hover:text-[#6B1D2F]">
                {numberLabel} {productName}
                {productPrice ? ` — ${productPrice}` : ""}
              </div>
              <span className="mt-0.5 block text-[10px] font-medium text-[#1A3C34]">
                Klik untuk melihat foto &amp; detail rangkaian &rarr;
              </span>
            </div>
          </div>

          <span className="shrink-0 border border-[#1A3C34]/25 bg-white px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-[#1A3C34] transition-colors group-hover:bg-[#1A3C34] group-hover:text-white">
            Lihat Foto
          </span>
        </button>
      );
      return;
    }

    const bulletMatch = line.match(/^[\*\-•]\s+(.+)$/);
    if (bulletMatch) {
      blocks.push(
        <div key={`bullet-${idx}`} className="flex items-start gap-2 pl-3 pt-1 text-black/75">
          <span className="mt-[2px] text-[10px] text-[#6B1D2F]">&bull;</span>
          <div className="flex-1">{renderInlineMarkdown(bulletMatch[1])}</div>
        </div>
      );
      return;
    }

    blocks.push(
      <p key={`p-${idx}`} className="leading-6 text-black/80">
        {renderInlineMarkdown(line)}
      </p>
    );
  });

  if (extractedWhatsappUrl) {
    blocks.push(
      <div key="wa-cta-button" className="pt-3.5">
        <a
          href={extractedWhatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 bg-[#1A3C34] px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white! transition-colors hover:bg-[#132C26]"
        >
          {extractedWhatsappLabel}
        </a>
      </div>
    );
  }

  return <div className="space-y-1">{blocks}</div>;
}

export function FloralChatbotWidget({
  chatOpen,
  setChatOpen,
  chatMessages,
  chatInput,
  setChatInput,
  sendChatMessage,
  submitChatMessage,
  isChatLoading = false,
  catalogProducts: propCatalogProducts,
}: FloralChatbotWidgetProps) {
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<SelectedChatProduct | null>(null);
  const [storedCatalog, setStoredCatalog] = useState<Product[]>(() => getStoredProducts());

  useEffect(() => {
    const syncCatalog = () => setStoredCatalog(getStoredProducts());
    syncCatalog();
    window.addEventListener("kalerose:products-updated", syncCatalog);
    return () => window.removeEventListener("kalerose:products-updated", syncCatalog);
  }, [chatOpen]);

  const catalogProducts = useMemo(
    () =>
      propCatalogProducts && propCatalogProducts.length > 0
        ? propCatalogProducts
        : storedCatalog,
    [propCatalogProducts, storedCatalog]
  );

  const conversationQuestions = suggestedChatQuestions.filter(
    (question) => question !== "Carikan bunga untuk saya"
  );

  const hasLoadingBubble =
    isChatLoading || chatMessages.some((msg) => msg.text === CHAT_LOADING_MARKER);

  useEffect(() => {
    if (!chatOpen) return;
    const timer = window.setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [chatMessages, chatOpen, hasLoadingBubble]);

  const handleJumpToCatalog = () => {
    const targetName = (selectedProduct?.catalogTargetName || selectedProduct?.name || "").trim();
    setSelectedProduct(null);
    setChatOpen(false);

    window.dispatchEvent(
      new CustomEvent("kalerose:focus-product", {
        detail: { productName: targetName },
      })
    );
  };

  return (
    <>
      {chatOpen && (
        <div className="fixed inset-0 z-[80] bg-black/55 backdrop-blur-sm">
          <section
            aria-label="Kalerose Floral Assistant"
            aria-modal="true"
            className="absolute inset-0 flex flex-col overflow-hidden bg-[#F9F5F0] text-black shadow-2xl md:inset-auto md:bottom-6 md:right-6 md:h-[min(88vh,820px)] md:w-[min(860px,calc(100vw-48px))] md:border md:border-white/20"
            role="dialog"
          >
            <header className="flex shrink-0 items-center justify-between bg-[#6B1D2F] px-5 py-4 text-white! md:px-7 md:py-5">
              <div className="flex items-center gap-4">
                <span className="flex size-11 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white!">
                  <FloralChatIcon />
                </span>
                <div>
                  <h3 className="font-serif text-lg font-normal leading-tight text-white! md:text-xl">
                    Kalerose Floral Assistant
                  </h3>
                  <span className="mt-1 block text-[9px] uppercase tracking-[0.18em] text-white/80!">
                    {hasLoadingBubble
                      ? "Sedang mengetik balasan…"
                      : "Ask anything · Flower Recommendations"}
                  </span>
                </div>
              </div>
              <button
                aria-label="Tutup Floral Assistant"
                className="flex size-10 items-center justify-center border border-white/30 text-2xl font-light leading-none text-white! transition-colors hover:bg-white hover:text-[#6B1D2F]!"
                onClick={() => setChatOpen(false)}
                type="button"
              >
                &times;
              </button>
            </header>

            <div className="flex-1 overflow-y-auto" aria-live="polite">
              <div className="flex min-h-full flex-col">
                <div className="flex-1 space-y-5 p-5 sm:p-7 md:p-9">
                  <div className="mb-8">
                    <span className="eyebrow block text-[#6B1D2F]!">
                      A conversation in bloom
                    </span>
                    <h2 className="mt-4 font-serif text-3xl tracking-[-0.035em] text-black! md:text-4xl">
                      Ada yang ingin Anda tanyakan?
                    </h2>
                    <span className="mt-3 block max-w-xl text-xs leading-6 text-black/60!">
                      Tanyakan tentang koleksi, pemesanan, pengiriman, atau workshop Kalerose.
                    </span>
                  </div>

                  {chatMessages.map((message) => {
                    const isNotice =
                      message.sender === "bot" &&
                      /kendala antrean|server sibuk|kendala koneksi|belum dapat memproses|batas permintaan tercapai/i.test(
                        message.text
                      );

                    return (
                      <div
                        className={`flex gap-3 ${message.sender === "user" ? "justify-end" : "justify-start"}`}
                        key={message.id}
                      >
                        {message.sender === "bot" && (
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#1A3C34] text-white!">
                            <FloralChatIcon />
                          </span>
                        )}
                        <div
                          className={`max-w-[85%] px-4 py-3.5 text-xs leading-6 sm:max-w-[78%] sm:px-5 ${
                            message.sender === "user"
                              ? "bg-[#6B1D2F] text-white!"
                              : isNotice
                                ? "border border-[#6B1D2F]/30 border-l-4 border-l-[#6B1D2F] bg-[#FFFDFB] text-black/85! shadow-xs"
                                : "border border-black/10 bg-white text-black/80! shadow-xs"
                          }`}
                        >
                          {message.sender === "bot" ? (
                            <FormattedBotMessage
                              text={message.text}
                              fallbackWhatsappUrl={message.whatsappUrl}
                              catalogProducts={catalogProducts}
                              onSelectProduct={setSelectedProduct}
                            />
                          ) : (
                            message.text
                          )}
                        </div>
                      </div>
                    );
                  })}

                  <div className="pt-3">
                    <span className="mb-3 block text-[8px] uppercase tracking-[0.16em] text-black/45!">
                      Mungkin Anda ingin bertanya
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {conversationQuestions.map((question) => (
                        <button
                          className="border border-black/15 bg-white px-3 py-2 text-left text-[9px] leading-4 tracking-[0.05em] text-black! transition-colors hover:border-[#6B1D2F] hover:text-[#6B1D2F]! disabled:cursor-not-allowed disabled:opacity-45"
                          disabled={hasLoadingBubble}
                          key={question}
                          onClick={() => sendChatMessage(question)}
                          type="button"
                        >
                          {question}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div ref={messagesEndRef} />
                </div>

                <form
                  className="sticky bottom-0 flex shrink-0 gap-3 border-t border-black/10 bg-white p-4 sm:p-5"
                  onSubmit={submitChatMessage}
                >
                  <label className="sr-only" htmlFor="floral-chat-question">
                    Tulis pertanyaan untuk Floral Assistant
                  </label>
                  <input
                    className="min-w-0 flex-1 border border-black/15 bg-[#F9F5F0] px-4 py-3 text-sm text-black! outline-none transition-colors placeholder:text-black/35 focus:border-[#6B1D2F] disabled:opacity-55"
                    disabled={hasLoadingBubble}
                    id="floral-chat-question"
                    onChange={(event) => setChatInput(event.target.value)}
                    placeholder={
                      hasLoadingBubble
                        ? "Menunggu jawaban Floral Assistant..."
                        : "Tulis pertanyaan Anda..."
                    }
                    type="text"
                    value={chatInput}
                  />
                  <button
                    aria-label="Kirim pertanyaan"
                    className="flex size-12 shrink-0 items-center justify-center bg-[#6B1D2F] text-white! transition-colors hover:bg-[#511323] disabled:cursor-not-allowed disabled:opacity-40"
                    disabled={!chatInput.trim() || hasLoadingBubble}
                    type="submit"
                  >
                    <Arrow />
                  </button>
                </form>
              </div>
            </div>

            {selectedProduct && (
              <div
                className="fixed inset-0 z-[95] flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
                onClick={() => setSelectedProduct(null)}
              >
                <div
                  className="w-full max-w-md overflow-hidden border border-black/15 bg-[#F9F5F0] shadow-2xl"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between bg-[#6B1D2F] px-5 py-3.5 text-white!">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.16em]">
                      Foto &amp; Detail Produk
                    </span>
                    <button
                      type="button"
                      onClick={() => setSelectedProduct(null)}
                      className="text-xl leading-none text-white/80 hover:text-white"
                      aria-label="Tutup preview gambar"
                    >
                      &times;
                    </button>
                  </div>

                  {selectedProduct.image && (
                    <div className="aspect-[4/3] w-full overflow-hidden bg-white">
                      <img
                        src={selectedProduct.image}
                        alt={selectedProduct.name}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = "/images/kalerose-logo-black.png";
                        }}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}

                  <div className="p-5">
                    <div className="flex items-baseline justify-between gap-3">
                      <h4 className="font-serif text-xl text-black">
                        {selectedProduct.name}
                      </h4>
                      {selectedProduct.price && (
                        <span className="shrink-0 text-xs font-semibold text-[#1A3C34]">
                          {selectedProduct.price}
                        </span>
                      )}
                    </div>

                    {selectedProduct.details.length > 0 && (
                      <ul className="mt-3 space-y-1.5 border-t border-black/10 pt-3 text-xs leading-5 text-black/75">
                        {selectedProduct.details.map((detail, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-[#6B1D2F]">&bull;</span>
                            <span>{detail}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-5 flex gap-2.5">
                      <button
                        type="button"
                        onClick={handleJumpToCatalog}
                        className="flex-1 bg-[#1A3C34] px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-white! transition-colors hover:bg-[#132C26]"
                      >
                        Lihat di Katalog &rarr;
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedProduct(null)}
                        className="border border-black/20 bg-white px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-black hover:bg-black/5"
                      >
                        Tutup
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {!chatOpen && (
        <div className="fixed bottom-5 right-5 z-[60] md:bottom-7 md:right-7">
          <button
            aria-label="Buka Kalerose Floral Assistant"
            className="group relative flex size-14 items-center justify-center rounded-full bg-[#6B1D2F] text-white! shadow-[0_12px_35px_rgba(107,29,47,0.35)] transition-transform hover:-translate-y-1 md:size-16"
            onClick={() => setChatOpen(true)}
            type="button"
          >
            <FloralChatIcon />
            <span className="absolute right-0 top-0 size-3 rounded-full border-2 border-[#F9F5F0] bg-[#1A3C34]" />
          </button>
        </div>
      )}
    </>
  );
}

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
  if (text === CHAT_LOADING_MARKER) {
    return <TypingIndicator />;
  }

  const { teksBersih, daftarLink } = pisahkanLinkWA(text);
  const semuaBaris = teksBersih.split("\n");

  return (
    <div className="flex flex-col gap-1 leading-relaxed">
      {semuaBaris.map((baris, index) => {
        const isi = baris.trim();

        if (isi === "") {
          return <div key={index} className="h-1" />;
        }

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
              - {renderBaris(isi.slice(2))}
            </div>
          );
        }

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