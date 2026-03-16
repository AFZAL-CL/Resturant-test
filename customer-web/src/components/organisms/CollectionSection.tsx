"use client";

import React from 'react';

interface CollectionSectionProps {
    onViewFullMenu: () => void;
}

const CollectionSection = ({ onViewFullMenu }: CollectionSectionProps) => {
    return (
        <section className="relative z-20 bg-[#111] text-white pt-16 pb-20 px-6 md:px-20 border-y border-[#F5F1E8]/8">
            <div className="max-w-screen mx-auto">
                <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-10">
                    <div className="max-w-2xl">
                        <p className="text-[11px] tracking-[0.35em] text-[#D94F2B] uppercase mb-4">Est. 2025</p>
                        <h2 className="text-5xl md:text-7xl italic font-[Italiana] leading-[0.95]">The Collection</h2>
                        <p className="mt-6 text-[#F5F1E8]/65 text-base md:text-lg leading-relaxed font-sans">
                            Built around seasonality and balance, our collection brings together handmade pasta,
                            honest sauces, and thoughtful pairings served with a modern fine-dining finish.
                        </p>
                    </div>
                </div>

                <div className="mt-14 border-y border-[#F5F1E8]/10">
                    <div className="grid grid-cols-1 md:grid-cols-3">
                        <article className="py-7 md:py-8 md:pr-8 border-b md:border-b-0 md:border-r border-[#F5F1E8]/10">
                            <p className="text-[10px] uppercase tracking-[0.24em] text-[#D94F2B] mb-3">Primi Piatti</p>
                            <h3 className="text-3xl font-[Italiana] italic mb-2">Fresh Pasta</h3>
                            <p className="text-sm text-[#F5F1E8]/55 leading-relaxed font-sans">
                                Hand-rolled daily with regional flour and seasonal ingredients.
                            </p>
                        </article>

                        <article className="py-7 md:py-8 md:px-8 border-b md:border-b-0 md:border-r border-[#F5F1E8]/10">
                            <p className="text-[10px] uppercase tracking-[0.24em] text-[#D94F2B] mb-3">Vini</p>
                            <h3 className="text-3xl font-[Italiana] italic mb-2">Curated Cellar</h3>
                            <p className="text-sm text-[#F5F1E8]/55 leading-relaxed font-sans">
                                A focused list of boutique labels selected for food pairing.
                            </p>
                        </article>

                        <article className="py-7 md:py-8 md:pl-8">
                            <p className="text-[10px] uppercase tracking-[0.24em] text-[#D94F2B] mb-3">Chef&apos;s Note</p>
                            <h3 className="text-3xl font-[Italiana] italic mb-2">Seasonal Focus</h3>
                            <p className="text-sm text-[#F5F1E8]/55 leading-relaxed font-sans">
                                Dishes evolve weekly to reflect freshness, texture, and balance.
                            </p>
                        </article>
                    </div>
                </div>

                <div className="mt-10 flex items-center justify-between gap-6 flex-col sm:flex-row">
                    <p className="text-xs tracking-[0.22em] uppercase text-[#F5F1E8]/45">
                        Private Dining • Wine Pairing • Signature Tasting
                    </p>
                    <button
                        onClick={onViewFullMenu}
                        className="px-10 py-4 border border-[#F5F1E8]/20 hover:bg-[#D94F2B] hover:text-[#F5F1E8] hover:border-[#D94F2B] transition-all duration-500 text-xs tracking-[0.2em] uppercase"
                    >
                        View Full Menu
                    </button>
                </div>
            </div>
        </section>
    );
};

export default CollectionSection;
