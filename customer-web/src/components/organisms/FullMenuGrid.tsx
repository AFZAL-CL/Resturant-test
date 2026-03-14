"use client";

import React, { useEffect, useState } from 'react';
import api from '@/lib/api';
import MenuCard from '@/components/molecules/MenuCard';

interface MenuItem {
    _id: string;
    name: string;
    description: string;
    price: number;
    category: string;
    image?: string;
    isAvailable: boolean;
    isVegetarian: boolean;
    prepTime: number;
}

export default function FullMenuGrid() {
    const [menuItems, setMenuItems] = useState<MenuItem[]>([]);

    useEffect(() => {
        const fetchMenu = async () => {
            try {
                const response = await api.get('/menu');
                setMenuItems(response.data);
            } catch (error) {
                console.error('Error fetching menu:', error);
            }
        };
        fetchMenu();
    }, []);

    return (
        <section id="full-menu" className="py-24 px-6 md:px-20 bg-[#0a0a0a] border-t border-white/5">
            <div className="max-w-7xl mx-auto">
                <div className="flex justify-between items-end mb-16">
                    <h2 className="font-[Italiana] text-5xl md:text-6xl text-white">Full Menu</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {menuItems.map((item) => (
                        <MenuCard key={item._id} {...item} />
                    ))}
                </div>
            </div>
        </section>
    );
}
