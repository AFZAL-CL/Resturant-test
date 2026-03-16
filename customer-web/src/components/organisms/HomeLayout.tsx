"use client";

import React, { useRef } from "react";
import { useRouter } from "next/navigation";
import HeroTraditional from "@/components/organisms/HeroTraditional";
import HeroBeer from "@/components/organisms/HeroBeer";
import CollectionSection from "@/components/organisms/CollectionSection";
import ReservationCarousel from "@/components/organisms/ReservationCarousel";
import BestSellerMenu from "@/components/organisms/BestSellerMenu";
import Footer from "@/components/atoms/Footer";
import Navbar from "@/components/molecules/Navbar";

export default function HomeLayout() {
    const mainRef = useRef<HTMLElement>(null);
    const router = useRouter();

    const handleViewFullMenu = () => {
        router.push('/menu');
    };

    return (
        <div className="relative overflow-x-hidden bg-[#111] font-serif text-[#F6F5F2]">
            {/* All page sections — sits above the pinned footer (z-10) */}
            <main
                ref={mainRef}
                className="relative z-10 mb-190 bg-[#111] min-h-screen"
            >
                <Navbar />
                <HeroTraditional />
                <HeroBeer />
                <CollectionSection onViewFullMenu={handleViewFullMenu} />
                <ReservationCarousel />
                <BestSellerMenu onViewFullMenu={handleViewFullMenu} />
            </main>

            {/* Footer is fixed at the bottom and revealed as main scrolls off-screen */}
            <div className="fixed bottom-0 left-0 z-0 w-full">
                <Footer triggerRef={mainRef} />
            </div>
        </div>
    );
}
