import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import FloorMap from '../components/FloorMap';
import { Users, Info } from 'lucide-react';

interface Table {
    _id: string;
    number: string;
    capacity: number;
    shape: 'rectangle' | 'round';
    status: 'available' | 'occupied' | 'reserved' | 'dirty' | 'blocked';
    coordinates: { x: number; y: number };
    rotation?: number;
}

const DineIn = () => {
    const { branchId } = useParams<{ branchId: string }>();
    const navigate = useNavigate();
    const [tables, setTables] = useState<Table[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedTable, setSelectedTable] = useState<Table | null>(null);

    useEffect(() => {
        const fetchTables = async () => {
            try {
                // Assuming this endpoint is public or accessible with guest token
                const res = await api.get(`/tables/branch/${branchId}/floormap`);
                setTables(res.data);
            } catch (error) {
                console.error('Error fetching floor map:', error);
            } finally {
                setLoading(false);
            }
        };

        if (branchId) {
            fetchTables();
            const interval = setInterval(fetchTables, 5000);
            return () => clearInterval(interval);
        }
    }, [branchId]);

    const handleTableClick = (table: Table) => {
        if (table.status === 'available') {
            setSelectedTable(table);
        } else {
            alert(`Table ${table.number} is currently ${table.status}. Please select an available table.`);
        }
    };

    const handleConfirmSelection = () => {
        if (selectedTable) {
            // Save table selection to local storage or context
            localStorage.setItem('activeTableId', selectedTable._id);
            localStorage.setItem('activeTableNumber', selectedTable.number);

            // Navigate to menu
            navigate(`/menu/${branchId}`);
        }
    };

    if (loading) return <div className="p-8 text-center">Loading floor map...</div>;

    return (
        <div className="container mx-auto p-4 max-w-4xl">
            <h1 className="text-2xl font-bold mb-2">Dine In - Select Your Table</h1>
            <p className="text-gray-600 mb-6 flex items-center">
                <Info className="w-4 h-4 mr-1" />
                Tap on an available table (green) to select it.
            </p>

            <div className="bg-white rounded-lg shadow-lg p-4 overflow-hidden mb-6">
                <FloorMap
                    tables={tables}
                    onTableClick={handleTableClick}
                    selectedTableId={selectedTable?._id}
                />
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between bg-white p-4 rounded-lg shadow border border-gray-100">
                <div className="mb-4 sm:mb-0">
                    {selectedTable ? (
                        <div>
                            <span className="text-gray-500 text-sm">Selected Table:</span>
                            <div className="text-xl font-bold text-blue-600 flex items-center">
                                Table {selectedTable.number}
                                <span className="ml-2 text-sm font-normal text-gray-500 flex items-center">
                                    <Users className="w-3 h-3 mr-1" /> {selectedTable.capacity} Seats
                                </span>
                            </div>
                        </div>
                    ) : (
                        <span className="text-gray-500 italic">No table selected</span>
                    )}
                </div>

                <button
                    onClick={handleConfirmSelection}
                    disabled={!selectedTable}
                    className={`px-8 py-3 rounded-lg font-bold text-lg transition-colors ${selectedTable
                            ? 'bg-blue-600 text-white hover:bg-blue-700 shadow-md'
                            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        }`}
                >
                    Confirm & View Menu
                </button>
            </div>

            {/* Legend */}
            <div className="mt-6 flex flex-wrap gap-4 text-sm justify-center">
                <div className="flex items-center"><div className="w-4 h-4 bg-green-100 border border-green-500 mr-2 rounded"></div> Available</div>
                <div className="flex items-center"><div className="w-4 h-4 bg-red-100 border border-red-500 mr-2 rounded"></div> Occupied</div>
                <div className="flex items-center"><div className="w-4 h-4 bg-yellow-100 border border-yellow-500 mr-2 rounded"></div> Reserved</div>
            </div>
        </div>
    );
};

export default DineIn;
