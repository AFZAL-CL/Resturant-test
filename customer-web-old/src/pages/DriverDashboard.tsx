import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { MapPin, CheckCircle, Navigation, RefreshCw, Phone, Power } from 'lucide-react';

interface Job {
    _id: string;
    branchId: {
        name: string;
        address: string;
    };
    customerId: {
        name: string;
        phone: string;
    };
    deliveryAddress: {
        street: string;
        city: string;
    };
    total: number;
    deliveryFee: number;
    status: string;
    items: any[];
}

const DriverDashboard = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<'orders' | 'earnings'>('orders');
    const [jobs, setJobs] = useState<Job[]>([]);
    const [otp, setOtp] = useState('');
    const [loading, setLoading] = useState(false);
    const [isAvailable, setIsAvailable] = useState(user?.driverDetails?.isAvailable || false);
    const [earnings, setEarnings] = useState({ totalEarnings: 0, todayEarnings: 0, completedDeliveries: 0 });

    useEffect(() => {
        if (activeTab === 'orders') {
            fetchDriverOrders();
        } else {
            fetchEarnings();
        }
    }, [activeTab]);

    const fetchDriverOrders = async () => {
        setLoading(true);
        try {
            const res = await api.get('/driver/orders');
            setJobs(res.data);
        } catch (error) {
            console.error('Error fetching jobs:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchEarnings = async () => {
        try {
            const res = await api.get('/driver/earnings');
            setEarnings(res.data);
        } catch (error) {
            console.error('Error fetching earnings:', error);
        }
    };

    const toggleAvailability = async () => {
        try {
            const newState = !isAvailable;
            await api.put('/driver/status', { available: newState });
            setIsAvailable(newState);
        } catch (error) {
            console.error('Error updating status:', error);
        }
    };

    const verifyOtp = async (orderId: string) => {
        try {
            await api.post(`/driver/orders/${orderId}/verify-otp`, { otp });
            alert('Delivery Verified & Completed!');
            setOtp('');
            fetchDriverOrders(); // Refresh list
        } catch (error: any) {
            alert(error.response?.data?.message || 'Invalid OTP');
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 pb-20">
            {/* Header */}
            <div className="bg-orange-600 text-white p-4 sticky top-0 z-10 shadow-md">
                <div className="flex justify-between items-center">
                    <div>
                        <h1 className="text-xl font-bold">Driver App</h1>
                        <p className="text-xs opacity-80">Welcome, {user?.name}</p>
                    </div>
                    <button
                        onClick={toggleAvailability}
                        className={`flex items-center px-3 py-1 rounded-full text-xs font-bold ${isAvailable ? 'bg-green-500' : 'bg-red-500'}`}
                    >
                        <Power className="w-3 h-3 mr-1" />
                        {isAvailable ? 'ONLINE' : 'OFFLINE'}
                    </button>
                </div>
                <div className="flex mt-4 space-x-2">
                    <button
                        onClick={() => setActiveTab('orders')}
                        className={`flex-1 py-2 rounded font-bold transition-colors ${activeTab === 'orders' ? 'bg-white text-orange-600' : 'bg-orange-700 text-white'}`}
                    >
                        Active Orders
                    </button>
                    <button
                        onClick={() => setActiveTab('earnings')}
                        className={`flex-1 py-2 rounded font-bold transition-colors ${activeTab === 'earnings' ? 'bg-white text-orange-600' : 'bg-orange-700 text-white'}`}
                    >
                        Earnings
                    </button>
                </div>
            </div>

            <div className="p-4">
                {loading && <div className="text-center py-4 text-gray-500">Loading...</div>}

                {activeTab === 'orders' && (
                    <div className="space-y-4">
                        <div className="flex justify-between items-center mb-2">
                            <h2 className="font-bold text-gray-700">Assigned Deliveries</h2>
                            <button onClick={fetchDriverOrders}><RefreshCw className="w-5 h-5 text-gray-500" /></button>
                        </div>

                        {jobs.length === 0 ? (
                            <div className="text-center py-12 text-gray-400">
                                <CheckCircle className="w-16 h-16 mx-auto mb-4 opacity-20" />
                                <p>No active orders assigned.</p>
                                <p className="text-sm mt-2">Wait for new assignments.</p>
                            </div>
                        ) : (
                            jobs.map(job => (
                                <div key={job._id} className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-100">
                                    <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                                        <span className="font-bold text-gray-700">#{job._id.slice(-6)}</span>
                                        <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${job.status === 'out_for_delivery' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                            {job.status.replace(/_/g, ' ')}
                                        </span>
                                    </div>

                                    <div className="p-4 space-y-4">
                                        {/* Customer Info */}
                                        <div className="flex items-start">
                                            <div className="bg-orange-100 p-2 rounded-full mr-3">
                                                <MapPin className="w-5 h-5 text-orange-600" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-gray-800">{job.customerId?.name || 'Guest'}</h3>
                                                <p className="text-sm text-gray-600">{job.deliveryAddress?.street}, {job.deliveryAddress?.city}</p>
                                                <div className="flex space-x-3 mt-2">
                                                    <a href={`tel:${job.customerId?.phone}`} className="flex items-center text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">
                                                        <Phone className="w-3 h-3 mr-1" /> Call
                                                    </a>
                                                    <a
                                                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(job.deliveryAddress?.street + ', ' + job.deliveryAddress?.city)}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="flex items-center text-xs font-bold text-green-600 bg-green-50 px-2 py-1 rounded"
                                                    >
                                                        <Navigation className="w-3 h-3 mr-1" /> Map
                                                    </a>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Payment Info */}
                                        <div className="flex justify-between items-center bg-gray-50 p-3 rounded-lg">
                                            <div className="text-sm text-gray-500">Collect Cash</div>
                                            <div className="font-bold text-gray-800 text-lg">₹{job.total}</div>
                                        </div>

                                        {/* OTP Verification */}
                                        {job.status === 'out_for_delivery' && (
                                            <div className="mt-4 pt-4 border-t border-gray-100">
                                                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Complete Delivery (Ask for OTP)</label>
                                                <div className="flex space-x-2">
                                                    <input
                                                        type="text"
                                                        value={otp}
                                                        onChange={(e) => setOtp(e.target.value)}
                                                        placeholder="4-digit OTP"
                                                        className="flex-1 border-2 border-gray-200 p-2 rounded-lg text-center text-xl tracking-widest focus:border-orange-500 outline-none font-mono"
                                                        maxLength={4}
                                                    />
                                                    <button
                                                        onClick={() => verifyOtp(job._id)}
                                                        className="bg-green-600 text-white px-6 rounded-lg font-bold hover:bg-green-700 shadow-lg shadow-green-200"
                                                    >
                                                        Verify
                                                    </button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {activeTab === 'earnings' && (
                    <div className="space-y-4">
                        <div className="bg-white p-6 rounded-xl shadow-md text-center">
                            <p className="text-gray-500 text-sm uppercase font-bold tracking-wider">Total Earnings</p>
                            <h2 className="text-4xl font-bold text-green-600 mt-2">₹{earnings.totalEarnings}</h2>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-white p-4 rounded-xl shadow-md">
                                <p className="text-gray-500 text-xs uppercase font-bold">Today</p>
                                <p className="text-2xl font-bold text-gray-800 mt-1">₹{earnings.todayEarnings}</p>
                            </div>
                            <div className="bg-white p-4 rounded-xl shadow-md">
                                <p className="text-gray-500 text-xs uppercase font-bold">Deliveries</p>
                                <p className="text-2xl font-bold text-gray-800 mt-1">{earnings.completedDeliveries}</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DriverDashboard;
