import { useRef } from "react";
import { Navbar } from "@/components/Navbar";
import { HeroSection } from "@/components/HeroSection";
import { EmailApp } from "@/components/EmailApp";
import { HowItWorksSection } from "@/components/HowItWorksSection";
import { BetaSection } from "@/components/BetaSection";
import { Footer } from "@/components/Footer";

const Index = () => {
  const betaRef = useRef<HTMLElement>(null);

  const scrollToBeta = () => {
    betaRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen scroll-smooth">
      <Navbar onGetAccess={scrollToBeta} />

      {/* Main Content */}
      <main className="pt-20 sm:pt-24 pb-12 sm:pb-16 lg:pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto grid lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-16 items-start">
        <HeroSection onScrollToBeta={scrollToBeta} />
        <EmailApp onScrollToBeta={scrollToBeta} />
      </main>

      <HowItWorksSection />
      <BetaSection ref={betaRef} />
      <Footer />
    </div>
  );
};

export default Index;
