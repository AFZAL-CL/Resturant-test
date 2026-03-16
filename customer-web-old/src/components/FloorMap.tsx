import React from 'react';
import { Square, Circle } from 'lucide-react';

interface Table {
    _id: string;
    number: string;
    capacity: number;
    shape: 'rectangle' | 'round';
    status: 'available' | 'occupied' | 'reserved' | 'dirty' | 'blocked';
    coordinates: { x: number; y: number };
    rotation?: number;
}

interface FloorMapProps {
    tables: Table[];
    onTableClick: (table: Table) => void;
    selectedTableId?: string | null;
}

const FloorMap: React.FC<FloorMapProps> = ({ tables, onTableClick, selectedTableId }) => {
    return (
        <div
            className="relative w-full h-[600px] bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg overflow-hidden"
            style={{ backgroundImage: 'radial-gradient(#ccc 1px, transparent 1px)', backgroundSize: '20px 20px' }}
        >
            {tables.map(table => (
                <div
                    key={table._id}
                    onClick={() => onTableClick(table)}
                    className={`absolute flex items-center justify-center shadow-md transition-all duration-200 ${table.status === 'available' ? 'cursor-pointer hover:scale-105' : 'cursor-not-allowed opacity-80'
                        } ${selectedTableId === table._id ? 'ring-4 ring-blue-500 ring-offset-2' : ''
                        } ${table.status === 'available' ? 'bg-green-100 border-green-500 text-green-800' :
                            table.status === 'occupied' ? 'bg-red-100 border-red-500 text-red-800' :
                                table.status === 'reserved' ? 'bg-yellow-100 border-yellow-500 text-yellow-800' :
                                    table.status === 'dirty' ? 'bg-orange-100 border-orange-500 text-orange-800' :
                                        'bg-gray-300 border-gray-500 text-gray-800'
                        }`}
                    style={{
                        left: table.coordinates.x,
                        top: table.coordinates.y,
                        width: table.shape === 'round' ? '80px' : '100px',
                        height: table.shape === 'round' ? '80px' : '80px',
                        borderRadius: table.shape === 'round' ? '50%' : '8px',
                        borderWidth: '2px',
                        transform: `rotate(${table.rotation || 0}deg)`,
                        zIndex: 1
                    }}
                >
                    <div className="text-center select-none">
                        <div className="font-bold text-lg">{table.number}</div>
                        <div className="text-xs">{table.capacity}p</div>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default FloorMap;
