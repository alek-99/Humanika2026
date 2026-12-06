import LatestArticles from "@/components/artcles/LatestArticles";
import HeroSection from "@/components/page/HeroSection";
import Navbar from "@/components/page/Navbar";
export default function HomePage() {
  return (
    <main>
      <Navbar />
      <HeroSection />
      <LatestArticles />
    </main>
  );
}