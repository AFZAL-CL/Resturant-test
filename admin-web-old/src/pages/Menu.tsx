import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { Plus, Edit, Trash2, X, Save, Search, Filter } from 'lucide-react';

interface MenuItem {
    _id: string;
    name: string;
    description: string;
    price: number;
    category: string;
    isAvailable: boolean;
    isVegetarian: boolean;
    isSpicy: boolean;
    prepTime: number; // in minutes
    image?: string;
}

const CATEGORIES = ['All', 'Starters', 'Main Course', 'Desserts', 'Beverages'];
const STOCK_FILTERS = ['All', 'In Stock', 'Out of Stock'];

const Menu = () => {
    const [items, setItems] = useState<MenuItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
    const [activeCategory, setActiveCategory] = useState('All');
    const [stockFilter, setStockFilter] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');

    // Form State
    const [formData, setFormData] = useState<Partial<MenuItem>>({
        name: '',
        description: '',
        price: 0,
        category: 'Main Course',
        isAvailable: true,
        isVegetarian: false,
        isSpicy: false,
        prepTime: 15,
        image: ''
    });

    const [branchId, setBranchId] = useState<string>('');

    useEffect(() => {
        const fetchBranchAndMenu = async () => {
            try {
                const branchRes = await api.get('/branches');
                if (branchRes.data.length > 0) {
                    const bid = branchRes.data[0]._id;
                    setBranchId(bid);
                    const menuRes = await api.get(`/menu/branch/${bid}`);
                    setItems(menuRes.data);
                }
            } catch (error) {
                console.error('Error fetching data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchBranchAndMenu();
    }, []);

    const handleOpenModal = (item?: MenuItem) => {
        if (item) {
            setEditingItem(item);
            setFormData(item);
        } else {
            setEditingItem(null);
            setFormData({
                name: '',
                description: '',
                price: 0,
                category: 'Main Course',
                isAvailable: true,
                isVegetarian: false,
                isSpicy: false,
                prepTime: 15,
                image: ''
            });
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingItem(null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingItem) {
                const res = await api.put(`/menu/${editingItem._id}`, formData);
                setItems(items.map(i => i._id === editingItem._id ? res.data : i));
            } else {
                const res = await api.post('/menu', { ...formData, branchId });
                setItems([...items, res.data]);
            }
            handleCloseModal();
        } catch (error) {
            console.error('Error saving item:', error);
            alert('Failed to save item');
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this item?')) return;
        try {
            await api.delete(`/menu/${id}`);
            setItems(items.filter(i => i._id !== id));
        } catch (error) {
            console.error('Error deleting item:', error);
        }
    };

    const handleToggleStock = async (item: MenuItem, e: React.MouseEvent) => {
        e.stopPropagation(); // Prevent opening modal if clicking the toggle
        try {
            const updatedItem = { ...item, isAvailable: !item.isAvailable };
            // Optimistic update
            setItems(items.map(i => i._id === item._id ? updatedItem : i));

            await api.put(`/menu/${item._id}`, updatedItem);
        } catch (error) {
            console.error('Error updating stock:', error);
            // Revert on error
            setItems(items.map(i => i._id === item._id ? item : i));
            alert('Failed to update stock status');
        }
    };

    const filteredItems = items.filter(item => {
        const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
        const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.description.toLowerCase().includes(searchQuery.toLowerCase());

        const matchesStock = stockFilter === 'All'
            ? true
            : stockFilter === 'In Stock' ? item.isAvailable : !item.isAvailable;

        return matchesCategory && matchesSearch && matchesStock;
    });

    // Group items by category for "All" view
    const groupedItems = activeCategory === 'All'
        ? CATEGORIES.slice(1).reduce((acc, cat) => {
            const catItems = filteredItems.filter(item => item.category === cat);
            if (catItems.length > 0) acc[cat] = catItems;
            return acc;
        }, {} as Record<string, MenuItem[]>)
        : { [activeCategory]: filteredItems };

    if (loading) return <div className="flex justify-center items-center h-64">Loading menu...</div>;
    if (!branchId) return <div className="p-4 text-red-600">No branches found. Please create a branch first.</div>;

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800">Menu Management</h1>
                    <p className="text-gray-500 mt-1">Manage your restaurant's menu items and categories</p>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="bg-orange-600 text-white px-6 py-2.5 rounded-lg flex items-center hover:bg-orange-700 transition-colors shadow-sm font-medium"
                >
                    <Plus className="w-5 h-5 mr-2" />
                    Add Item
                </button>
            </div>

            {/* Controls */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-8 space-y-4">
                <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
                    {/* Categories */}
                    <div className="flex overflow-x-auto pb-2 md:pb-0 w-full md:w-auto gap-2 scrollbar-hide">
                        {CATEGORIES.map(cat => (
                            <button
                                key={cat}
                                onClick={() => setActiveCategory(cat)}
                                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${activeCategory === cat
                                    ? 'bg-orange-100 text-orange-700 ring-1 ring-orange-200'
                                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                                    }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    {/* Search */}
                    <div className="relative w-full md:w-72">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                        <input
                            type="text"
                            placeholder="Search items..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                        />
                    </div>
                </div>

                {/* Stock Filter */}
                <div className="flex items-center gap-3 pt-2 border-t border-gray-100">
                    <span className="text-sm font-medium text-gray-500">Stock Status:</span>
                    <div className="flex gap-2">
                        {STOCK_FILTERS.map(filter => (
                            <button
                                key={filter}
                                onClick={() => setStockFilter(filter)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${stockFilter === filter
                                    ? 'bg-gray-800 text-white shadow-sm'
                                    : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
                                    }`}
                            >
                                {filter}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Menu Grid */}
            <div className="space-y-8">
                {Object.entries(groupedItems).map(([category, categoryItems]) => {
                    if (categoryItems.length === 0) return null;
                    return (
                        <div key={category}>
                            {activeCategory === 'All' && (
                                <div className="flex items-center gap-4 mb-4">
                                    <h2 className="text-xl font-bold text-gray-800">{category}</h2>
                                    <div className="h-px bg-gray-200 flex-1"></div>
                                    <span className="text-sm text-gray-400">{categoryItems.length} items</span>
                                </div>
                            )}
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {categoryItems.map((item) => (
                                    <div key={item._id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow group flex flex-col">
                                        <div className="relative h-48 bg-gray-100 shrink-0">
                                            {item.image ? (
                                                <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-gray-400">
                                                    No Image
                                                </div>
                                            )}
                                            <div className="absolute top-2 right-2 flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 p-1 rounded-lg shadow-sm backdrop-blur-sm z-10">
                                                <button onClick={() => handleOpenModal(item)} className="p-1.5 text-gray-600 hover:text-blue-600 rounded-md hover:bg-blue-50 transition-colors">
                                                    <Edit className="w-4 h-4" />
                                                </button>
                                                <button onClick={() => handleDelete(item._id)} className="p-1.5 text-gray-600 hover:text-red-600 rounded-md hover:bg-red-50 transition-colors">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>

                                            <div className="absolute bottom-2 right-2">
                                                {item.price > 0 && (
                                                    <span className="bg-white/90 backdrop-blur-md px-2 py-1 rounded-md text-sm font-bold text-gray-900 shadow-sm">
                                                        ₹{item.price}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="p-4 flex flex-col flex-grow">
                                            <div className="flex justify-between items-start mb-2">
                                                <h3 className="font-bold text-gray-800 line-clamp-1" title={item.name}>{item.name}</h3>
                                                <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full whitespace-nowrap">{item.prepTime || 15}m</span>
                                            </div>
                                            <p className="text-gray-500 text-sm mb-4 line-clamp-2 h-10">{item.description}</p>

                                            <div className="mt-auto pt-4 border-t border-gray-50 flex items-center justify-between">
                                                <div className="flex gap-2">
                                                    {item.isVegetarian && (
                                                        <span className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center text-green-700 border border-green-200" title="Vegetarian">
                                                            <span className="w-2 h-2 rounded-full bg-green-600"></span>
                                                        </span>
                                                    )}
                                                    {item.isSpicy && (
                                                        <span className="w-6 h-6 rounded-full bg-red-100 flex items-center justify-center text-red-700 border border-red-200" title="Spicy">
                                                            <span className="w-2 h-2 rounded-full bg-red-600"></span>
                                                        </span>
                                                    )}
                                                </div>

                                                {/* Easy Toggle Switch */}
                                                <button
                                                    onClick={(e) => handleToggleStock(item, e)}
                                                    className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 ${item.isAvailable ? 'bg-green-500' : 'bg-gray-200'
                                                        }`}
                                                    title={item.isAvailable ? "Click to mark as Out of Stock" : "Click to mark as In Stock"}
                                                >
                                                    <span
                                                        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${item.isAvailable ? 'translate-x-6' : 'translate-x-1'
                                                            }`}
                                                    />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
                {Object.keys(groupedItems).length === 0 && (
                    <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-xl border border-dashed border-gray-200">
                        <Filter className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                        <p className="text-lg font-medium">No items found</p>
                        <p className="text-sm">Try adjusting your search or category filter</p>
                    </div>
                )}
            </div>

            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto shadow-2xl">
                        <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
                            <h2 className="text-xl font-bold text-gray-800">{editingItem ? 'Edit Item' : 'New Item'}</h2>
                            <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-600 transition-colors">
                                <X className="w-6 h-6" />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
                                    required
                                    placeholder="e.g. Margherita Pizza"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                <textarea
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all resize-none"
                                    rows={3}
                                    placeholder="Brief description of the item..."
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹)</label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">₹</span>
                                        <input
                                            type="number"
                                            value={formData.price}
                                            onChange={e => setFormData({ ...formData, price: Number(e.target.value) })}
                                            className="w-full pl-8 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
                                            required
                                            min="0"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                                    <select
                                        value={formData.category}
                                        onChange={e => setFormData({ ...formData, category: e.target.value })}
                                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all bg-white"
                                    >
                                        {CATEGORIES.slice(1).map(cat => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Prep Time (mins)</label>
                                <input
                                    type="number"
                                    value={formData.prepTime}
                                    onChange={e => setFormData({ ...formData, prepTime: Number(e.target.value) })}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
                                    required
                                    min="1"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Image URL <span className="text-gray-400 font-normal">(optional)</span>
                                </label>
                                <input
                                    type="url"
                                    value={formData.image}
                                    onChange={e => setFormData({ ...formData, image: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500/20 focus:border-orange-500 transition-all"
                                    placeholder="https://example.com/image.jpg"
                                />
                            </div>

                            <div className="flex flex-wrap gap-4 pt-2">
                                <label className="flex items-center cursor-pointer group">
                                    <div className="relative">
                                        <input
                                            type="checkbox"
                                            checked={formData.isVegetarian}
                                            onChange={e => setFormData({ ...formData, isVegetarian: e.target.checked })}
                                            className="sr-only"
                                        />
                                        <div className={`w-10 h-6 rounded-full transition-colors ${formData.isVegetarian ? 'bg-green-500' : 'bg-gray-200'}`}></div>
                                        <div className={`absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform ${formData.isVegetarian ? 'translate-x-4' : 'translate-x-0'}`}></div>
                                    </div>
                                    <span className="ml-3 text-sm font-medium text-gray-700 group-hover:text-gray-900">Vegetarian</span>
                                </label>

                                <label className="flex items-center cursor-pointer group">
                                    <div className="relative">
                                        <input
                                            type="checkbox"
                                            checked={formData.isSpicy}
                                            onChange={e => setFormData({ ...formData, isSpicy: e.target.checked })}
                                            className="sr-only"
                                        />
                                        <div className={`w-10 h-6 rounded-full transition-colors ${formData.isSpicy ? 'bg-red-500' : 'bg-gray-200'}`}></div>
                                        <div className={`absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform ${formData.isSpicy ? 'translate-x-4' : 'translate-x-0'}`}></div>
                                    </div>
                                    <span className="ml-3 text-sm font-medium text-gray-700 group-hover:text-gray-900">Spicy</span>
                                </label>

                                <label className="flex items-center cursor-pointer group">
                                    <div className="relative">
                                        <input
                                            type="checkbox"
                                            checked={formData.isAvailable}
                                            onChange={e => setFormData({ ...formData, isAvailable: e.target.checked })}
                                            className="sr-only"
                                        />
                                        <div className={`w-10 h-6 rounded-full transition-colors ${formData.isAvailable ? 'bg-blue-500' : 'bg-gray-200'}`}></div>
                                        <div className={`absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform ${formData.isAvailable ? 'translate-x-4' : 'translate-x-0'}`}></div>
                                    </div>
                                    <span className="ml-3 text-sm font-medium text-gray-700 group-hover:text-gray-900">Available</span>
                                </label>
                            </div>

                            <button
                                type="submit"
                                className="w-full bg-orange-600 text-white py-3 rounded-xl hover:bg-orange-700 flex justify-center items-center font-bold shadow-lg shadow-orange-200 transition-all hover:shadow-orange-300 mt-6"
                            >
                                <Save className="w-5 h-5 mr-2" />
                                Save Item
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Menu;
