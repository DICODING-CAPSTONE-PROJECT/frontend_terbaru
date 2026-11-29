import { useEffect, useRef, type FormEvent } from "react";
import { Arrow, FloralChatIcon } from "./Icons";
import { FormattedChatText } from "./FormattedChatText";
import {
  suggestedChatQuestions,
  chatQuestions,
  rupiah,
  type Product,
  type ChatMessage,
  type ChatAnswers,
} from "../../data/kaleroseData";

const WA_NUMBER = import.meta.env.VITE_WA_NUMBER || "6285174140768";

interface FloralChatbotWidgetProps {
  chatOpen: boolean;
  setChatOpen: (open: boolean) => void;
  chatMode: "conversation" | "recommendation";
  chatMessages: ChatMessage[];
  chatStep: number;
  chatComplete: boolean;
  chatAnswers: ChatAnswers;
  chatRecommendations: Product[];
  chatInput: string;
  isChatLoading: boolean;
  setChatInput: (value: string) => void;
  answerChatQuestion: (value: string) => void;
  sendChatMessage: (question: string) => void;
  submitChatMessage: (event: FormEvent<HTMLFormElement>) => void;
  restartChat: () => void;
  returnToConversation: () => void;
  goToPreviousChatQuestion: () => void;
  chatWhatsAppMessage: (product: Product) => string;
}

