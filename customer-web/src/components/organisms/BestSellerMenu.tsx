"use client";

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown } from 'lucide-react';

import forkImg from '@/assets/fork-1.png';
import stone2Img from '@/assets/stone2.png';
import stone3Img from '@/assets/stone3.png';
import onionImg from '@/assets/onion.png';
import leafImg from '@/assets/fork-leaf.png';
import bg2Img from '@/assets/fork-bg2.png';
import goldenGateImg from '@/assets/golden-gate.png';

gsap.registerPlugin(ScrollTrigger);

const BESTSELLERS = [
    { id: 1, name: "Wild Salmon", price: "$32", desc: "Pan seared with fennel pollen", img: "https://images.unsplash.com/photo-1599084993091-1cb5c0721cc6?auto=format&fit=crop&q=80&w=800" },
    { id: 2, name: "Forest Mushroom", price: "$24", desc: "Foraged chanterelles & thyme", img: "https://images.unsplash.com/photo-1595231776515-ddffb1f4eb73?auto=format&fit=crop&q=80&w=800" },
    { id: 3, name: "Elk Carpaccio", price: "$28", desc: "Juniper berry crust & oil", img: "https://images.unsplash.com/photo-1606850849929-45e0766aa080?auto=format&fit=crop&q=80&w=800" },
];

export default function BestSellerMenu() {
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

        }, containerRef);

        return () => ctx.revert();
    }, []);

    return (
        <div ref={containerRef} className="relative w-full min-h-[220vh] bg-[#f4f1ea] font-serif cursor-none overflow-hidden text-stone-900">

            {/* CURSORS */}
            <div ref={cursorDot} className="fixed top-0 left-0 w-2 h-2 bg-stone-900 rounded-full pointer-events-none z-[9999] -translate-x-1/2 -translate-y-1/2 mix-blend-difference" />
            <div ref={cursorOutline} className="fixed top-0 left-0 w-10 h-10 border border-stone-900 rounded-full pointer-events-none z-[9998] -translate-x-1/2 -translate-y-1/2 opacity-50 transition-transform duration-100 ease-out" />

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
                <div ref={leafRef} className="absolute top-[10%] right-[10%] w-[180px] z-30 pointer-events-none">
                    <img src={leafImg.src} alt="Leaf" className="w-full h-auto rotate-12 drop-shadow-lg" />
                </div>
                <div ref={stone2Ref} className="absolute top-[40%] left-[15%] w-[75px] z-20 opacity-90 pointer-events-none">
                    <img src={stone2Img.src} alt="Chickpea" className="w-full h-auto rotate-12 drop-shadow-md" />
                </div>
                <div ref={stone3Ref} className="absolute top-[50%] right-[18%] w-[60px] z-20 pointer-events-none">
                    <img src={stone3Img.src} alt="Chickpea" className="w-full h-auto -rotate-45 drop-shadow-md" />
                </div>
                <div ref={onionRef} className="absolute bottom-[-10%] left-[5%] w-[450px] z-30 pointer-events-none">
                    <img src={onionImg.src} alt="Onion" className="w-full h-auto rotate-[-10deg] drop-shadow-xl" />
                </div>

                {/* Scroll Indicator */}
                <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-stone-400 animate-bounce">
                    <span className="text-[10px] tracking-widest uppercase">Scroll to Discover</span>
                    <ArrowDown size={14} />
                </div>
            </section>

            {/* BESTSELLERS GRID */}
            <section className="relative z-20 w-full py-24 px-6 md:px-12">
                <div className="max-w-6xl mx-auto">
                    <div className="flex flex-col md:flex-row justify-between items-end mb-16 border-b border-stone-300 pb-8">
                        <div>
                            <h2 className="text-4xl md:text-6xl font-serif text-stone-900 mb-4 font-bold italic">Bestsellers</h2>
                            <p className="text-stone-600 max-w-md text-lg">
                                Curated selection of our most beloved dishes, featuring ingredients sourced directly from the wild.
                            </p>
                        </div>
                        <div className="mt-6 md:mt-0 text-right">
                            <button className="px-8 py-4 border border-stone-800 text-stone-800 text-xs font-bold tracking-widest uppercase hover:bg-stone-800 hover:text-white transition-all pointer-events-auto">
                                View Full Menu
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-x-8 gap-y-16">
                        {BESTSELLERS.map((item) => (
                            <div key={item.id} className="group pointer-events-auto">
                                <div className="relative overflow-hidden aspect-[3/4] mb-6 bg-stone-200">
                                    <div className="absolute inset-0 bg-stone-900/10 group-hover:bg-transparent transition-colors z-10" />
                                    <img src={item.img} alt={item.name} className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105" />
                                </div>
                                <div className="flex justify-between items-baseline mb-2">
                                    <h3 className="text-2xl font-serif text-stone-800 group-hover:text-amber-700 transition-colors italic">{item.name}</h3>
                                    <span className="font-sans text-stone-500 font-bold">{item.price}</span>
                                </div>
                                <p className="text-stone-500 text-sm tracking-wide">{item.desc}</p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-32 text-center border-t border-stone-300 pt-16 pb-16">
                        <h3 className="text-3xl italic text-stone-400 font-serif">
                            &quot;The wilderness holds answers to questions we have not yet learned to ask.&quot;
                        </h3>
                    </div>
                </div>
            </section>
        </div>
    );
}
