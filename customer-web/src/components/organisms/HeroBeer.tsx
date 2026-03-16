"use client";

import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import beerImg from '@/assets/beer.png.webp';
import ButtonAtomic from '@/components/atoms/ButtonAtomic';

gsap.registerPlugin(ScrollTrigger);

const HeroBeer = () => {
    const heroRef = useRef<HTMLElement>(null);
    const patchRef = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        if (!heroRef.current || !patchRef.current) {
            return;
        }

        gsap.set(patchRef.current, { xPercent: -50, y: 0, force3D: true });

        const patchTrigger = ScrollTrigger.create({
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
                gsap.set(patchRef.current, {
                    xPercent: -50,
                    y: -140 * self.progress,
                });
            },
        });

        return () => {
            patchTrigger.kill();
        };
    }, []);

    return (
        <section ref={heroRef} className="relative min-h-screen bg-[#111] text-[#D94F2B] flex flex-col lg:flex-row p-6 lg:p-12 overflow-hidden w-full font-sans">
            <div className="flex-1 z-10 flex flex-col justify-center">
                <p className="mb-6 text-[11px] font-semibold uppercase tracking-[0.3em] text-[#F5F1E8]/50">
                    Craft Kitchen • Since 2025
                </p>
                <h1 className="font-bold text-[clamp(46px,6.8vw,98px)] leading-[0.95] mb-10 uppercase tracking-widest font-serif text-[#D94F2B]">
                    EVERY CORNER<br />
                    HAS A STORY,<br />
                    SHARE YOURS<br />
                    AT PLATELY
                </h1>

                <p className="max-w-[520px] text-base leading-[1.7] text-[#F5F1E8]/70 mb-10 selection:bg-[#D94F2B]">
                    At Plately, dining is more than booking a table. It is about sharing
                    moments, flavors, and stories that stay with you. From first pour to
                    last bite, we craft warm spaces, bold tastes, and memorable evenings
                    built around good company.
                </p>
                <div>
                    <ButtonAtomic text="OUR STORY" icon="→" />
                </div>

                
            </div>

            <div className="flex-1 relative flex justify-center lg:justify-end items-end min-h-[500px] lg:min-h-[600px] mt-10 lg:mt-0">
                <div className="absolute top-0 right-0 text-5xl font-extrabold text-[#D94F2B] opacity-80 z-20 font-serif">MENU</div>

                <div
                    className="absolute top-0 right-[14%] w-[200px] h-full opacity-15 z-[1] origin-top"
                    style={{ background: 'repeating-linear-gradient(-45deg, #D94F2B, #D94F2B 2px, transparent 2px, transparent 12px)' }}
                />

                <div className="relative h-[85vh] w-[100%] overflow-hidden flex items-end justify-end pr-6 lg:pr-12">
                    <div className="absolute top-[16%] left-[8%] z-[4] border border-[#D94F2B]/40 bg-[#111]/80 px-4 py-2 backdrop-blur-sm">
                        <p className="text-[10px] uppercase tracking-[0.2em] text-[#F5F1E8]/60">Tonight&apos;s Vibe</p>
                        <p className="text-sm text-[#F5F1E8]">Bold • Warm • Shared</p>
                    </div>
                    <div className="absolute bottom-[8%] right-[10%] z-[4] border border-[#D94F2B]/40 bg-[#111]/80 px-4 py-2 backdrop-blur-sm">
                        <p className="text-[10px] uppercase tracking-[0.2em] text-[#F5F1E8]/60">Pour Note</p>
                        <p className="text-sm text-[#F5F1E8]">Citrus • Crisp • Smoky</p>
                    </div>
                    <img
                        src={beerImg.src}
                        alt="beer"
                        className="absolute bottom-0 left-[50%] -translate-x-1/2 h-full max-h-[800px] w-auto object-contain z-[2] drop-shadow-2xl"
                    />
                    <div
                        ref={patchRef}
                        className="absolute -bottom-10 left-[50%] w-[360px] h-[38%] rounded-b-3xl bg-[#D94F2B]/90 mix-blend-multiply z-[3]"
                    />
                </div>
            </div>
        </section>
    );
};

export default HeroBeer
