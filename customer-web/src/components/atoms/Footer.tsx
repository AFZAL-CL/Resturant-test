"use client";

import React, { useRef, useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";

gsap.registerPlugin(ScrollTrigger);

// ─── Sub-components ────────────────────────────────────────────────────────────

const FooterNav = ({ title, links }: { title: string; links: string[] }) => (
    <div>
        <h4 className="mb-6 text-[10px] font-bold uppercase tracking-[0.3em] text-white/30">
            {title}
        </h4>
        <ul className="space-y-3">
            {links.map((link) => (
                <li key={link}>
                    <a
                        href="#"
                        className="text-sm text-white/60 transition-colors duration-200 hover:text-white"
                    >
                        {link}
                    </a>
                </li>
            ))}
        </ul>
    </div>
);

// ─── Main Footer ───────────────────────────────────────────────────────────────

interface FooterProps {
    triggerRef: React.RefObject<HTMLElement | null>;
}

const Footer = ({ triggerRef }: FooterProps) => {
    const footerRef = useRef<HTMLElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        if (!triggerRef.current || !containerRef.current) return;

        const ctx = gsap.context(() => {
            gsap.fromTo(
                containerRef.current,
                { y: -160 },
                {
                    y: 0,
                    ease: "none",
                    scrollTrigger: {
                        trigger: triggerRef.current,
                        start: "bottom bottom",
                        end: "bottom top",
                        scrub: true,
                    },
                },
            );
        }, footerRef);

        return () => ctx.revert();
    }, [triggerRef]);

    return (
        <footer
            ref={footerRef}
            className="relative w-full overflow-hidden rounded-t-4xl bg-[#050505] text-white"
        >
            <div
                ref={containerRef}
                className="mx-auto min-h-190 max-w-360 px-8 py-24 sm:px-14"
            >
                {/* ── Top row ───────────────────────────────────────────── */}
                <div className="flex flex-col gap-16 border-b border-white/8 pb-16 lg:flex-row lg:items-start lg:justify-between lg:pb-20">

                    {/* Brand block */}
                    <div className="max-w-xs">
                        <h2 className="font-[Italiana] mb-6 text-5xl tracking-tight sm:text-6xl">
                            PLATELY
                        </h2>
                        <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-[#D94F2B]">
                            Fine Dining Experience
                        </p>
                        <p className="mb-8 mt-4 text-sm leading-relaxed text-white/50">
                            Every plate tells a story. We craft experiences where
                            seasonal ingredients, artisan technique and genuine
                            hospitality converge at one table.
                        </p>
                        <Link
                            href="/reserve"
                            className="inline-block border-b border-white pb-1 text-xs font-bold uppercase tracking-[0.24em] transition-opacity hover:opacity-70"
                        >
                            ↳ Reserve a Table
                        </Link>
                    </div>

                    {/* Nav grid */}
                    <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-14">
                        <FooterNav
                            title="Explore"
                            links={["Home", "Menu", "Our Chef", "About Us"]}
                        />
                        <FooterNav
                            title="Experience"
                            links={["Private Dining", "Wine Cellar", "Tasting Menu", "Events"]}
                        />
                        <FooterNav
                            title="Company"
                            links={["Story", "Press", "Careers", "Contact"]}
                        />

                        {/* Contact block */}
                        <div>
                            <h4 className="mb-6 text-[10px] font-bold uppercase tracking-[0.3em] text-white/30">
                                Contact
                            </h4>
                            <ul className="space-y-3 text-sm">
                                <li className="text-white/60">+91 98765 43210</li>
                                <li>
                                    <a
                                        href="mailto:reservations@plately.in"
                                        className="text-white/60 underline underline-offset-4 transition-colors hover:text-white"
                                    >
                                        reservations@plately.in
                                    </a>
                                </li>
                                <li className="mt-5 text-[10px] font-bold uppercase tracking-[0.25em] text-white/30">
                                    Hours
                                </li>
                                <li className="text-white/60">Mon – Thu&nbsp;&nbsp;6 pm – 11 pm</li>
                                <li className="text-white/60">Fri – Sun&nbsp;&nbsp;&nbsp;&nbsp;12 pm – 12 am</li>
                            </ul>
                        </div>
                    </div>
                </div>

                {/* ── Bottom row ────────────────────────────────────────── */}
                <div className="flex flex-col items-start justify-between gap-6 pt-10 sm:flex-row sm:items-center">
                    <p className="text-xs text-white/30">
                        © {new Date().getFullYear()} Plately Inc. All rights reserved.
                    </p>

                    {/* Decorative wordmark */}
                    <h3 className="font-[Italiana] pointer-events-none select-none text-[6vw] leading-none text-white/5 sm:text-[4vw]">
                        PLATELY
                    </h3>

                    {/* Social links */}
                    <div className="flex gap-6">
                        {["Instagram", "X / Twitter", "Facebook"].map((soc) => (
                            <a
                                key={soc}
                                href="#"
                                className="text-xs font-bold uppercase tracking-widest text-white/30 transition-colors hover:text-white"
                            >
                                {soc}
                            </a>
                        ))}
                    </div>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
