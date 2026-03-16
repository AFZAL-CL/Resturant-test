"use client";

/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import forkImg from '@/assets/fork-1.png';
import stone2Img from '@/assets/stone2.png';
import stone3Img from '@/assets/stone3.png';
import onionImg from '@/assets/onion.png';
import leafImg from '@/assets/fork-leaf.png';
import bg2Img from '@/assets/fork-bg2.png';
import goldenGateImg from '@/assets/golden-gate.png';
import diningImg from '@/assets/premium_restaurant_dining_area.png';

gsap.registerPlugin(ScrollTrigger);

const BESTSELLERS = [
    { id: 1, name: "Wild Salmon", price: "$32", desc: "Pan seared with fennel pollen", img: "https://images.unsplash.com/photo-1599084993091-1cb5c0721cc6?auto=format&fit=crop&q=80&w=800" },
    { id: 2, name: "Forest Mushroom", price: "$24", desc: "Foraged chanterelles & thyme", img: "https://images.unsplash.com/photo-1595231776515-ddffb1f4eb73?auto=format&fit=crop&q=80&w=800" },
    { id: 3, name: "Elk Carpaccio", price: "$28", desc: "Juniper berry crust & oil", img: "https://images.unsplash.com/photo-1606850849929-45e0766aa080?auto=format&fit=crop&q=80&w=800" },
];

interface BestSellerMenuProps {
    onViewFullMenu: () => void;
}

