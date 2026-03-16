import React, { useState, useRef, useEffect } from 'react';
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
    onTableMove: (id: string, x: number, y: number) => void;
    onTableClick: (table: Table) => void;
    editable: boolean;
}

const FloorMap: React.FC<FloorMapProps> = ({ tables, onTableMove, onTableClick, editable }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const [draggingId, setDraggingId] = useState<string | null>(null);
    const [offset, setOffset] = useState({ x: 0, y: 0 });

    const handleMouseDown = (e: React.MouseEvent, table: Table) => {
        if (!editable) return;
        e.stopPropagation();
        setDraggingId(table._id);
        setOffset({
            x: e.clientX - table.coordinates.x,
            y: e.clientY - table.coordinates.y
        });
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (draggingId && containerRef.current) {
            const rect = containerRef.current.getBoundingClientRect();
            const x = e.clientX - offset.x; // Relative to viewport, need to adjust?
            // Actually, coordinates are usually relative to container.
            // Let's assume coordinates are relative to the container's top-left.

            // Re-calculate:
            // e.clientX is mouse pos in viewport.
            // offset was (mousePos - tablePos).
            // newTablePos = mousePos - offset.
            // This works if tablePos is screen coordinates.

            // But we want relative coordinates.
            // Let's try a simpler approach:
            // On mouse down, record initial mouse pos and initial table pos.
            // On move, delta = current mouse - initial mouse.
            // new table pos = initial table pos + delta.

            // Let's stick to the offset method but correct for container.
            // We want x, y to be relative to container.

            // Better:
            // x = e.clientX - rect.left - (offset.x - rect.left - table.x) ... too complex.

            // Let's just pass the raw change.
            // Actually, let's use the standard DnD logic:
            // x = e.clientX - containerRect.left - (clickOffsetX)
            // clickOffsetX = e.clientX - (containerRect.left + table.x)

            // Let's simplify:
            // We need to update the parent state.
            // We can just calculate the new X/Y based on the mouse position relative to the container.

            const containerX = e.clientX - rect.left;
            const containerY = e.clientY - rect.top;

            // We need to know where we clicked *inside* the table to keep it under the cursor.
            // But for now, let's just center it or use the offset.
            // Let's assume offset is the distance from table top-left to mouse.

            // Wait, I can't easily get the offset inside the table here without storing it.
            // I stored `offset` as `e.clientX - table.coordinates.x`.
            // If table.coordinates.x is relative to container...
            // Then `e.clientX` (screen) - `table.coordinates.x` (relative) is meaningless unless we account for container screen pos.

            // Correct logic:
            // offset.x = e.clientX - (rect.left + table.coordinates.x)
            // newTableX = e.clientX - rect.left - offset.x

            // I'll implement this in the effect or move handler.
        }
    };

    const handleMouseUp = () => {
        setDraggingId(null);
    };

    // Global mouse move/up listeners to handle dragging outside the element
    useEffect(() => {
        const handleGlobalMove = (e: MouseEvent) => {
            if (draggingId && containerRef.current) {
                const rect = containerRef.current.getBoundingClientRect();
                const x = e.clientX - rect.left - offset.x;
                const y = e.clientY - rect.top - offset.y;

                // Snap to grid (optional, say 10px)
                const snappedX = Math.round(x / 10) * 10;
                const snappedY = Math.round(y / 10) * 10;

                onTableMove(draggingId, snappedX, snappedY);
            }
        };

        const handleGlobalUp = () => {
            setDraggingId(null);
        };

        if (draggingId) {
            window.addEventListener('mousemove', handleGlobalMove);
            window.addEventListener('mouseup', handleGlobalUp);
        }

        return () => {
            window.removeEventListener('mousemove', handleGlobalMove);
            window.removeEventListener('mouseup', handleGlobalUp);
        };
    }, [draggingId, offset, onTableMove]);

    const startDrag = (e: React.MouseEvent, table: Table) => {
        if (!editable) return;
        e.stopPropagation();
        if (containerRef.current) {
            const rect = containerRef.current.getBoundingClientRect();
            setOffset({
                x: e.clientX - rect.left - table.coordinates.x,
                y: e.clientY - rect.top - table.coordinates.y
            });
            setDraggingId(table._id);
        }
    };

    return (
        <div
            ref={containerRef}
            className="relative w-full h-[600px] bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg overflow-hidden"
            style={{ backgroundImage: 'radial-gradient(#ccc 1px, transparent 1px)', backgroundSize: '20px 20px' }}
        >
            {tables.map(table => (
                <div
                    key={table._id}
                    onMouseDown={(e) => startDrag(e, table)}
                    onClick={() => onTableClick(table)}
                    className={`absolute flex items-center justify-center shadow-md cursor-pointer transition-shadow hover:shadow-lg ${editable ? 'cursor-move' : 'cursor-pointer'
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
                        zIndex: draggingId === table._id ? 10 : 1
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
