"use client";

import React, { useRef, useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import premiumRestaurantImg from '@/assets/premium_restaurant_dining_area.png'; // Make sure this path exists

gsap.registerPlugin(ScrollTrigger);

const HeroTraditional = () => {
    // Refs
    const containerRef = useRef<HTMLDivElement>(null);
    const imageContainerRef = useRef<HTMLDivElement>(null);
    const whiteTextRef = useRef<HTMLDivElement>(null);
    const whiteTextContentRef = useRef<HTMLDivElement>(null);
    const blackTextRef = useRef<HTMLDivElement>(null);
    const imageRef = useRef<HTMLImageElement>(null);

    useLayoutEffect(() => {
        if (
            !containerRef.current ||
            !imageContainerRef.current ||
            !whiteTextRef.current ||
            !whiteTextContentRef.current ||
            !blackTextRef.current
        ) {
            return;
        }

        const imageEl = imageRef.current;
        const refreshLocal = () => ScrollTrigger.refresh();
        const rafId = window.requestAnimationFrame(refreshLocal);

        if (imageEl && !imageEl.complete) {
            imageEl.addEventListener('load', refreshLocal, { once: true });
        }

        const ctx = gsap.context(() => {
            const tl = gsap.timeline({
                scrollTrigger: {
                    trigger: containerRef.current,
                    start: "top top",
                    end: "+=150%", // Scroll distance
                    scrub: true,
                    pin: true,
                    anticipatePin: 1,
                    invalidateOnRefresh: true,
                }
            });

            // Animate Image Container UP (to cover screen)
            tl.to(imageContainerRef.current, {
                y: 0,
                ease: "none"
            }, 0);

            // Animate White Text DOWN (relative to Image Container) to stay fixed on screen
            tl.to(whiteTextRef.current, {
                y: 0,
                ease: "none"
            }, 0);

            // Parallax Effect for BOTH texts
            tl.to([blackTextRef.current, whiteTextContentRef.current], {
                y: -150, // Move up by 150px
                ease: "none"
            }, 0);

        }, containerRef);

        return () => {
            window.cancelAnimationFrame(rafId);
            imageEl?.removeEventListener('load', refreshLocal);
            ctx.revert();
        };
    }, []);

    return (
        <div ref={containerRef} className="relative h-screen w-full overflow-hidden">
            {/* Layer 1: Base (White BG, Black Text) */}
            <div className="absolute inset-0 bg-[#F5F1E8] flex items-center justify-center">
                <div ref={blackTextRef} className="text-center z-10">
                    <h1 className="text-[12vw] md:text-[15vw] leading-none font-[Italiana] text-[#111]">
                        PLATELY
                    </h1>
                    <p className="text-[#111] text-xs md:text-sm tracking-[0.4em] uppercase mt-4 font-sans">
                        Fine Dining Experience
                    </p>
                </div>
            </div>

            {/* Layer 2: Overlay (Image BG, White Text) */}
            <div
                ref={imageContainerRef}
                className="absolute left-0 w-full h-full overflow-hidden z-20 shadow-2xl"
                style={{ transform: 'translateY(60vh)' }}
            >
                <img
                    ref={imageRef}
                    src={premiumRestaurantImg.src}
                    alt="Premium Dining"
                    className="absolute inset-0 w-full h-full object-cover brightness-75"
                />

                <div
                    ref={whiteTextRef}
                    className="absolute left-0 w-full h-full flex items-center justify-center"
                    style={{ transform: 'translateY(-60vh)' }}
                >
                    <div ref={whiteTextContentRef} className="text-center">
                        <h1 className="text-[12vw] md:text-[15vw] leading-none font-[Italiana] text-[#F5F1E8]">
                            PLATELY
                        </h1>
                        <p className="text-[#F5F1E8] text-xs md:text-sm tracking-[0.4em] uppercase mt-4 font-sans">
                            Fine Dining Experience
                        </p>
                    </div>
                </div>
            </div>

            {/* Scroll Indicator */}
            <div className="absolute bottom-8 left-0 w-full text-center z-30 transition-opacity duration-500 opacity-100">
                <div className="inline-block text-[10px] tracking-[0.3em] uppercase text-white mix-blend-difference animate-bounce">
                    Scroll to Rise
                </div>
            </div>
        </div>
    );
};

export default HeroTraditional;
