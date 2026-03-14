import { useEffect, useState } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';
import { Package, Calendar, ArrowLeft, LogOut, ShoppingBag, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';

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
                _id: item.menuItemId?._id || 'unknown',
                name: item.name,
                price: item.price,
                quantity: item.quantity,
                image: item.menuItemId?.image
            });
        });
        navigate('/cart');
    };

    const totalSpent = orders.reduce((acc, order) => acc + order.total, 0);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-20">
            {/* Header */}
            <div className="fixed top-0 left-0 right-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm">
                <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center">
                        <button
                            onClick={() => navigate('/')}
                            className="p-2 -ml-2 rounded-full hover:bg-slate-100 text-slate-600 transition-colors mr-2"
                        >
                            <ArrowLeft className="w-6 h-6" />
                        </button>
                        <h1 className="text-lg font-bold text-slate-800">My Profile</h1>
                    </div>
                    <button
                        onClick={logout}
                        className="flex items-center text-red-500 hover:text-red-600 font-medium text-sm px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors"
                    >
                        <LogOut className="w-4 h-4 mr-2" />
                        Logout
                    </button>
                </div>
            </div>

            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 space-y-8">
                {/* User Info Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 p-8 border border-slate-100 relative overflow-hidden"
                >
                    <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full -mr-16 -mt-16 blur-2xl"></div>

                    <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left space-y-4 sm:space-y-0 sm:space-x-6 relative z-10">
                        <div className="w-24 h-24 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center text-white font-bold text-3xl shadow-lg shadow-orange-500/30">
                            {user?.name?.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1">
                            <h2 className="text-2xl font-bold text-slate-900 mb-1">{user?.name}</h2>
                            <p className="text-slate-500 mb-6">{user?.email}</p>

                            <div className="flex justify-center sm:justify-start space-x-8">
                                <div>
                                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Total Orders</p>
                                    <p className="text-2xl font-bold text-slate-900">{orders.length}</p>
                                </div>
                                <div>
                                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Total Spent</p>
                                    <p className="text-2xl font-bold text-orange-600">₹{totalSpent.toLocaleString()}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Order History */}
                <div>
                    <h3 className="text-xl font-bold text-slate-800 mb-6 flex items-center">
                        <ShoppingBag className="w-5 h-5 mr-2 text-orange-600" />
                        Order History
                    </h3>

                    {loading ? (
                        <div className="flex justify-center py-12">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
                        </div>
                    ) : orders.length === 0 ? (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-center py-16 bg-white rounded-3xl border border-dashed border-slate-300"
                        >
                            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Package className="w-8 h-8 text-slate-300" />
                            </div>
                            <p className="text-slate-500 mb-6">You haven't placed any orders yet.</p>
                            <button
                                onClick={() => navigate('/')}
                                className="bg-orange-600 text-white px-6 py-2.5 rounded-full font-bold shadow-lg shadow-orange-600/20 hover:bg-orange-700 transition-all"
                            >
                                Start Ordering
                            </button>
                        </motion.div>
                    ) : (
                        <motion.div
                            variants={containerVariants}
                            initial="hidden"
                            animate="visible"
                            className="space-y-4"
                        >
                            {orders.map((order) => (
                                <motion.div
                                    key={order._id}
                                    variants={itemVariants}
                                    whileHover={{ scale: 1.01 }}
                                    className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 cursor-pointer hover:shadow-md transition-all group"
                                    onClick={() => navigate(`/order/${order._id}`)}
                                >
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <div className="flex items-center mb-1">
                                                <h4 className="font-bold text-slate-900 text-lg mr-3">{order.branchId?.name || 'Restaurant'}</h4>
                                                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-orange-500 transition-colors" />
                                            </div>
                                            <p className="text-xs text-slate-500 flex items-center">
                                                <Calendar className="w-3 h-3 mr-1.5" />
                                                {new Date(order.createdAt).toLocaleDateString()} • {new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </p>
                                        </div>
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold capitalize ${order.status === 'completed' || order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                                                order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                                                    'bg-blue-100 text-blue-700'
                                            }`}>
                                            {order.status.replace('_', ' ')}
                                        </span>
                                    </div>

                                    <div className="bg-slate-50 rounded-xl p-3 mb-4 space-y-2">
                                        {order.items.slice(0, 2).map((item, idx) => (
                                            <div key={idx} className="flex justify-between text-sm">
                                                <span className="text-slate-600 font-medium"><span className="text-orange-600 font-bold">{item.quantity}x</span> {item.name}</span>
                                                <span className="text-slate-900">₹{item.price * item.quantity}</span>
                                            </div>
                                        ))}
                                        {order.items.length > 2 && (
                                            <p className="text-xs text-slate-400 font-medium pl-1">+{order.items.length - 2} more items...</p>
                                        )}
                                    </div>

                                    <div className="flex justify-between items-center">
                                        <div>
                                            <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">Total</p>
                                            <p className="font-bold text-slate-900 text-lg">₹{order.total}</p>
                                        </div>
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleReorder(order);
                                            }}
                                            className="text-orange-600 font-bold text-sm px-4 py-2 rounded-lg bg-orange-50 hover:bg-orange-100 transition-colors"
                                        >
                                            Re-Order
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </motion.div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Profile;
