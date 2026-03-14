"use client";

import React from 'react';

const LoadingOverlay = ({ visible }: { visible: boolean }) => {
    if (!visible) return null;

    return (
        <div className="fixed inset-0 z-[100] bg-[#F6F5F2] flex items-center justify-center">
            <span className="font-serif italic text-xl animate-pulse text-gray-400 tracking-widest">
                Plately...
            </span>
        </div>
    );
};

export default LoadingOverlay;
