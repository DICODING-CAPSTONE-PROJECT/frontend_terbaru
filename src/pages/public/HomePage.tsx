import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  chatQuestions,
  products,
  rupiah,
  type Product,
  type Recipient,
  type RecommendationOccasion,
  type ChatRecipient,
  type ChatOccasion,
  type ChatColor,
  type ChatBudget,
  type ChatAnswers,
  type ChatMessage,
} from "../../data/kaleroseData";
import { PublicLayout } from "../../layouts/PublicLayout";
import { WelcomeQuizModal } from "../../components/public/WelcomeQuizModal";
import { HeroSection } from "../../components/public/HeroSection";
import { ProductCatalog } from "../../components/public/ProductCatalog";
import { CustomOrderSection } from "../../components/public/CustomOrderSection";
import { EventWorkshopSection } from "../../components/public/EventWorkshopSection";
import { EventRegisterModal } from "../../components/public/EventRegisterModal";
import { SocialProofSection } from "../../components/public/SocialProofSection";

export function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [filterType, setFilterType] = useState<"occasion" | "price">("occasion");
  const [filter, setFilter] = useState("All");
  const [selectedEvent, setSelectedEvent] = useState("The Art of Hand-Tied Bouquet");
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [registrationSubmitted, setRegistrationSubmitted] = useState(false);
  const [activeMoment, setActiveMoment] = useState(0);
  const [recommendationOpen, setRecommendationOpen] = useState(false);
  const [recipient, setRecipient] = useState<Recipient | "">("");
  const [recommendationOccasion, setRecommendationOccasion] = useState<RecommendationOccasion | "">(
    "",
  );
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMode, setChatMode] = useState<"conversation" | "recommendation">("conversation");
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      sender: "bot",
      text: "Halo, saya Floral Assistant Kalerose. Anda bisa bertanya tentang bunga, harga, pengiriman, workshop, atau meminta saya memilihkan rangkaian yang tepat.",
    },
  ]);
  const [chatStep, setChatStep] = useState(0);
  const [chatComplete, setChatComplete] = useState(false);
  const [chatAnswers, setChatAnswers] = useState<ChatAnswers>({
    recipient: "",
    occasion: "",
    color: "",
    budget: "",
  });

  const filterOptions =
    filterType === "occasion"
      ? ["All", "Birthday", "Romance", "Celebration"]
      : ["All", "Under 500k", "500k–700k", "Above 700k"];

  const visibleProducts = useMemo(() => {
    if (filter === "All") return products;
    if (filterType === "occasion") return products.filter((product) => product.occasion === filter);
    if (filter === "Under 500k") return products.filter((product) => product.price < 500000);
    if (filter === "500k–700k")
      return products.filter((product) => product.price >= 500000 && product.price <= 700000);
    return products.filter((product) => product.price > 700000);
  }, [filter, filterType]);

  const recommendedProducts = useMemo(() => {
    if (!recipient || !recommendationOccasion) return [];

    const preferredNames =
      recipient === "Perempuan"
        ? ["Blushing Poetry", "Tender Gesture", "Sunday Light", "Amour Rouge"]
        : ["Garden No. 04", "Velvet Evening", "Wild at Heart", "Lemon Reverie"];
    const targetOccasion =
      recommendationOccasion === "Just Because" ? "Celebration" : recommendationOccasion;

    return [...products]
      .sort((first, second) => {
        const firstOccasion = first.occasion === targetOccasion ? 1 : 0;
        const secondOccasion = second.occasion === targetOccasion ? 1 : 0;
        if (firstOccasion !== secondOccasion) return secondOccasion - firstOccasion;

        const firstPreference = preferredNames.includes(first.name) ? 1 : 0;
        const secondPreference = preferredNames.includes(second.name) ? 1 : 0;
        return secondPreference - firstPreference;
      })
      .slice(0, 3);
  }, [recipient, recommendationOccasion]);

  const chatRecommendations = useMemo(() => {
    if (!chatComplete) return [];

    const occasionMap: Record<ChatOccasion, Product["occasion"]> = {
      Graduation: "Celebration",
      Birthday: "Birthday",
      Anniversary: "Romance",
      "Romantic Gesture": "Romance",
      Condolence: "Celebration",
    };
    const colorPreferences: Record<ChatColor, string[]> = {
      "Bold & Romantic Maroon": ["Velvet Evening", "Amour Rouge", "Wild at Heart"],
      "Soft Pastel / Nude": ["Blushing Poetry", "Tender Gesture", "Sunday Light"],
      "Fresh Green & White": ["Garden No. 04", "Sunday Light", "Wild at Heart"],
      "Pilihan Florist": [],
    };
    const recipientPreferences: Record<ChatRecipient, string[]> = {
      "Laki-laki": ["Garden No. 04", "Velvet Evening", "Wild at Heart"],
      Perempuan: ["Blushing Poetry", "Tender Gesture", "Amour Rouge"],
      Keluarga: ["Sunday Light", "Garden No. 04", "Lemon Reverie"],
      Sahabat: ["Wild at Heart", "Lemon Reverie", "Tender Gesture"],
    };
    const budgetTargets: Record<ChatBudget, number> = {
      "< 200k": 200000,
      "200k – 300k": 300000,
      "300k – 500k": 450000,
      "> 500k": 700000,
    };

    const targetOccasion = occasionMap[chatAnswers.occasion as ChatOccasion];
    const colorNames = colorPreferences[chatAnswers.color as ChatColor];
    const recipientNames = recipientPreferences[chatAnswers.recipient as ChatRecipient];
    const targetBudget = budgetTargets[chatAnswers.budget as ChatBudget];

    return products
      .map((product) => {
        let score = product.occasion === targetOccasion ? 8 : 0;
        if (colorNames.includes(product.name)) score += 5;
        if (recipientNames.includes(product.name)) score += 3;
        if (chatAnswers.occasion === "Condolence" && product.name === "Sunday Light") score += 7;
        score -= Math.abs(product.price - targetBudget) / 150000;
        return { product, score };
      })
      .sort((first, second) => second.score - first.score)
      .slice(0, 3)
      .map(({ product }) => product);
  }, [chatAnswers, chatComplete]);

  const chooseFilterType = (type: "occasion" | "price") => {
    setFilterType(type);
    setFilter("All");
  };

  const closeMenu = () => setMenuOpen(false);

  const closeRecommendation = () => {
    sessionStorage.setItem("kalerose-recommendation-seen", "true");
    setRecommendationOpen(false);
  };

  useEffect(() => {
    if (sessionStorage.getItem("kalerose-recommendation-seen")) return;

    const openRecommendation = window.setTimeout(() => setRecommendationOpen(true), 500);
    return () => window.clearTimeout(openRecommendation);
  }, []);

  useEffect(() => {
    if (!recommendationOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeRecommendation();
    };

    document.addEventListener("keydown", closeOnEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = "";
    };
  }, [recommendationOpen]);

  useEffect(() => {
    if (!chatOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setChatOpen(false);
    };

    document.addEventListener("keydown", closeOnEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = "";
    };
  }, [chatOpen]);

  useEffect(() => {
    if (!eventModalOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setEventModalOpen(false);
    };

    document.addEventListener("keydown", closeOnEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = "";
    };
  }, [eventModalOpen]);

  const openEventRegistration = (eventTitle: string) => {
    setSelectedEvent(eventTitle);
    setRegistrationSubmitted(false);
    setEventModalOpen(true);
  };

  const submitEventRegistration = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setRegistrationSubmitted(true);
  };

  const submitRecommendation = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!recipient || !recommendationOccasion) return;
    sessionStorage.setItem("kalerose-recommendation-seen", "true");
    setShowRecommendations(true);
  };

  const answerChatQuestion = (value: string) => {
    const key = chatQuestions[chatStep].key;
    setChatAnswers((current) => ({ ...current, [key]: value }));

    if (chatStep === chatQuestions.length - 1) {
      setChatComplete(true);
      return;
    }

    setChatStep((current) => current + 1);
  };

  const restartChat = () => {
    setChatAnswers({ recipient: "", occasion: "", color: "", budget: "" });
    setChatStep(0);
    setChatComplete(false);
  };

  const startChatRecommendation = () => {
    restartChat();
    setChatMode("recommendation");
  };

  const getChatResponse = (question: string) => {
    const message = question.toLowerCase();

    if (
      message.includes("rekomendasi") ||
      message.includes("pilih") ||
      message.includes("carikan")
    ) {
      return 'Tentu. Saya bisa memilihkan rangkaian berdasarkan penerima, momen, warna, dan budget. Pilih "Carikan bunga untuk saya" di bawah untuk memulai.';
    }
    if (message.includes("harga") || message.includes("budget") || message.includes("berapa")) {
      return "Koleksi katalog Kalerose saat ini mulai dari Rp395.000. Untuk kebutuhan dan budget khusus, tim florist juga dapat menyesuaikan ukuran serta komposisi melalui custom order.";
    }
    if (
      message.includes("same-day") ||
      message.includes("delivery") ||
      message.includes("kirim") ||
      message.includes("antar")
    ) {
      return "Same-day delivery tersedia untuk wilayah Surabaya dan sekitarnya, mengikuti stok bunga dan slot pengiriman hari itu. Sebaiknya konfirmasi lebih awal melalui WhatsApp.";
    }
    if (
      message.includes("lokasi") ||
      message.includes("alamat") ||
      message.includes("dimana") ||
      message.includes("di mana")
    ) {
      return "Kalerose berada di Jl. Raya Gubeng No. 47, No. 316 Space, Gubeng, Surabaya. Kami buka setiap hari pukul 08.00–21.00 WIB.";
    }
    if (message.includes("custom") || message.includes("khusus")) {
      return "Bisa. Untuk custom order, ceritakan momen, referensi warna, bunga favorit, serta budget Anda. Tim kami akan membantu menyusun konsep dan memberikan estimasi sebelum rangkaian dibuat.";
    }
    if (message.includes("workshop") || message.includes("kelas")) {
      return "Kalerose mengadakan flower class dan botanical workshop di Surabaya. Jadwal dan form registrasi tersedia di bagian Events pada website ini.";
    }
    if (message.includes("jam") || message.includes("buka")) {
      return "Kalerose buka setiap hari pukul 08.00–21.00 WIB.";
    }
    if (message.includes("pesan") || message.includes("order") || message.includes("whatsapp")) {
      return "Anda dapat memesan produk melalui tombol WhatsApp pada setiap kartu katalog. Untuk rangkaian khusus, pilih Custom Order agar tim florist dapat membantu secara personal.";
    }

    return "Saya belum menemukan jawaban yang paling tepat untuk pertanyaan itu. Coba tanyakan tentang rekomendasi bunga, harga, same-day delivery, lokasi, workshop, atau custom order.";
  };

  const sendChatMessage = (question: string) => {
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion) return;

    if (trimmedQuestion === "Carikan bunga untuk saya") {
      setChatMessages((current) => [
        ...current,
        { id: Date.now(), sender: "user", text: trimmedQuestion },
      ]);
      setChatInput("");
      startChatRecommendation();
      return;
    }

    setChatMessages((current) => [
      ...current,
      { id: Date.now(), sender: "user", text: trimmedQuestion },
      { id: Date.now() + 1, sender: "bot", text: getChatResponse(trimmedQuestion) },
    ]);
    setChatInput("");
  };

  const submitChatMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    sendChatMessage(chatInput);
  };

  const returnToConversation = () => {
    restartChat();
    setChatMode("conversation");
  };

  const goToPreviousChatQuestion = () => {
    if (chatStep === 0) return;
    setChatStep((current) => current - 1);
  };

  const chatWhatsAppMessage = (product: Product) =>
    encodeURIComponent(
      `Halo Kalerose, saya tertarik dengan ${product.name} (${rupiah(product.price)}). Boleh dibantu info ketersediaan dan pengirimannya?`
    );

  return (
    <PublicLayout
      navbarProps={{ menuOpen, setMenuOpen, closeMenu }}
      chatbotProps={{
        chatOpen,
        setChatOpen,
        chatMode,
        chatMessages,
        chatStep,
        chatComplete,
        chatAnswers,
        chatRecommendations,
        chatInput,
        setChatInput,
        answerChatQuestion,
        startChatRecommendation,
        sendChatMessage,
        submitChatMessage,
        restartChat,
        returnToConversation,
        goToPreviousChatQuestion,
        chatWhatsAppMessage,
      }}
    >
      <WelcomeQuizModal
        recommendationOpen={recommendationOpen}
        closeRecommendation={closeRecommendation}
        submitRecommendation={submitRecommendation}
        recipient={recipient}
        setRecipient={setRecipient}
        recommendationOccasion={recommendationOccasion}
        setRecommendationOccasion={setRecommendationOccasion}
        showRecommendations={showRecommendations}
        setShowRecommendations={setShowRecommendations}
        recommendedProducts={recommendedProducts}
      />

      <HeroSection />

      <ProductCatalog
        filterType={filterType}
        chooseFilterType={chooseFilterType}
        filterOptions={filterOptions}
        filter={filter}
        setFilter={setFilter}
        visibleProducts={visibleProducts}
        setRecommendationOpen={setRecommendationOpen}
      />

      <CustomOrderSection />

      <EventWorkshopSection
        openEventRegistration={openEventRegistration}
        activeMoment={activeMoment}
        setActiveMoment={setActiveMoment}
      />

      <EventRegisterModal
        eventModalOpen={eventModalOpen}
        setEventModalOpen={setEventModalOpen}
        registrationSubmitted={registrationSubmitted}
        setRegistrationSubmitted={setRegistrationSubmitted}
        submitEventRegistration={submitEventRegistration}
        selectedEvent={selectedEvent}
        setSelectedEvent={setSelectedEvent}
      />

      <SocialProofSection />
    </PublicLayout>
  );
}