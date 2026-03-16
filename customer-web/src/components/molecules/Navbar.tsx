"use client";

import React from 'react';
import Link from 'next/link';
import { ShoppingCart } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useCart } from '@/hooks/useCart';

const Navbar = () => {
    const { isAuthenticated, user, logout } = useAuth();
    const { itemCount } = useCart();

    return (
        <nav className="fixed top-0 left-0 w-full z-50 px-8 py-6 flex justify-between items-center mix-blend-difference text-white">
            <div className="text-sm font-bold tracking-widest uppercase flex gap-6">
                {!isAuthenticated ? (
                    <>
                        <Link href="/login" className="hover:opacity-70 transition-opacity">Login</Link>
                        <Link href="/register" className="hover:opacity-70 transition-opacity">Sign up</Link>
                    </>
                ) : (
                    <div className="flex items-center space-x-4">
                        <span>Hi, {user?.name}</span>
                        <button onClick={logout} className="hover:opacity-70">Logout</button>
                    </div>
                )}
            </div>
            <div className="flex items-center gap-6">
                <Link href="/cart" className="flex items-center gap-2 hover:opacity-70 transition-opacity">
                    <ShoppingCart size={16} />
                    <span>({itemCount})</span>
                </Link>
            </div>
        </nav>
    );
};

export default Navbar;
