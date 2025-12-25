import { useEffect, useState } from 'react';
import api from '../api/axios';
import { MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface Branch {
    _id: string;
    name: string;
    address: string;
    image?: string;
}

const Home = () => {
    const [branches, setBranches] = useState<Branch[]>([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();
    const { isAuthenticated, user, logout } = useAuth();

    useEffect(() => {
        const fetchBranches = async () => {
            try {
                const response = await api.get('/branches');
                console.log('Branches API Response:', response.data);
                setBranches(response.data);
            } catch (error) {
                console.error('Error fetching branches:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchBranches();
    }, []);

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Hero Section */}
            <div className="bg-orange-500 text-white py-20 px-4 text-center relative">
                <div className="absolute top-4 right-4 space-x-4">
                    {isAuthenticated ? (
                        <div className="flex items-center space-x-4">
                            <button onClick={() => navigate('/profile')} className="hover:underline font-bold">
                                Welcome, {user?.name}
                            </button>
                            <button onClick={logout} className="bg-white text-orange-600 px-4 py-2 rounded font-bold hover:bg-gray-100">
                                Logout
                            </button>
                        </div>
                    ) : (
                        <div className="space-x-4">
                            <button onClick={() => navigate('/login')} className="text-white hover:underline font-bold">Login</button>
                            <button onClick={() => navigate('/register')} className="bg-white text-orange-600 px-4 py-2 rounded font-bold hover:bg-gray-100">
                                Sign Up
                            </button>
                        </div>
                    )}
                </div>
                <h1 className="text-4xl font-bold mb-4">Delicious Food, Delivered to You</h1>
                <p className="text-xl">Choose a branch to start ordering or book a table.</p>
            </div>

            {/* Branch List */}
            <div className="max-w-6xl mx-auto py-12 px-4">
                <h2 className="text-2xl font-bold mb-8 text-gray-800">Our Locations</h2>

                {loading ? (
                    <div className="text-center">Loading branches...</div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {branches.map((branch) => (
                            <div key={branch._id} className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
                                <div className="h-48 bg-gray-300 flex items-center justify-center">
                                    {/* Placeholder for branch image */}
                                    <span className="text-gray-500">Branch Image</span>
                                </div>
                                <div className="p-6">
                                    <h3 className="text-xl font-bold mb-2">{branch.name}</h3>
                                    <div className="flex items-start text-gray-600 mb-4">
                                        <MapPin className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                                        <p>{branch.address}</p>
                                    </div>
                                    <div className="flex space-x-2">
                                        <button
                                            onClick={() => navigate(`/menu/${branch._id}`)}
                                            className="flex-1 bg-orange-500 text-white py-2 rounded hover:bg-orange-600 transition-colors"
                                        >
                                            Order
                                        </button>
                                        <button
                                            onClick={() => navigate(`/book-table/${branch._id}`)}
                                            className="flex-1 border border-orange-500 text-orange-500 py-2 rounded hover:bg-orange-50 transition-colors"
                                        >
                                            Book
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Home;
