﻿import axios from "axios";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import {
  eventMoments,
  getStoredProducts,
  saveStoredProducts,
  workshops as defaultWorkshops,
  type Product,
  type Recipient,
  type RecommendationOccasion,
  type ChatColor,
  type ChatBudget,
  type ChatAnswers,
  type ChatMessage,
  type WorkshopItem,
} from "../../data/kaleroseData";
import {
  fetchQuizRecommendations,
  parseBudgetRange,
  productService,
  type RecommendMatchType,
} from "../../services/productService";
import {
  EVENTS_UPDATED_EVENT,
  eventService,
  resolveEventImageUrl,
  type EventApiRecord,
} from "../../services/eventService";
import { PublicLayout } from "../../layouts/PublicLayout";
import { WelcomeQuizModal } from "../../components/public/WelcomeQuizModal";
import { HeroSection } from "../../components/public/HeroSection";
import { ProductCatalog } from "../../components/public/ProductCatalog";
import { CustomOrderSection } from "../../components/public/CustomOrderSection";
import { EventWorkshopSection } from "../../components/public/EventWorkshopSection";
import { EventRegisterModal } from "../../components/public/EventRegisterModal";
import { SocialProofSection } from "../../components/public/SocialProofSection";
import { FaqSection } from "../../components/public/FaqSection";

const BACKEND_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:3000"
).replace(/\/$/, "");

const API_V1_BASE_URL = BACKEND_BASE_URL.endsWith("/api/v1")
  ? BACKEND_BASE_URL
  : `${BACKEND_BASE_URL}/api/v1`;

const FALLBACK_WA_URL =
  "https://wa.me/6285174140768?text=Halo%20Admin%20Kalerose%20Florist%2C%20saya%20ingin%20bertanya%20mengenai%20katalog%20dan%20pemesanan%20bunga.";

const CHAT_LOADING_MARKER = "__KALEROSE_LOADING__";