export function FloralChatbotWidget({
  chatOpen,
  setChatOpen,
  chatMode,
  chatMessages,
  chatStep,
  chatComplete,
  chatAnswers,
  chatRecommendations,
  chatInput,
  isChatLoading,
  setChatInput,
  answerChatQuestion,
  sendChatMessage,
  submitChatMessage,
  restartChat,
  returnToConversation,
  goToPreviousChatQuestion,
  chatWhatsAppMessage,
}: FloralChatbotWidgetProps) {
  // Auto-scroll ke pesan terbaru
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
  if (chatOpen && chatMode === "conversation") {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }
  }, [chatMessages, isChatLoading, chatOpen, chatMode]);
  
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
            <header className="flex shrink-0 items-center justify-between bg-[#6B1D2F] px-5 py-4 text-white md:px-7 md:py-5">
              <div className="flex items-center gap-4">
                <span className="flex size-11 items-center justify-center rounded-full border border-white/30 bg-white/10">
                  <FloralChatIcon />
                </span>
                <div>
                  <p className="font-serif text-lg leading-tight md:text-xl">
                    Kalerose Floral Assistant
                  </p>
                  <p className="mt-1 text-[8px] uppercase tracking-[0.18em] text-white/60">
                    Ask anything &middot; Flower recommendations
                  </p>
                </div>
              </div>
              <button
                aria-label="Tutup Floral Assistant"
                className="flex size-10 items-center justify-center border border-white/30 text-2xl font-light leading-none transition-colors hover:bg-white hover:text-[#6B1D2F]"
                onClick={() => setChatOpen(false)}
                type="button"
              >
                &times;
              </button>
            </header>

            {chatMode === "recommendation" && (
              <div className="h-1 shrink-0 bg-[#E8DDD3]">
                <div
                  className="h-full bg-[#1A3C34] transition-all duration-500"
                  style={{
                    width: chatComplete
                      ? "100%"
                      : `${((chatStep + 1) / chatQuestions.length) * 100}%`,
                  }}
                />
              </div>
            )}

            <div className="flex-1 overflow-y-auto" aria-live="polite">
              {chatMode === "conversation" ? (
                <div className="flex min-h-full flex-col">
                  <div className="flex-1 space-y-5 p-5 sm:p-7 md:p-9">
                    <div className="mb-8">
                      <p className="eyebrow text-[#6B1D2F]">A conversation in bloom</p>
                      <h2 className="mt-4 font-serif text-3xl tracking-[-0.035em] md:text-4xl">
                        Ada yang ingin Anda tanyakan?
                      </h2>
                      <p className="mt-3 max-w-xl text-xs leading-6 text-black/50">
                        Tanyakan tentang koleksi, pemesanan, pengiriman, atau biarkan kami membantu
                        menemukan bunga yang tepat.
                      </p>
                    </div>

                    {chatMessages.map((message) => (
                      <div
                        className={`flex gap-3 ${message.sender === "user" ? "justify-end" : "justify-start"}`}
                        key={message.id}
                      >
                        {message.sender === "bot" && (
                          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#1A3C34] text-white">
                            <FloralChatIcon />
                          </span>
                        )}
                        <div
                          className={`max-w-[82%] px-4 py-3 text-xs leading-6 sm:max-w-[72%] sm:px-5 ${
                            message.sender === "user"
                              ? "bg-[#6B1D2F] text-white"
                              : "border border-black/10 bg-white text-black/75"
                          }`}
                        >
                          {message.sender === "bot" ? (
                            <FormattedChatText text={message.text} whatsappUrl={message.whatsappUrl} />                          
                          ): 
                          (
                            <p>{message.text}</p>
                          )}
                        </div>
                      </div>
                    ))}

                    {isChatLoading && (
                      <div className="flex gap-3">
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#1A3C34] text-white">
                          <FloralChatIcon />
                        </span>
                        <div className="border border-black/10 bg-white px-4 py-3 text-xs text-black/50">
                          Floral Assistant sedang mengetik...
                        </div>
                      </div>
                    )}

                    {/* Penanda untuk auto-scroll */}
                    <div ref={bottomRef} />

                    <div className="pt-3">
                      <p className="mb-3 text-[8px] uppercase tracking-[0.16em] text-black/35">
                        Mungkin Anda ingin bertanya
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {suggestedChatQuestions.map((question) => (
                          <button
                            className={`border px-3 py-2 text-left text-[9px] leading-4 tracking-[0.05em] transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                              question === "Carikan bunga untuk saya"
                                ? "border-[#6B1D2F] bg-[#6B1D2F] text-white hover:bg-[#511323]"
                                : "border-black/15 bg-white hover:border-[#6B1D2F] hover:text-[#6B1D2F]"
                            }`}
                            disabled={isChatLoading}
                            key={question}
                            onClick={() => sendChatMessage(question)}
                            type="button"
                          >
                            {question}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <form
                    className="sticky bottom-0 flex shrink-0 gap-3 border-t border-black/10 bg-white p-4 sm:p-5"
                    onSubmit={submitChatMessage}
                  >
                    <label className="sr-only" htmlFor="floral-chat-question">
                      Tulis pertanyaan untuk Floral Assistant
                    </label>
                    <input
                      className="min-w-0 flex-1 border border-black/15 bg-[#F9F5F0] px-4 py-3 text-sm outline-none transition-colors placeholder:text-black/30 focus:border-[#6B1D2F]"
                      id="floral-chat-question"
                      onChange={(event) => setChatInput(event.target.value)}
                      placeholder="Tulis pertanyaan Anda..."
                      type="text"
                      value={chatInput}
                    />
                    <button
                      aria-label="Kirim pertanyaan"
                      className="flex size-12 shrink-0 items-center justify-center bg-[#6B1D2F] text-white transition-colors hover:bg-[#511323] disabled:cursor-not-allowed disabled:opacity-40"
                      disabled={!chatInput.trim() || isChatLoading}
                      type="submit"
                    >
                      <Arrow />
                    </button>
                  </form>
                </div>
              ) : chatComplete ? (
                <div className="p-5 sm:p-7 md:p-9">
                  <div className="flex flex-col gap-5 border-b border-black/15 pb-7 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <p className="eyebrow text-[#6B1D2F]">Your personal flower edit</p>
                      <h2 className="mt-4 font-serif text-3xl tracking-[-0.035em] md:text-4xl">
                        Pilihan yang kami rasa paling tepat.
                      </h2>
                      <p className="mt-3 max-w-xl text-xs leading-6 text-black/55">
                        Berdasarkan penerima, momen, palet warna, dan kisaran budget yang Anda
                        ceritakan.
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-start gap-3">
                      <button
                        className="text-left text-[9px] uppercase tracking-[0.16em] underline underline-offset-4"
                        onClick={restartChat}
                        type="button"
                      >
                        Ulangi Pertanyaan
                      </button>
                      <button
                        className="text-left text-[9px] uppercase tracking-[0.16em] text-black/45 underline underline-offset-4"
                        onClick={returnToConversation}
                        type="button"
                      >
                        Kembali ke Chat
                      </button>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    {[
                      chatAnswers.recipient,
                      chatAnswers.occasion,
                      chatAnswers.color,
                      chatAnswers.budget,
                    ].map((answer) => (
                      <span
                        className="border border-[#6B1D2F]/20 bg-white px-3 py-2 text-[8px] uppercase tracking-[0.12em] text-[#6B1D2F]"
                        key={answer}
                      >
                        {answer}
                      </span>
                    ))}
                  </div>

                  {(chatAnswers.budget === "< 200k" || chatAnswers.budget === "200k – 300k") && (
                    <p className="mt-5 border-l-2 border-[#6B1D2F] bg-[#EFE7DF] px-4 py-3 text-[11px] leading-5 text-black/60">
                      Koleksi katalog aktif kami dimulai dari Rp395.000. Pilihan berikut adalah yang
                      paling mendekati preferensi Anda; tim florist dapat membantu menyesuaikan
                      ukuran dan budget melalui konsultasi.
                    </p>
                  )}

                  <div className="mt-7 grid gap-5 sm:grid-cols-3">
                    {chatRecommendations.map((product, index) => (
                      <article className="flex flex-col bg-white p-2.5" key={product.name}>
                        <div className="relative aspect-[4/3] overflow-hidden bg-[#EFE7DF] sm:aspect-[3/4]">
                          <img
                            className="h-full w-full object-cover"
                            src={product.image}
                            alt={product.alt}
                          />
                          <span className="absolute left-2 top-2 bg-[#F9F5F0] px-2 py-1 text-[8px] uppercase tracking-[0.14em]">
                            Match 0{index + 1}
                          </span>
                        </div>
                        <div className="flex flex-1 flex-col px-1 pb-1 pt-4">
                          <h3 className="font-serif text-lg leading-tight">{product.name}</h3>
                          <p className="mt-2 text-[10px] text-black/50">
                            {rupiah.format(product.price)}
                          </p>
                          <a
                            className="mt-4 flex min-h-11 items-center justify-between gap-3 border border-[#6B1D2F] px-3 py-2 text-[8px] uppercase leading-4 tracking-[0.11em] text-[#6B1D2F] transition-colors hover:bg-[#6B1D2F] hover:text-white sm:mt-auto"
                            href={`https://wa.me/${WA_NUMBER}?text=${chatWhatsAppMessage(product)}`}
                            rel="noreferrer"
                            target="_blank"
                          >
                            Pesan via WA <Arrow diagonal />
                          </a>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col justify-center p-5 py-10 sm:p-9 md:p-12">
                  <div className="flex gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#1A3C34] text-white">
                      <FloralChatIcon />
                    </span>
                    <div className="max-w-2xl bg-white p-5 shadow-[0_10px_40px_rgba(35,20,24,0.06)] sm:p-7">
                      <p className="eyebrow text-[#6B1D2F]">
                        {chatQuestions[chatStep].eyebrow} &middot; 0{chatStep + 1}/0
                        {chatQuestions.length}
                      </p>
                      <h2 className="mt-4 font-serif text-2xl leading-snug tracking-[-0.025em] sm:text-3xl">
                        {chatQuestions[chatStep].question}
                      </h2>
                      <p className="mt-3 text-xs leading-6 text-black/50">
                        {chatQuestions[chatStep].helper}
                      </p>
                    </div>
                  </div>

                  <div className="ml-0 mt-6 grid gap-3 sm:ml-12 sm:grid-cols-2">
                    {chatQuestions[chatStep].options.map((option) => (
                      <button
                        className="min-h-14 border border-black/15 bg-transparent px-5 py-3 text-left text-[10px] uppercase leading-5 tracking-[0.13em] transition-all hover:border-[#6B1D2F] hover:bg-[#6B1D2F] hover:text-white"
                        key={option}
                        onClick={() => answerChatQuestion(option)}
                        type="button"
                      >
                        {option}
                      </button>
                    ))}
                  </div>

                  <div className="ml-0 mt-7 flex items-center justify-between border-t border-black/10 pt-5 sm:ml-12">
                    {chatStep === 0 ? (
                      <button
                        className="text-[9px] uppercase tracking-[0.15em] text-black/45"
                        onClick={returnToConversation}
                        type="button"
                      >
                        &larr; Kembali ke Chat
                      </button>
                    ) : (
                      <button
                        className="text-[9px] uppercase tracking-[0.15em] text-black/45"
                        onClick={goToPreviousChatQuestion}
                        type="button"
                      >
                        &larr; Pertanyaan sebelumnya
                      </button>
                    )}
                    <p className="hidden text-[9px] uppercase tracking-[0.13em] text-black/35 sm:block">
                      Pilih satu jawaban untuk melanjutkan
                    </p>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      {!chatOpen && (
        <div className="fixed bottom-5 right-5 z-[60] md:bottom-7 md:right-7">
          <button
            aria-label="Buka Kalerose Floral Assistant"
            className="group relative flex size-14 items-center justify-center rounded-full bg-[#6B1D2F] text-white shadow-[0_12px_35px_rgba(107,29,47,0.35)] transition-transform hover:-translate-y-1 md:size-16"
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