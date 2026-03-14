import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api/axios';
import { Calendar, Clock, Users, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const BookTable = () => {
    const { branchId } = useParams<{ branchId: string }>();
    const navigate = useNavigate();
    const { user, isAuthenticated } = useAuth();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        time: '19:00',
        partySize: 2,
        specialRequests: ''
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!isAuthenticated) {
            // In a real app, redirect to login with return URL
            alert('Please login to book a table.');
            return;
        }

        setLoading(true);
        try {
            // Combine date and time
            const startTime = new Date(`${formData.date}T${formData.time}`);

            // Default duration 2 hours
            const endTime = new Date(startTime.getTime() + 2 * 60 * 60 * 1000);

            await api.post('/reservations', {
                branchId,
                customerId: user?.id,
                partySize: formData.partySize,
                startTime: startTime.toISOString(),
                endTime: endTime.toISOString(),
                specialRequests: formData.specialRequests
            });

            alert('Reservation requested successfully!');
            navigate('/');
        } catch (error) {
            console.error('Booking failed:', error);
            alert('Failed to book table. Please try a different time.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 pb-20">
            <div className="bg-white shadow-sm sticky top-0 z-10">
                <div className="max-w-2xl mx-auto px-4 py-4 flex items-center">
                    <button onClick={() => navigate(-1)} className="text-gray-600 hover:text-gray-900 mr-4">
                        <ArrowLeft className="w-6 h-6" />
                    </button>
                    <h1 className="text-xl font-bold">Book a Table</h1>
                </div>
            </div>

            <div className="max-w-2xl mx-auto px-4 py-6">
                <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm p-6 space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                        <div className="relative">
                            <Calendar className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                            <input
                                type="date"
                                value={formData.date}
                                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                className="pl-10 w-full p-2 border border-gray-300 rounded focus:ring-orange-500 focus:border-orange-500"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Time</label>
                        <div className="relative">
                            <Clock className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                            <input
                                type="time"
                                value={formData.time}
                                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                                className="pl-10 w-full p-2 border border-gray-300 rounded focus:ring-orange-500 focus:border-orange-500"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Party Size</label>
                        <div className="relative">
                            <Users className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                            <input
                                type="number"
                                min="1"
                                max="20"
                                value={formData.partySize}
                                onChange={(e) => setFormData({ ...formData, partySize: Number(e.target.value) })}
                                className="pl-10 w-full p-2 border border-gray-300 rounded focus:ring-orange-500 focus:border-orange-500"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Special Requests</label>
                        <textarea
                            value={formData.specialRequests}
                            onChange={(e) => setFormData({ ...formData, specialRequests: e.target.value })}
                            className="w-full p-2 border border-gray-300 rounded focus:ring-orange-500 focus:border-orange-500"
                            rows={3}
                            placeholder="High chair, quiet corner, etc."
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-orange-500 text-white py-3 rounded-lg font-bold hover:bg-orange-600 transition-colors shadow-md disabled:bg-gray-400"
                    >
                        {loading ? 'Booking...' : 'Confirm Reservation'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default BookTable;