function createFreshChatSessionId(): string {
  return `kalerose-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
}

function formatWorkshopDateLabel(rawDate: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) return rawDate;
  const [yyyy, mm, dd] = rawDate.split("-").map(Number);
  return new Date(Date.UTC(yyyy, mm - 1, dd)).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

const CATEGORIES_KEY = "kalerose_product_categories_v1";
const PRODUCT_CATEGORIES_META_KEY = "kalerose_admin_product_categories_v1";
const DEFAULT_CATEGORIES = ["Bouquet", "Arrangement", "Cut Flowers", "Custom"];

function getStoredCategories(): string[] {
  try {
    const raw = localStorage.getItem(CATEGORIES_KEY);
    if (!raw) return DEFAULT_CATEGORIES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_CATEGORIES;
  } catch {
    return DEFAULT_CATEGORIES;
  }
}

function getStoredCategoryMap(): Record<string, string> {
  try {
    const raw = localStorage.getItem(PRODUCT_CATEGORIES_META_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function getProductCategory(product: Product, categoryMap: Record<string, string>): string {
  return (
    categoryMap[product.name] ||
    (product.priceType === "by_request"
      ? "Custom"
      : product.priceType === "adjustable"
        ? "Arrangement"
        : "Bouquet")
  );
}

function mapApiEventToWorkshop(item: EventApiRecord, index: number): WorkshopItem {
  const localMatch = defaultWorkshops.find(
    (w) => w.title.trim().toLowerCase() === item.title.trim().toLowerCase()
  );
  const resolvedImage =
    resolveEventImageUrl(item.image_url) ||
    localMatch?.image ||
    eventMoments[index % eventMoments.length]?.image ||
    "/images/kalerose-logo-white.png";
  const isFlexible = Boolean(item.is_flexible_schedule) || item.event_type === "Private Class";

  return {
    id: item.id,
    title: item.title,
    date: isFlexible ? "By Customer" : item.event_date ? formatWorkshopDateLabel(item.event_date) : "-",
    rawDate: isFlexible ? null : item.event_date,
    startTime: isFlexible ? null : item.start_time,
    endTime: isFlexible ? null : item.end_time,
    category: item.event_type,
    quotaMax: item.quota_max,
    quotaFilled: item.quota_filled,
    price: item.price,
    priceTiers: item.price_tiers,
    isFlexibleSchedule: isFlexible,
    image: resolvedImage,
    alt: localMatch?.alt ?? `${item.title} workshop at Kalerose Florist`,
  };
}

export function HomePage() {
  const [catalogProducts, setCatalogProducts] = useState<Product[]>(() =>
    getStoredProducts().filter((item) => item.isAvailable !== false)
  );
  const [categories, setCategories] = useState<string[]>(() => getStoredCategories());
  const [categoryMap, setCategoryMap] = useState<Record<string, string>>(() =>
    getStoredCategoryMap()
  );
  const [workshopEvents, setWorkshopEvents] = useState<WorkshopItem[]>(defaultWorkshops);
  const [menuOpen, setMenuOpen] = useState(false);
  const [filterType, setFilterType] = useState<"occasion" | "category" | "price">("occasion");
  const [filter, setFilter] = useState("All");
  const [highlightedProductName, setHighlightedProductName] = useState<string>("");
  const [selectedEvent, setSelectedEvent] = useState(
    defaultWorkshops[0]?.title ?? ""
  );
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [registrationSubmitted, setRegistrationSubmitted] = useState(false);
  const [isRegisteringEvent, setIsRegisteringEvent] = useState(false);
  const [registrationError, setRegistrationError] = useState<string | null>(null);
  const [activeMoment, setActiveMoment] = useState(0);

  // State Welcome Quiz Modal
  const [recommendationOpen, setRecommendationOpen] = useState(false);
  const [recipient, setRecipient] = useState<Recipient | "">("");
  const [recommendationOccasion, setRecommendationOccasion] = useState<RecommendationOccasion | "">(
    ""
  );
  const [recommendationColor, setRecommendationColor] = useState<ChatColor | "">("");
  const [recommendationBudget, setRecommendationBudget] = useState<ChatBudget | "">("");
  const [showRecommendations, setShowRecommendations] = useState(false);
  const [apiRecommendedProducts, setApiRecommendedProducts] = useState<Product[] | null>(null);
  const [recommendMatchType, setRecommendMatchType] = useState<RecommendMatchType>("exact");
  const [isRecommending, setIsRecommending] = useState(false);

  // State Chatbot (terhubung ke FastAPI RAG Kalerose)
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      sender: "bot",
      text: "Halo, saya Floral Assistant Kalerose. Anda bisa bertanya tentang koleksi bunga, harga, pengiriman, custom order, atau workshop kami.",
    },
  ]);

  // Sinkronisasi apabila produk atau kategori diperbarui lewat localStorage / tab lain
  useEffect(() => {
    const syncProducts = () => {
      setCatalogProducts(
        getStoredProducts().filter((item) => item.isAvailable !== false)
      );
      setCategoryMap(getStoredCategoryMap());
    };
    const syncCategories = () => {
      setCategories(getStoredCategories());
      setCategoryMap(getStoredCategoryMap());
    };

    window.addEventListener("kalerose:products-updated", syncProducts);
    window.addEventListener("kalerose:categories-updated", syncCategories);
    window.addEventListener("storage", syncProducts);
    window.addEventListener("storage", syncCategories);
    return () => {
      window.removeEventListener("kalerose:products-updated", syncProducts);
      window.removeEventListener("kalerose:categories-updated", syncCategories);
      window.removeEventListener("storage", syncProducts);
      window.removeEventListener("storage", syncCategories);
    };
  }, []);

  // Ambil 342 produk terbaru langsung dari backend API
  useEffect(() => {
    let cancelled = false;

    const loadProductsFromBackend = async () => {
      try {
        const apiProducts = await productService.getAll({ limit: 500 });
        if (!cancelled && apiProducts.length > 0) {
          const activeProducts = apiProducts.filter(
            (item) => item.isAvailable !== false
          );
          setCatalogProducts(activeProducts);
          saveStoredProducts(activeProducts);
        }
      } catch (error) {
        console.warn("Gagal mengambil katalog dari backend, memakai data lokal:", error);
      }
    };

    void loadProductsFromBackend();
    return () => {
      cancelled = true;
    };
  }, []);

  // Ambil daftar workshop & event terbaru langsung dari backend API
  const loadEventsFromBackend = useCallback(async (signal?: AbortSignal) => {
    try {
      const apiEvents = await eventService.getAll(signal);
      if (!signal?.aborted && apiEvents.length > 0) {
        const mapped = apiEvents.map(mapApiEventToWorkshop);
        setWorkshopEvents(mapped);
        setSelectedEvent((current) =>
          mapped.some((item) => item.title === current) ? current : mapped[0].title
        );
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        console.warn("Gagal mengambil daftar event dari backend, memakai data lokal:", error);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadEventsFromBackend(controller.signal);

    const refreshEvents = () => void loadEventsFromBackend();
    window.addEventListener(EVENTS_UPDATED_EVENT, refreshEvents);
    window.addEventListener("focus", refreshEvents);

    return () => {
      controller.abort();
      window.removeEventListener(EVENTS_UPDATED_EVENT, refreshEvents);
      window.removeEventListener("focus", refreshEvents);
    };
  }, [loadEventsFromBackend]);

  // Tangkap klik "Lihat di Katalog" dari Chatbot
  useEffect(() => {
    let clearHighlightTimer: number | undefined;

    const handleFocusProduct = (event: Event) => {
      const customEvent = event as CustomEvent<{ productName?: string }>;
      const target = customEvent.detail?.productName?.trim() || "";
      if (!target) return;

      setFilterType("occasion");
      setFilter("All");
      setHighlightedProductName(target);

      if (clearHighlightTimer) {
        window.clearTimeout(clearHighlightTimer);
      }
      clearHighlightTimer = window.setTimeout(() => {
        setHighlightedProductName("");
      }, 6000);
    };

    window.addEventListener("kalerose:focus-product", handleFocusProduct);
    return () => {
      window.removeEventListener("kalerose:focus-product", handleFocusProduct);
      if (clearHighlightTimer) {
        window.clearTimeout(clearHighlightTimer);
      }
    };
  }, []);

  const categoryOptions = useMemo(() => {
    const uniqueCategories = Array.from(
      new Set(catalogProducts.map((product) => product.occasion).filter(Boolean))
    );
    return ["All", ...uniqueCategories];
  }, [catalogProducts]);

  const categoryFilterOptions = useMemo(() => {
    const merged = Array.from(
      new Set([
        ...categories,
        ...catalogProducts.map((product) => getProductCategory(product, categoryMap)),
      ])
    ).filter(Boolean);
    return ["All", ...merged];
  }, [categories, catalogProducts, categoryMap]);

  const filterOptions =
    filterType === "occasion"
      ? categoryOptions
      : filterType === "category"
        ? categoryFilterOptions
        : ["All", "Under 500k", "500k–700k", "Above 700k", "By Request"];

  const visibleProducts = useMemo(() => {
    if (filter === "All") return catalogProducts;
    if (filterType === "occasion") {
      return catalogProducts.filter((product) => product.occasion === filter);
    }
    if (filterType === "category") {
      return catalogProducts.filter(
        (product) => getProductCategory(product, categoryMap) === filter
      );
    }
    if (filter === "By Request") {
      return catalogProducts.filter((product) => product.priceType !== "fixed");
    }
    if (filter === "Under 500k") {
      return catalogProducts.filter(
        (product) => product.price !== null && product.price < 500000
      );
    }
    if (filter === "500k–700k") {
      return catalogProducts.filter(
        (product) =>
          product.price !== null && product.price >= 500000 && product.price <= 700000
      );
    }
    return catalogProducts.filter(
      (product) => product.price !== null && product.price > 700000
    );
  }, [catalogProducts, categoryMap, filter, filterType]);

  // Tempatkan produk yang dipilih dari chatbot ke urutan teratas katalog
  const orderedVisibleProducts = useMemo(() => {
    if (!highlightedProductName) return visibleProducts;
    const targetLower = highlightedProductName.toLowerCase();
    const matched = visibleProducts.filter((product) =>
      product.name.toLowerCase().includes(targetLower)
    );
    const others = visibleProducts.filter(
      (product) => !product.name.toLowerCase().includes(targetLower)
    );
    return [...matched, ...others];
  }, [visibleProducts, highlightedProductName]);

  // Rekomendasi fallback lokal dengan logika harga terdekat saat di bawah budget minimum
  const fallbackRecommendationResult = useMemo((): {
    products: Product[];
    matchType: RecommendMatchType;
  } => {
    if (!recipient || !recommendationOccasion) {
      return { products: [], matchType: "exact" };
    }

    const preferredNames =
      recipient === "Perempuan"
        ? ["Blushing Poetry", "Tender Gesture", "Sunday Light", "Amour Rouge"]
        : ["Garden No. 04", "Velvet Evening", "Wild at Heart", "Lemon Reverie"];
    const targetOccasion =
      recommendationOccasion === "Just Because" ? "Celebration" : recommendationOccasion;

    const budgetRange = parseBudgetRange(recommendationBudget);
    const fixedPriceProducts = catalogProducts.filter((p) => p.price !== null);
    const lowestCatalogPrice = fixedPriceProducts.reduce(
      (min, p) => (p.price !== null && p.price < min ? p.price : min),
      Number.MAX_SAFE_INTEGER
    );

    const isBelowMinBudget = Boolean(
      budgetRange &&
        fixedPriceProducts.length > 0 &&
        (budgetRange.max < lowestCatalogPrice ||
          !fixedPriceProducts.some(
            (p) => p.price !== null && p.price >= budgetRange.min && p.price <= budgetRange.max
          ))
    );

    if (isBelowMinBudget && budgetRange) {
      const nearestByPrice = [...catalogProducts]
        .filter((p) => p.price !== null)
        .sort((a, b) => {
          const diffA = Math.abs((a.price ?? 0) - budgetRange.target);
          const diffB = Math.abs((b.price ?? 0) - budgetRange.target);
          if (diffA !== diffB) return diffA - diffB;
          const aOcc = a.occasion === targetOccasion ? 1 : 0;
          const bOcc = b.occasion === targetOccasion ? 1 : 0;
          return bOcc - aOcc;
        })
        .slice(0, 3);

      return { products: nearestByPrice, matchType: "nearest_price" };
    }

    const colorKeyword = recommendationColor.toLowerCase();
    const matched = [...catalogProducts]
      .sort((first, second) => {
        const firstBudgetFit =
          budgetRange && first.price !== null
            ? first.price >= budgetRange.min && first.price <= budgetRange.max
              ? 1
              : 0
            : 0;
        const secondBudgetFit =
          budgetRange && second.price !== null
            ? second.price >= budgetRange.min && second.price <= budgetRange.max
              ? 1
              : 0
            : 0;
        if (firstBudgetFit !== secondBudgetFit) return secondBudgetFit - firstBudgetFit;

        const firstOccasion = first.occasion === targetOccasion ? 1 : 0;
        const secondOccasion = second.occasion === targetOccasion ? 1 : 0;
        if (firstOccasion !== secondOccasion) return secondOccasion - firstOccasion;

        const firstColor =
          colorKeyword &&
          `${first.name} ${first.alt}`.toLowerCase().includes(colorKeyword)
            ? 1
            : 0;
        const secondColor =
          colorKeyword &&
          `${second.name} ${second.alt}`.toLowerCase().includes(colorKeyword)
            ? 1
            : 0;
        if (firstColor !== secondColor) return secondColor - firstColor;

        const firstPreference = preferredNames.includes(first.name) ? 1 : 0;
        const secondPreference = preferredNames.includes(second.name) ? 1 : 0;
        return secondPreference - firstPreference;
      })
      .slice(0, 3);

    return { products: matched, matchType: "exact" };
  }, [
    catalogProducts,
    recipient,
    recommendationOccasion,
    recommendationColor,
    recommendationBudget,
  ]);

  const recommendedProducts =
    apiRecommendedProducts ?? fallbackRecommendationResult.products;
  const activeRecommendMatchType =
    apiRecommendedProducts !== null
      ? recommendMatchType
      : fallbackRecommendationResult.matchType;

  const chooseFilterType = (type: "occasion" | "category" | "price") => {
    setFilterType(type);
    setFilter("All");
    setHighlightedProductName("");
  };

  const handleSelectFilter = (option: string) => {
    setFilter(option);
    setHighlightedProductName("");
  };

  const closeMenu = () => setMenuOpen(false);

  const closeRecommendation = () => {
    if (!showRecommendations) return;
    sessionStorage.setItem("kalerose-recommendation-seen", "true");
    setRecommendationOpen(false);
  };

  useEffect(() => {
    if (sessionStorage.getItem("kalerose-recommendation-seen")) return;

    const openRecommendation = window.setTimeout(() => setRecommendationOpen(true), 400);
    return () => window.clearTimeout(openRecommendation);
  }, []);

  useEffect(() => {
    if (!recommendationOpen) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape" && showRecommendations) {
        closeRecommendation();
      }
    };

    document.addEventListener("keydown", closeOnEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.body.style.overflow = "";
    };
  }, [recommendationOpen, showRecommendations]);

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
    setRegistrationError(null);
    setEventModalOpen(true);
  };

  const submitEventRegistration = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isRegisteringEvent) return;

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const phone = String(formData.get("phone") ?? "").replace(/\s+/g, "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const eventTitle = String(formData.get("event") ?? selectedEvent).trim();
    const flowerType = String(formData.get("flowerType") ?? "").trim();
    const participantType = String(formData.get("participantType") ?? "").trim();
    const selectedPrice = String(formData.get("selectedPrice") ?? "").trim();
    const preferredDate = String(formData.get("preferredDate") ?? "").trim();
    const preferredTime = String(formData.get("preferredTime") ?? "").trim();
    const notes = String(formData.get("notes") ?? "").trim();
    const attendeesRaw = String(formData.get("attendees") ?? "1 peserta");
    const tickets = Number.parseInt(attendeesRaw, 10) || 1;
    const isConsentGiven = formData.get("agreement") === "on";

    setIsRegisteringEvent(true);
    setRegistrationError(null);

    try {
      const loadedMatch = workshopEvents.find(
        (item) => item.title.toLowerCase() === eventTitle.toLowerCase()
      );
      let matchedEventId: string | null = loadedMatch?.id ?? null;

      if (!matchedEventId) {
        try {
          const eventsRes = await fetch(`${BACKEND_BASE_URL}/api/v1/events`, {
            headers: { Accept: "application/json" },
          });
          if (eventsRes.ok) {
            const eventsJson = await eventsRes.json();
            const list = Array.isArray(eventsJson)
              ? eventsJson
              : Array.isArray(eventsJson?.data)
                ? eventsJson.data
                : [];
            const found = list.find(
              (item: { id?: string; title?: string; name?: string }) =>
                (item.title ?? item.name ?? "").toLowerCase() === eventTitle.toLowerCase()
            );
            if (found?.id) {
              matchedEventId = String(found.id);
            }
          }
        } catch {
          // Lanjutkan mengirim event_title apabila lookup daftar event belum tersedia
        }
      }

      await eventService.registerParticipant({
        event_id: matchedEventId,
        event_title: eventTitle,
        participant_name: name,
        email,
        whatsapp: phone,
        ticket_qty: tickets,
        flower_type: flowerType || null,
        participant_type: participantType || null,
        selected_price: selectedPrice || null,
        preferred_date: preferredDate || null,
        preferred_time: preferredTime || null,
        notes: notes || null,
        is_consent_given: isConsentGiven,
      });

      setRegistrationSubmitted(true);
      void loadEventsFromBackend();
    } catch (error) {
      console.error("Gagal menyimpan registrasi workshop:", error);
      setRegistrationError(
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan saat menyimpan registrasi workshop."
      );
    } finally {
      setIsRegisteringEvent(false);
    }
  };

  const submitRecommendation = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (
      !recipient ||
      !recommendationOccasion ||
      !recommendationColor ||
      !recommendationBudget
    ) {
      return;
    }

    sessionStorage.setItem("kalerose-recommendation-seen", "true");
    setShowRecommendations(true);
    setIsRecommending(true);

    const occasionForApi: Record<RecommendationOccasion, ChatAnswers["occasion"]> = {
      Birthday: "Birthday",
      Romance: "Romantic Gesture",
      Celebration: "Graduation",
      "Just Because": "Romantic Gesture",
    };

    const payloadAnswers: ChatAnswers = {
      recipient,
      occasion: occasionForApi[recommendationOccasion],
      color: recommendationColor,
      budget: recommendationBudget,
    };

    try {
      const result = await fetchQuizRecommendations(payloadAnswers, 3);
      setApiRecommendedProducts(result.products);
      setRecommendMatchType(result.matchType);
    } catch (error) {
      console.warn("Recommend API tidak terjangkau, menggunakan fallback lokal:", error);
      setApiRecommendedProducts(null);
      setRecommendMatchType(fallbackRecommendationResult.matchType);
    } finally {
      setIsRecommending(false);
    }
  };

  const buildChatbotServiceNotice = (question: string, isRateLimited = false): string => {
    const encodedQuestion = encodeURIComponent(
      `Halo Admin Kalerose Florist, saya ingin bertanya: ${question}`
    );
    const dynamicWaUrl = `https://wa.me/6285174140768?text=${encodedQuestion}`;

    if (isRateLimited) {
      return (
        "Maaf ya Kak, **asisten AI Kalerose sedang mengalami kendala antrean (server sibuk / batas permintaan tercapai)** sehingga membutuhkan jeda sejenak.\n\n" +
        "Supaya Kakak tetap bisa langsung dibantu tanpa menunggu, silakan hubungi admin/florist kami melalui WhatsApp di bawah ini:\n\n" +
        `[PESAN VIA WHATSAPP →](${dynamicWaUrl})`
      );
    }

    return (
      "Maaf ya Kak, **layanan asisten AI Kalerose sedang mengalami kendala koneksi sementara** sehingga belum dapat memproses pertanyaan secara otomatis.\n\n" +
      "Untuk bantuan cepat mengenai katalog, harga, maupun custom order, Kakak bisa langsung menghubungi admin kami melalui WhatsApp:\n\n" +
      `[PESAN VIA WHATSAPP →](${dynamicWaUrl})`
    );
  };

  const sendChatMessage = async (question: string) => {
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion || isChatLoading) return;

    const userMsgId = Date.now();
    const loadingMsgId = userMsgId + 1;

    // Simpan balasan bot terakhir untuk mencegah jawaban lama ter-render ulang
    const previousBotReply = [...chatMessages]
      .reverse()
      .find((m) => m.sender === "bot" && m.text !== CHAT_LOADING_MARKER)?.text;

    setChatMessages((current) => [
      ...current,
      { id: userMsgId, sender: "user", text: trimmedQuestion },
      { id: loadingMsgId, sender: "bot", text: CHAT_LOADING_MARKER },
    ]);
    setChatInput("");
    setIsChatLoading(true);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 20000);

    try {
      // Gunakan session_id segar agar server tidak menarik cache/riwayat jawaban lama
      const requestSessionId = createFreshChatSessionId();

      // Akses layanan Gen AI melalui Backend (/api/v1/ai/chat) agar tervalidasi Joi dan tersimpan di PostgreSQL
      const response = await axios.post<{
        status?: string;
        message?: string;
        data?: {
          reply?: string;
          whatsapp_url?: string;
        };
        reply?: string;
      }>(
        `${API_V1_BASE_URL}/ai/chat`,
        {
          session_id: requestSessionId,
          message: trimmedQuestion,
          top_k: 5,
        },
        {
          timeout: 20000,
          signal: controller.signal,
        }
      );

      window.clearTimeout(timeoutId);

      const payload = response.data;
      const rawReply = (payload?.data?.reply ?? payload?.reply ?? "").trim();
      const suggestedWhatsappUrl = payload?.data?.whatsapp_url || undefined;

      const looksLikeTechnicalError =
        !rawReply ||
        /resource_exhausted|429|quota|traceback|internal server error|exception/i.test(rawReply);

      const isRepeatedOldReply =
        Boolean(previousBotReply) && rawReply === previousBotReply;

      const finalBotReply =
        looksLikeTechnicalError || isRepeatedOldReply
          ? buildChatbotServiceNotice(
              trimmedQuestion,
              /429|quota|resource_exhausted/i.test(rawReply)
            )
          : rawReply;

      setChatMessages((current) =>
        current.map((msg) =>
          msg.id === loadingMsgId
            ? { ...msg, text: finalBotReply, whatsappUrl: suggestedWhatsappUrl }
            : msg
        )
      );
    } catch (error) {
      window.clearTimeout(timeoutId);
      console.warn("AI Chatbot mengalami kendala:", error);

      const backendErrorMessage = axios.isAxiosError(error)
        ? (error.response?.data as { message?: string } | undefined)?.message
        : undefined;
      const statusCode = axios.isAxiosError(error) ? error.response?.status : undefined;
      const isRateLimited = statusCode === 429;
      const fallbackNotice =
        backendErrorMessage && !/internal server error|exception/i.test(backendErrorMessage)
          ? `${backendErrorMessage}\n\nJika butuh bantuan cepat, Anda juga bisa langsung menghubungi admin Kalerose via WhatsApp.`
          : buildChatbotServiceNotice(trimmedQuestion, isRateLimited);

      setChatMessages((current) =>
        current.map((msg) =>
          msg.id === loadingMsgId
            ? { ...msg, text: fallbackNotice, whatsappUrl: FALLBACK_WA_URL }
            : msg
        )
      );
    } finally {
      setIsChatLoading(false);
    }
  };

  const submitChatMessage = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void sendChatMessage(chatInput);
  };

  return (
    <PublicLayout
      navbarProps={{ menuOpen, setMenuOpen, closeMenu }}
      chatbotProps={{
        chatOpen,
        setChatOpen,
        chatMessages,
        chatInput,
        setChatInput,
        sendChatMessage,
        submitChatMessage,
        isChatLoading,
        catalogProducts,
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
        recommendationColor={recommendationColor}
        setRecommendationColor={setRecommendationColor}
        recommendationBudget={recommendationBudget}
        setRecommendationBudget={setRecommendationBudget}
        showRecommendations={showRecommendations}
        setShowRecommendations={setShowRecommendations}
        recommendedProducts={recommendedProducts}
        recommendMatchType={activeRecommendMatchType}
        isRecommending={isRecommending}
      />

      <HeroSection />

      <ProductCatalog
        filterType={filterType}
        chooseFilterType={chooseFilterType}
        filterOptions={filterOptions}
        filter={filter}
        setFilter={handleSelectFilter}
        visibleProducts={orderedVisibleProducts}
        highlightedProductName={highlightedProductName}
      />

      <CustomOrderSection />

      <EventWorkshopSection
        openEventRegistration={openEventRegistration}
        activeMoment={activeMoment}
        setActiveMoment={setActiveMoment}
        workshops={workshopEvents}
      />

      <EventRegisterModal
        eventModalOpen={eventModalOpen}
        setEventModalOpen={setEventModalOpen}
        registrationSubmitted={registrationSubmitted}
        isRegistering={isRegisteringEvent}
        registrationError={registrationError}
        submitEventRegistration={submitEventRegistration}
        selectedEvent={selectedEvent}
        setSelectedEvent={setSelectedEvent}
        workshops={workshopEvents}
      />

      <SocialProofSection />

      <FaqSection onAskKalerose={() => setChatOpen(true)} />
    </PublicLayout>
  );
}