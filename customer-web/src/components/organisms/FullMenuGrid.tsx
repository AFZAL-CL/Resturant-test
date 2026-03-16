"use client";

/* eslint-disable @next/next/no-img-element */

import React, { useEffect, useMemo, useState } from 'react';
import api from '@/lib/api';
import { Clock, Leaf } from 'lucide-react';
import { useCart } from '@/hooks/useCart';

interface MenuItem {
    _id: string;
    name: string;
    description: string;
    price: number;
    category: string;
    image?: string;
    isAvailable: boolean;
    isVegetarian: boolean;
    isSpicy?: boolean;
    prepTime: number;
}

const FALLBACK_CATEGORIES = [
    'Appetizers',
    'Chicken',
    'Lamb',
    'Tandoori',
    'Seafood',
    'Sides & Breads',
    'Vegetable',
    'Desserts',
    'Drinks'
];

const formatCategoryLabel = (value: string) =>
    value
        .replace(/[-_]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .replace(/\b\w/g, (char) => char.toUpperCase());

export default function FullMenuGrid() {
    const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
    const [activeCategory, setActiveCategory] = useState('');
    const [loading, setLoading] = useState(true);
    const { addToCart } = useCart();

    useEffect(() => {
        const fetchMenu = async () => {
            try {
                const response = await api.get('/menu');
                setMenuItems(response.data);
            } catch (error) {
                console.error('Error fetching menu:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchMenu();
    }, []);

    const categories = useMemo(() => {
        const uniqueCategories = Array.from(
            new Set(
                menuItems
                    .map((item) => item.category?.trim())
                    .filter((category): category is string => Boolean(category))
            )
        );

        return uniqueCategories.length > 0 ? uniqueCategories : FALLBACK_CATEGORIES;
    }, [menuItems]);

    useEffect(() => {
        if (!categories.length) {
            return;
        }

        if (!activeCategory || !categories.includes(activeCategory)) {
            setActiveCategory(categories[0]);
        }
    }, [activeCategory, categories]);

    const visibleItems = useMemo(() => {
        if (!activeCategory) {
            return menuItems;
        }

        return menuItems.filter((item) => item.category === activeCategory);
    }, [activeCategory, menuItems]);

    const featuredImage = useMemo(() => {
        const fromActiveCategory = visibleItems.find((item) => item.image?.trim())?.image;
        const fromEntireMenu = menuItems.find((item) => item.image?.trim())?.image;

        return fromActiveCategory || fromEntireMenu || null;
    }, [menuItems, visibleItems]);

    const handleAddToCart = (item: MenuItem) => {
        addToCart({
            _id: item._id,
            name: item.name,
            price: item.price,
            quantity: 1,
            image: item.image,
            prepTime: item.prepTime
        });
    };

    return (
        <section id="full-menu" className="relative border-t border-[#bca587]/35 bg-[#dbcab8] text-[#2f2925]">
            <div className="border-b border-[#bca587]/25 bg-[#ddcdbb]">
                <div className="mx-auto max-w-7xl px-6 pb-10 pt-16 md:px-10 md:pt-20 lg:px-14">
                    <div className="flex items-center justify-center gap-4 text-[11px] uppercase tracking-[0.28em] text-[#524c46]/80 md:gap-10">
                        <span className="hidden md:block">Spices of India</span>
                        <h2 className="font-[Italiana] text-[clamp(4rem,11vw,7.5rem)] leading-none tracking-tight text-[#2f2925]">
                            Menu
                        </h2>
                        <span className="hidden md:block">New Discoveries</span>
                    </div>
                    <p
                        className="mt-8 text-center text-[clamp(1.7rem,2.6vw,2.5rem)] italic leading-none text-[#5d5550]"
                        style={{ fontFamily: 'Brush Script MT, Segoe Script, Snell Roundhand, cursive' }}
                    >
                        Every dish tells a story of spice, care, and heritage...
                    </p>
                </div>

                <div className="relative h-82.5 overflow-hidden md:h-107.5 lg:h-130">
                    {featuredImage ? (
                        <img
                            src={featuredImage}
                            alt="Featured menu selection"
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <div className="h-full w-full bg-[radial-gradient(circle_at_top_left,#9f7645,#6e4a28_38%,#473227_72%,#2c201b)]" />
                    )}

                    <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(219,202,184,0)_0%,rgba(60,39,25,0.18)_55%,rgba(45,30,20,0.7)_100%)]" />

                    <div className="absolute bottom-0 left-0 w-full px-4 pb-5 md:px-10 lg:px-16">
                        <div className="mx-auto max-w-5xl overflow-x-auto">
                            <div className="inline-flex min-w-full items-center justify-center gap-px rounded-t-sm bg-[#c88c39]/80 p-1 shadow-[0_20px_45px_rgba(47,31,17,0.25)] backdrop-blur-sm">
                                {categories.map((category) => {
                                    const isActive = category === activeCategory;

                                    return (
                                        <button
                                            key={category}
                                            onClick={() => setActiveCategory(category)}
                                            className={`min-w-max border border-transparent px-4 py-3 text-sm transition-colors md:px-5 ${
                                                isActive
                                                    ? 'bg-[#f2dfc6] text-[#2f2925]'
                                                    : 'bg-[#dca252]/82 text-[#5b4023] hover:bg-[#efc07b]'
                                            }`}
                                        >
                                            {formatCategoryLabel(category)}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="mx-auto max-w-7xl px-6 py-12 md:px-10 md:py-16 lg:px-14">
                <div className="mb-10 flex flex-col gap-6 border-b border-[#bca587]/35 pb-8 md:flex-row md:items-end md:justify-between">
                    <div>
                        <p className="text-[11px] uppercase tracking-[0.34em] text-[#8f5e31]">Selected Chapter</p>
                        <h3 className="mt-3 font-[Italiana] text-4xl italic md:text-5xl">
                            {formatCategoryLabel(activeCategory || 'Full Menu')}
                        </h3>
                    </div>

                    <div className="max-w-xl text-sm leading-relaxed text-[#5f5751] md:text-right">
                        Discover elegant plates prepared to order, layered with bold spice, careful texture,
                        and a warm finish inspired by the table in your reference.
                    </div>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        {Array.from({ length: 4 }).map((_, index) => (
                            <div
                                key={index}
                                className="h-56 animate-pulse rounded-[28px] border border-[#bca587]/25 bg-[#efe2d2]/70"
                            />
                        ))}
                    </div>
                ) : visibleItems.length > 0 ? (
                    <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                        {visibleItems.map((item) => (
                            <article
                                key={item._id}
                                className="group flex h-full flex-col justify-between rounded-[28px] border border-[#bca587]/28 bg-[#efe4d6]/72 p-6 shadow-[0_20px_45px_rgba(90,63,40,0.08)] transition-transform duration-300 hover:-translate-y-1"
                            >
                                <div className="flex items-start gap-5">
                                    <div className="min-w-0 flex-1">
                                        <div className="mb-4 flex flex-wrap items-center gap-2">
                                            <span className="inline-flex items-center gap-1 rounded-full border border-[#bca587]/40 bg-white/30 px-3 py-1 text-[10px] uppercase tracking-[0.24em] text-[#6b625c]">
                                                {item.isVegetarian ? (
                                                    <>
                                                        <Leaf size={12} className="text-[#6a8a4d]" />
                                                        Vegetarian
                                                    </>
                                                ) : (
                                                    'Chef Selection'
                                                )}
                                            </span>
                                            {!item.isAvailable ? (
                                                <span className="rounded-full border border-[#b45a40]/35 bg-[#b45a40]/10 px-3 py-1 text-[10px] uppercase tracking-[0.24em] text-[#9c4633]">
                                                    Sold Out
                                                </span>
                                            ) : null}
                                        </div>

                                        <div className="flex items-start justify-between gap-4">
                                            <div>
                                                <h4 className="font-[Italiana] text-3xl leading-none text-[#2f2925] md:text-[2.2rem]">
                                                    {item.name}
                                                </h4>
                                                <p className="mt-4 text-sm leading-relaxed text-[#5f5751]">
                                                    {item.description}
                                                </p>
                                            </div>

                                            <span className="shrink-0 text-2xl text-[#6a4121] md:text-3xl">
                                                ₹{item.price}
                                            </span>
                                        </div>
                                    </div>

                                    {item.image ? (
                                        <div className="hidden h-28 w-24 shrink-0 overflow-hidden rounded-[20px] border border-white/35 bg-white/40 md:block">
                                            <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                                        </div>
                                    ) : null}
                                </div>

                                <div className="mt-8 flex flex-col gap-4 border-t border-[#bca587]/25 pt-5 sm:flex-row sm:items-center sm:justify-between">
                                    <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.24em] text-[#6b625c]">
                                        <Clock size={14} />
                                        <span>{item.prepTime || 25} min preparation</span>
                                    </div>

                                    <button
                                        onClick={() => handleAddToCart(item)}
                                        disabled={!item.isAvailable}
                                        className="rounded-full border border-[#6b4123] px-5 py-3 text-[11px] uppercase tracking-[0.28em] text-[#6b4123] transition-all hover:bg-[#6b4123] hover:text-[#f7efe6] disabled:cursor-not-allowed disabled:border-[#a58f7a] disabled:text-[#a58f7a] disabled:hover:bg-transparent"
                                    >
                                        {item.isAvailable ? 'Add to Order' : 'Unavailable'}
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>
                ) : (
                    <div className="rounded-[28px] border border-dashed border-[#bca587]/45 bg-[#efe4d6]/50 px-6 py-14 text-center text-[#5f5751]">
                        No dishes are available in this category right now.
                    </div>
                )}
            </div>
        </section>
    );
}
