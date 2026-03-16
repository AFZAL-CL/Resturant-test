import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useWebSocket } from '../context/WebSocketContext';
import { CheckCircle, Clock, ChefHat, Truck, MapPin, ArrowLeft } from 'lucide-react';

interface Order {
    _id: string;
    status: string;
    total: number;
    items: { name: string; quantity: number }[];
    driverId?: {
        name: string;
        phone: string;
    };
    type?: 'delivery' | 'takeaway' | 'dine-in';
}

const OrderTracking = () => {
    const { orderId } = useParams<{ orderId: string }>();
    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const { lastMessage, sendMessage } = useWebSocket();

    const fetchOrder = async () => {
        try {
            const res = await api.get(`/delivery/${orderId}`);
            setOrder(res.data);
            const fullOrderRes = await api.get(`/orders/${orderId}`);
            setOrder(fullOrderRes.data);

            // Subscribe to branch updates for this order
            if (fullOrderRes.data.branchId) {
                sendMessage({ type: 'subscribe', branchId: fullOrderRes.data.branchId });
            }
        } catch (error) {
            console.error('Error fetching order:', error);
        } finally {
            setLoading(false);
        }
    };

    const stopPolling = useRef(false);

    useEffect(() => {
        stopPolling.current = false;
        fetchOrder();

        const interval = setInterval(() => {
            if (stopPolling.current) {
                return;
            }
            fetchOrder();
        }, 15000);

        return () => clearInterval(interval);
    }, [orderId]);

    useEffect(() => {
        if (order && ['delivered', 'completed', 'cancelled'].includes(order.status)) {
            stopPolling.current = true;
        }
    }, [order]);

    // Handle real-time updates
    useEffect(() => {
        if (lastMessage && lastMessage.type === 'orderUpdated') {
            const updatedOrder = lastMessage.payload;
            if (updatedOrder._id === orderId) {
                setOrder(updatedOrder);
            }
        }
    }, [lastMessage, orderId]);

    if (loading) return <div className="p-8 text-center">Loading status...</div>;
    if (!order) return <div className="p-8 text-center">Order not found</div>;

    const getSteps = (type: string) => {
        switch (type) {
            case 'delivery':
                return [
                    { status: 'pending', label: 'Order Placed', icon: Clock },
                    { status: 'preparing', label: 'Preparing', icon: ChefHat },
                    { status: 'ready', label: 'Ready', icon: CheckCircle },
                    { status: 'out_for_delivery', label: 'Out for Delivery', icon: Truck },
                    { status: 'delivered', label: 'Delivered', icon: MapPin },
                ];
            case 'takeaway':
                return [
                    { status: 'pending', label: 'Order Placed', icon: Clock },
                    { status: 'preparing', label: 'Preparing', icon: ChefHat },
                    { status: 'ready', label: 'Ready for Pickup', icon: CheckCircle },
                    { status: 'completed', label: 'Picked Up', icon: MapPin },
                ];
            case 'dine-in':
                return [
                    { status: 'pending', label: 'Order Placed', icon: Clock },
                    { status: 'preparing', label: 'Preparing', icon: ChefHat },
                    { status: 'served', label: 'Served', icon: CheckCircle },
                    { status: 'completed', label: 'Completed', icon: MapPin },
                ];
            default:
                return [
                    { status: 'pending', label: 'Order Placed', icon: Clock },
                    { status: 'preparing', label: 'Preparing', icon: ChefHat },
                    { status: 'completed', label: 'Completed', icon: CheckCircle },
                ];
        }
    };

    const steps = getSteps(order.type || 'delivery');

    const currentStepIndex = steps.findIndex(s => s.status === order.status) === -1
        ? (order.status === 'cancelled' ? -1 : 0) // Default to 0 if unknown, -1 if cancelled
        : steps.findIndex(s => s.status === order.status);

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            <div className="bg-white shadow-sm sticky top-0 z-10">
                <div className="max-w-2xl mx-auto px-4 py-4 flex items-center">
                    <button onClick={() => navigate('/')} className="text-gray-600 hover:text-gray-900 mr-4">
                        <ArrowLeft className="w-6 h-6" />
                    </button>
                    <h1 className="text-xl font-bold">Track Order</h1>
                </div>
            </div>

            <div className="max-w-2xl mx-auto px-4 py-6">
                <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="font-bold text-lg">Order #{order._id.slice(-6)}</h2>
                        <span className="text-orange-500 font-bold capitalize">{order.status.replace('_', ' ')}</span>
                    </div>

                    {/* Progress Bar */}
                    <div className="relative flex justify-between items-center mb-8 mt-8">
                        {/* Line */}
                        <div className="absolute left-0 top-1/2 w-full h-1 bg-gray-200 -z-10"></div>
                        <div
                            className="absolute left-0 top-1/2 h-1 bg-green-500 -z-10 transition-all duration-500"
                            style={{ width: `${(currentStepIndex / (steps.length - 1)) * 100}%` }}
                        ></div>

                        {steps.map((step, index) => {
                            const Icon = step.icon;
                            const isCompleted = index <= currentStepIndex;
                            const isCurrent = index === currentStepIndex;

                            return (
                                <div key={step.status} className="flex flex-col items-center bg-white px-2">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors ${isCompleted ? 'bg-green-500 border-green-500 text-white' : 'bg-white border-gray-300 text-gray-400'
                                        }`}>
                                        <Icon className="w-5 h-5" />
                                    </div>
                                    <span className={`text-xs mt-2 font-medium ${isCurrent ? 'text-gray-900' : 'text-gray-500'}`}>
                                        {step.label}
                                    </span>
                                </div>
                            );
                        })}
                    </div>

                    {order.driverId && (
                        <div className="bg-blue-50 p-4 rounded-lg flex items-center mb-4">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                                <Truck className="w-5 h-5 text-blue-600" />
                            </div>
                            <div>
                                <p className="font-bold text-sm">Delivery Partner Assigned</p>
                                <p className="text-sm text-gray-600">{order.driverId.name} • {order.driverId.phone}</p>
                            </div>
                        </div>
                    )}
                </div>

                <div className="bg-white rounded-lg shadow-sm p-6">
                    <h3 className="font-bold mb-4">Order Details</h3>
                    <ul className="space-y-2 mb-4">
                        {order.items.map((item, idx) => (
                            <li key={idx} className="flex justify-between text-sm">
                                <span>{item.quantity}x {item.name}</span>
                            </li>
                        ))}
                    </ul>
                    <div className="border-t pt-4 flex justify-between font-bold">
                        <span>Total Paid</span>
                        <span>₹{order.total}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OrderTracking;
