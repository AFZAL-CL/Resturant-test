"use client";

import React, { useEffect, useState } from 'react';
import { TrendingUp, Users, ShoppingBag, DollarSign } from 'lucide-react';
import api from '@/lib/api';

const DashboardHome = () => {
    const [stats, setStats] = useState({
        totalSales: 0,
        totalOrders: 0,
        activeOrders: 0,
        totalCustomers: 0
    });
    const [loading, setLoading] = useState(true);
    const [period, setPeriod] = useState<'today' | 'week' | 'month'>('today');

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await api.get('/analytics/dashboard');
                setStats(res.data);
            } catch (error) {
                console.error('Error fetching dashboard stats:', error);
            } finally {
                setLoading(false);
            }
        };
        fetchStats();
    }, [period]);

    if (loading) return <div className="flex items-center justify-center h-64 text-gray-400">Loading dashboard...</div>;

    const cards = [
        { title: 'Total Sales', value: `₹${stats.totalSales.toLocaleString()}`, icon: DollarSign, color: 'bg-green-500' },
        { title: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag, color: 'bg-blue-500' },
        { title: 'Active Orders', value: stats.activeOrders, icon: TrendingUp, color: 'bg-orange-500' },
        { title: 'Total Customers', value: stats.totalCustomers, icon: Users, color: 'bg-purple-500' },
    ];

    return (
        <div className="pb-10">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Dashboard Overview</h1>
                <div className="flex space-x-2">
                    {(['today', 'week', 'month'] as const).map((p) => (
                        <button
                            key={p}
                            onClick={() => setPeriod(p)}
                            className={`px-4 py-2 rounded capitalize ${period === p ? 'bg-orange-500 text-white' : 'bg-white text-gray-600 border'}`}
                        >
                            {p}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                {cards.map((card, index) => {
                    const Icon = card.icon;
                    return (
                        <div key={index} className="bg-white rounded-lg shadow p-6 flex items-center">
                            <div className={`${card.color} p-4 rounded-full text-white mr-4`}>
                                <Icon className="w-6 h-6" />
                            </div>
                            <div>
                                <p className="text-sm text-gray-500 font-medium">{card.title}</p>
                                <p className="text-2xl font-bold text-gray-800">{card.value}</p>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Placeholder for charts - add recharts when needed */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg shadow p-6 h-64 flex items-center justify-center text-gray-400">
                    Revenue Breakdown Chart
                </div>
                <div className="bg-white rounded-lg shadow p-6 h-64 flex items-center justify-center text-gray-400">
                    Peak Hours Chart
                </div>
            </div>
        </div>
    );
};

export default DashboardHome;
