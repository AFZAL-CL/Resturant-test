import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { Plus, Square, Circle, Save, Edit } from 'lucide-react';
import FloorMap from '../components/FloorMap';

interface Table {
    _id: string;
    number: string;
    capacity: number;
    shape: 'rectangle' | 'round';
    status: 'available' | 'occupied' | 'reserved' | 'dirty' | 'blocked';
    coordinates: { x: number; y: number };
    rotation?: number;
}

const FloorPlan = () => {
    const [tables, setTables] = useState<Table[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTable, setEditingTable] = useState<Table | null>(null);
    const [formData, setFormData] = useState({
        number: '',
        capacity: 4,
        shape: 'rectangle' as 'rectangle' | 'round'
    });
    const [editMode, setEditMode] = useState(false);

    // Hardcoded branch ID for MVP
    const [branchId, setBranchId] = useState<string>('');

    const fetchTables = async () => {
        try {
            if (!branchId) return;
            // Use getFloorMap endpoint to get real-time status
            const res = await api.get(`/tables/branch/${branchId}/floormap`);
            setTables(res.data);
        } catch (error) {
            console.error('Error fetching tables:', error);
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
                }
            } catch (error) {
                console.error('Error fetching branches:', error);
            }
        };
        init();
    }, []);

    useEffect(() => {
        if (branchId) {
            fetchTables();
            // Poll for updates every 5 seconds
            const interval = setInterval(fetchTables, 5000);
            return () => clearInterval(interval);
        }
    }, [branchId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingTable) {
                const res = await api.put(`/tables/${editingTable._id}`, formData);
                setTables(tables.map(t => t._id === editingTable._id ? { ...t, ...res.data } : t));
            } else {
                // Default coordinates for new table
                const newTableData = {
                    ...formData,
                    branchId,
                    coordinates: { x: 50, y: 50 }
                };
                const res = await api.post('/tables', newTableData);
                setTables([...tables, res.data]);
            }
            setIsModalOpen(false);
            setEditingTable(null);
            setFormData({ number: '', capacity: 4, shape: 'rectangle' });
        } catch (error) {
            console.error('Error saving table:', error);
            alert('Error saving table. Number might be duplicate.');
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm('Delete this table?')) return;
        try {
            await api.delete(`/tables/${id}`);
            setTables(tables.filter(t => t._id !== id));
            setIsModalOpen(false); // Close modal if open
        } catch (error) {
            console.error('Error deleting table:', error);
        }
    };

    const openModal = (table?: Table) => {
        if (table) {
            setEditingTable(table);
            setFormData({ number: table.number, capacity: table.capacity, shape: table.shape });
        } else {
            setEditingTable(null);
            setFormData({ number: '', capacity: 4, shape: 'rectangle' });
        }
        setIsModalOpen(true);
    };

    const handleTableMove = async (id: string, x: number, y: number) => {
        // Optimistic update
        setTables(tables.map(t => t._id === id ? { ...t, coordinates: { x, y } } : t));

        // Debounce save? For now just save on every drop (handled by onMouseUp in FloorMap)
        // Actually FloorMap calls this on drag end (mouseup).
        try {
            await api.put(`/tables/${id}`, { coordinates: { x, y } });
        } catch (error) {
            console.error('Error moving table:', error);
        }
    };

    if (loading && !branchId) return <div>Loading floor plan...</div>;

    return (
        <div className="h-[calc(100vh-100px)] flex flex-col">
            <div className="flex justify-between items-center mb-4">
                <h1 className="text-2xl font-bold text-gray-800">Floor Plan</h1>
                <div className="flex space-x-2">
                    <button
                        onClick={() => setEditMode(!editMode)}
                        className={`px-4 py-2 rounded-lg flex items-center ${editMode ? 'bg-orange-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                    >
                        {editMode ? <Save className="w-5 h-5 mr-2" /> : <Edit className="w-5 h-5 mr-2" />}
                        {editMode ? 'Done Editing' : 'Edit Layout'}
                    </button>
                    <button
                        onClick={() => openModal()}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center hover:bg-blue-700"
                    >
                        <Plus className="w-5 h-5 mr-2" />
                        Add Table
                    </button>
                </div>
            </div>

            <div className="flex-1 bg-white rounded-lg shadow p-4 overflow-hidden">
                <FloorMap
                    tables={tables}
                    onTableMove={handleTableMove}
                    onTableClick={openModal}
                    editable={editMode}
                />
            </div>

            {/* Legend */}
            <div className="mt-4 flex space-x-6 text-sm">
                <div className="flex items-center"><div className="w-4 h-4 bg-green-100 border border-green-500 mr-2 rounded"></div> Available</div>
                <div className="flex items-center"><div className="w-4 h-4 bg-red-100 border border-red-500 mr-2 rounded"></div> Occupied</div>
                <div className="flex items-center"><div className="w-4 h-4 bg-yellow-100 border border-yellow-500 mr-2 rounded"></div> Reserved</div>
                <div className="flex items-center"><div className="w-4 h-4 bg-orange-100 border border-orange-500 mr-2 rounded"></div> Dirty</div>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg w-full max-w-sm p-6">
                        <h2 className="text-xl font-bold mb-4">{editingTable ? 'Edit Table' : 'New Table'}</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Table Number</label>
                                <input
                                    type="text"
                                    value={formData.number}
                                    onChange={e => setFormData({ ...formData, number: e.target.value })}
                                    className="mt-1 w-full p-2 border rounded"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Capacity</label>
                                <input
                                    type="number"
                                    value={formData.capacity}
                                    onChange={e => setFormData({ ...formData, capacity: Number(e.target.value) })}
                                    className="mt-1 w-full p-2 border rounded"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Shape</label>
                                <div className="flex space-x-4 mt-1">
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, shape: 'rectangle' })}
                                        className={`flex-1 py-2 border rounded flex items-center justify-center ${formData.shape === 'rectangle' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'text-gray-600'}`}
                                    >
                                        <Square className="w-5 h-5 mr-2" /> Rectangle
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setFormData({ ...formData, shape: 'round' })}
                                        className={`flex-1 py-2 border rounded flex items-center justify-center ${formData.shape === 'round' ? 'border-blue-500 bg-blue-50 text-blue-700' : 'text-gray-600'}`}
                                    >
                                        <Circle className="w-5 h-5 mr-2" /> Round
                                    </button>
                                </div>
                            </div>
                            <div className="flex space-x-3 pt-2">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="flex-1 py-2 border rounded hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                {editingTable && (
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(editingTable._id)}
                                        className="px-4 py-2 border border-red-200 text-red-600 rounded hover:bg-red-50"
                                    >
                                        Delete
                                    </button>
                                )}
                                <button
                                    type="submit"
                                    className="flex-1 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                                >
                                    Save
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FloorPlan;
