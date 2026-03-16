import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import ScrollTrigger from 'gsap/ScrollTrigger';
import Lenis from '@studio-freight/lenis';
import { ArrowDown } from 'lucide-react';

// Import assets
import forkImg from '../assets/fork-1.png';
import stone2Img from '../assets/stone2.png';
import stone3Img from '../assets/stone3.png';
import onionImg from '../assets/onion.png';
import leafImg from '../assets/fork-leaf.png';
import bgImg from '../assets/fork-bg.png';
import bg2Img from '../assets/fork-bg2.png';
import goldenGateImg from '../assets/golden-gate.png';
import diningImg from '../assets/premium_restaurant_dining_area.png';
import biryaniImg from '../assets/hero-biryani.png';

gsap.registerPlugin(ScrollTrigger);

const ASSETS = {
    fork: forkImg,
    stone2: stone2Img,
    stone3: stone3Img,
    onion: onionImg,
    leaf: leafImg,
    bg: bgImg,
    bg2: bg2Img,
    goldenGate: goldenGateImg,
    dining: diningImg,
    biryani: biryaniImg,
};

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

    // Heritage section refs
    const heritageSectionRef = useRef<HTMLElement>(null);
    const heritageTaglineRef = useRef<HTMLSpanElement>(null);
    const heritageTitleRef = useRef<HTMLHeadingElement>(null);
    const heritageDescRef = useRef<HTMLDivElement>(null);
    const heritageLineRef = useRef<HTMLDivElement>(null);

    // Craft section refs
    const craftSectionRef = useRef<HTMLElement>(null);
    const craftTaglineRef = useRef<HTMLSpanElement>(null);
    const craftTitleRef = useRef<HTMLHeadingElement>(null);
    const craftDescRef = useRef<HTMLDivElement>(null);
    const craftLineRef = useRef<HTMLDivElement>(null);

    // --- Smooth Scroll (Lenis) ---
    useEffect(() => {
        const lenis = new Lenis({
            lerp: 0.08
        });

        function raf(time: number) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);

        return () => lenis.destroy();
    }, []);

    // --- Custom Cursor ---
    useEffect(() => {
        let mouse = { x: 0, y: 0 };
        let pos = { x: 0, y: 0 };

        const onMouseMove = (e: MouseEvent) => {
            mouse.x = e.clientX;
            mouse.y = e.clientY;
        };
        window.addEventListener("mousemove", onMouseMove);

        const tick = () => {
            pos.x += (mouse.x - pos.x) * 0.15;
            pos.y += (mouse.y - pos.y) * 0.15;

            if (cursorDot.current) {
                gsap.set(cursorDot.current, { x: mouse.x, y: mouse.y });
            }
            if (cursorOutline.current) {
                gsap.set(cursorOutline.current, { x: pos.x, y: pos.y });
            }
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
            return () => { anim.kill() };
        }
    }, []);

    // --- GSAP Scroll Animations ---
    useEffect(() => {
        const ctx = gsap.context(() => {
            // Fork: Scroll = Rise Up (Emerging)
            gsap.fromTo(forkRef.current,
                { yPercent: 40 }, // Start 30% visible (shifted down 70%)
                {
                    yPercent: 0,
                    ease: "none",
                    scrollTrigger: {
                        trigger: heroRef.current,
                        start: "top top", // Starts at scroll 0
                        end: "bottom center", // Ends when section is nearly done
                        scrub: true,
                    }
                }
            );

            // Ingredients Parallax
            const parallax = (ref: any, y: number, r: number = 0) => {
                gsap.to(ref, {
                    y: y,
                    rotation: r,
                    ease: "none",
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

            // Arches scale slightly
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

    // --- Heritage & Craft Section Text Animations ---
    useEffect(() => {
        const ctx = gsap.context(() => {
            const textReveal = (
                section: HTMLElement | null,
                tagline: HTMLElement | null,
                title: HTMLElement | null,
                desc: HTMLElement | null,
                line: HTMLElement | null
            ) => {
                if (!section) return;
                const tl = gsap.timeline({
                    scrollTrigger: {
                        trigger: section,
                        start: "top 75%",
                        end: "top 30%",
                        toggleActions: "play none none none",
                    },
                });

                if (line) {
                    tl.fromTo(line,
                        { scaleX: 0, transformOrigin: "left center" },
                        { scaleX: 1, duration: 1.4, ease: "power3.out" }
                    );
                }
                if (tagline) {
                    tl.fromTo(tagline,
                        { opacity: 0, y: 20 },
                        { opacity: 1, y: 0, duration: 1.2, ease: "power3.out" },
                        "-=0.9"
                    );
                }
                if (title) {
                    tl.fromTo(title,
                        { opacity: 0, y: 50 },
                        { opacity: 1, y: 0, duration: 1.6, ease: "power3.out" },
                        "-=0.9"
                    );
                }
                if (desc) {
                    tl.fromTo(desc.children,
                        { opacity: 0, y: 30 },
                        { opacity: 1, y: 0, duration: 1.4, ease: "power3.out", stagger: 0.25 },
                        "-=1.0"
                    );
                }
            };

            textReveal(
                heritageSectionRef.current,
                heritageTaglineRef.current,
                heritageTitleRef.current,
                heritageDescRef.current,
                heritageLineRef.current,
            );

            textReveal(
                craftSectionRef.current,
                craftTaglineRef.current,
                craftTitleRef.current,
                craftDescRef.current,
                craftLineRef.current,
            );
        });

        return () => ctx.revert();
    }, []);

    // --- Magnetic Button ---
    useEffect(() => {
        // Optional: If we want magnetic effect on buttons
        // For now relying on CSS hover states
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

            {/* ================= HERO SECTION ================= */}
            <section ref={heroRef} className="relative h-[120vh] w-full overflow-hidden flex flex-col items-center justify-center">

                {/* --- Arches Background --- */}
                <div
                    ref={gateRef}
                    className="absolute top-[70%] left-1/2 w-[140vh] h-[140vh] z-0 pointer-events-none transform -translate-x-1/2 -translate-y-1/2"
                >
                    <img src={ASSETS.goldenGate} alt="Arches" className="w-full h-full object-contain" />
                </div>

                {/* --- Main Visual Cluster --- */}
                <div className="relative z-10 w-full h-full flex items-center justify-center pointer-events-none">

                    {/* Circular Marble Plate (Container) */}
                    <div className="absolute top-[48%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-[50vh] h-[50vh] rounded-full z-10 overflow-hidden shadow-2xl bg-[#f9f7f2]">

                        {/* Marble Texture */}
                        <div className="absolute inset-0 w-full h-full" style={{
                            backgroundImage: `url(${ASSETS.bg2})`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                            transform: 'scale(1.1)'
                        }} />

                        {/* THE FORK (Inside Plate for Masking) */}
                        <div
                            className="absolute bottom-[-5%] left-1/2 -translate-x-1/2 w-[78%] z-20"
                        >
                            <div ref={forkRef} className="w-full origin-bottom">
                                <img
                                    src={ASSETS.fork}
                                    alt="Fork"
                                    className="w-full h-auto drop-shadow-2xl"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* --- Scattered Ingredients --- */}
                <div ref={leafRef} className="absolute top-[10%] right-[10%] w-[180px] z-30 pointer-events-none">
                    <img src={ASSETS.leaf} alt="Leaf" className="w-full h-auto rotate-12 drop-shadow-lg" />
                </div>

                <div ref={stone2Ref} className="absolute top-[40%] left-[15%] w-[75px] z-20 opacity-90 pointer-events-none">
                    <img src={ASSETS.stone2} alt="Chickpea" className="w-full h-auto rotate-12 drop-shadow-md" />
                </div>

                <div ref={stone3Ref} className="absolute top-[50%] right-[18%] w-[60px] z-20 pointer-events-none">
                    <img src={ASSETS.stone3} alt="Chickpea" className="w-full h-auto -rotate-45 drop-shadow-md" />
                </div>

                <div ref={onionRef} className="absolute bottom-[-10%] left-[5%] w-[450px] z-30 pointer-events-none">
                    <img src={ASSETS.onion} alt="Onion" className="w-full h-auto rotate-[-10deg] drop-shadow-xl" />
                </div>

                {/* Scroll Indicator */}
                <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-stone-400 animate-bounce">
                    <span className="text-[10px] tracking-widest uppercase">Scroll to Discover</span>
                    <ArrowDown size={14} />
                </div>

            </section>

            {/* ================= HERITAGE SECTION ================= */}
            {/* Photo LEFT (no top/left padding), content RIGHT (title right-aligned) */}
            <section ref={heritageSectionRef} className="relative z-20 w-full overflow-hidden bg-[#f4f1ea]">
                <div className="flex flex-col md:flex-row items-stretch min-h-[80vh]">

                    {/* Photo — flush to top and left edges */}
                    <div className="w-full md:w-[55%] relative overflow-hidden" style={{ minHeight: '480px' }}>
                        <img
                            src={ASSETS.dining}
                            alt="Our Heritage"
                            className="absolute inset-0 w-full h-full object-cover"
                            style={{ objectPosition: 'center' }}
                        />
                        {/* Subtle right-side fade into background */}
                        <div className="absolute inset-y-0 right-0 w-16 bg-gradient-to-r from-transparent to-[#f4f1ea] hidden md:block" />
                    </div>

                    {/* Content — right-aligned */}
                    <div className="w-full md:w-[45%] flex flex-col justify-center text-right px-10 md:px-16 py-16 md:py-24">
                        <div ref={heritageLineRef} className="h-px bg-stone-400 mb-8 w-full" style={{ transformOrigin: 'left center' }} />

                        <span ref={heritageTaglineRef} className="text-xs tracking-[0.3em] uppercase text-amber-700 mb-4 block opacity-0">
                            Est. 1998
                        </span>

                        <h2 ref={heritageTitleRef} className="text-5xl md:text-7xl font-serif text-stone-900 font-bold italic leading-tight mb-8 opacity-0">
                            Our<br />Heritage
                        </h2>

                        <div ref={heritageDescRef} className="space-y-5 text-stone-600 text-base md:text-lg leading-relaxed">
                            <p className="opacity-0">
                                Rooted in generations of culinary tradition, our restaurant was born from a singular passion — to honour the ancient flavours of the land and bring them to a modern table without compromise.
                            </p>
                            <p className="opacity-0">
                                Every dish carries the memory of a grandmother's kitchen, a harvest season, and the patient wisdom of those who knew that true taste cannot be rushed. We source only from trusted farms and artisans who share our reverence for quality.
                            </p>
                            <p className="opacity-0">
                                This is not merely dining. It is a celebration of where we come from — and an invitation to rediscover the richness of heritage, one plate at a time.
                            </p>
                        </div>
                    </div>

                </div>
            </section>

            {/* ================= THE CRAFT SECTION ================= */}
            {/* Content LEFT, Photo RIGHT */}
            <section ref={craftSectionRef} className="relative z-20 w-full overflow-hidden bg-[#edeae0]">
                <div className="flex flex-col-reverse md:flex-row items-stretch min-h-[80vh]">

                    {/* Content — left-aligned */}
                    <div className="w-full md:w-[45%] flex flex-col justify-center text-left px-10 md:px-16 py-16 md:py-24">
                        <div ref={craftLineRef} className="h-px bg-stone-400 mb-8 w-full" style={{ transformOrigin: 'left center' }} />

                        <span ref={craftTaglineRef} className="text-xs tracking-[0.3em] uppercase text-amber-700 mb-4 block opacity-0">
                            The Philosophy
                        </span>

                        <h2 ref={craftTitleRef} className="text-5xl md:text-7xl font-serif text-stone-900 font-bold italic leading-tight mb-8 opacity-0">
                            The<br />Craft
                        </h2>

                        <div ref={craftDescRef} className="space-y-5 text-stone-600 text-base md:text-lg leading-relaxed">
                            <p className="opacity-0">
                                Mastery in our kitchen is never declared — it is quietly earned, night after night, through a devotion to craft that borders on obsession. Our chefs train for years before they are trusted with a signature dish.
                            </p>
                            <p className="opacity-0">
                                We believe that great cooking is an act of restraint as much as abundance. The finest spice blend, the perfect simmer, the moment a sauce becomes something more — these are the invisible details that separate a meal from a memory.
                            </p>
                            <p className="opacity-0">
                                From the tandoor to the tasting menu, every element on your plate has been considered, refined, and reconsidered. This is the craft we dedicate ourselves to, every single day.
                            </p>
                        </div>
                    </div>

                    {/* Photo — flush to top and right edges */}
                    <div className="w-full md:w-[55%] relative overflow-hidden" style={{ minHeight: '480px' }}>
                        <img
                            src={ASSETS.biryani}
                            alt="The Craft"
                            className="absolute inset-0 w-full h-full object-cover"
                            style={{ objectPosition: 'center' }}
                        />
                        {/* Subtle left-side fade into background */}
                        <div className="absolute inset-y-0 left-0 w-16 bg-gradient-to-l from-transparent to-[#edeae0] hidden md:block" />
                    </div>

                </div>
            </section>

            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;0,900;1,400&display=swap');
      `}</style>
        </div>
    );
}
