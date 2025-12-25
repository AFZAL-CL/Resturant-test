import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/axios';

const QRHandler = () => {
    const { tableId } = useParams<{ tableId: string }>();
    const navigate = useNavigate();

    useEffect(() => {
        const handleScan = async () => {
            if (!tableId) return;

            try {
                // 1. Fetch table details to get branchId and number
                // We need a new endpoint or use existing getTableById if available
                // Or we can just assume we need to fetch the table to validate it.
                // Let's assume we have `GET /tables/:id`

                const res = await api.get(`/tables/${tableId}`);
                const table = res.data;

                if (table) {
                    // 2. Store in local storage
                    localStorage.setItem('activeTableId', table._id);
                    localStorage.setItem('activeTableNumber', table.number);
                    localStorage.setItem('activeBranchId', table.branchId);

                    // 3. Redirect to Menu
                    // We need branchId for the menu route
                    navigate(`/menu/${table.branchId}`);
                } else {
                    alert('Invalid QR Code: Table not found.');
                    navigate('/');
                }
            } catch (error) {
                console.error('Error processing QR code:', error);
                alert('Failed to process QR code.');
                navigate('/');
            }
        };

        handleScan();
    }, [tableId, navigate]);

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50">
            <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
                <h2 className="text-xl font-semibold text-gray-700">Scanning Table...</h2>
                <p className="text-gray-500">Please wait while we set up your session.</p>
            </div>
        </div>
    );
};

export default QRHandler;
