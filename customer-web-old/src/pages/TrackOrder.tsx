import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/axios';
import { MapPin, Clock, CheckCircle, Package, Truck, Phone } from 'lucide-react';

interface OrderStatus {
    status: string;
    type: 'delivery' | 'dine-in' | 'takeaway';
    tableId?: {
        number: string;
    };
    serviceRequested?: boolean;
    driver?: {
        name: string;
        phone: string;
        driverDetails?: {
            currentLocation?: {
                lat: number;
                lng: number;
            };
            vehicleType?: string;
            licenseNumber?: string;
        };
    };
    otp?: string;
    estimatedTime?: string;
}

const TrackOrder = () => {
    const { orderId } = useParams<{ orderId: string }>();
    const [orderStatus, setOrderStatus] = useState<OrderStatus | null>(null);
    const [loading, setLoading] = useState(true);
    const [serviceRequested, setServiceRequested] = useState(false);

    const stopPolling = React.useRef(false);

    useEffect(() => {
        stopPolling.current = false;
        fetchOrderStatus();

        const interval = setInterval(() => {
            if (stopPolling.current) {
                return;
            }
            fetchOrderStatus();
        }, 15000); // Poll every 15 seconds

        return () => clearInterval(interval);
    }, [orderId]);

    // Stop polling if order is completed
    useEffect(() => {
        if (orderStatus && ['delivered', 'completed', 'cancelled'].includes(orderStatus.status)) {
            stopPolling.current = true;
        }
        if (orderStatus?.serviceRequested) {
            setServiceRequested(true);
        }
    }, [orderStatus]);

    const fetchOrderStatus = async () => {
        try {
            const res = await api.get(`/delivery/${orderId}`);
            setOrderStatus(res.data);
        } catch (error) {
            console.error('Error fetching order status:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRequestService = async (type: string) => {
        try {
            await api.post(`/orders/${orderId}/service`, { type });
            setServiceRequested(true);
            alert('Service requested! A staff member will be with you shortly.');
        } catch (error) {
            console.error('Error requesting service:', error);
            alert('Failed to request service.');
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'pending':
            case 'confirmed':
                return <Clock className="w-8 h-8 text-yellow-500" />;
            case 'preparing':
                return <Package className="w-8 h-8 text-blue-500" />;
            case 'ready':
            case 'out_for_delivery':
            case 'served':
                return <Truck className="w-8 h-8 text-orange-500" />;
            case 'delivered':
            case 'completed':
                return <CheckCircle className="w-8 h-8 text-green-500" />;
            default:
                return <Clock className="w-8 h-8 text-gray-500" />;
        }
    };

    const getStatusText = (status: string) => {
        switch (status) {
            case 'pending': return 'Order Received';
            case 'confirmed': return 'Order Confirmed';
            case 'preparing': return 'Preparing Your Order';
            case 'ready': return 'Ready';
            case 'out_for_delivery': return 'Out for Delivery';
            case 'delivered': return 'Delivered';
            case 'completed': return 'Completed';
            case 'served': return 'Served';
            default: return status;
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading order status...</p>
                </div>
            </div>
        );
    }

    if (!orderStatus) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <p className="text-gray-600">Order not found</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4">
            <div className="max-w-2xl mx-auto">
                <div className="bg-white rounded-lg shadow-lg p-6">
                    <h1 className="text-2xl font-bold text-gray-800 mb-6">
                        {orderStatus.type === 'dine-in' ? 'Dine-In Order' :
                            orderStatus.type === 'takeaway' ? 'Takeaway Order' : 'Track Delivery'}
                    </h1>

                    {/* Order Status */}
                    <div className="flex items-center space-x-4 mb-8">
                        {getStatusIcon(orderStatus.status)}
                        <div>
                            <h2 className="text-xl font-bold text-gray-800">{getStatusText(orderStatus.status)}</h2>
                            {orderStatus.estimatedTime && (
                                <p className="text-sm text-gray-600">ETA: {orderStatus.estimatedTime}</p>
                            )}
                            {orderStatus.type === 'dine-in' && orderStatus.tableId && (
                                <p className="text-sm font-medium text-orange-600 mt-1">Table: {orderStatus.tableId.number}</p>
                            )}
                        </div>
                    </div>

                    {/* Dine-In Specific Actions */}
                    {orderStatus.type === 'dine-in' && (
                        <div className="border-t pt-6 mb-6">
                            <h3 className="font-bold text-gray-700 mb-4">Table Service</h3>
                            <div className="grid grid-cols-1 gap-4">
                                <button
                                    onClick={() => handleRequestService('clean_table')}
                                    disabled={serviceRequested}
                                    className={`w-full py-3 rounded-lg font-bold shadow-sm flex items-center justify-center space-x-2 ${serviceRequested
                                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                        : 'bg-orange-100 text-orange-700 hover:bg-orange-200'
                                        }`}
                                >
                                    <span>{serviceRequested ? 'Service Requested' : 'Call for Service / Clean Table'}</span>
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Driver Details (Only for Delivery) */}
                    {orderStatus.type === 'delivery' && orderStatus.driver && (
                        <div className="border-t pt-6 mb-6">
                            <h3 className="font-bold text-gray-700 mb-4">Delivery Partner</h3>
                            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-5 border border-blue-100 shadow-sm">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-4">
                                        <div className="w-12 h-12 bg-blue-200 rounded-full flex items-center justify-center text-blue-700 font-bold text-xl">
                                            {orderStatus.driver.name.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="font-bold text-gray-800 text-lg">{orderStatus.driver.name}</p>
                                            <div className="flex items-center text-sm text-gray-600 space-x-2">
                                                <span>{orderStatus.driver.driverDetails?.vehicleType || 'Delivery Partner'}</span>
                                                {orderStatus.driver.driverDetails?.licenseNumber && (
                                                    <>
                                                        <span>•</span>
                                                        <span className="uppercase">{orderStatus.driver.driverDetails.licenseNumber}</span>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex space-x-2">
                                        <a
                                            href={`tel:${orderStatus.driver.phone}`}
                                            className="p-2 bg-green-500 text-white rounded-full hover:bg-green-600 transition-colors shadow-md"
                                            title="Call Driver"
                                        >
                                            <Phone className="w-5 h-5" />
                                        </a>
                                        {orderStatus.driver.driverDetails?.currentLocation && (
                                            <button className="p-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors shadow-md">
                                                <MapPin className="w-5 h-5" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* OTP for Verification (Only for Delivery) */}
                    {orderStatus.type === 'delivery' && (orderStatus.otp || (orderStatus as any).deliveryDetails?.otp) && orderStatus.status === 'out_for_delivery' && (
                        <div className="border-t pt-6">
                            <h3 className="font-bold text-gray-700 mb-4">Verification Code</h3>
                            <div className="bg-green-50 border-2 border-green-200 rounded-lg p-6 text-center">
                                <p className="text-sm text-gray-600 mb-2">Share this code with your delivery partner</p>
                                <p className="text-4xl font-bold text-green-600 tracking-widest">{orderStatus.otp || (orderStatus as any).deliveryDetails?.otp}</p>
                            </div>
                        </div>
                    )}

                    {/* Progress Timeline */}
                    <div className="border-t pt-6 mt-6">
                        <h3 className="font-bold text-gray-700 mb-4">Order Timeline</h3>
                        <div className="space-y-4">
                            {['pending', 'confirmed', 'preparing', 'ready', 'out_for_delivery', 'delivered'].map((step, index) => {
                                // Skip steps not relevant to mode
                                if (orderStatus.type !== 'delivery' && (step === 'out_for_delivery' || step === 'delivered')) return null;

                                const isCompleted = ['pending', 'confirmed', 'preparing', 'ready', 'served', 'out_for_delivery', 'delivered', 'completed'].indexOf(orderStatus.status) >= index;
                                const isCurrent = orderStatus.status === step;

                                return (
                                    <div key={step} className="flex items-center space-x-3">
                                        <div className={`w-4 h-4 rounded-full ${isCompleted ? 'bg-blue-600' : 'bg-gray-300'} ${isCurrent ? 'ring-4 ring-blue-200' : ''}`}></div>
                                        <p className={`text-sm ${isCompleted ? 'text-gray-800 font-medium' : 'text-gray-400'}`}>
                                            {getStatusText(step)}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TrackOrder;
