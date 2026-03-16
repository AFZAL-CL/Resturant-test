import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';

const OrderSuccess = () => {
    const { orderId } = useParams<{ orderId: string }>();
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 text-center">
            <div className="bg-white p-8 rounded-lg shadow-md max-w-md w-full">
                <div className="flex justify-center mb-6">
                    <CheckCircle className="w-20 h-20 text-green-500" />
                </div>
                <h1 className="text-2xl font-bold text-gray-800 mb-2">Order Placed Successfully!</h1>
                <p className="text-gray-600 mb-6">
                    Your order ID is <span className="font-mono font-bold">{orderId}</span>
                </p>
                <p className="text-gray-500 mb-8">
                    You can track your order status in the "My Orders" section.
                </p>
                <div className="space-y-3">
                    <button
                        onClick={() => navigate('/')}
                        className="w-full bg-orange-500 text-white py-2 rounded hover:bg-orange-600 transition-colors"
                    >
                        Back to Home
                    </button>
                    <button
                        onClick={() => navigate(`/order/${orderId}`)}
                        className="w-full border border-orange-500 text-orange-500 py-2 rounded hover:bg-orange-50 transition-colors"
                    >
                        Track Order
                    </button>
                </div>
            </div>
        </div>
    );
};

export default OrderSuccess;
