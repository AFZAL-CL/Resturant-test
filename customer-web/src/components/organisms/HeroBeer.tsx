"use client";

import React, { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import beerImg from '@/assets/beer.png.webp';
import ButtonAtomic from '@/components/atoms/ButtonAtomic';

const HeroBeer = () => {
    const heroRef = useRef<HTMLElement>(null);
    const leftContentRef = useRef<HTMLDivElement>(null);
    const textRef = useRef<HTMLHeadingElement>(null);
    const descRef = useRef<HTMLParagraphElement>(null);
    const btnContainerRef = useRef<HTMLDivElement>(null);
    const rightContentRef = useRef<HTMLDivElement>(null);
    const stripesRef = useRef<HTMLDivElement>(null);
    const beerWrapRef = useRef<HTMLDivElement>(null);
    const beerImageRef = useRef<HTMLImageElement>(null);
    const beerBgRef = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        const ctx = gsap.context(() => {
            // Hero Left Content Animation
            const tl = gsap.timeline({ defaults: { ease: "power2.out" } });

            tl.from(leftContentRef.current, {
                x: -50,
                opacity: 0,
                duration: 0.8
            })
                .from(textRef.current, {
                    y: 20,
                    opacity: 0,
                    duration: 0.8,
                }, "-=0.4")
                .from(descRef.current, {
                    opacity: 0,
                    y: 20,
                    duration: 0.8
                }, "-=0.6")
                .from(btnContainerRef.current, {
                    scale: 0.8,
                    opacity: 0,
                    duration: 0.5
                }, "-=0.6");

            // Hero Right Content Animation
            const tlRight = gsap.timeline({ delay: 0.2 });

            // Stripes
            tlRight.fromTo(stripesRef.current,
                { height: 0 },
                { height: "100%", duration: 1, ease: "power2.inOut" }
            );

            // Beer Background Shape
            tlRight.fromTo(beerBgRef.current,
                { scaleY: 0 },
                { scaleY: 1, duration: 0.8, transformOrigin: "bottom center", ease: "power2.out" },
                "-=0.5"
            );

            // Beer Image Spring
            tlRight.fromTo(beerImageRef.current,
                { y: 100, opacity: 0 },
                {
                    y: 0,
                    opacity: 1,
                    duration: 1.2,
                    ease: "elastic.out(1, 0.5)"
                },
                "-=0.6"
            );

        }, heroRef);

        return () => ctx.revert();
    }, []);

    return (
        <section className="relative min-h-screen bg-[#10262f] text-[#ff5a2a] flex flex-col lg:flex-row p-10 lg:p-20 overflow-hidden w-full font-sans" ref={heroRef as any}>
            <div className="flex-1 z-10 flex flex-col justify-center" ref={leftContentRef}>
                <h1 ref={textRef} className="font-bold text-[clamp(40px,6vw,88px)] leading-[0.95] mb-10 uppercase tracking-widest font-serif text-[#ff5a2a]">
                    CHAQUE COIN DE<br />
                    STRASBOURG A SON<br />
                    HISTOIRE, PARTAGEZ-<br />
                    LA CHEZ NOUS
                </h1>

                <p ref={descRef} className="max-w-[520px] text-base leading-[1.7] text-[#ff8c66] mb-10 selection:bg-orange-600">
                    Chez Faktory, nous croyons que passer les portes d’un établissement est
                    plus qu’une simple affaire de places disponibles – c’est avant tout
                    une volonté de partgaer un moment ensemble. Notre histoire mêle
                    innovation, savoir-faire, tintement des verres, rires, rencontres et
                    liens tissés au fil des ans. Entre vous, entre nous, avec vous. En
                    perpétuel mouvement, on se challenge, on se réinvente, on écoute vos
                    envies pour mettre sur pieds des lieux où vous accueillir, où vous
                    vous sentirez bien. Chez Faktory, on sait que chaque moment ne sera pas
                    inoubliable, mais on croit que le bonheur est fait de moments de
                    partage.
                </p>
                <div ref={btnContainerRef}>
                    <ButtonAtomic text="NOTRE HISTOIRE" icon="→" />
                </div>
            </div>

            <div className="flex-1 relative flex justify-center lg:justify-end items-end min-h-[500px] lg:min-h-[600px] mt-10 lg:mt-0" ref={rightContentRef}>
                <div className="absolute top-0 right-0 text-5xl font-extrabold text-[#ff3d1f] opacity-80 z-20 font-serif">MENU</div>

                <div
                    className="absolute top-0 right-[10%] w-[200px] h-full opacity-15 z-[1] origin-top"
                    style={{ background: 'repeating-linear-gradient(-45deg, #ff5a2a, #ff5a2a 2px, transparent 2px, transparent 12px)' }}
                    ref={stripesRef}
                />

                <div className="relative h-[85vh] w-[100%] flex items-end justify-center" ref={beerWrapRef}>
                    <img
                        src={beerImg.src}
                        alt="beer"
                        className="h-full max-h-[800px] w-auto object-contain z-[2] relative drop-shadow-2xl"
                        ref={beerImageRef}
                    />
                    <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[300px] h-[65%] bg-[#e03a23] rounded-t-full z-[1]" ref={beerBgRef} />
                </div>
            </div>
        </section>
    );
};

export default HeroBeer
