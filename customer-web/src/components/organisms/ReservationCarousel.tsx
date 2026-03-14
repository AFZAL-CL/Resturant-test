"use client";

import React, { useRef, useEffect, useState } from 'react';
import gsap from 'gsap';

// --- TYPES ---
interface BranchData {
    _id: string;
    name: string;
    subtitle?: string;
    address: string;
    openingHours?: string;
    hours?: string;
    image?: string;
}

// --- CONSTANTS ---
const CARD_WIDTH = 1100;
const CARD_GAP = 200;
const ITEM_FULL_WIDTH = CARD_WIDTH + CARD_GAP;
const AUTO_SCROLL_DELAY = 5000;

export default function ReservationCarousel() {
    const [data, setData] = useState<BranchData[]>([]);
    const containerRef = useRef<HTMLDivElement>(null);
    const itemsRef = useRef<(HTMLDivElement | null)[]>([]);

    const state = useRef({
        target: 0,
        current: 0,
        isDragging: false,
        startX: 0,
        scrollStart: 0,
        lastInteractionTime: Date.now()
    });

    // --- FETCH DATA ---
    useEffect(() => {
        const fetchData = async () => {
            try {
                const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
                const res = await fetch(`${apiUrl}/branches`);
                const json = await res.json();
                if (Array.isArray(json)) {
                    setData(json);
                }
            } catch (err) {
                console.error("Failed to fetch branches", err);
            }
        };
        fetchData();
    }, []);

    // --- ANIMATION LOOP ---
    useEffect(() => {
        if (data.length === 0) return;

        const TOTAL_WIDTH = ITEM_FULL_WIDTH * data.length;
        const center = window.innerWidth / 2;

        const tick = () => {
            const now = Date.now();

            if (!state.current.isDragging && (now - state.current.lastInteractionTime > AUTO_SCROLL_DELAY)) {
                const currentIdx = Math.round(state.current.target / ITEM_FULL_WIDTH);
                state.current.target = (currentIdx + 1) * ITEM_FULL_WIDTH;
                state.current.lastInteractionTime = now;
            }

            state.current.current += (state.current.target - state.current.current) * 0.04;
            const currentScroll = state.current.current;

            itemsRef.current.forEach((item, index) => {
                if (!item) return;

                let relativePos = (index * ITEM_FULL_WIDTH) - currentScroll;
                const period = TOTAL_WIDTH;
                let wrappedPos = ((relativePos % period) + period) % period;
                if (wrappedPos > period / 2) wrappedPos -= period;

                const x = wrappedPos + center - (CARD_WIDTH / 2);
                const distFromCenter = Math.abs(x + (CARD_WIDTH / 2) - center);

                const scaleFactor = Math.max(0, 1 - distFromCenter / (window.innerWidth * 0.8));
                const scale = 0.9 + (scaleFactor * 0.15);
                const zIndex = Math.round(scale * 100);
                const grayscale = Math.min(1, distFromCenter / 500);

                const shadowLayer = item.querySelector('.card-shadow-layer') as HTMLElement;
                const contentLayer = item.querySelector('.card-mask-layer') as HTMLElement;
                const img = item.querySelector('img');
                const infoContainer = item.querySelector('.card-info-container') as HTMLElement;
                const children = item.querySelectorAll('.anim-child');

                const isActive = distFromCenter < 200;

                if (isActive) {
                    if (shadowLayer) { shadowLayer.style.opacity = '1'; shadowLayer.style.transform = 'translate3d(0, 0, 0)'; }
                    if (contentLayer) { contentLayer.style.opacity = '1'; contentLayer.style.clipPath = 'inset(0 0 0 0)'; contentLayer.style.transform = 'translate3d(0, 0, 0)'; }
                    if (infoContainer) infoContainer.style.pointerEvents = 'all';
                    children.forEach((child, i) => {
                        (child as HTMLElement).style.opacity = '1';
                        (child as HTMLElement).style.transform = 'translate3d(0, 0, 0)';
                        (child as HTMLElement).style.transitionDelay = `${0.2 + (i * 0.05)}s`;
                    });
                } else {
                    if (shadowLayer) { shadowLayer.style.opacity = '0'; shadowLayer.style.transform = 'translate3d(-20px, 0, 0)'; }
                    if (contentLayer) { contentLayer.style.opacity = '0'; contentLayer.style.clipPath = 'inset(0 100% 0 0)'; contentLayer.style.transform = 'translate3d(-20px, 0, 0)'; }
                    if (infoContainer) infoContainer.style.pointerEvents = 'none';
                    children.forEach((child) => {
                        (child as HTMLElement).style.opacity = '0';
                        (child as HTMLElement).style.transform = 'translate3d(0, 20px, 0)';
                        (child as HTMLElement).style.transitionDelay = '0s';
                    });
                }

                gsap.set(item, { x, scale, zIndex });
                if (img) img.style.filter = `grayscale(${grayscale})`;
            });
        };

        gsap.ticker.add(tick);
        return () => { gsap.ticker.remove(tick); };
    }, [data]);

    // --- EVENTS ---
    useEffect(() => {
        const snapTimeout = { current: null as ReturnType<typeof setTimeout> | null };
        const resetTimer = () => { state.current.lastInteractionTime = Date.now(); };

        const snapToNearest = () => {
            const snap = Math.round(state.current.target / ITEM_FULL_WIDTH) * ITEM_FULL_WIDTH;
            state.current.target = snap;
        };

        const handleWheel = (e: WheelEvent) => {
            resetTimer();
            state.current.target += e.deltaY;
            if (snapTimeout.current) clearTimeout(snapTimeout.current);
            snapTimeout.current = setTimeout(snapToNearest, 200);
        };

        const handleTouchStart = (e: TouchEvent | MouseEvent) => {
            resetTimer();
            state.current.isDragging = true;
            if (snapTimeout.current) clearTimeout(snapTimeout.current);
            const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
            state.current.startX = clientX;
            state.current.scrollStart = state.current.target;
        };

        const handleTouchMove = (e: TouchEvent | MouseEvent) => {
            resetTimer();
            if (!state.current.isDragging) return;
            const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
            const diff = (state.current.startX - clientX) * 1.2;
            state.current.target = state.current.scrollStart + diff;
        };

        const handleTouchEnd = () => {
            resetTimer();
            state.current.isDragging = false;
            snapToNearest();
        };

        window.addEventListener('wheel', handleWheel);
        window.addEventListener('mousedown', handleTouchStart);
        window.addEventListener('mousemove', handleTouchMove);
        window.addEventListener('mouseup', handleTouchEnd);
        window.addEventListener('touchstart', handleTouchStart);
        window.addEventListener('touchmove', handleTouchMove);
        window.addEventListener('touchend', handleTouchEnd);

        return () => {
            window.removeEventListener('wheel', handleWheel);
            window.removeEventListener('mousedown', handleTouchStart);
            window.removeEventListener('mousemove', handleTouchMove);
            window.removeEventListener('mouseup', handleTouchEnd);
            window.removeEventListener('touchstart', handleTouchStart);
            window.removeEventListener('touchmove', handleTouchMove);
            window.removeEventListener('touchend', handleTouchEnd);
        };
    }, []);

    const scrollToIndex = (dir: 'next' | 'prev') => {
        state.current.lastInteractionTime = Date.now();
        const currentIdx = Math.round(state.current.target / ITEM_FULL_WIDTH);
        const nextIdx = dir === 'next' ? currentIdx + 1 : currentIdx - 1;
        state.current.target = nextIdx * ITEM_FULL_WIDTH;
    };

    if (data.length === 0) return <div className="w-full h-screen bg-[#F5F1E8] flex items-center justify-center text-[#D94F2B]">LOADING...</div>;

    return (
        <div className="relative w-[100vw] h-[130vh] overflow-hidden bg-[#F5F1E8] font-[Oswald]">
            {/* Title */}
            <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-10 p-10">
                <h1 className="text-[clamp(4rem,15vw,12rem)] leading-[0.85] text-[#FF3300] m-10 pl-5 uppercase font-bold absolute top-[5%] left-0 whitespace-nowrap mix-blend-multiply opacity-90 font-[Italiana] z-0">
                    RESERVATION<br />AREAS
                </h1>
            </div>

            {/* Navigation */}
            <div className="absolute bottom-10 left-10 flex gap-5 z-[100]">
                <button onClick={() => scrollToIndex('prev')} className="bg-transparent border-2 border-[#FF3300] text-[#FF3300] w-[60px] h-[60px] rounded-full text-2xl flex items-center justify-center transition-all hover:bg-[#FF3300] hover:text-white hover:scale-110">←</button>
                <button onClick={() => scrollToIndex('next')} className="bg-transparent border-2 border-[#FF3300] text-[#FF3300] w-[60px] h-[60px] rounded-full text-2xl flex items-center justify-center transition-all hover:bg-[#FF3300] hover:text-white hover:scale-110">→</button>
            </div>

            {/* Cards Track */}
            <div className="absolute top-0 left-0 w-full h-full cursor-grab active:cursor-grabbing" ref={containerRef}>
                {data.map((item, i) => (
                    <div
                        key={item._id || i}
                        className="absolute top-[65%] left-0 w-[1100px] mt-[-325px] h-[650px] will-change-transform"
                        ref={el => { itemsRef.current[i] = el; }}
                    >
                        <div className="w-full h-full overflow-hidden bg-black rounded-[40px] shadow-[0_10px_40px_rgba(0,0,0,0.1)]">
                            <img
                                src={item.image ? `${process.env.NEXT_PUBLIC_API_BASE || 'http://localhost:5000'}${item.image}` : "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"}
                                alt={item.name}
                                className="w-full h-full object-cover block pointer-events-none"
                            />
                        </div>

                        <div className="card-info-container absolute bottom-[-40px] left-0 w-[500px] z-20 pointer-events-none">
                            <div className="card-shadow-layer absolute inset-0 bg-transparent rounded-[0_30px_30px_30px] shadow-[0_25px_50px_rgba(0,0,0,0.3)] opacity-0 translate-x-[-20px] transition-all duration-600" />
                            <div className="card-mask-layer relative bg-[#FF3300] text-[#3e2b26] rounded-[0_30px_30px_30px] overflow-hidden opacity-0 translate-x-[-20px] transition-all duration-600">
                                <div className="flex flex-col pb-5">
                                    <div className="anim-child p-[25px_25px_15px_25px] opacity-0 translate-y-5 transition-all duration-500">
                                        <span className="bg-white text-[#3e2b26] px-2 py-1 text-[0.65rem] font-bold uppercase tracking-widest inline-block mb-1">RESTAURANT</span>
                                        <h3 className="text-[2.2rem] my-1 leading-[0.95] uppercase text-[#3e2b26] font-[Italiana]">{item.name}</h3>
                                        <p className="text-[0.9rem] font-bold uppercase m-0 opacity-80 tracking-wider">{item.subtitle || 'FINE DINING'}</p>
                                    </div>

                                    <div className="anim-child w-full px-[25px] opacity-0 translate-y-5 transition-all duration-500">
                                        <svg width="100%" height="2"><line x1="0" y1="1" x2="100%" y2="1" stroke="#3e2b26" strokeWidth="1" strokeOpacity="0.2" /></svg>
                                    </div>

                                    <div className="flex flex-col gap-3 px-[25px] pt-[15px]">
                                        <div className="anim-child flex flex-col gap-2.5 mb-2.5 opacity-0 translate-y-5 transition-all duration-500">
                                            <div><span className="text-[0.6rem] font-bold opacity-60 block mb-0.5 tracking-widest">ADDRESS</span><p className="m-0 text-[0.9rem] leading-tight font-[Oswald]">{item.address}</p></div>
                                            <div><span className="text-[0.6rem] font-bold opacity-60 block mb-0.5 tracking-widest">HOURS</span><p className="m-0 text-[0.9rem] leading-tight font-[Oswald]">{item.openingHours || item.hours || '9 AM - 10 PM'}</p></div>
                                        </div>

                                        <div className="anim-child flex gap-2.5 pt-2.5 opacity-0 translate-y-5 transition-all duration-500">
                                            <button className="bg-transparent text-[#3e2b26] border border-[rgba(62,43,38,0.3)] flex-grow flex justify-between items-center px-[15px] py-[10px] font-[Oswald] font-medium uppercase text-[0.85rem] transition-all hover:bg-[#3e2b26] hover:text-[#FF3300]">
                                                <span>RESERVE</span><span>→</span>
                                            </button>
                                            <button className="w-[42px] h-[42px] min-w-[42px] rounded-full border border-[rgba(62,43,38,0.3)] bg-transparent text-[#3e2b26] flex items-center justify-center transition-all hover:bg-[#3e2b26] hover:text-[#FF3300] hover:rotate-90">
                                                <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M6 0V12M0 6H12" stroke="currentColor" strokeWidth="2" /></svg>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
