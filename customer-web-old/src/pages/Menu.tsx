import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useCart } from '../context/CartContext';
import { useWebSocket } from '../context/WebSocketContext';
import { ShoppingCart, ArrowLeft, Clock, Flame, Leaf } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface MenuItem {
    _id: string;
    name: string;
    description: string;
    price: number;
    category: string;
    image?: string;
    isAvailable: boolean;
    isVegetarian: boolean;
    isSpicy: boolean;
    prepTime: number;
}

const Menu = () => {
    const { branchId } = useParams<{ branchId: string }>();
    const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
    const [categories, setCategories] = useState<string[]>([]);
    const [activeCategory, setActiveCategory] = useState<string>('');
    const [loading, setLoading] = useState(true);
    const { addToCart, itemCount } = useCart();
    const navigate = useNavigate();

    const { lastMessage } = useWebSocket();

    useEffect(() => {
        const fetchMenu = async () => {
            try {
                const response = await api.get(`/menu/branch/${branchId}`);
                setMenuItems(response.data);

                // Extract unique categories
                const cats = Array.from(new Set(response.data.map((item: MenuItem) => item.category)));
                setCategories(cats as string[]);
                if (cats.length > 0 && !activeCategory) setActiveCategory(cats[0] as string);
            } catch (error) {
                console.error('Error fetching menu:', error);
            } finally {
                setLoading(false);
            }
        };

        if (branchId) fetchMenu();
    }, [branchId]);

    // Handle real-time updates
    useEffect(() => {
        if (lastMessage && lastMessage.type === 'menuUpdated') {
            const updatedItem = lastMessage.payload;
            if (updatedItem.branchId === branchId) {
                setMenuItems(prev => {
                    const exists = prev.find(item => item._id === updatedItem._id);
                    if (exists) {
                        return prev.map(item => item._id === updatedItem._id ? updatedItem : item);
                    } else {
                        return [...prev, updatedItem];
                    }
                });
            }
        }
    }, [lastMessage, branchId]);

    const handleAddToCart = (item: MenuItem) => {
        addToCart({
            _id: item._id,
            name: item.name,
            price: item.price,
            quantity: 1,
            image: item.image,
            prepTime: item.prepTime
        });
    };

    if (loading) return (
        <div className="min-h-screen flex justify-center items-center bg-slate-50">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600"></div>
        </div>
    );

    const filteredItems = menuItems.filter(item => item.category === activeCategory);

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-24">
            {/* Header */}
            <motion.div
                initial={{ y: -100 }}
                animate={{ y: 0 }}
                className="fixed top-0 left-0 right-0 z-40 bg-white/80 backdrop-blur-md border-b border-slate-200 shadow-sm"
            >
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-16">
                        <button
                            onClick={() => navigate('/')}
                            className="p-2 -ml-2 rounded-full hover:bg-slate-100 text-slate-600 transition-colors"
                        >
                            <ArrowLeft className="w-6 h-6" />
                        </button>
                        <h1 className="text-lg font-bold text-slate-800">Menu</h1>
                        <button
                            onClick={() => navigate('/cart')}
                            className="relative p-2 -mr-2 rounded-full hover:bg-slate-100 text-slate-600 transition-colors group"
                        >
                            <ShoppingCart className="w-6 h-6 group-hover:text-orange-600 transition-colors" />
                            {itemCount > 0 && (
                                <motion.span
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    className="absolute top-1 right-1 bg-orange-600 text-white text-[10px] font-bold rounded-full h-5 w-5 flex items-center justify-center border-2 border-white"
                                >
                                    {itemCount}
                                </motion.span>
                            )}
                        </button>
                    </div>

                    {/* Categories Scroll */}
                    <div className="pb-4 overflow-x-auto scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
                        <div className="flex space-x-2">
                            {categories.map(cat => (
                                <button
                                    key={cat}
                                    onClick={() => setActiveCategory(cat)}
                                    className={`relative px-5 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${activeCategory === cat ? 'text-white' : 'text-slate-600 hover:bg-slate-100'
                                        }`}
                                >
                                    {activeCategory === cat && (
                                        <motion.div
                                            layoutId="activeCategory"
                                            className="absolute inset-0 bg-orange-600 rounded-full"
                                            transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                        />
                                    )}
                                    <span className="relative z-10">{cat}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Menu Items Grid */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-36">
                <motion.div
                    layout
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                >
                    <AnimatePresence mode='popLayout'>
                        {filteredItems.map((item) => (
                            <motion.div
                                layout
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ duration: 0.3 }}
                                key={item._id}
                                className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100 hover:shadow-md transition-shadow flex gap-4"
                            >
                                <div className="flex-1 flex flex-col justify-between">
                                    <div>
                                        <div className="flex items-center gap-2 mb-1">
                                            {item.isVegetarian ? (
                                                <Leaf className="w-4 h-4 text-green-500 fill-current" />
                                            ) : (
                                                <div className="w-4 h-4 border-2 border-red-500 flex items-center justify-center rounded-[4px]">
                                                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                                                </div>
                                            )}
                                            {item.isSpicy && <Flame className="w-4 h-4 text-red-500 fill-current" />}
                                            <h3 className="font-bold text-slate-800 text-lg leading-tight">{item.name}</h3>
                                        </div>
                                        <p className="text-slate-500 text-sm line-clamp-2 mb-3">{item.description}</p>
                                        <div className="flex items-center text-xs text-slate-400 mb-3">
                                            <Clock className="w-3 h-3 mr-1" />
                                            <span>{item.prepTime || 15} mins</span>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between mt-2">
                                        <span className="font-bold text-lg text-slate-900">₹{item.price}</span>
                                        {item.isAvailable ? (
                                            <motion.button
                                                whileTap={{ scale: 0.95 }}
                                                onClick={() => handleAddToCart(item)}
                                                className="bg-orange-50 text-orange-600 px-6 py-2 rounded-xl font-bold text-sm hover:bg-orange-100 transition-colors"
                                            >
                                                ADD
                                            </motion.button>
                                        ) : (
                                            <span className="text-red-500 text-sm font-medium bg-red-50 px-3 py-1 rounded-lg">Sold Out</span>
                                        )}
                                    </div>
                                </div>

                                <div className="w-32 h-32 flex-shrink-0">
                                    <div className="w-full h-full rounded-xl overflow-hidden bg-slate-100 relative">
                                        {item.image ? (
                                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center text-slate-300">
                                                <Utensils className="w-8 h-8" />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </motion.div>
            </div>
        </div>
    );
};

// Helper component for missing icon
const Utensils = ({ className }: { className?: string }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className={className}
    >
        <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
        <path d="M7 2v20" />
        <path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7" />
    </svg>
);

export default Menu;
