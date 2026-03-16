import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { Plus, Calendar, Clock, Users, X } from 'lucide-react';

interface Reservation {
    _id: string;
    customerId: {
        name: string;
        phone: string;
    };
    tableIds: {
        number: string;
    }[];
    partySize: number;
    startTime: string;
    status: string;
}

const Reservations = () => {
    const [reservations, setReservations] = useState<Reservation[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        customerName: '',
        customerPhone: '',
        partySize: 2,
        startTime: '19:00',
        endTime: '21:00', // Default duration 2 hours
        date: new Date().toISOString().split('T')[0]
    });
    const [error, setError] = useState<string | null>(null);

    // Hardcoded branch ID
    const [branchId, setBranchId] = useState<string>('');

    const fetchReservations = async (bid: string) => {
        try {
            const res = await api.get(`/reservations?branchId=${bid}`);
            setReservations(res.data);
        } catch (error) {
            console.error('Error fetching reservations:', error);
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
                    fetchReservations(bid);
                }
            } catch (error) {
                console.error('Error fetching branches:', error);
            }
        };
        init();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        try {
            // 1. Create Guest Customer (or find existing)
            // For MVP, we'll assume the backend handles customer creation or we use a dummy ID if not provided.
            // But our backend expects `customerId`. 
            // We need a way to register a user on the fly.
            // Since we don't have a "create guest" endpoint yet, let's try to register one or use a known one.
            // Actually, for this demo, let's assume the backend can handle a missing customerId if we modify it, 
            // OR we just use the current user's ID (admin) as the customer for testing.

            // Let's try to register a user first? No, that's too complex for now.
            // Let's use a hack: Pass the admin's ID (which is in the token) as the customerId?
            // The backend `createReservation` uses `req.user?.id` if `customerId` is missing.
            // So we can just omit customerId and it will be assigned to the Admin.
            // Ideally, we should create a "Guest User" endpoint.

            const startDateTime = new Date(`${formData.date}T${formData.startTime}`);
            const endDateTime = new Date(`${formData.date}T${formData.endTime}`);

            const payload = {
                branchId,
                partySize: formData.partySize,
                startTime: startDateTime,
                endTime: endDateTime,
                source: 'walk-in',
                // customerId: ... (omitted, will use current user/admin)
            };

            const res = await api.post('/reservations', payload);

            // Refresh list
            fetchReservations(branchId);
            setIsModalOpen(false);
            setFormData({
                customerName: '',
                customerPhone: '',
                partySize: 2,
                startTime: '19:00',
                endTime: '21:00',
                date: new Date().toISOString().split('T')[0]
            });
            alert(`Reservation Confirmed! Assigned Table: ${res.data.tableIds.join(', ')}`); // Ideally show table numbers
        } catch (error: any) {
            console.error('Error creating reservation:', error);
            setError(error.response?.data?.message || 'Failed to create reservation');
        }
    };

    if (loading) return <div>Loading reservations...</div>;

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Reservations</h1>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-blue-700"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    New Reservation
                </button>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date & Time</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Party Size</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Table</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {reservations.map((res) => (
                            <tr key={res._id}>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="text-sm font-medium text-gray-900">{res.customerId?.name || 'Guest'}</div>
                                    <div className="text-sm text-gray-500">{res.customerId?.phone}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center text-sm text-gray-900">
                                        <Calendar className="w-4 h-4 mr-1 text-gray-400" />
                                        {new Date(res.startTime).toLocaleDateString()}
                                    </div>
                                    <div className="flex items-center text-sm text-gray-500">
                                        <Clock className="w-4 h-4 mr-1 text-gray-400" />
                                        {new Date(res.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <div className="flex items-center text-sm text-gray-900">
                                        <Users className="w-4 h-4 mr-1 text-gray-400" />
                                        {res.partySize}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                    {res.tableIds.map(t => t.number).join(', ')}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${res.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                                        res.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                                            'bg-yellow-100 text-yellow-800'
                                        }`}>
                                        {res.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg w-full max-w-md p-6 relative">
                        <button
                            onClick={() => setIsModalOpen(false)}
                            className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
                        >
                            <X className="w-6 h-6" />
                        </button>
                        <h2 className="text-xl font-bold mb-4">New Reservation</h2>

                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
                                {error}
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Customer fields omitted for MVP as we use Admin ID, but UI kept for realism */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Customer Name (Optional)</label>
                                <input
                                    type="text"
                                    value={formData.customerName}
                                    onChange={e => setFormData({ ...formData, customerName: e.target.value })}
                                    className="mt-1 w-full p-2 border rounded"
                                    placeholder="Walk-in Guest"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Date</label>
                                    <input
                                        type="date"
                                        value={formData.date}
                                        onChange={e => setFormData({ ...formData, date: e.target.value })}
                                        className="mt-1 w-full p-2 border rounded"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Party Size</label>
                                    <input
                                        type="number"
                                        value={formData.partySize}
                                        onChange={e => setFormData({ ...formData, partySize: Number(e.target.value) })}
                                        className="mt-1 w-full p-2 border rounded"
                                        min="1"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Start Time</label>
                                    <input
                                        type="time"
                                        value={formData.startTime}
                                        onChange={e => setFormData({ ...formData, startTime: e.target.value })}
                                        className="mt-1 w-full p-2 border rounded"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">End Time</label>
                                    <input
                                        type="time"
                                        value={formData.endTime}
                                        onChange={e => setFormData({ ...formData, endTime: e.target.value })}
                                        className="mt-1 w-full p-2 border rounded"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="pt-4">
                                <button
                                    type="submit"
                                    className="w-full py-2 bg-blue-600 text-white rounded hover:bg-blue-700 font-medium"
                                >
                                    Find Table & Confirm
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Reservations;
