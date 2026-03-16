import { useEffect, useState } from 'react';
import api from '../api/axios';
import { Clock, CheckCircle } from 'lucide-react';

interface OrderItem {
    name: string;
    quantity: number;
}

interface Order {
    _id: string;
    tableId?: { number: string };
    type: string;
    status: string;
    items: OrderItem[];
    createdAt: string;
    specialInstructions?: string;
}

const KitchenDisplay = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchOrders = async () => {
        try {
            const branchRes = await api.get('/branches');
            if (branchRes.data.length > 0) {
                const branchId = branchRes.data[0]._id;
                // Fetch only active kitchen orders
                const res = await api.get(`/orders?branchId=${branchId}`);
                const kitchenOrders = res.data.filter((o: Order) =>
                    ['confirmed', 'preparing'].includes(o.status)
                );
                setOrders(kitchenOrders);
            }
        } catch (error) {
            console.error('Error fetching KDS orders:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
        const interval = setInterval(fetchOrders, 10000); // Poll every 10s
        return () => clearInterval(interval);
    }, []);

    const markReady = async (orderId: string) => {
        try {
            await api.put(`/orders/${orderId}/status`, { status: 'ready' });
            setOrders(orders.filter(o => o._id !== orderId));
        } catch (error) {
            console.error('Error updating status:', error);
            alert('Failed to mark ready');
        }
    };

    const startPreparing = async (orderId: string) => {
        try {
            await api.put(`/orders/${orderId}/status`, { status: 'preparing' });
            fetchOrders();
        } catch (error) {
            console.error('Error updating status:', error);
        }
    };

    if (loading) return <div className="p-8 text-2xl font-bold text-white bg-gray-900 min-h-screen">Loading KDS...</div>;

    return (
        <div className="min-h-screen bg-gray-900 p-6 text-white">
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-4xl font-bold flex items-center">
                    <Clock className="w-10 h-10 mr-4 text-orange-500" />
                    Kitchen Display System
                </h1>
                <div className="text-xl font-mono bg-gray-800 px-4 py-2 rounded">
                    {new Date().toLocaleTimeString()}
                </div>
            </div>

            {orders.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-[60vh] text-gray-500">
                    <CheckCircle className="w-24 h-24 mb-4" />
                    <h2 className="text-3xl">All caught up!</h2>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {orders.map((order) => {
                        const elapsedMinutes = Math.floor((new Date().getTime() - new Date(order.createdAt).getTime()) / 60000);
                        const isLate = elapsedMinutes > 15;

                        return (
                            <div key={order._id} className={`bg-gray-800 rounded-xl overflow-hidden border-l-8 ${isLate ? 'border-red-500' : 'border-blue-500'} flex flex-col`}>
                                <div className="p-4 bg-gray-750 border-b border-gray-700 flex justify-between items-start">
                                    <div>
                                        <h3 className="text-2xl font-bold">#{order._id.slice(-4)}</h3>
                                        <p className="text-gray-400 text-lg capitalize">{order.type}</p>
                                    </div>
                                    <div className="text-right">
                                        <div className={`text-xl font-bold ${isLate ? 'text-red-400 animate-pulse' : 'text-green-400'}`}>
                                            {elapsedMinutes}m
                                        </div>
                                        {order.tableId && (
                                            <div className="text-orange-400 font-bold text-lg">T-{order.tableId.number}</div>
                                        )}
                                    </div>
                                </div>

                                <div className="p-4 flex-grow">
                                    <ul className="space-y-3">
                                        {order.items.map((item, idx) => (
                                            <li key={idx} className="flex justify-between items-center text-lg">
                                                <span className="font-bold text-white">{item.quantity}x</span>
                                                <span className="text-gray-300 ml-2 flex-grow">{item.name}</span>
                                            </li>
                                        ))}
                                    </ul>
                                    {order.specialInstructions && (
                                        <div className="mt-4 p-3 bg-red-900/30 border border-red-900 rounded text-red-200 text-sm">
                                            Note: {order.specialInstructions}
                                        </div>
                                    )}
                                </div>

                                <div className="p-4 bg-gray-750 border-t border-gray-700">
                                    {order.status === 'confirmed' ? (
                                        <button
                                            onClick={() => startPreparing(order._id)}
                                            className="w-full py-4 bg-blue-600 hover:bg-blue-700 rounded-lg text-xl font-bold transition-colors"
                                        >
                                            Start Preparing
                                        </button>
                                    ) : (
                                        <button
                                            onClick={() => markReady(order._id)}
                                            className="w-full py-4 bg-green-600 hover:bg-green-700 rounded-lg text-xl font-bold transition-colors"
                                        >
                                            Mark Ready
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default KitchenDisplay;
