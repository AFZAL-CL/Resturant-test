import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useCart } from '../context/CartContext';
import { useWebSocket } from '../context/WebSocketContext';
import { ShoppingCart, ArrowLeft } from 'lucide-react';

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
            // Check if item belongs to this branch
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

    if (loading) return <div className="p-8 text-center">Loading menu...</div>;

    const filteredItems = menuItems.filter(item => item.category === activeCategory);

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            {/* Header */}
            <div className="bg-white shadow-sm sticky top-0 z-10">
                <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
                    <button onClick={() => navigate('/')} className="text-gray-600 hover:text-gray-900">
                        <ArrowLeft className="w-6 h-6" />
                    </button>
                    <h1 className="text-xl font-bold">Menu</h1>
                    <button onClick={() => navigate('/cart')} className="relative text-gray-600 hover:text-orange-500">
                        <ShoppingCart className="w-6 h-6" />
                        {itemCount > 0 && (
                            <span className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                                {itemCount}
                            </span>
                        )}
                    </button>
                </div>

                {/* Categories */}
                <div className="overflow-x-auto whitespace-nowrap px-4 py-2 border-t scrollbar-hide">
                    <div className="flex space-x-4 max-w-4xl mx-auto">
                        {categories.map(cat => (
                            <button
                                key={cat}
                                onClick={() => setActiveCategory(cat)}
                                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${activeCategory === cat
                                    ? 'bg-orange-500 text-white'
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                    }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Menu Items */}
            <div className="max-w-4xl mx-auto px-4 py-6">
                <h2 className="text-2xl font-bold mb-6 text-gray-800">{activeCategory}</h2>
                <div className="space-y-6">
                    {filteredItems.map((item) => (
                        <div key={item._id} className="bg-white rounded-lg shadow-sm p-4 flex">
                            <div className="flex-1 pr-4">
                                <div className="flex items-center mb-1">
                                    {item.isVegetarian && <span className="w-4 h-4 border border-green-600 flex items-center justify-center mr-2 rounded-sm"><span className="w-2 h-2 bg-green-600 rounded-full"></span></span>}
                                    {!item.isVegetarian && <span className="w-4 h-4 border border-red-600 flex items-center justify-center mr-2 rounded-sm"><span className="w-2 h-2 bg-red-600 rounded-full"></span></span>}
                                    <h3 className="font-bold text-gray-800">{item.name}</h3>
                                </div>
                                <p className="text-gray-500 text-sm mb-2 line-clamp-2">{item.description}</p>
                                <div className="flex items-center space-x-3">
                                    <div className="font-bold text-gray-900">₹{item.price}</div>
                                    <div className="text-xs text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full flex items-center">
                                        ⏱ {item.prepTime || 15}m
                                    </div>
                                </div>
                            </div>
                            <div className="flex flex-col items-center justify-between min-w-[100px]">
                                <div className="w-24 h-24 bg-gray-200 rounded-lg mb-2 overflow-hidden">
                                    {item.image ? <img src={item.image} alt={item.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs">No Image</div>}
                                </div>
                                {item.isAvailable ? (
                                    <button
                                        onClick={() => handleAddToCart(item)}
                                        className="bg-white border border-gray-300 text-orange-500 font-bold px-6 py-1.5 rounded shadow-sm hover:bg-orange-50 uppercase text-sm"
                                    >
                                        Add
                                    </button>
                                ) : (
                                    <span className="text-red-500 text-sm font-medium">Out of Stock</span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Menu;
