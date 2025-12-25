import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { Trash2, Plus, Minus, ArrowLeft } from 'lucide-react';

const Cart = () => {
    const { cart, removeFromCart, updateQuantity, cartTotal, clearCart } = useCart();
    const navigate = useNavigate();

    if (cart.length === 0) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">Your Cart is Empty</h2>
                <p className="text-gray-600 mb-8">Looks like you haven't added anything yet.</p>
                <button
                    onClick={() => navigate('/')}
                    className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition-colors"
                >
                    Browse Restaurants
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            <div className="bg-white shadow-sm sticky top-0 z-10">
                <div className="max-w-2xl mx-auto px-4 py-4 flex items-center">
                    <button onClick={() => navigate(-1)} className="text-gray-600 hover:text-gray-900 mr-4">
                        <ArrowLeft className="w-6 h-6" />
                    </button>
                    <h1 className="text-xl font-bold">Your Cart</h1>
                </div>
            </div>

            <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
                {cart.map((item) => (
                    <div key={item._id} className="bg-white rounded-lg shadow-sm p-4 flex items-center justify-between">
                        <div className="flex-1">
                            <h3 className="font-bold text-gray-800">{item.name}</h3>
                            <p className="text-gray-500 text-sm">₹{item.price} x {item.quantity}</p>
                        </div>
                        <div className="flex items-center space-x-3">
                            <div className="flex items-center border rounded-lg">
                                <button
                                    onClick={() => updateQuantity(item._id, item.quantity - 1)}
                                    className="p-2 text-gray-600 hover:bg-gray-100 rounded-l-lg"
                                >
                                    <Minus className="w-4 h-4" />
                                </button>
                                <span className="px-2 font-medium">{item.quantity}</span>
                                <button
                                    onClick={() => updateQuantity(item._id, item.quantity + 1)}
                                    className="p-2 text-gray-600 hover:bg-gray-100 rounded-r-lg"
                                >
                                    <Plus className="w-4 h-4" />
                                </button>
                            </div>
                            <button
                                onClick={() => removeFromCart(item._id)}
                                className="text-red-500 hover:text-red-700 p-2"
                            >
                                <Trash2 className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                ))}

                <div className="bg-white rounded-lg shadow-sm p-4 mt-6">
                    <div className="flex justify-between mb-2 text-gray-600">
                        <span>Subtotal</span>
                        <span>₹{cartTotal}</span>
                    </div>
                    <div className="flex justify-between mb-4 text-gray-600">
                        <span>Taxes (5%)</span>
                        <span>₹{(cartTotal * 0.05).toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between mb-4 text-blue-600 font-medium bg-blue-50 p-2 rounded">
                        <span>Estimated Prep Time</span>
                        <span>
                            {Math.max(...cart.map(i => i.prepTime || 15))} mins
                        </span>
                    </div>
                    <div className="border-t pt-4 flex justify-between font-bold text-lg">
                        <span>Total</span>
                        <span>₹{(cartTotal * 1.05).toFixed(2)}</span>
                    </div>
                </div>

                <button
                    onClick={() => navigate('/checkout')}
                    className="w-full bg-orange-500 text-white py-3 rounded-lg font-bold hover:bg-orange-600 transition-colors shadow-md"
                >
                    Proceed to Checkout
                </button>

                <button
                    onClick={clearCart}
                    className="w-full text-gray-500 text-sm hover:text-gray-700 mt-2"
                >
                    Clear Cart
                </button>
            </div>
        </div>
    );
};

export default Cart;
