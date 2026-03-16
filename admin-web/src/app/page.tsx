"use client";

import React, { useRef, useLayoutEffect } from 'react';
import gsap from 'gsap';

export default function AdminDashboard() {
  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(titleRef.current, {
        opacity: 0,
        y: -50,
        duration: 1,
        ease: "power3.out",
      });
    }, containerRef);
    return () => ctx.revert();
  }, []);

  return (
    <main ref={containerRef} className="min-h-screen bg-gray-950 text-white flex flex-col items-center justify-center p-10 font-sans">
      <h1 ref={titleRef} className="text-4xl font-bold tracking-widest text-[#D94F2B] mb-8 uppercase">
        Admin Portal
      </h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl">
        <div className="bg-gray-900 border border-gray-800 p-8 rounded hover:border-[#D94F2B] transition-colors">
          <h2 className="text-xl font-bold text-gray-400">Total Orders</h2>
          <p className="text-4xl mt-4 font-mono select-none text-white">1,204</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 p-8 rounded hover:border-[#D94F2B] transition-colors">
          <h2 className="text-xl font-bold text-gray-400">Total Revenue</h2>
          <p className="text-4xl mt-4 font-mono select-none text-white">₹ 45k</p>
        </div>
        <div className="bg-gray-900 border border-gray-800 p-8 rounded hover:border-[#D94F2B] transition-colors">
          <h2 className="text-xl font-bold text-gray-400">Active Branches</h2>
          <p className="text-4xl mt-4 font-mono select-none text-white">4</p>
        </div>
      </div>
    </main>
  );
}
