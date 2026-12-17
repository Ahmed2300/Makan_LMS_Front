import { HeroSection } from "@/components/landing/HeroSection";
import { DirectorySection } from "@/components/landing/DirectorySection";
import { GamesAndFeaturesSection } from "@/components/landing/GamesAndFeaturesSection";
import { FooterSection } from "@/components/landing/FooterSection";

export default function HomePage() {
  return (
    <div id="top" className="flex min-h-screen flex-col overflow-x-clip bg-[#F9F7F7] text-[#112D4E]">
      <HeroSection />
      <main className="relative z-20 flex flex-1 flex-col gap-12 bg-[#F9F7F7] py-8 md:py-12">
        <DirectorySection />
        <GamesAndFeaturesSection />
      </main>
      <FooterSection />
    </div>
  );
}
