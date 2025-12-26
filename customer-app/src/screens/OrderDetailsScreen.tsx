import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import api from '../api/axios';
import { CheckCircle, Clock, MapPin, Truck, ChevronLeft } from 'lucide-react-native';

import { useSocket } from '../context/SocketContext';

const OrderDetailsScreen = () => {
    const route = useRoute();
    const navigation = useNavigation();
    const { orderId } = route.params as { orderId: string };
    const [order, setOrder] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const { socket } = useSocket();

    useEffect(() => {
        fetchOrderDetails();
    }, []);

    useEffect(() => {
        if (!socket) return;

        const handleOrderUpdate = (updatedOrder: any) => {
            if (updatedOrder._id === orderId) {
                setOrder(updatedOrder);
            }
        };

        socket.on('orderUpdated', handleOrderUpdate);

        return () => {
            socket.off('orderUpdated', handleOrderUpdate);
        };
    }, [socket, orderId]);

    const fetchOrderDetails = async () => {
        try {
            const res = await api.get(`/orders/${orderId}`);
            setOrder(res.data);
        } catch (error) {
            console.error('Error fetching order details:', error);
        } finally {
            setLoading(false);
        }
    };

    const steps = [
        { key: 'pending', label: 'Order Placed', icon: Clock },
        { key: 'preparing', label: 'Preparing', icon: Clock },
        { key: 'ready', label: 'Ready', icon: CheckCircle },
        { key: 'out_for_delivery', label: 'Out for Delivery', icon: Truck },
        { key: 'delivered', label: 'Delivered', icon: CheckCircle },
    ];

    const getCurrentStepIndex = () => {
        if (!order) return 0;
        const status = order.status;
        if (status === 'completed') return steps.length;
        if (status === 'cancelled') return -1;
        return steps.findIndex(s => s.key === status);
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#ea580c" />
            </View>
        );
    }

    if (!order) {
        return (
            <View style={styles.container}>
                <Text>Order not found</Text>
            </View>
        );
    }

    const currentStep = getCurrentStepIndex();

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <ChevronLeft size={24} color="#1f2937" />
                </TouchableOpacity>
                <Text style={styles.title}>Order #{order._id.slice(-6)}</Text>
            </View>

            <ScrollView style={styles.content}>
                {/* Status Timeline */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Order Status</Text>
                    <View style={styles.timeline}>
                        {steps.map((step, index) => {
                            const isActive = index <= currentStep;
                            const isLast = index === steps.length - 1;
                            const Icon = step.icon;

                            return (
                                <View key={step.key} style={styles.timelineItem}>
                                    <View style={styles.timelineLeft}>
                                        <View style={[styles.dot, isActive && styles.activeDot]}>
                                            <Icon size={12} color={isActive ? '#fff' : '#9ca3af'} />
                                        </View>
                                        {!isLast && <View style={[styles.line, isActive && styles.activeLine]} />}
                                    </View>
                                    <View style={styles.timelineContent}>
                                        <Text style={[styles.stepLabel, isActive && styles.activeStepLabel]}>
                                            {step.label}
                                        </Text>
                                    </View>
                                </View>
                            );
                        })}
                    </View>
                </View>

                {/* Delivery Info */}
                {order.type === 'delivery' && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Delivery Details</Text>
                        <View style={styles.infoRow}>
                            <MapPin size={20} color="#6b7280" />
                            <Text style={styles.infoText}>{order.deliveryAddress?.street}</Text>
                        </View>
                        {order.driverId && (
                            <View style={styles.driverInfo}>
                                <Text style={styles.driverLabel}>Driver Assigned:</Text>
                                <Text style={styles.driverName}>{order.driverId.name}</Text>
                                <Text style={styles.driverPhone}>{order.driverId.phone}</Text>
                            </View>
                        )}
                        {order.deliveryDetails?.otp && order.status !== 'delivered' && (
                            <View style={styles.otpContainer}>
                                <Text style={styles.otpLabel}>Share OTP with Driver:</Text>
                                <Text style={styles.otpValue}>{order.deliveryDetails.otp}</Text>
                            </View>
                        )}
                    </View>
                )}

                {/* Order Items */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Items</Text>
                    {order.items.map((item: any, index: number) => (
                        <View key={index} style={styles.itemRow}>
                            <Text style={styles.itemQuantity}>{item.quantity}x</Text>
                            <Text style={styles.itemName}>{item.name}</Text>
                            <Text style={styles.itemPrice}>₹{item.totalPrice}</Text>
                        </View>
                    ))}
                    <View style={styles.totalRow}>
                        <Text style={styles.totalLabel}>Total</Text>
                        <Text style={styles.totalValue}>₹{order.total}</Text>
                    </View>
                </View>
            </ScrollView>
        </View>
    );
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
        padding: 20,
        paddingTop: 60,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb',
    },
    backButton: {
        marginRight: 16,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1f2937',
    },
    content: {
        padding: 20,
    },
    section: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        marginBottom: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1f2937',
        marginBottom: 16,
    },
    timeline: {
        marginLeft: 8,
    },
    timelineItem: {
        flexDirection: 'row',
        marginBottom: 0,
        height: 60,
    },
    timelineLeft: {
        alignItems: 'center',
        marginRight: 16,
        width: 24,
    },
    dot: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#e5e7eb',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1,
    },
    activeDot: {
        backgroundColor: '#ea580c',
    },
    line: {
        width: 2,
        flex: 1,
        backgroundColor: '#e5e7eb',
        position: 'absolute',
        top: 24,
        bottom: -24, // Extend to next dot
        left: 11,
    },
    activeLine: {
        backgroundColor: '#ea580c',
    },
    timelineContent: {
        flex: 1,
        justifyContent: 'flex-start',
        paddingTop: 2,
    },
    stepLabel: {
        fontSize: 16,
        color: '#9ca3af',
    },
    activeStepLabel: {
        color: '#1f2937',
        fontWeight: '600',
    },
    infoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    infoText: {
        marginLeft: 12,
        fontSize: 16,
        color: '#4b5563',
        flex: 1,
    },
    driverInfo: {
        marginTop: 12,
        padding: 12,
        backgroundColor: '#f3f4f6',
        borderRadius: 8,
    },
    driverLabel: {
        fontSize: 12,
        color: '#6b7280',
        marginBottom: 4,
    },
    driverName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#1f2937',
    },
    driverPhone: {
        fontSize: 14,
        color: '#4b5563',
    },
    otpContainer: {
        marginTop: 16,
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#fff7ed',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#fdba74',
    },
    otpLabel: {
        fontSize: 14,
        color: '#ea580c',
        marginBottom: 4,
    },
    otpValue: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#ea580c',
        letterSpacing: 4,
    },
    itemRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    itemQuantity: {
        fontWeight: 'bold',
        width: 30,
        color: '#ea580c',
    },
    itemName: {
        flex: 1,
        color: '#1f2937',
    },
    itemPrice: {
        fontWeight: '600',
        color: '#1f2937',
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#e5e7eb',
    },
    totalLabel: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1f2937',
    },
    totalValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#ea580c',
    },
});

export default OrderDetailsScreen;
