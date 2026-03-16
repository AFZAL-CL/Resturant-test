"use client";

import React from 'react';
import { Clock } from 'lucide-react';
import { useCart } from '@/hooks/useCart';

interface MenuCardProps {
    _id: string;
    name: string;
    description: string;
    price: number;
    category: string;
    image?: string;
    isVegetarian: boolean;
    prepTime: number;
}

const MenuCard: React.FC<MenuCardProps> = ({ _id, name, description, price, category, image, isVegetarian, prepTime }) => {
    const { addToCart } = useCart();
    const imageSrc = image?.trim() ? image : null;

    return (
        <div className="group relative bg-[#1a1a1a] rounded-sm overflow-hidden hover:bg-[#222] transition-colors duration-500">
            {/* Image */}
            <div className="h-80 overflow-hidden relative">
                {imageSrc ? (
                    <img
                        src={imageSrc}
                        alt={name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 opacity-80 group-hover:opacity-100"
                    />
                ) : null}
                <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-md px-3 py-1 text-xs font-bold uppercase tracking-wider text-white border border-white/10">
                    ₹{price}
                </div>
            </div>

            {/* Content */}
            <div className="p-8 space-y-4">
                <div className="text-[10px] font-bold uppercase tracking-widest text-[#D94F2B]">
                    {category || (isVegetarian ? 'Vegetarian' : 'Meat')}
                </div>
                <h3 className="font-[Italiana] text-3xl text-white group-hover:text-[#D94F2B] transition-colors">
                    {name}
                </h3>
                <p className="text-gray-500 text-sm leading-relaxed line-clamp-2">
                    {description}
                </p>

                <div className="pt-6 flex items-center justify-between border-t border-white/5">
                    <div className="flex items-center gap-4 text-gray-500 text-xs font-bold uppercase tracking-wider">
                        <div className="flex items-center gap-1">
                            <Clock size={12} />
                            <span>{prepTime || 30}m</span>
                        </div>
                    </div>
                    <button
                        onClick={() => addToCart({
                            _id,
                            name,
                            price,
                            quantity: 1,
                            image: imageSrc || undefined,
                            prepTime
                        })}
                        className="text-white text-xs font-bold uppercase tracking-widest hover:text-[#D94F2B] transition-colors"
                    >
                        Add to Order +
                    </button>
                </div>
            </div>
        </div>
    );
};

export default MenuCard;
