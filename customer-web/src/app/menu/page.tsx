"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";
import { ArrowLeft, ShoppingCart, Plus } from "lucide-react";
import { useCart } from "@/hooks/useCart";
import api from "@/lib/api";

gsap.registerPlugin(ScrollTrigger);

interface ApiMenuItem {
    _id: string;
    name: string;
    description: string;
    price: number;
    category: string;
    image?: string;
    isAvailable: boolean;
    isVegetarian?: boolean;
    prepTime?: number;
}

interface MenuSection {
    id: string;
    title: string;
    items: ApiMenuItem[];
}

function slugify(text: string): string {
    return text.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "");
}

export default function MenuPage() {
    const containerRef = useRef<HTMLElement>(null);
    const { itemCount, addToCart } = useCart();
    const [menuSections, setMenuSections] = useState<MenuSection[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get<ApiMenuItem[]>("/menu")
            .then((res) => {
                const items = res.data;
                const grouped: Record<string, ApiMenuItem[]> = {};
                items.forEach((item) => {
                    if (!grouped[item.category]) grouped[item.category] = [];
                    grouped[item.category].push(item);
                });
                const sections: MenuSection[] = Object.entries(grouped).map(([cat, catItems]) => ({
                    id: slugify(cat),
                    title: cat,
                    items: catItems,
                }));
                setMenuSections(sections);
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        if (menuSections.length === 0) return;
        const ctx = gsap.context(() => {
            const sections = gsap.utils.toArray<HTMLElement>(".menu-row");
            const media = gsap.matchMedia();

            media.add("(min-width: 1024px)", () => {
                sections.forEach((section) => {
                    const title = section.querySelector<HTMLElement>(".sticky-title");

                    if (title) {
                        ScrollTrigger.create({
                            trigger: section,
                            start: "top top+=120",
                            end: () => `bottom top+=${Math.max(title.offsetHeight + 180, 320)}`,
                            pin: title,
                            pinSpacing: false,
                            invalidateOnRefresh: true,
                        });

                        gsap.from(title, {
                            x: -60,
                            opacity: 0,
                            duration: 0.9,
                            ease: "power3.out",
                            scrollTrigger: {
                                trigger: section,
                                start: "top 75%",
                            },
                        });
                    }

                    gsap.from(section.querySelectorAll(".menu-item"), {
                        y: 40,
                        opacity: 0,
                        stagger: 0.08,
                        duration: 0.75,
                        ease: "power3.out",
                        scrollTrigger: {
                            trigger: section,
                            start: "top 70%",
                        },
                    });
                });
            });

            media.add("(max-width: 1023px)", () => {
                sections.forEach((section) => {
                    const title = section.querySelector<HTMLElement>(".sticky-title");

                    if (title) {
                        gsap.from(title, {
                            y: 32,
                            opacity: 0,
                            duration: 0.7,
                            ease: "power3.out",
                            scrollTrigger: {
                                trigger: section,
                                start: "top 85%",
                            },
                        });
                    }

                    gsap.from(section.querySelectorAll(".menu-item"), {
                        y: 28,
                        opacity: 0,
                        stagger: 0.06,
                        duration: 0.65,
                        ease: "power2.out",
                        scrollTrigger: {
                            trigger: section,
                            start: "top 88%",
                        },
                    });
                });
            });
        }, containerRef);

        return () => ctx.revert();
    }, [menuSections]);

    return (
        <main ref={containerRef} className="min-h-screen w-screen overflow-x-hidden scroll-smooth bg-[#eae3d2] pb-32 text-[#333]">
            <section className="relative w-full border-b border-[#c9c1ac] bg-[#eae3d2] pt-10 md:pt-12">
                <div className="absolute left-6 top-8 z-20 md:left-12 lg:left-16 2xl:left-24">
                    <Link
                        href="/"
                        className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#6b4123] transition-opacity hover:opacity-70"
                    >
                        <ArrowLeft size={14} />
                        Back Home
                    </Link>
                </div>

                <div className="absolute right-6 top-8 z-20 md:right-12 lg:right-16 2xl:right-24">
                    <Link
                        href="/cart"
                        className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#6b4123] transition-opacity hover:opacity-70"
                    >
                        <ShoppingCart size={14} />
                        Cart ({itemCount})
                    </Link>
                </div>

                <div className="mx-auto flex min-h-[58vh] w-full max-w-5xl flex-col items-center justify-center px-6 text-center md:min-h-[62vh]">
                    <div className="flex flex-col items-center gap-4 md:flex-row md:gap-8">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#8a7c63] md:text-[13px]">SPICES OF INDIA</p>
                        <h1 className="font-[Italiana] text-[110px] leading-none text-[#2f2925] md:text-[170px]">MENU</h1>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#8a7c63] md:text-[13px]">NEW DISCOVERIES</p>
                    </div>
                    <p className="mt-10 text-2xl italic leading-tight text-[#6a6458] md:mt-14 md:text-4xl">
                        Every dish tells a story of spice, care, and heritage…
                    </p>
                </div>

                <div className="relative h-80 w-full md:h-96">
                    <Image
                        src="/enu Image-min-p-2000.avif"
                        alt="Premium restaurant menu hero"
                        fill
                        priority
                        className="object-cover"
                    />
                </div>
            </section>

            {loading ? (
                <div className="flex items-center justify-center py-32">
                    <p className="animate-pulse text-[13px] uppercase tracking-[0.3em] text-[#8a7c63]">Loading menu…</p>
                </div>
            ) : (
                <div className="w-full px-6 md:px-12 lg:px-16 2xl:px-24">
                    {menuSections.map((section) => (
                        <section
                            key={section.id}
                            id={section.id}
                            className="menu-row flex min-h-[60vh] flex-col border-t border-[#c9c1ac] py-16 md:flex-row lg:min-h-[72vh] lg:gap-12 xl:gap-20"
                        >
                            <div className="mb-8 w-full md:mb-0 md:w-[34%] lg:w-[30%]">
                                <div className="sticky-title md:pt-4">
                                    <h2 className="max-w-[10ch] font-[Italiana] text-5xl leading-[0.95] text-[#2f2925] md:text-6xl xl:text-7xl">
                                        {section.title}
                                    </h2>
                                </div>
                            </div>

                            <div className="grid w-full grid-cols-1 gap-x-16 gap-y-12 md:w-[66%] md:grid-cols-2 lg:w-[70%] xl:gap-x-20">
                                {section.items.map((item) => (
                                    <article key={item._id} className="menu-item border-b border-[#c9c1ac]/40 pb-6">
                                        <div className="mb-2 flex items-start justify-between gap-4">
                                            <h3 className="font-sans text-lg font-semibold tracking-[0.01em] text-[#333] md:text-xl">
                                                {item.name}
                                            </h3>
                                            <div className="flex shrink-0 items-center gap-3">
                                                <span className="text-lg font-medium text-[#333]">₹{item.price}</span>
                                                <button
                                                    onClick={() =>
                                                        addToCart({
                                                            _id: item._id,
                                                            name: item.name,
                                                            price: item.price,
                                                            quantity: 1,
                                                            prepTime: item.prepTime,
                                                        })
                                                    }
                                                    disabled={!item.isAvailable}
                                                    className="flex h-7 w-7 items-center justify-center rounded-full bg-[#6b4123] text-[#eae3d2] shadow transition-all hover:bg-[#5a361d] disabled:cursor-not-allowed disabled:opacity-30"
                                                    title={item.isAvailable ? `Add ${item.name} to cart` : "Currently unavailable"}
                                                >
                                                    <Plus size={14} />
                                                </button>
                                            </div>
                                        </div>
                                        <p className="text-sm italic leading-relaxed text-[#666]">{item.description}</p>
                                    </article>
                                ))}
                            </div>
                        </section>
                    ))}
                </div>
            )}

            <footer className="fixed bottom-0 left-0 z-50 w-full border-t border-[#b8ae96] bg-[#d4c7b3] shadow-[0_-10px_30px_rgba(0,0,0,0.08)]">
                <div className="menu-footer-nav flex items-center justify-start gap-8 overflow-x-auto px-6 py-4 md:justify-center">
                    {menuSections.map((section) => (
                        <a
                            key={section.id}
                            href={`#${section.id}`}
                            className="shrink-0 text-[11px] font-black uppercase tracking-[0.2em] text-[#2f2925] transition-all hover:text-[#6b4123]"
                        >
                            {section.title}
                        </a>
                    ))}
                </div>
            </footer>

            <style jsx global>{`
                html {
                    scroll-behavior: smooth;
                }

                .menu-footer-nav::-webkit-scrollbar {
                    display: none;
                }

                .menu-footer-nav {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}</style>
        </main>
    );
}