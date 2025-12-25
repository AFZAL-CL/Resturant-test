import { useEffect, useState, useRef } from 'react';
import api from '../api/axios';
import { ChevronDown, ChevronUp, Truck, AlertCircle, Printer } from 'lucide-react';
import { useReactToPrint } from 'react-to-print';
import { Receipt } from '../components/Receipt';

interface OrderItem {
    menuItemId: {
        name: string;
    };
    name: string;
    quantity: number;
    price: number;
}

interface Order {
    _id: string;
    customerId: {
        name: string;
        phone: string;
    };
    tableId?: {
        number: string;
    };
    driverId?: {
        name: string;
        phone: string;
    };
    type: string;
    status: string;
    items: OrderItem[];
    total: number;
    subtotal?: number;
    tax?: number;
    createdAt: string;
    deliveryAddress?: string | { street: string; city: string; zip: string };
    guestInfo?: {
        name: string;
        phone: string;
    };
    rejectedDriverIds?: {
        name: string;
        phone: string;
    }[];
    serviceRequested?: boolean;
    serviceType?: string;
}

const Orders = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
    const [filterStatus] = useState<string>('all');
    const [branchId, setBranchId] = useState<string>('');
    const [errorModal, setErrorModal] = useState<string | null>(null);
    const [printOrder, setPrintOrder] = useState<Order | null>(null);
    const componentRef = useRef<HTMLDivElement>(null);

    const [drivers, setDrivers] = useState<{ _id: string; name: string; driverDetails?: { isAvailable: boolean } }[]>([]);
    const [assignDriverModal, setAssignDriverModal] = useState<string | null>(null); // Order ID to assign
    const [selectedDriver, setSelectedDriver] = useState<string>('');

    const handlePrint = useReactToPrint({
        contentRef: componentRef,
    });

    useEffect(() => {
        if (printOrder) {
            handlePrint();
        }
    }, [printOrder]);

    const fetchOrders = async (bid: string) => {
        try {
            const res = await api.get(`/orders?branchId=${bid}`);
            setOrders(res.data);
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const init = async () => {
            try {
                const branchRes = await api.get('/branches');
                if (branchRes.data.length > 0) {
                    const bid = branchRes.data[0]._id;
                    setBranchId(bid);
                    fetchOrders(bid);
                }
            } catch (error) {
                console.error('Error fetching branches:', error);
            }
        };
        init();

        const interval = setInterval(() => {
            if (branchId) fetchOrders(branchId);
        }, 5000); // Poll every 5 seconds for faster updates

        return () => clearInterval(interval);
    }, [branchId]);

    useEffect(() => {
        const fetchDrivers = async () => {
            try {
                const res = await api.get('/users?role=driver');
                setDrivers(res.data);
            } catch (error) {
                console.error('Error fetching drivers:', error);
            }
        };
        if (assignDriverModal) {
            fetchDrivers();
        }
    }, [assignDriverModal]);

    const updateStatus = async (orderId: string, newStatus: string) => {
        try {
            await api.put(`/orders/${orderId}/status`, { status: newStatus });
            // Optimistic update or wait for poll? Let's re-fetch to be safe with driver assignment
            if (branchId) fetchOrders(branchId);
        } catch (error: any) {
            console.error('Error updating status:', error);
            if (error.response && error.response.status === 409) {
                setErrorModal(error.response.data.message || 'No drivers available.');
            } else {
                alert('Failed to update status');
            }
        }
    };

    const handleAssignDriver = async () => {
        if (!assignDriverModal || !selectedDriver) return;
        try {
            await api.put(`/orders/${assignDriverModal}/assign-driver`, { driverId: selectedDriver });
            setAssignDriverModal(null);
            setSelectedDriver('');
            if (branchId) fetchOrders(branchId);
        } catch (error) {
            console.error('Error assigning driver:', error);
            alert('Failed to assign driver');
        }
    };

    const handleDeleteOrder = async (orderId: string) => {
        if (!window.confirm('Are you sure you want to PERMANENTLY DELETE this order? This action cannot be undone.')) return;
        try {
            await api.delete(`/orders/${orderId}`);
            if (branchId) fetchOrders(branchId);
        } catch (error) {
            console.error('Error deleting order:', error);
            alert('Failed to delete order');
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'pending': return 'bg-yellow-100 text-yellow-800';
            case 'preparing': return 'bg-blue-100 text-blue-800';
            case 'ready': return 'bg-purple-100 text-purple-800';
            case 'picked_up': return 'bg-indigo-100 text-indigo-800';
            case 'out_for_delivery': return 'bg-orange-100 text-orange-800';
            case 'completed': return 'bg-green-100 text-green-800';
            case 'delivered': return 'bg-green-100 text-green-800';
            case 'cancelled': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const filteredOrders = filterStatus === 'all'
        ? orders
        : orders.filter(o => o.status === filterStatus);

    if (loading) return <div>Loading orders...</div>;

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Orders</h1>
                <div className="flex space-x-2">
                    {/* Filter buttons could go here */}
                </div>
            </div>

            <div className="space-y-4">
                {filteredOrders.map((order) => (
                    <div key={order._id} className={`bg-white rounded-lg shadow overflow-hidden ${order.serviceRequested ? 'border-2 border-red-500' : ''}`}>
                        <div
                            className="p-4 flex items-center justify-between cursor-pointer hover:bg-gray-50"
                            onClick={() => setExpandedOrderId(expandedOrderId === order._id ? null : order._id)}
                        >
                            <div className="flex items-center space-x-4">
                                <div className={`px-3 py-1 rounded-full text-sm font-medium capitalize ${getStatusColor(order.status)}`}>
                                    {order.status.replace(/_/g, ' ')}
                                </div>
                                <div>
                                    <div className="font-bold">#{order._id.slice(-6)}</div>
                                    <div className="text-sm text-gray-500">
                                        {new Date(order.createdAt).toLocaleTimeString()} • {order.type}
                                    </div>
                                    {/* SLA Badges */}
                                    {(order.status === 'preparing' && (new Date().getTime() - new Date(order.createdAt).getTime()) > 15 * 60 * 1000) && (
                                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800 mt-1">
                                            <AlertCircle className="w-3 h-3 mr-1" />
                                            Prep Delayed
                                        </span>
                                    )}
                                    {(order.status === 'out_for_delivery' && (new Date().getTime() - new Date(order.createdAt).getTime()) > 45 * 60 * 1000) && (
                                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800 mt-1">
                                            <AlertCircle className="w-3 h-3 mr-1" />
                                            Delivery Delayed
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div className="flex items-center space-x-6">
                                {order.serviceRequested && (
                                    <div className="flex items-center text-red-600 font-bold animate-pulse">
                                        <AlertCircle className="w-5 h-5 mr-1" />
                                        {order.serviceType === 'clean_table' ? 'Clean Table' : 'Service Req'}
                                    </div>
                                )}
                                {order.driverId && (
                                    <div className="flex items-center text-sm text-orange-600 font-medium">
                                        <Truck className="w-4 h-4 mr-1" />
                                        {order.driverId.name}
                                    </div>
                                )}
                                <div className="text-right">
                                    <div className="font-bold">₹{order.total}</div>
                                    <div className="text-sm text-gray-500">{order.items.length} items</div>
                                </div>
                                {expandedOrderId === order._id ? <ChevronUp className="w-5 h-5 text-gray-400" /> : <ChevronDown className="w-5 h-5 text-gray-400" />}
                            </div>
                        </div>

                        {expandedOrderId === order._id && (
                            <div className="p-4 border-t bg-gray-50">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                                    <div>
                                        <h4 className="font-bold mb-2 text-sm text-gray-700">Customer Details</h4>
                                        <p>{order.customerId?.name || order.guestInfo?.name || 'Guest'}</p>
                                        <p className="text-sm text-gray-500">{order.customerId?.phone || order.guestInfo?.phone}</p>
                                        {order.type === 'delivery' && order.deliveryAddress && (
                                            <p className="text-sm text-gray-500 mt-1">
                                                {typeof order.deliveryAddress === 'string'
                                                    ? order.deliveryAddress
                                                    : (order.deliveryAddress as any).street}
                                            </p>
                                        )}
                                        {order.type === 'dine-in' && (
                                            <p className="text-sm text-gray-500 mt-1">Table: {order.tableId?.number || 'N/A'}</p>
                                        )}
                                        {order.rejectedDriverIds && order.rejectedDriverIds.length > 0 && (
                                            <div className="mt-2 p-2 bg-red-50 border border-red-100 rounded">
                                                <p className="text-xs font-bold text-red-800">Rejected By:</p>
                                                <ul className="list-disc list-inside text-xs text-red-700">
                                                    {order.rejectedDriverIds.map((d, i) => (
                                                        <li key={i}>{d.name}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <h4 className="font-bold mb-2 text-sm text-gray-700">Order Items</h4>
                                        <ul className="space-y-1">
                                            {order.items.map((item, idx) => (
                                                <li key={idx} className="flex justify-between text-sm">
                                                    <span>{item.quantity}x {item.name}</span>
                                                    <span>₹{item.price * item.quantity}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                </div>

                                <div className="flex justify-between items-center pt-4 border-t">
                                    {/* Print Button */}
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setPrintOrder(order);
                                        }}
                                        className="flex items-center text-gray-600 hover:text-gray-900"
                                    >
                                        <Printer className="w-5 h-5 mr-1" />
                                        Print Receipt
                                    </button>

                                    {/* Master Cancel Button */}
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            handleDeleteOrder(order._id);
                                        }}
                                        className="flex items-center text-red-600 hover:text-red-900 ml-4"
                                    >
                                        <AlertCircle className="w-5 h-5 mr-1" />
                                        Master Cancel
                                    </button>

                                    <div className="flex space-x-3">
                                        {/* Change Driver Button */}
                                        {order.type === 'delivery' && (order.status === 'ready' || order.status === 'picked_up' || order.status === 'out_for_delivery') && (
                                            <button
                                                onClick={(e) => { e.stopPropagation(); setAssignDriverModal(order._id); }}
                                                className="px-4 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-50"
                                            >
                                                Change Driver
                                            </button>
                                        )}

                                        {order.status === 'pending' && (
                                            <>
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); updateStatus(order._id, 'cancelled'); }}
                                                    className="px-4 py-2 border border-red-300 text-red-700 rounded hover:bg-red-50"
                                                >
                                                    Reject
                                                </button>
                                                <button
                                                    onClick={(e) => { e.stopPropagation(); updateStatus(order._id, 'confirmed'); }}
                                                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                                                >
                                                    Confirm
                                                </button>
                                            </>
                                        )}
                                        {order.status === 'confirmed' && (
                                            <button
                                                onClick={(e) => { e.stopPropagation(); updateStatus(order._id, 'preparing'); }}
                                                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                                            >
                                                Start Preparing
                                            </button>
                                        )}
                                        {order.status === 'preparing' && (
                                            <button
                                                onClick={(e) => { e.stopPropagation(); updateStatus(order._id, 'ready'); }}
                                                className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
                                            >
                                                Mark Ready
                                            </button>
                                        )}
                                        {order.status === 'ready' && (
                                            <>
                                                {order.type === 'delivery' ? (
                                                    <div className="text-sm text-gray-500 italic flex items-center">
                                                        <Truck className="w-4 h-4 mr-1" />
                                                        Waiting for Pickup
                                                    </div>
                                                ) : order.type === 'takeaway' ? (
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); updateStatus(order._id, 'completed'); }}
                                                        className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                                                    >
                                                        Picked Up
                                                    </button>
                                                ) : (
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); updateStatus(order._id, 'served'); }}
                                                        className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                                                    >
                                                        Served
                                                    </button>
                                                )}
                                            </>
                                        )}
                                        {order.status === 'picked_up' && (
                                            <div className="text-sm text-gray-500 italic flex items-center">
                                                <Truck className="w-4 h-4 mr-1" />
                                                Picked Up - Waiting for Delivery
                                            </div>
                                        )}
                                        {order.status === 'out_for_delivery' && (
                                            <div className="text-sm text-gray-500 italic flex items-center">
                                                <AlertCircle className="w-4 h-4 mr-1" />
                                                Wait for Driver OTP
                                            </div>
                                        )}
                                        {order.status === 'delivered' && (
                                            <button
                                                onClick={(e) => { e.stopPropagation(); updateStatus(order._id, 'completed'); }}
                                                className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
                                            >
                                                Close Order
                                            </button>
                                        )}
                                        {order.status === 'served' && (
                                            <button
                                                onClick={(e) => { e.stopPropagation(); updateStatus(order._id, 'completed'); }}
                                                className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
                                            >
                                                Close & Free Table
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                ))}

                {/* Error Modal for No Drivers */}
                {errorModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-lg p-6 max-w-sm w-full text-center">
                            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                                <AlertCircle className="h-6 w-6 text-red-600" />
                            </div>
                            <h3 className="text-lg font-medium text-gray-900 mb-2">Driver Assignment Failed</h3>
                            <p className="text-sm text-gray-500 mb-6">{errorModal}</p>
                            <button
                                onClick={() => setErrorModal(null)}
                                className="w-full bg-gray-800 text-white py-2 rounded hover:bg-gray-900"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                )}

                {/* Assign Driver Modal */}
                {assignDriverModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                        <div className="bg-white rounded-lg p-6 max-w-sm w-full">
                            <h3 className="text-lg font-medium text-gray-900 mb-4">Assign Driver</h3>
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 mb-2">Select Driver</label>
                                <select
                                    className="w-full border border-gray-300 rounded-md p-2"
                                    value={selectedDriver}
                                    onChange={(e) => setSelectedDriver(e.target.value)}
                                >
                                    <option value="">Select a driver...</option>
                                    {drivers.map(d => (
                                        <option key={d._id} value={d._id} disabled={!d.driverDetails?.isAvailable}>
                                            {d.name} {!d.driverDetails?.isAvailable ? '(Busy)' : ''}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex space-x-3">
                                <button
                                    onClick={() => setAssignDriverModal(null)}
                                    className="flex-1 bg-gray-200 text-gray-800 py-2 rounded hover:bg-gray-300"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleAssignDriver}
                                    disabled={!selectedDriver}
                                    className="flex-1 bg-blue-600 text-white py-2 rounded hover:bg-blue-700 disabled:opacity-50"
                                >
                                    Assign
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Hidden Receipt Component for Printing */}
                <div style={{ display: 'none' }}>
                    {printOrder && <Receipt ref={componentRef} order={printOrder} />}
                </div>
            </div>
        </div>
    );
};

export default Orders;
