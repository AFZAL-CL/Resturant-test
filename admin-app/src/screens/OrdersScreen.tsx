import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, Modal } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { CheckCircle, XCircle, Truck, Clock, User } from 'lucide-react-native';

const OrdersScreen = () => {
    const navigation = useNavigation();
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const { user } = useAuth();
    const { socket } = useSocket();

    // Driver Assignment State
    const [modalVisible, setModalVisible] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState<any>(null);
    const [drivers, setDrivers] = useState<any[]>([]);
    const [assigning, setAssigning] = useState(false);

    useEffect(() => {
        fetchOrders();
        fetchDrivers();
    }, []);

    useEffect(() => {
        if (socket) {
            socket.on('newOrder', (newOrder: any) => {
                setOrders(prev => [newOrder, ...prev]);
            });
            socket.on('orderUpdated', (updatedOrder: any) => {
                setOrders(prev => prev.map(o => o._id === updatedOrder._id ? updatedOrder : o));
            });
            return () => {
                socket.off('newOrder');
                socket.off('orderUpdated');
            };
        }
    }, [socket]);

    const fetchOrders = async () => {
        try {
            // Fetch all active orders for the branch (assuming branchId is in user or we fetch all)
            // For now, fetching all.
            const res = await api.get('/orders');
            setOrders(res.data);
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const fetchDrivers = async () => {
        try {
            const res = await api.get('/users?role=driver');
            setDrivers(res.data);
        } catch (error) {
            console.error('Error fetching drivers:', error);
        }
    };

    const updateStatus = async (orderId: string, status: string) => {
        try {
            await api.put(`/orders/${orderId}/status`, { status });
            Alert.alert('Success', `Order marked as ${status}`);
            fetchOrders(); // Refresh to get latest state
        } catch (error: any) {
            Alert.alert('Error', error.response?.data?.message || 'Failed to update status');
        }
    };

    const handleAssignDriver = async (driverId: string) => {
        if (!selectedOrder) return;
        setAssigning(true);
        try {
            await api.post(`/delivery/jobs/${selectedOrder._id}/assign`, { driverId });
            Alert.alert('Success', 'Driver assigned successfully');
            setModalVisible(false);
            fetchOrders();
        } catch (error: any) {
            Alert.alert('Error', error.response?.data?.message || 'Failed to assign driver');
        } finally {
            setAssigning(false);
        }
    };

    const renderOrderItem = ({ item }: { item: any }) => (
        <TouchableOpacity
            style={styles.card}
            onPress={() => (navigation.navigate as any)('OrderDetails', { orderId: item._id })}
        >
            <View style={styles.cardHeader}>
                <Text style={styles.orderId}>#{item._id.slice(-6)}</Text>
                <View style={[styles.statusBadge, getStatusStyle(item.status)]}>
                    <Text style={styles.statusText}>{item.status.replace('_', ' ')}</Text>
                </View>
            </View>

            <View style={styles.details}>
                <Text style={styles.customerName}>{item.customerId?.name || 'Guest'}</Text>
                <Text style={styles.type}>{item.type === 'delivery' ? 'Delivery' : 'Dine-in'}</Text>
                <Text style={styles.total}>₹{item.total}</Text>
            </View>

            <View style={styles.itemsList}>
                {item.items.map((i: any, idx: number) => (
                    <Text key={idx} style={styles.itemText}>{i.quantity}x {i.name}</Text>
                ))}
            </View>

            <View style={styles.actions}>
                {/* Only show primary action here, rest in details */}
                <Text style={{ color: '#9ca3af', fontSize: 12 }}>Tap to manage</Text>
            </View>
        </TouchableOpacity>
    );

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'pending': return { backgroundColor: '#fef3c7' }; // Yellow
            case 'preparing': return { backgroundColor: '#dbeafe' }; // Blue
            case 'ready': return { backgroundColor: '#dcfce7' }; // Green
            case 'out_for_delivery': return { backgroundColor: '#f3e8ff' }; // Purple
            default: return { backgroundColor: '#f3f4f6' }; // Gray
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#ea580c" />
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <FlatList
                data={orders}
                renderItem={renderOrderItem}
                keyExtractor={item => item._id}
                contentContainerStyle={styles.list}
                refreshing={refreshing}
                onRefresh={() => {
                    setRefreshing(true);
                    fetchOrders();
                }}
            />

            {/* Driver Assignment Modal */}
            <Modal
                visible={modalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalContainer}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Assign Driver</Text>
                        <FlatList
                            data={drivers}
                            keyExtractor={item => item._id}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={[
                                        styles.driverItem,
                                        !item.driverDetails?.isAvailable && styles.driverBusy
                                    ]}
                                    onPress={() => item.driverDetails?.isAvailable && handleAssignDriver(item._id)}
                                    disabled={!item.driverDetails?.isAvailable || assigning}
                                >
                                    <View>
                                        <Text style={styles.driverName}>{item.name}</Text>
                                        <Text style={styles.driverStatus}>
                                            {item.driverDetails?.isAvailable ? 'Available' : 'Busy'}
                                        </Text>
                                    </View>
                                    {!item.driverDetails?.isAvailable && (
                                        <Clock size={16} color="#ef4444" />
                                    )}
                                </TouchableOpacity>
                            )}
                        />
                        <TouchableOpacity
                            style={styles.closeButton}
                            onPress={() => setModalVisible(false)}
                        >
                            <Text style={styles.closeButtonText}>Cancel</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f3f4f6',
        paddingTop: 60,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    list: {
        padding: 16,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    orderId: {
        fontWeight: 'bold',
        fontSize: 16,
        color: '#1f2937',
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    statusText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#374151',
        textTransform: 'uppercase',
    },
    details: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    customerName: {
        fontWeight: '600',
        color: '#4b5563',
    },
    type: {
        color: '#6b7280',
    },
    total: {
        fontWeight: 'bold',
        color: '#ea580c',
    },
    itemsList: {
        backgroundColor: '#f9fafb',
        padding: 8,
        borderRadius: 8,
        marginBottom: 12,
    },
    itemText: {
        color: '#4b5563',
        fontSize: 14,
        marginBottom: 2,
    },
    actions: {
        flexDirection: 'row',
        justifyContent: 'flex-end',
        gap: 8,
    },
    actionButton: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 8,
        flexDirection: 'row',
        alignItems: 'center',
    },
    acceptButton: {
        backgroundColor: '#ea580c',
    },
    readyButton: {
        backgroundColor: '#16a34a',
    },
    assignButton: {
        backgroundColor: '#2563eb',
    },
    cancelButton: {
        backgroundColor: '#ef4444',
    },
    purpleButton: {
        backgroundColor: '#9333ea',
    },
    greenButton: {
        backgroundColor: '#16a34a',
    },
    actionText: {
        color: '#fff',
        fontWeight: '600',
        fontSize: 14,
    },
    modalContainer: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        padding: 20,
    },
    modalContent: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        maxHeight: '80%',
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 16,
        textAlign: 'center',
    },
    driverItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb',
    },
    driverBusy: {
        opacity: 0.5,
    },
    driverName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1f2937',
    },
    driverStatus: {
        fontSize: 12,
        color: '#6b7280',
    },
    closeButton: {
        marginTop: 16,
        padding: 12,
        alignItems: 'center',
        backgroundColor: '#f3f4f6',
        borderRadius: 8,
    },
    closeButtonText: {
        color: '#374151',
        fontWeight: '600',
    },
});

export default OrdersScreen;
