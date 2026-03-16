import { useEffect, useState } from 'react';
import { TrendingUp, Users, ShoppingBag, DollarSign } from 'lucide-react';
import api from '../api/axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';

const DashboardHome = () => {
    const [stats, setStats] = useState({
        totalSales: 0,
        totalOrders: 0,
        activeOrders: 0,
        totalCustomers: 0
    });
    const [revenueData, setRevenueData] = useState<any>(null);
    const [peakHoursData, setPeakHoursData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [period, setPeriod] = useState<'today' | 'week' | 'month'>('today');

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const [dashboardRes, revenueRes, peakHoursRes] = await Promise.all([
                    api.get('/analytics/dashboard'),
                    api.get(`/analytics/revenue?period=${period}`),
                    api.get('/analytics/peak-hours')
                ]);

                setStats(dashboardRes.data);
                setRevenueData(revenueRes.data);
                setPeakHoursData(peakHoursRes.data);
            } catch (error) {
                console.error('Error fetching dashboard stats:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, [period]);

    if (loading) return <div>Loading dashboard...</div>;

    const cards = [
        { title: 'Total Sales', value: `₹${stats.totalSales.toLocaleString()}`, icon: DollarSign, color: 'bg-green-500' },
        { title: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag, color: 'bg-blue-500' },
        { title: 'Active Orders', value: stats.activeOrders, icon: TrendingUp, color: 'bg-orange-500' },
        { title: 'Total Customers', value: stats.totalCustomers, icon: Users, color: 'bg-purple-500' },
    ];

    const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

    // Format Peak Hours Data
    const formattedPeakHours = peakHoursData.map((item: any) => ({
        hour: `${item._id}:00`,
        orders: item.count
    })).sort((a, b) => parseInt(a.hour) - parseInt(b.hour));

    return (
        <div className="pb-10">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Dashboard Overview</h1>
                <div className="flex space-x-2">
                    {['today', 'week', 'month'].map((p) => (
                        <button
                            key={p}
                            onClick={() => setPeriod(p as any)}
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

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Revenue Breakdown */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h2 className="text-lg font-bold text-gray-800 mb-4">Revenue Breakdown</h2>
                    {revenueData?.revenueByType && revenueData.revenueByType.length > 0 ? (
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={revenueData.revenueByType}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        fill="#8884d8"
                                        paddingAngle={5}
                                        dataKey="total"
                                        nameKey="_id"
                                        label={({ name, percent }: any) => `${name} ${(percent * 100).toFixed(0)}%`}
                                    >
                                        {revenueData.revenueByType.map((entry: any, index: number) => (
                                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip formatter={(value: any) => `₹${value}`} />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="h-64 flex items-center justify-center text-gray-400">No revenue data</div>
                    )}
                </div>

                {/* Peak Hours */}
                <div className="bg-white rounded-lg shadow p-6">
                    <h2 className="text-lg font-bold text-gray-800 mb-4">Peak Hours (Busiest Times)</h2>
                    {formattedPeakHours.length > 0 ? (
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={formattedPeakHours}>
                                    <CartesianGrid strokeDasharray="3 3" />
                                    <XAxis dataKey="hour" />
                                    <YAxis />
                                    <Tooltip />
                                    <Bar dataKey="orders" fill="#f97316" name="Orders" />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="h-64 flex items-center justify-center text-gray-400">No order data</div>
                    )}
                </div>
            </div>

            {/* Revenue Trend */}
            <div className="bg-white rounded-lg shadow p-6 mb-8">
                <h2 className="text-lg font-bold text-gray-800 mb-4">Revenue Trend ({period})</h2>
                {revenueData?.revenueOverTime && revenueData.revenueOverTime.length > 0 ? (
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={revenueData.revenueOverTime}>
                                <CartesianGrid strokeDasharray="3 3" />
                                <XAxis dataKey="_id" />
                                <YAxis />
                                <Tooltip formatter={(value: any) => `₹${value}`} />
                                <Line type="monotone" dataKey="total" stroke="#8884d8" strokeWidth={2} name="Revenue" />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                ) : (
                    <div className="h-72 flex items-center justify-center text-gray-400">No trend data</div>
                )}
            </div>
        </div>
    );
};

export default DashboardHome;
