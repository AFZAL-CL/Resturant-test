"use client";

import React, { useRef } from 'react';
import gsap from 'gsap';

interface ButtonProps {
    text: string;
    icon?: string;
}

const ButtonAtomic: React.FC<ButtonProps> = ({ text, icon }) => {
    const btnRef = useRef<HTMLButtonElement>(null);

    const handleMouseEnter = () => {
        gsap.to(btnRef.current, { scale: 1.05, x: 10, duration: 0.3 });
    };

    const handleMouseLeave = () => {
        gsap.to(btnRef.current, { scale: 1, x: 0, duration: 0.3 });
    };

    const handleMouseDown = () => {
        gsap.to(btnRef.current, { scale: 0.95, duration: 0.1 });
    };

    const handleMouseUp = () => {
        gsap.to(btnRef.current, { scale: 1.05, duration: 0.1 });
    };

    return (
        <button
            ref={btnRef}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
            onMouseDown={handleMouseDown}
            onMouseUp={handleMouseUp}
            className="bg-transparent border border-[#D94F2B] text-[#D94F2B] py-[18px] px-[30px] text-sm tracking-widest flex items-center gap-5 cursor-pointer transition-colors duration-300 hover:bg-[#D94F2B] hover:text-[#111] w-max uppercase whitespace-nowrap"
        >
            {text}
            {icon && <span>{icon}</span>}
        </button>
    );
};

export default ButtonAtomic;
