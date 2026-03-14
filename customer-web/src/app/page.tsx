import HeroTraditional from '@/components/organisms/HeroTraditional';
import HeroBeer from '@/components/organisms/HeroBeer';
import CollectionSection from '@/components/organisms/CollectionSection';
import ReservationCarousel from '@/components/organisms/ReservationCarousel';
import BestSellerMenu from '@/components/organisms/BestSellerMenu';
import FullMenuGrid from '@/components/organisms/FullMenuGrid';
import Footer from '@/components/atoms/Footer';
import Navbar from '@/components/molecules/Navbar';

export default function Home() {
  return (
    <main className="bg-[#111] min-h-screen font-serif text-[#F6F5F2]">
      <Navbar />
      <HeroTraditional />
      <HeroBeer />
      <CollectionSection />
      <ReservationCarousel />
      <BestSellerMenu />
      <FullMenuGrid />
      <Footer />
    </main>
  );
}
