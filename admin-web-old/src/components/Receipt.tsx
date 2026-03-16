import React from 'react';

interface OrderItem {
    name: string;
    quantity: number;
    price: number;
}

interface Order {
    _id: string;
    createdAt: string;
    type: string;
    items: OrderItem[];
    subtotal?: number;
    tax?: number;
    total: number;
    tableId?: { number: string };
    customerId?: { name: string; phone: string };
    guestInfo?: { name: string; phone: string };
}

interface ReceiptProps {
    order: Order;
}

export const Receipt = React.forwardRef<HTMLDivElement, ReceiptProps>(({ order }, ref) => {
    const customerName = order.customerId?.name || order.guestInfo?.name || 'Guest';
    const customerPhone = order.customerId?.phone || order.guestInfo?.phone || '';

    return (
        <div ref={ref} className="p-4 bg-white text-black font-mono text-sm w-[80mm] mx-auto">
            <div className="text-center mb-4">
                <h1 className="text-xl font-bold">Test Restaurant</h1>
                <p>123 Food Street, Flavor Town</p>
                <p>Tel: +91 98765 43210</p>
            </div>

            <div className="border-b border-black pb-2 mb-2">
                <p>Order #: {order._id.slice(-6)}</p>
                <p>Date: {new Date(order.createdAt).toLocaleString()}</p>
                <p>Type: {order.type.toUpperCase()}</p>
                {order.tableId && <p>Table: {order.tableId.number}</p>}
                <p>Customer: {customerName}</p>
                {customerPhone && <p>Phone: {customerPhone}</p>}
            </div>

            <table className="w-full mb-4">
                <thead>
                    <tr className="border-b border-black">
                        <th className="text-left">Item</th>
                        <th className="text-right">Qty</th>
                        <th className="text-right">Price</th>
                    </tr>
                </thead>
                <tbody>
                    {order.items.map((item, index) => (
                        <tr key={index}>
                            <td className="py-1">{item.name}</td>
                            <td className="text-right">{item.quantity}</td>
                            <td className="text-right">{(item.price * item.quantity).toFixed(2)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <div className="border-t border-black pt-2 mb-4">
                <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>{order.subtotal ? order.subtotal.toFixed(2) : (order.total * 0.9).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                    <span>Tax (5%):</span>
                    <span>{order.tax ? order.tax.toFixed(2) : (order.total * 0.05).toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg mt-2">
                    <span>Total:</span>
                    <span>₹{order.total.toFixed(2)}</span>
                </div>
            </div>

            <div className="text-center text-xs">
                <p>Thank you for dining with us!</p>
                <p>Please visit again.</p>
            </div>
        </div>
    );
});

Receipt.displayName = 'Receipt';
