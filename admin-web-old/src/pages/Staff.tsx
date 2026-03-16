import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { Plus, Edit, Trash2, X, User, Truck, ChefHat, Shield, CheckCircle, XCircle } from 'lucide-react';

interface Staff {
    _id: string;
    name: string;
    email: string;
    role: string;
    phone: string;
    driverDetails?: {
        vehicleType: string;
        licenseNumber: string;
        isAvailable: boolean;
        earnings: number;
    };
}

const Staff = () => {
    const [staff, setStaff] = useState<Staff[]>([]);
    const [filteredStaff, setFilteredStaff] = useState<Staff[]>([]);
    const [activeTab, setActiveTab] = useState('all');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingStaff, setEditingStaff] = useState<Staff | null>(null);

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'staff',
        phone: '',
        vehicleType: '',
        licenseNumber: ''
    });

    const [driverPerformance, setDriverPerformance] = useState<any[]>([]);

    useEffect(() => {
        fetchStaff();
    }, []);

    useEffect(() => {
        if (activeTab === 'all') {
            setFilteredStaff(staff);
        } else if (activeTab === 'performance') {
            // Fetch performance data
            const fetchPerformance = async () => {
                try {
                    const res = await api.get('/analytics/drivers');
                    setDriverPerformance(res.data);
                } catch (error) {
                    console.error('Error fetching driver performance:', error);
                }
            };
            fetchPerformance();
        } else {
            setFilteredStaff(staff.filter(s => s.role === activeTab));
        }
    }, [activeTab, staff]);

    const fetchStaff = async () => {
        try {
            const res = await api.get('/users');
            // Filter out customers
            const staffMembers = res.data.filter((u: any) => u.role !== 'customer');
            setStaff(staffMembers);
        } catch (error) {
            console.error('Error fetching staff:', error);
            // Fallback to empty or show error
        }
    };

    const handleOpenModal = (staffMember?: Staff) => {
        if (staffMember) {
            setEditingStaff(staffMember);
            setFormData({
                name: staffMember.name,
                email: staffMember.email,
                password: '', // Don't show password
                role: staffMember.role,
                phone: staffMember.phone,
                vehicleType: staffMember.driverDetails?.vehicleType || '',
                licenseNumber: staffMember.driverDetails?.licenseNumber || ''
            });
        } else {
            setEditingStaff(null);
            setFormData({
                name: '',
                email: '',
                password: '',
                role: 'staff',
                phone: '',
                vehicleType: '',
                licenseNumber: ''
            });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingStaff(null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const payload: any = {
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                role: formData.role,
            };

            if (formData.password) {
                payload.password = formData.password;
            }

            if (formData.role === 'driver') {
                payload.driverDetails = {
                    vehicleType: formData.vehicleType,
                    licenseNumber: formData.licenseNumber,
                    // Preserve existing details if editing
                    isAvailable: editingStaff?.driverDetails?.isAvailable ?? true,
                    earnings: editingStaff?.driverDetails?.earnings ?? 0
                };
            }

            if (editingStaff) {
                await api.put(`/users/${editingStaff._id}`, payload);
            } else {
                await api.post('/auth/register', payload);
            }

            fetchStaff(); // Refresh list
            handleCloseModal();
        } catch (error) {
            console.error('Error saving staff:', error);
            alert('Failed to save staff member');
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('Are you sure?')) return;
        try {
            await api.delete(`/users/${id}`);
            fetchStaff();
        } catch (error) {
            console.error('Error deleting staff:', error);
        }
    };

    const toggleDriverAvailability = async (driver: Staff) => {
        if (!driver.driverDetails) return;
        try {
            const newAvailability = !driver.driverDetails.isAvailable;
            await api.put(`/users/${driver._id}`, {
                role: 'driver',
                driverDetails: {
                    ...driver.driverDetails,
                    isAvailable: newAvailability
                }
            });
            fetchStaff();
        } catch (error) {
            console.error('Error updating availability:', error);
        }
    };

    const getRoleIcon = (role: string) => {
        switch (role) {
            case 'driver': return <Truck className="w-4 h-4" />;
            case 'admin':
            case 'manager': return <Shield className="w-4 h-4" />;
            case 'staff': return <ChefHat className="w-4 h-4" />;
            default: return <User className="w-4 h-4" />;
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">Staff Management</h1>
                <button
                    onClick={() => handleOpenModal()}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-blue-700"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    Add Staff
                </button>
            </div>

            {/* Tabs */}
            <div className="flex space-x-2 mb-6 border-b">
                {['all', 'manager', 'staff', 'driver', 'performance'].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-4 py-2 font-medium capitalize border-b-2 transition-colors ${activeTab === tab
                            ? 'border-blue-600 text-blue-600'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        {tab === 'all' ? 'All Staff' : tab === 'performance' ? 'Driver Performance' : tab + 's'}
                    </button>
                ))}
            </div>

            {activeTab === 'performance' ? (
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Driver Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Deliveries</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Earnings</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Avg Delivery Time</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {driverPerformance.map((stat: any, index: number) => (
                                <tr key={index}>
                                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">{stat.name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-gray-500">{stat.totalDeliveries}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-green-600 font-bold">₹{stat.totalEarnings}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-gray-500">{stat.avgDeliveryTime} mins</td>
                                </tr>
                            ))}
                            {driverPerformance.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-6 py-4 text-center text-gray-500">No performance data available</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status / Details</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Contact</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredStaff.map((member) => (
                                <tr key={member._id}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            <div className="flex-shrink-0 h-10 w-10 bg-gray-100 rounded-full flex items-center justify-center">
                                                {getRoleIcon(member.role)}
                                            </div>
                                            <div className="ml-4">
                                                <div className="text-sm font-medium text-gray-900">{member.name}</div>
                                                <div className="text-sm text-gray-500">{member.email}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full capitalize 
                                            ${member.role === 'admin' || member.role === 'manager' ? 'bg-purple-100 text-purple-800' :
                                                member.role === 'driver' ? 'bg-orange-100 text-orange-800' : 'bg-green-100 text-green-800'}`}>
                                            {member.role}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {member.role === 'driver' && member.driverDetails ? (
                                            <div>
                                                <button
                                                    onClick={() => toggleDriverAvailability(member)}
                                                    className={`px-2 py-0.5 rounded text-xs font-bold cursor-pointer hover:opacity-80 flex items-center ${member.driverDetails.isAvailable ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}
                                                    title="Click to toggle availability"
                                                >
                                                    {member.driverDetails.isAvailable ? <CheckCircle className="w-3 h-3 mr-1" /> : <XCircle className="w-3 h-3 mr-1" />}
                                                    {member.driverDetails.isAvailable ? 'Available' : 'Engaged'}
                                                </button>
                                                <div className="text-xs text-gray-400 mt-1">
                                                    {member.driverDetails.vehicleType} • {member.driverDetails.licenseNumber}
                                                </div>
                                            </div>
                                        ) : (
                                            <span className="text-gray-400">-</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {member.phone}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                        <button onClick={() => handleOpenModal(member)} className="text-blue-600 hover:text-blue-900 mr-4">
                                            <Edit className="w-5 h-5" />
                                        </button>
                                        <button onClick={() => handleDelete(member._id)} className="text-red-600 hover:text-red-900">
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Dynamic Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold">{editingStaff ? 'Edit Staff' : 'Add New Staff'}</h2>
                            <button onClick={handleCloseModal} className="text-gray-500 hover:text-gray-700">
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    className="mt-1 w-full p-2 border rounded focus:ring-blue-500 focus:border-blue-500"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Email</label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                                    className="mt-1 w-full p-2 border rounded focus:ring-blue-500 focus:border-blue-500"
                                    required
                                />
                            </div>
                            {!editingStaff && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">Password</label>
                                    <input
                                        type="password"
                                        value={formData.password}
                                        onChange={e => setFormData({ ...formData, password: e.target.value })}
                                        className="mt-1 w-full p-2 border rounded focus:ring-blue-500 focus:border-blue-500"
                                        required
                                    />
                                </div>
                            )}
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Role</label>
                                <select
                                    value={formData.role}
                                    onChange={e => setFormData({ ...formData, role: e.target.value })}
                                    className="mt-1 w-full p-2 border rounded focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="staff">Kitchen / Wait Staff</option>
                                    <option value="manager">Manager</option>
                                    <option value="admin">Admin</option>
                                    <option value="driver">Delivery Driver</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Phone</label>
                                <input
                                    type="text"
                                    value={formData.phone}
                                    onChange={e => setFormData({ ...formData, phone: e.target.value })}
                                    className="mt-1 w-full p-2 border rounded focus:ring-blue-500 focus:border-blue-500"
                                    required
                                />
                            </div>

                            {/* Dynamic Driver Fields */}
                            {formData.role === 'driver' && (
                                <div className="bg-orange-50 p-4 rounded-lg space-y-4 border border-orange-100">
                                    <h3 className="font-bold text-orange-800 text-sm flex items-center">
                                        <Truck className="w-4 h-4 mr-2" />
                                        Driver Details
                                    </h3>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">Vehicle Type</label>
                                        <select
                                            value={formData.vehicleType}
                                            onChange={e => setFormData({ ...formData, vehicleType: e.target.value })}
                                            className="mt-1 w-full p-2 border rounded focus:ring-orange-500 focus:border-orange-500"
                                            required
                                        >
                                            <option value="">Select Vehicle</option>
                                            <option value="Bike">Bike</option>
                                            <option value="Scooter">Scooter</option>
                                            <option value="Car">Car</option>
                                            <option value="Bicycle">Bicycle</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700">License Number</label>
                                        <input
                                            type="text"
                                            value={formData.licenseNumber}
                                            onChange={e => setFormData({ ...formData, licenseNumber: e.target.value })}
                                            className="mt-1 w-full p-2 border rounded focus:ring-orange-500 focus:border-orange-500"
                                            required
                                            placeholder="e.g. DL-123456789"
                                        />
                                    </div>
                                </div>
                            )}

                            <button
                                type="submit"
                                className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 font-bold"
                            >
                                {editingStaff ? 'Update Staff' : 'Create Staff Member'}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Staff;
