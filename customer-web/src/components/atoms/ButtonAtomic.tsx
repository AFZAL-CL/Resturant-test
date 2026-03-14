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
            className="bg-transparent border border-[#ff5a2a] text-[#ff5a2a] py-[18px] px-[30px] text-sm tracking-widest flex items-center gap-5 cursor-pointer transition-colors duration-300 hover:bg-[#ff5a2a] hover:text-[#10262f] w-max uppercase whitespace-nowrap"
        >
            {text}
            {icon && <span>{icon}</span>}
        </button>
    );
};

export default ButtonAtomic;