export default function BestSellerMenu({ onViewFullMenu }: BestSellerMenuProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const cursorDot = useRef<HTMLDivElement>(null);
    const cursorOutline = useRef<HTMLDivElement>(null);
    const grain = useRef<HTMLDivElement>(null);

    const forkRef = useRef<HTMLDivElement>(null);
    const onionRef = useRef<HTMLDivElement>(null);
    const leafRef = useRef<HTMLDivElement>(null);
    const stone2Ref = useRef<HTMLDivElement>(null);
    const stone3Ref = useRef<HTMLDivElement>(null);
    const gateRef = useRef<HTMLDivElement>(null);
    const heroRef = useRef<HTMLElement>(null);
    const heritageSectionRef = useRef<HTMLDivElement>(null);
    const heritageTitleRef = useRef<HTMLHeadingElement>(null);
    const heritagePara1Ref = useRef<HTMLParagraphElement>(null);
    const heritagePara2Ref = useRef<HTMLParagraphElement>(null);

    const craftSectionRef = useRef<HTMLDivElement>(null);
    const craftTitleRef = useRef<HTMLHeadingElement>(null);
    const craftPara1Ref = useRef<HTMLParagraphElement>(null);
    const craftPara2Ref = useRef<HTMLParagraphElement>(null);

    // --- Custom Cursor ---
    useEffect(() => {
        const mouse = { x: 0, y: 0 };
        const pos = { x: 0, y: 0 };

        const onMouseMove = (e: MouseEvent) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
        };
        window.addEventListener("mousemove", onMouseMove);

        const tick = () => {
            pos.x += (mouse.x - pos.x) * 0.15;
            pos.y += (mouse.y - pos.y) * 0.15;
            if (cursorDot.current) gsap.set(cursorDot.current, { x: mouse.x, y: mouse.y });
            if (cursorOutline.current) gsap.set(cursorOutline.current, { x: pos.x, y: pos.y });
        };
        gsap.ticker.add(tick);

        return () => {
            window.removeEventListener("mousemove", onMouseMove);
            gsap.ticker.remove(tick);
        };
    }, []);

    // --- Grain Animation ---
    useEffect(() => {
        if (grain.current) {
            const anim = gsap.to(grain.current, {
                backgroundPosition: "200px 200px",
                duration: 1,
                repeat: -1,
                ease: "steps(6)"
            });
            return () => { anim.kill(); };
        }
    }, []);

    // --- GSAP Scroll Animations ---
    useEffect(() => {
        const ctx = gsap.context(() => {
            gsap.fromTo(forkRef.current,
                { yPercent: 40 },
                {
                    yPercent: 0,
                    ease: "none",
                    scrollTrigger: {
                        trigger: heroRef.current,
                        start: "top top",
                        end: "bottom center",
                        scrub: true,
                    }
                }
            );

            const parallax = (ref: HTMLElement | null, y: number, r: number = 0) => {
                gsap.to(ref, {
                    y, rotation: r, ease: "none",
                    scrollTrigger: {
                        trigger: containerRef.current,
                        start: "top top",
                        end: "bottom top",
                        scrub: true
                    }
                });
            };

            parallax(onionRef.current, -200, -20);
            parallax(leafRef.current, -150, 40);
            parallax(stone2Ref.current, -100, 180);
            parallax(stone3Ref.current, -120, -90);

            gsap.to(gateRef.current, {
                scale: 1.1,
                ease: "none",
                scrollTrigger: {
                    trigger: containerRef.current,
                    start: "top top",
                    end: "bottom top",
                    scrub: true
                }
            });

            const heritageItems = [heritageTitleRef.current, heritagePara1Ref.current, heritagePara2Ref.current].filter(Boolean);
            gsap.fromTo(
                heritageItems,
                { autoAlpha: 0, y: 30 },
                {
                    autoAlpha: 1,
                    y: 0,
                    duration: 1.8,
                    ease: "power3.out",
                    stagger: 0.28,
                    scrollTrigger: {
                        trigger: heritageSectionRef.current,
                        start: "top 90%",
                        toggleActions: "play none none none",
                        once: true,
                    }
                }
            );

            const craftItems = [craftTitleRef.current, craftPara1Ref.current, craftPara2Ref.current].filter(Boolean);
            gsap.fromTo(
                craftItems,
                { autoAlpha: 0, y: 30 },
                {
                    autoAlpha: 1,
                    y: 0,
                    duration: 1.8,
                    ease: "power3.out",
                    stagger: 0.28,
                    scrollTrigger: {
                        trigger: craftSectionRef.current,
                        start: "top 90%",
                        toggleActions: "play none none none",
                        once: true,
                    }
                }
            );

        }, containerRef);

        return () => ctx.revert();
    }, []);

    return (
        <div ref={containerRef} className="relative w-full min-h-[220vh] bg-[#F5F1E8] font-serif cursor-none overflow-hidden text-[#111]">

            {/* CURSORS */}
            <div ref={cursorDot} className="fixed top-0 left-0 z-9999 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#111] pointer-events-none mix-blend-difference" />
            <div ref={cursorOutline} className="fixed top-0 left-0 z-9998 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#111] opacity-50 pointer-events-none transition-transform duration-100 ease-out" />

            {/* GRAIN OVERLAY */}
            <div
                ref={grain}
                className="fixed inset-0 pointer-events-none z-50 opacity-[0.07]"
                style={{ backgroundImage: "url(https://grainy-gradients.vercel.app/noise.svg)" }}
            />

            {/* HERO SECTION */}
            <section ref={heroRef} className="relative h-[120vh] w-full overflow-hidden flex flex-col items-center justify-center">
                {/* Arches Background */}
                <div ref={gateRef} className="absolute top-[70%] left-1/2 w-[140vh] h-[140vh] z-0 pointer-events-none -translate-x-1/2 -translate-y-1/2">
                    <img src={goldenGateImg.src} alt="Arches" className="w-full h-full object-contain" />
                </div>

                {/* Main Visual Cluster */}
                <div className="relative z-10 w-full h-full flex items-center justify-center pointer-events-none">
                    <div className="absolute top-[48%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-[50vh] h-[50vh] rounded-full z-10 overflow-hidden shadow-2xl bg-[#f9f7f2]">
                        <div className="absolute inset-0 w-full h-full" style={{
                            backgroundImage: `url(${bg2Img.src})`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                            transform: 'scale(1.1)'
                        }} />
                        <div className="absolute bottom-[-5%] left-1/2 -translate-x-1/2 w-[78%] z-20">
                            <div ref={forkRef} className="w-full origin-bottom">
                                <img src={forkImg.src} alt="Fork" className="w-full h-auto drop-shadow-2xl" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Scattered Ingredients */}
                <div ref={leafRef} className="absolute top-[10%] right-[10%] z-30 w-45 pointer-events-none">
                    <img src={leafImg.src} alt="Leaf" className="w-full h-auto rotate-12 drop-shadow-lg" />
                </div>
                <div ref={stone2Ref} className="absolute top-[40%] left-[15%] z-20 w-18.75 opacity-90 pointer-events-none">
                    <img src={stone2Img.src} alt="Chickpea" className="w-full h-auto rotate-12 drop-shadow-md" />
                </div>
                <div ref={stone3Ref} className="absolute top-[50%] right-[18%] z-20 w-15 pointer-events-none">
                    <img src={stone3Img.src} alt="Chickpea" className="w-full h-auto -rotate-45 drop-shadow-md" />
                </div>
                <div ref={onionRef} className="absolute bottom-[-10%] left-[5%] z-30 w-112.5 pointer-events-none">
                    <img src={onionImg.src} alt="Onion" className="w-full h-auto rotate-[-10deg] drop-shadow-xl" />
                </div>
            </section>

            <section className="relative z-20 max-w-screen bg-[#f6f3ef]">
                <div className="relative z-10 grid max-w-screen max-h-screen grid-cols-12 gap-6 px-6">
                    <div className="col-span-12 -ml-8 overflow-hidden border border-black/40 shadow-lg lg:col-span-6 lg:h-200">
                        <img src="/68af49e2f002d2c50022786b_Story%20Image-min.avif" alt="Signature dish" className="h-full w-full object-cover" />
                    </div>

                    <div ref={heritageSectionRef} className="col-span-12 flex items-center px-2 pb-8 pt-2 lg:col-span-6 lg:pb-12 lg:pt-4">
                        <div className="max-w-2xl lg:ml-auto">
                            <h3 ref={heritageTitleRef} className="mt-0 mb-6 text-right text-4xl font-serif leading-tight text-[#111] lg:text-6xl">
                                Rooted in tradition, refined for today.
                            </h3>
                            <p ref={heritagePara1Ref} className="mb-4 text-base leading-relaxed text-[#111]/75 lg:text-lg">
                                Our kitchen began with family recipes passed down across generations, shaped by seasonal harvests and open-fire cooking.
                            </p>
                            <p ref={heritagePara2Ref} className="text-base leading-relaxed text-[#111]/75 lg:text-lg">
                                Every plate honors that legacy with local ingredients, patient technique, and the same warm hospitality that built our table from the start.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* CRAFT SECTION — photo right, content left */}
            <section className="relative z-20 max-w-screen bg-[#f6f3ef]">
                <div className="relative z-10 grid max-w-screen max-h-screen grid-cols-12 gap-6 px-6">

                    <div ref={craftSectionRef} className="col-span-12 flex items-center px-2 pb-8 pt-2 lg:col-span-6 lg:pb-12 lg:pt-4">
                        <div className="max-w-2xl lg:mr-auto">
                            <h3 ref={craftTitleRef} className="mt-0 mb-6 text-left text-4xl font-serif leading-tight text-[#111] lg:text-6xl">
                                Crafted with intention, served with care.
                            </h3>
                            <p ref={craftPara1Ref} className="mb-4 text-base leading-relaxed text-[#111]/75 lg:text-lg">
                                Each dish is assembled with a deliberate hand — layers of texture and flavour built slowly, the way our ancestors once cooked over ember and stone.
                            </p>
                            <p ref={craftPara2Ref} className="text-base leading-relaxed text-[#111]/75 lg:text-lg">
                                We believe the dining room should feel like an extension of the kitchen: unhurried, intimate, and alive with the quiet pleasure of good food shared well.
                            </p>
                        </div>
                    </div>

                    <div className="col-span-12 -mr-8 overflow-hidden border border-black/40 shadow-lg lg:col-span-6 lg:h-200">
                        <img src={diningImg.src} alt="Restaurant dining area" className="h-full w-full object-cover" />
                    </div>

                </div>
            </section>

            {/* BESTSELLERS GRID */}
            <section className="relative z-20 w-full py-24 px-6 md:px-12">
                <div className="max-w-6xl mx-auto">
                    <div className="flex flex-col md:flex-row justify-between items-end mb-16 border-b border-[#111]/20 pb-8">
                        <div>
                            <h2 className="text-4xl md:text-6xl font-serif text-[#111] mb-4 font-bold italic">Bestsellers</h2>
                            <p className="text-[#111]/60 max-w-md text-lg">
                                Curated selection of our most beloved dishes, featuring ingredients sourced directly from the wild.
                            </p>
                        </div>
                        <div className="mt-6 md:mt-0 text-right">
                            <button
                                onClick={onViewFullMenu}
                                className="px-8 py-4 border border-[#111] text-[#111] text-xs font-bold tracking-widest uppercase hover:bg-[#D94F2B] hover:text-white hover:border-[#D94F2B] transition-all pointer-events-auto"
                            >
                                View Full Menu
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-16">
                        {BESTSELLERS.map((item) => (
                            <div key={item.id} className="group pointer-events-auto">
                                <div className="relative mb-6 aspect-3/4 overflow-hidden bg-stone-200">
                                    <div className="absolute inset-0 bg-[#111]/10 group-hover:bg-transparent transition-colors z-10" />
                                    <img src={item.img} alt={item.name} className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
                                </div>
                                <div className="flex justify-between items-baseline mb-2">
                                    <h3 className="text-2xl font-serif text-[#111] group-hover:text-[#D94F2B] transition-colors italic">{item.name}</h3>
                                    <span className="font-sans text-[#111]/50 font-bold">{item.price}</span>
                                </div>
                                <p className="text-[#111]/60 text-sm tracking-wide">{item.desc}</p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-32 text-center border-t border-[#111]/20 pt-16 pb-16">
                        <h3 className="text-3xl italic text-[#111]/30 font-serif">
                            &quot;The wilderness holds answers to questions we have not yet learned to ask.&quot;
                        </h3>
                    </div>
                </div>
            </section>
        </div>
    );
}
