import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';
import { Package, Calendar, ArrowLeft } from 'lucide-react';

interface Order {
    _id: string;
    createdAt: string;
    total: number;
    status: string;
    items: {
        menuItemId: { _id: string; name: string; image?: string };
        name: string;
        quantity: number;
        price: number;
    }[];
    branchId: { name: string };
}

const Profile = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const response = await api.get('/orders/my-orders');
                setOrders(response.data);
            } catch (error) {
                console.error('Error fetching orders:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    const { addToCart } = useCart();

    const handleReorder = (order: Order) => {
        order.items.forEach(item => {
            addToCart({
                _id: item.menuItemId?._id || 'unknown', // Fallback if populated data is missing
                name: item.name,
                price: item.price,
                quantity: item.quantity,
                image: item.menuItemId?.image
            });
        });
        navigate('/cart');
    };

    const totalSpent = orders.reduce((acc, order) => acc + order.total, 0);

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            <div className="bg-white shadow-sm sticky top-0 z-10">
                <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
                    <div className="flex items-center">
                        <button onClick={() => navigate('/')} className="text-gray-600 hover:text-gray-900 mr-4">
                            <ArrowLeft className="w-6 h-6" />
                        </button>
                        <h1 className="text-xl font-bold">My Profile</h1>
                    </div>
                    <button onClick={logout} className="text-red-500 font-medium text-sm">Logout</button>
                </div>
            </div>

            <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
                {/* User Info Card */}
                <div className="bg-white rounded-lg shadow-sm p-6">
                    <div className="flex items-center space-x-4 mb-4">
                        <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 font-bold text-2xl">
                            {user?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">{user?.name}</h2>
                            <p className="text-gray-500">{user?.email}</p>
                            {/* Phone is not in User type yet */}
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 border-t pt-4">
                        <div>
                            <p className="text-sm text-gray-500">Total Orders</p>
                            <p className="text-xl font-bold text-gray-900">{orders.length}</p>
                        </div>
                        <div>
                            <p className="text-sm text-gray-500">Total Spent</p>
                            <p className="text-xl font-bold text-gray-900">₹{totalSpent.toLocaleString()}</p>
                        </div>
                    </div>
                </div>

                {/* Order History */}
                <div>
                    <h3 className="text-lg font-bold text-gray-800 mb-4">Order History</h3>
                    {loading ? (
                        <div className="text-center py-8 text-gray-500">Loading orders...</div>
                    ) : orders.length === 0 ? (
                        <div className="text-center py-8 bg-white rounded-lg shadow-sm">
                            <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                            <p className="text-gray-500">No orders yet.</p>
                            <button onClick={() => navigate('/')} className="mt-4 text-orange-500 font-bold">Start Ordering</button>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {orders.map((order) => (
                                <div key={order._id} className="bg-white rounded-lg shadow-sm p-4 cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate(`/order/${order._id}`)}>
                                    <div className="flex justify-between items-start mb-3">
                                        <div>
                                            <p className="font-bold text-gray-900">{order.branchId?.name || 'Restaurant'}</p>
                                            <p className="text-xs text-gray-500 flex items-center mt-1">
                                                <Calendar className="w-3 h-3 mr-1" />
                                                {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString()}
                                            </p>
                                        </div>
                                        <span className={`px-2 py-1 rounded text-xs font-bold capitalize ${order.status === 'completed' || order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                                            order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                                                'bg-blue-100 text-blue-700'
                                            }`}>
                                            {order.status.replace('_', ' ')}
                                        </span>
                                    </div>
                                    <div className="border-t border-b py-3 my-3 space-y-1">
                                        {order.items.map((item, idx) => (
                                            <div key={idx} className="flex justify-between text-sm">
                                                <span className="text-gray-600">{item.quantity}x {item.name}</span>
                                                <span className="text-gray-900">₹{item.price * item.quantity}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex justify-between items-center mt-3 pt-3 border-t">
                                        <div>
                                            <p className="text-sm text-gray-500">Total Amount</p>
                                            <p className="font-bold text-gray-900">₹{order.total}</p>
                                        </div>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleReorder(order);
                                            }}
                                            className="text-orange-600 font-medium text-sm hover:text-orange-700 px-3 py-1 rounded border border-orange-200 hover:bg-orange-50"
                                        >
                                            Re-Order
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Profile;
