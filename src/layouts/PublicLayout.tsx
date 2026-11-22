import type { ReactNode } from "react";
import { Navbar } from "../components/public/Navbar";
import { Footer } from "../components/public/Footer";
import { FloralChatbotWidget } from "../components/public/FloralChatbotWidget";

export function PublicLayout({
  children,
  navbarProps,
  chatbotProps,
}: {
  children: ReactNode;
  navbarProps: any;
  chatbotProps: any;
}) {
  return (
    <div className="min-h-screen bg-[#F9F5F0] text-black">
      <Navbar {...navbarProps} />
      <main>{children}</main>
      <Footer />
      <FloralChatbotWidget {...chatbotProps} />
    </div>
  );
}
