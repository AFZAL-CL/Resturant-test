import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Truck } from 'lucide-react';
import { useWebSocket } from '../context/WebSocketContext';

const FloatingTrackButton = () => {
    const navigate = useNavigate();
    const [activeOrderId, setActiveOrderId] = useState<string | null>(null);
    const { lastMessage } = useWebSocket();

    useEffect(() => {
        // Check local storage for active order
        const storedOrderId = localStorage.getItem('activeOrderId');
        if (storedOrderId) {
            setActiveOrderId(storedOrderId);
        }
    }, []);

    useEffect(() => {
        // If we receive an update for the active order, ensure we still show the button
        if (lastMessage && lastMessage.type === 'orderUpdated') {
            const updatedOrder = lastMessage.payload;
            if (updatedOrder._id === activeOrderId) {
                // We do NOT remove the button automatically anymore.
                // User must manually close it.
            }
        }
    }, [lastMessage, activeOrderId]);

    const handleClose = (e: React.MouseEvent) => {
        e.stopPropagation();
        setActiveOrderId(null);
        localStorage.removeItem('activeOrderId');
    };

    if (!activeOrderId) return null;

    return (
        <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 flex items-center">
            <button
                onClick={() => navigate(`/order/${activeOrderId}`)}
                className="bg-orange-500 text-white px-6 py-3 rounded-full shadow-lg flex items-center space-x-2 animate-pulse hover:bg-orange-600 transition-colors"
            >
                <Truck className="w-5 h-5" />
                <span className="font-bold">Track Order</span>
            </button>
            <button
                onClick={handleClose}
                className="ml-2 bg-white text-gray-500 p-2 rounded-full shadow-md hover:text-gray-700 hover:bg-gray-100 transition-colors"
                title="Close tracking"
            >
                <span className="text-xl leading-none">&times;</span>
            </button>
        </div>
    );
};

export default FloatingTrackButton;
