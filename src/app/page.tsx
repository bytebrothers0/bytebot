import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { BentoGrid } from "@/components/landing/BentoGrid";
import { Footer } from "@/components/landing/Footer";
import { ChatInterface } from "@/components/chat/ChatInterface";

export default function LandingPage() {
  return (
    <div className="relative min-h-screen bg-background text-foreground selection:bg-primary selection:text-white">
      <Navbar />
      <main>
        <Hero />
        <BentoGrid />
      </main>
      <Footer />

      {/* Persistent live demo widget (bottom-right) */}
      <div className="fixed bottom-6 right-6 z-50">
        <ChatInterface config={{ position: "bottom-right" }} />
      </div>
    </div>
  );
}
