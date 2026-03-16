import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { ArrowLeft, CreditCard, Banknote, MapPin } from 'lucide-react';
import FloorMap from '../components/FloorMap';
import LocationPicker from '../components/LocationPicker';

interface Table {
    _id: string;
    number: string;
    capacity: number;
    shape: 'rectangle' | 'round';
    status: 'available' | 'occupied' | 'reserved' | 'dirty' | 'blocked';
    coordinates: { x: number; y: number };
    rotation?: number;
}

const Checkout = () => {
    const { cart, cartTotal, clearCart } = useCart();
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();
    const [loading, setLoading] = useState(false);
    const [orderType, setOrderType] = useState<'delivery' | 'takeaway' | 'dine-in'>('delivery');
    const [address, setAddress] = useState('');
    const [houseNumber, setHouseNumber] = useState('');
    const [landmark, setLandmark] = useState('');
    const [coordinates, setCoordinates] = useState<{ lat: number; lng: number } | null>(null);
    const [tableNumber, setTableNumber] = useState('');
    const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card'>('cash');

    // Guest fields
    const [guestName, setGuestName] = useState('');
    const [guestPhone, setGuestPhone] = useState('');

    // Floor Map State
    const [showFloorMap, setShowFloorMap] = useState(false);
    const [tables, setTables] = useState<Table[]>([]);
    const [selectedTable, setSelectedTable] = useState<Table | null>(null);
    const [branchId, setBranchId] = useState<string | null>(null);

    // Generate a unique session ID for locking
    const [sessionId] = useState(() => {
        let sid = localStorage.getItem('guestSessionId');
        if (!sid) {
            sid = Math.random().toString(36).substring(2) + Date.now().toString(36);
            localStorage.setItem('guestSessionId', sid);
        }
        return sid;
    });

    // Lock table function
    const lockTable = async (tableId: string) => {
        try {
            await api.post(`/tables/${tableId}/lock`, { lockedBy: sessionId, durationInMinutes: 10 });
            return true;
        } catch (error: any) {
            console.error('Failed to lock table:', error);
            if (error.response?.status === 409) {
                alert('This table is currently locked by another customer. Please select another table or wait.');
                return false;
            }
            return false;
        }
    };

    // Unlock table function
    const unlockTable = async (tableId: string) => {
        try {
            await api.post(`/tables/${tableId}/unlock`, { lockedBy: sessionId });
        } catch (error) {
            console.error('Failed to unlock table:', error);
        }
    };

    // Initial setup from QR scan
    useEffect(() => {
        const scannedTableId = localStorage.getItem('activeTableId');
        const scannedTableNumber = localStorage.getItem('activeTableNumber');
        const scannedBranchId = localStorage.getItem('activeBranchId');

        if (scannedTableId && scannedTableNumber) {
            setOrderType('dine-in');
            setTableNumber(scannedTableNumber);
            if (scannedBranchId) setBranchId(scannedBranchId);

            // Attempt to lock
            lockTable(scannedTableId).then(success => {
                if (!success) {
                    // If failed to lock, maybe clear selection?
                    // For now, just alert (handled in lockTable)
                }
            });
        }
    }, []);

    // Fetch data based on order type
    useEffect(() => {
        const fetchBranchAndTables = async () => {
            try {
                let targetBranchId = branchId;

                // If we don't have a branch ID yet (e.g. not from QR), fetch it
                if (!targetBranchId) {
                    const branchRes = await api.get('/branches');
                    targetBranchId = branchRes.data[0]?._id;
                    setBranchId(targetBranchId);
                }

                if (targetBranchId && orderType === 'dine-in') {
                    const mapRes = await api.get(`/tables/branch/${targetBranchId}/floormap`);
                    setTables(mapRes.data);

                    // If we have a scanned table ID, try to select it in the map
                    const scannedTableId = localStorage.getItem('activeTableId');
                    if (scannedTableId) {
                        const foundTable = mapRes.data.find((t: Table) => t._id === scannedTableId);
                        if (foundTable) {
                            setSelectedTable(foundTable);
                        }
                    }
                }
            } catch (error) {
                console.error('Error fetching data:', error);
            }
        };

        fetchBranchAndTables();
    }, [orderType, branchId]);

    // Unlock on unmount if we have a selected table
    useEffect(() => {
        return () => {
            if (selectedTable) {
                unlockTable(selectedTable._id);
            } else {
                const scannedTableId = localStorage.getItem('activeTableId');
                if (scannedTableId) unlockTable(scannedTableId);
            }
        };
    }, [selectedTable]);

    const handleTableClick = async (table: Table) => {
        if (table.status === 'available') {
            // Unlock previous if exists
            if (selectedTable) {
                await unlockTable(selectedTable._id);
            } else {
                const scannedTableId = localStorage.getItem('activeTableId');
                if (scannedTableId && scannedTableId !== table._id) await unlockTable(scannedTableId);
            }

            // Lock new table
            const success = await lockTable(table._id);
            if (success) {
                setSelectedTable(table);
                setTableNumber(table.number);
                setShowFloorMap(false); // Close map after selection
            }
        } else {
            alert(`Table ${table.number} is currently ${table.status}. Please select an available table.`);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (!branchId) throw new Error('No branch found');

            const subtotal = cartTotal;
            const tax = subtotal * 0.05;
            const deliveryFee = orderType === 'delivery' ? 50 : 0;
            const total = subtotal + tax + deliveryFee;

            // Mock Payment Processing
            if (paymentMethod === 'card') {
                await new Promise(resolve => setTimeout(resolve, 1500));
            }

            const fullAddress = `${houseNumber ? houseNumber + ', ' : ''}${address}${landmark ? ', Near ' + landmark : ''}`;

            const orderData = {
                branchId,
                items: cart.map(item => ({
                    menuItemId: item._id,
                    name: item.name,
                    quantity: item.quantity,
                    price: item.price,
                    totalPrice: item.price * item.quantity
                })),
                type: orderType,
                subtotal,
                tax,
                deliveryFee,
                total,
                paymentMethod,
                deliveryAddress: orderType === 'delivery' ? {
                    street: fullAddress,
                    city: 'Unknown',
                    zip: '00000',
                    coordinates: coordinates ? [coordinates.lat, coordinates.lng] : undefined
                } : undefined,
                tableId: orderType === 'dine-in' ? (selectedTable?._id || tableNumber) : undefined, // Use ID if selected from map, else number (fallback)
                status: 'pending',
                paymentStatus: paymentMethod === 'card' ? 'paid' : 'pending',
                guestInfo: !isAuthenticated ? {
                    name: guestName,
                    phone: guestPhone
                } : undefined
            };

            const res = await api.post('/orders', orderData);

            localStorage.setItem('activeOrderId', res.data._id);
            clearCart();
            navigate(`/order-success/${res.data._id}`);
        } catch (error) {
            console.error('Order failed:', error);
            alert('Failed to place order. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (cart.length === 0) return <div className="p-8 text-center">Cart is empty</div>;

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            <div className="bg-white shadow-sm sticky top-0 z-10">
                <div className="max-w-2xl mx-auto px-4 py-4 flex items-center">
                    <button onClick={() => navigate(-1)} className="text-gray-600 hover:text-gray-900 mr-4">
                        <ArrowLeft className="w-6 h-6" />
                    </button>
                    <h1 className="text-xl font-bold">Checkout</h1>
                </div>
            </div>

            <div className="max-w-2xl mx-auto px-4 py-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Guest Info */}
                    {!isAuthenticated && (
                        <div className="bg-white rounded-lg shadow-sm p-4">
                            <h2 className="font-bold mb-4">Contact Details</h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                                    <input
                                        type="text"
                                        value={guestName}
                                        onChange={(e) => setGuestName(e.target.value)}
                                        className="w-full p-2 border rounded-lg"
                                        required
                                        placeholder="Your Name"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                                    <input
                                        type="tel"
                                        value={guestPhone}
                                        onChange={(e) => setGuestPhone(e.target.value)}
                                        className="w-full p-2 border rounded-lg"
                                        required
                                        placeholder="Your Phone Number"
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Order Type */}
                    <div className="bg-white rounded-lg shadow-sm p-4">
                        <h2 className="font-bold mb-4">Order Type</h2>
                        <div className="flex space-x-4">
                            {['delivery', 'takeaway', 'dine-in'].map((type) => (
                                <button
                                    key={type}
                                    type="button"
                                    onClick={() => setOrderType(type as any)}
                                    className={`flex-1 py-2 rounded-lg border capitalize ${orderType === type
                                        ? 'bg-orange-50 border-orange-500 text-orange-700'
                                        : 'border-gray-200 text-gray-600'
                                        }`}
                                >
                                    {type}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Details based on Order Type */}
                    <div className="bg-white rounded-lg shadow-sm p-4">
                        <h2 className="font-bold mb-4">Details</h2>
                        {orderType === 'delivery' && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">House / Flat No.</label>
                                <input
                                    type="text"
                                    value={houseNumber}
                                    onChange={(e) => setHouseNumber(e.target.value)}
                                    className="w-full p-2 border rounded-lg mb-4"
                                    placeholder="e.g. Flat 101, Building A"
                                />

                                <label className="block text-sm font-medium text-gray-700 mb-1">Street / Area Address</label>
                                <textarea
                                    value={address}
                                    onChange={(e) => setAddress(e.target.value)}
                                    className="w-full p-2 border rounded-lg mb-4"
                                    rows={2}
                                    required
                                    placeholder="Enter street, area, sector..."
                                />

                                <label className="block text-sm font-medium text-gray-700 mb-1">Landmark (Optional)</label>
                                <input
                                    type="text"
                                    value={landmark}
                                    onChange={(e) => setLandmark(e.target.value)}
                                    className="w-full p-2 border rounded-lg mb-4"
                                    placeholder="e.g. Near City Mall"
                                />

                                <label className="block text-sm font-medium text-gray-700 mb-1">Pin Location (Optional but Recommended)</label>
                                <LocationPicker onLocationSelect={(lat, lng) => setCoordinates({ lat, lng })} />
                            </div>
                        )}
                        {orderType === 'dine-in' && (
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Table Selection</label>
                                <div className="flex items-center space-x-4">
                                    <input
                                        type="text"
                                        value={tableNumber ? `Table ${tableNumber}` : ''}
                                        readOnly
                                        className="flex-1 p-2 border rounded-lg bg-gray-50"
                                        placeholder="Select a table"
                                        required
                                        onClick={() => setShowFloorMap(true)}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowFloorMap(true)}
                                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                                    >
                                        Select Table
                                    </button>
                                </div>
                                {selectedTable && (
                                    <p className="text-sm text-green-600 mt-2">
                                        Selected: Table {selectedTable.number} ({selectedTable.capacity} Seats)
                                    </p>
                                )}
                            </div>
                        )}
                        {orderType === 'takeaway' && (
                            <p className="text-gray-500">You will pick up your order from the restaurant.</p>
                        )}
                    </div>

                    {/* Payment Method */}
                    <div className="bg-white rounded-lg shadow-sm p-4">
                        <h2 className="font-bold mb-4">Payment Method</h2>
                        <div className="space-y-3">
                            <label className={`flex items-center p-3 border rounded-lg cursor-pointer ${paymentMethod === 'cash' ? 'border-orange-500 bg-orange-50' : ''}`}>
                                <input
                                    type="radio"
                                    name="payment"
                                    value="cash"
                                    checked={paymentMethod === 'cash'}
                                    onChange={() => setPaymentMethod('cash')}
                                    className="mr-3"
                                />
                                <Banknote className="w-5 h-5 mr-3 text-gray-600" />
                                <span>Cash on Delivery / Pay at Counter</span>
                            </label>
                            <label className={`flex items-center p-3 border rounded-lg cursor-pointer ${paymentMethod === 'card' ? 'border-orange-500 bg-orange-50' : ''}`}>
                                <input
                                    type="radio"
                                    name="payment"
                                    value="card"
                                    checked={paymentMethod === 'card'}
                                    onChange={() => setPaymentMethod('card')}
                                    className="mr-3"
                                />
                                <CreditCard className="w-5 h-5 mr-3 text-gray-600" />
                                <span>Credit/Debit Card (Mock)</span>
                            </label>
                        </div>
                    </div>

                    {/* Order Summary */}
                    <div className="bg-white rounded-lg shadow-sm p-4">
                        <h2 className="font-bold mb-4">Order Summary</h2>
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                                <span>Subtotal</span>
                                <span>₹{cartTotal}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Tax (5%)</span>
                                <span>₹{(cartTotal * 0.05).toFixed(2)}</span>
                            </div>
                            {orderType === 'delivery' && (
                                <div className="flex justify-between">
                                    <span>Delivery Fee</span>
                                    <span>₹50</span>
                                </div>
                            )}
                            <div className="border-t pt-2 flex justify-between font-bold text-lg mt-2">
                                <span>Total</span>
                                <span>₹{(cartTotal * 1.05 + (orderType === 'delivery' ? 50 : 0)).toFixed(2)}</span>
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-orange-500 text-white py-3 rounded-lg font-bold hover:bg-orange-600 transition-colors shadow-md disabled:bg-gray-400"
                    >
                        {loading ? 'Placing Order...' : 'Place Order'}
                    </button>
                </form>
            </div>

            {/* Floor Map Modal */}
            {showFloorMap && (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
                        <div className="p-4 border-b flex justify-between items-center sticky top-0 bg-white z-10">
                            <h2 className="text-xl font-bold">Select a Table</h2>
                            <button
                                onClick={() => setShowFloorMap(false)}
                                className="text-gray-500 hover:text-gray-700 text-2xl"
                            >
                                &times;
                            </button>
                        </div>
                        <div className="p-4">
                            <FloorMap
                                tables={tables}
                                onTableClick={handleTableClick}
                                selectedTableId={selectedTable?._id}
                            />
                            <div className="mt-4 flex justify-center gap-4 text-sm">
                                <div className="flex items-center"><div className="w-4 h-4 bg-green-100 border border-green-500 mr-2 rounded"></div> Available</div>
                                <div className="flex items-center"><div className="w-4 h-4 bg-red-100 border border-red-500 mr-2 rounded"></div> Occupied</div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Checkout;
