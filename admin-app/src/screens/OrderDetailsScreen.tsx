import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert, ActivityIndicator, Modal, FlatList } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import api from '../api/axios';
import { CheckCircle, XCircle, Truck, User, Clock, MapPin, Phone, ChevronLeft, AlertCircle } from 'lucide-react-native';

const OrderDetailsScreen = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const { orderId } = route.params as { orderId: string };

    const [order, setOrder] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [drivers, setDrivers] = useState<any[]>([]);
    const [modalVisible, setModalVisible] = useState(false);
    const [assigning, setAssigning] = useState(false);

    useEffect(() => {
        fetchOrderDetails();
        fetchDrivers();
    }, [orderId]);

    const fetchOrderDetails = async () => {
        try {
            const res = await api.get(`/orders/${orderId}`);
            setOrder(res.data);
        } catch (error) {
            console.error('Error fetching order details:', error);
            Alert.alert('Error', 'Failed to load order details');
        } finally {
            setLoading(false);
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

    const updateStatus = async (status: string) => {
        try {
            await api.put(`/orders/${orderId}/status`, { status });
            Alert.alert('Success', `Order marked as ${status}`);
            fetchOrderDetails();
        } catch (error: any) {
            Alert.alert('Error', error.response?.data?.message || 'Failed to update status');
        }
    };

    const handleDeleteOrder = async () => {
        try {
            await api.delete(`/orders/${orderId}`);
            Alert.alert('Success', 'Order deleted successfully');
            navigation.goBack();
        } catch (error: any) {
            Alert.alert('Error', error.response?.data?.message || 'Failed to delete order');
        }
    };

    const handleAssignDriver = async (driverId: string) => {
        setAssigning(true);
        try {
            await api.post('/delivery/assign', { orderId, driverId });
            Alert.alert('Success', 'Driver assigned successfully');
            setModalVisible(false);
            fetchOrderDetails();
        } catch (error: any) {
            Alert.alert('Error', error.response?.data?.message || 'Failed to assign driver');
        } finally {
            setAssigning(false);
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#ea580c" />
            </View>
        );
    }

    if (!order) return null;

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <ChevronLeft size={24} color="#1f2937" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Order #{order._id.slice(-6)}</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView style={styles.content}>
                {/* Status Banner */}
                <View style={[styles.statusBanner, getStatusStyle(order.status)]}>
                    <Text style={styles.statusText}>{order.status.replace('_', ' ').toUpperCase()}</Text>
                </View>

                {/* Customer Info */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Customer</Text>
                    <View style={styles.infoRow}>
                        <User size={20} color="#6b7280" />
                        <Text style={styles.infoText}>{order.customerId?.name || 'Guest'}</Text>
                    </View>
                    {order.customerId?.phone && (
                        <View style={styles.infoRow}>
                            <Phone size={20} color="#6b7280" />
                            <Text style={styles.infoText}>{order.customerId.phone}</Text>
                        </View>
                    )}
                    {order.type === 'delivery' && order.deliveryAddress && (
                        <View style={styles.infoRow}>
                            <MapPin size={20} color="#6b7280" />
                            <Text style={styles.infoText}>
                                {typeof order.deliveryAddress === 'string'
                                    ? order.deliveryAddress
                                    : `${order.deliveryAddress.street}, ${order.deliveryAddress.city}`}
                            </Text>
                        </View>
                    )}
                </View>

                {/* Order Items */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Items</Text>
                    {order.items.map((item: any, index: number) => (
                        <View key={index} style={styles.itemRow}>
                            <View style={styles.itemInfo}>
                                <Text style={styles.itemName}>{item.quantity}x {item.name}</Text>
                                {item.modifiers?.map((mod: any, idx: number) => (
                                    <Text key={idx} style={styles.modifierText}>+ {mod.name}</Text>
                                ))}
                            </View>
                            <Text style={styles.itemPrice}>₹{item.price * item.quantity}</Text>
                        </View>
                    ))}
                    <View style={styles.divider} />
                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Total</Text>
                        <Text style={styles.totalAmount}>₹{order.total}</Text>
                    </View>
                </View>

                {/* Driver Info (if assigned) */}
                {order.driverId && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Driver</Text>
                        <View style={styles.infoRow}>
                            <Truck size={20} color="#6b7280" />
                            <Text style={styles.infoText}>{order.driverId.name}</Text>
                        </View>
                        <View style={styles.infoRow}>
                            <Phone size={20} color="#6b7280" />
                            <Text style={styles.infoText}>{order.driverId.phone}</Text>
                        </View>
                    </View>
                )}

                {/* Actions */}
                <View style={styles.actionsSection}>
                    <Text style={styles.sectionTitle}>Actions</Text>
                    <View style={styles.actionButtons}>
                        {/* Master Cancel and Print (Print not implemented on mobile yet) */}
                        <TouchableOpacity
                            style={[styles.actionButton, { backgroundColor: '#fee2e2', marginBottom: 12 }]}
                            onPress={() => Alert.alert('Delete Order', 'Are you sure you want to PERMANENTLY DELETE this order?', [
                                { text: 'No', style: 'cancel' },
                                { text: 'Yes', style: 'destructive', onPress: () => handleDeleteOrder() }
                            ])}
                        >
                            <AlertCircle size={20} color="#ef4444" />
                            <Text style={[styles.actionText, { color: '#ef4444' }]}>Master Cancel</Text>
                        </TouchableOpacity>

                        {/* Change Driver Button */}
                        {order.type === 'delivery' && (order.status === 'ready' || order.status === 'picked_up' || order.status === 'out_for_delivery') && (
                            <TouchableOpacity
                                style={[styles.actionButton, { backgroundColor: '#f3f4f6', borderWidth: 1, borderColor: '#d1d5db' }]}
                                onPress={() => setModalVisible(true)}
                            >
                                <Truck size={20} color="#374151" />
                                <Text style={[styles.actionText, { color: '#374151' }]}>Change Driver</Text>
                            </TouchableOpacity>
                        )}

                        {order.status === 'pending' && (
                            <>
                                <TouchableOpacity
                                    style={[styles.actionButton, styles.cancelButton]}
                                    onPress={() => updateStatus('cancelled')}
                                >
                                    <XCircle size={20} color="#fff" />
                                    <Text style={styles.actionText}>Reject</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.actionButton, styles.assignButton]}
                                    onPress={() => updateStatus('confirmed')}
                                >
                                    <CheckCircle size={20} color="#fff" />
                                    <Text style={styles.actionText}>Confirm</Text>
                                </TouchableOpacity>
                            </>
                        )}

                        {order.status === 'confirmed' && (
                            <TouchableOpacity
                                style={[styles.actionButton, styles.assignButton]}
                                onPress={() => updateStatus('preparing')}
                            >
                                <CheckCircle size={20} color="#fff" />
                                <Text style={styles.actionText}>Start Preparing</Text>
                            </TouchableOpacity>
                        )}

                        {order.status === 'preparing' && (
                            <TouchableOpacity
                                style={[styles.actionButton, styles.purpleButton]}
                                onPress={() => updateStatus('ready')}
                            >
                                <CheckCircle size={20} color="#fff" />
                                <Text style={styles.actionText}>Mark Ready</Text>
                            </TouchableOpacity>
                        )}

                        {order.status === 'ready' && (
                            <>
                                {order.type === 'delivery' ? (
                                    <View style={styles.infoMessage}>
                                        <Truck size={16} color="#6b7280" />
                                        <Text style={styles.infoMessageText}>Waiting for Pickup</Text>
                                        {!order.driverId && (
                                            <TouchableOpacity
                                                style={[styles.actionButton, styles.assignButton, { marginTop: 8 }]}
                                                onPress={() => setModalVisible(true)}
                                            >
                                                <Truck size={20} color="#fff" />
                                                <Text style={styles.actionText}>Assign Driver</Text>
                                            </TouchableOpacity>
                                        )}
                                    </View>
                                ) : order.type === 'takeaway' || order.type === 'pickup' ? (
                                    <TouchableOpacity
                                        style={[styles.actionButton, styles.greenButton]}
                                        onPress={() => updateStatus('completed')}
                                    >
                                        <CheckCircle size={20} color="#fff" />
                                        <Text style={styles.actionText}>Picked Up</Text>
                                    </TouchableOpacity>
                                ) : (
                                    <TouchableOpacity
                                        style={[styles.actionButton, styles.greenButton]}
                                        onPress={() => updateStatus('served')}
                                    >
                                        <User size={20} color="#fff" />
                                        <Text style={styles.actionText}>Served</Text>
                                    </TouchableOpacity>
                                )}
                            </>
                        )}

                        {order.status === 'picked_up' && (
                            <View style={styles.infoMessage}>
                                <Truck size={16} color="#6b7280" />
                                <Text style={styles.infoMessageText}>Picked Up - Waiting for Delivery</Text>
                            </View>
                        )}

                        {order.status === 'out_for_delivery' && (
                            <View style={styles.infoMessage}>
                                <AlertCircle size={16} color="#6b7280" />
                                <Text style={styles.infoMessageText}>Wait for Driver OTP</Text>
                            </View>
                        )}

                        {order.status === 'delivered' && (
                            <TouchableOpacity
                                style={[styles.actionButton, { backgroundColor: '#4b5563' }]}
                                onPress={() => updateStatus('completed')}
                            >
                                <CheckCircle size={20} color="#fff" />
                                <Text style={styles.actionText}>Close Order</Text>
                            </TouchableOpacity>
                        )}

                        {order.status === 'served' && (
                            <TouchableOpacity
                                style={[styles.actionButton, { backgroundColor: '#4b5563' }]}
                                onPress={() => updateStatus('completed')}
                            >
                                <CheckCircle size={20} color="#fff" />
                                <Text style={styles.actionText}>Close & Free Table</Text>
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
                <View style={{ height: 40 }} />
            </ScrollView>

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
            </Modal >
        </View >
    );
};

const getStatusStyle = (status: string) => {
    switch (status) {
        case 'pending': return { backgroundColor: '#fef3c7', borderColor: '#f59e0b' };
        case 'preparing': return { backgroundColor: '#dbeafe', borderColor: '#3b82f6' };
        case 'ready': return { backgroundColor: '#dcfce7', borderColor: '#22c55e' };
        case 'out_for_delivery': return { backgroundColor: '#f3e8ff', borderColor: '#9333ea' };
        case 'delivered': return { backgroundColor: '#d1fae5', borderColor: '#059669' };
        case 'cancelled': return { backgroundColor: '#fee2e2', borderColor: '#ef4444' };
        default: return { backgroundColor: '#f3f4f6', borderColor: '#9ca3af' };
    }
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f9fafb',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: 16,
        paddingTop: 60,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb',
    },
    backButton: {
        padding: 8,
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1f2937',
    },
    content: {
        flex: 1,
        padding: 16,
    },
    statusBanner: {
        padding: 12,
        borderRadius: 8,
        borderWidth: 1,
        alignItems: 'center',
        marginBottom: 16,
    },
    statusText: {
        fontWeight: 'bold',
        fontSize: 16,
        color: '#1f2937',
    },
    section: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#1f2937',
        marginBottom: 12,
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
        gap: 12,
    },
    infoText: {
        fontSize: 15,
        color: '#4b5563',
        flex: 1,
    },
    itemRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    itemInfo: {
        flex: 1,
    },
    itemName: {
        fontSize: 15,
        fontWeight: '500',
        color: '#1f2937',
    },
    modifierText: {
        fontSize: 13,
        color: '#6b7280',
        marginTop: 2,
    },
    itemPrice: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1f2937',
    },
    divider: {
        height: 1,
        backgroundColor: '#e5e7eb',
        marginVertical: 12,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    totalLabel: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#1f2937',
    },
    totalAmount: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#ea580c',
    },
    actionsSection: {
        marginBottom: 24,
    },
    actionButtons: {
        gap: 12,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 12,
        gap: 8,
    },
    acceptButton: { backgroundColor: '#ea580c' },
    readyButton: { backgroundColor: '#16a34a' },
    assignButton: { backgroundColor: '#2563eb' },
    cancelButton: { backgroundColor: '#ef4444' },
    purpleButton: { backgroundColor: '#9333ea' },
    greenButton: { backgroundColor: '#16a34a' },
    actionText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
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
    infoMessage: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 12,
        backgroundColor: '#f3f4f6',
        borderRadius: 8,
        gap: 8,
    },
    infoMessageText: {
        color: '#6b7280',
        fontStyle: 'italic',
        fontSize: 14,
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

export default OrderDetailsScreen;
