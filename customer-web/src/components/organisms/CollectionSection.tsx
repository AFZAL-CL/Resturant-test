"use client";

import React from 'react';

const CollectionSection = () => {
    return (
        <div className="relative z-20 bg-[#111] text-white pt-32 pb-20 px-6 md:px-20">
            <div className="max-w-4xl mx-auto text-center space-y-12 opacity-90">
                <div className="space-y-2">
                    <span className="text-xs tracking-[0.4em] text-gray-500 uppercase">Est. 2025</span>
                    <h2 className="text-5xl md:text-7xl italic font-[Italiana]">The Collection</h2>
                </div>

                <p className="text-gray-400 text-lg md:text-xl leading-relaxed font-sans font-light">
                    Experience the culmination of culinary excellence.
                    Our menu is a tribute to timeless traditions,
                    reimagined for the modern palate.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-12 w-full mt-16 text-left">
                    <div className="space-y-4 border-l border-gray-800 pl-8">
                        <h3 className="text-3xl italic font-[Italiana]">Primi Piatti</h3>
                        <p className="text-sm text-gray-500 font-sans leading-relaxed">
                            Hand-rolled pasta, truffle essence, and aged parmesan sourced directly from Italy&apos;s finest regions.
                        </p>
                    </div>
                    <div className="space-y-4 border-l border-gray-800 pl-8">
                        <h3 className="text-3xl italic font-[Italiana]">Vini</h3>
                        <p className="text-sm text-gray-500 font-sans leading-relaxed">
                            A curated selection from the rolling hills of Tuscany, paired perfectly with every course.
                        </p>
                    </div>
                </div>

                <button
                    onClick={() => document.getElementById('full-menu')?.scrollIntoView({ behavior: 'smooth' })}
                    className="mt-16 px-12 py-5 border border-white/20 hover:bg-white hover:text-black transition-all duration-500 text-xs tracking-[0.2em] uppercase"
                >
                    View Full Menu
                </button>
            </div>
        </div>
    );
};

export default CollectionSection;
