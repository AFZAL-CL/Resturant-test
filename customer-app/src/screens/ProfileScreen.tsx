import React, { useState, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, RefreshControl } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { Clock, MapPin, ChevronRight, Bell } from 'lucide-react-native';

const ProfileScreen = () => {
    const { user, logout } = useAuth();
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useFocusEffect(
        useCallback(() => {
            fetchMyOrders();
        }, [])
    );

    const fetchMyOrders = async () => {
        try {
            const res = await api.get('/orders/my-orders');
            setOrders(res.data);
        } catch (error) {
            console.error('Error fetching orders:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchMyOrders();
    };

    const navigation = useNavigation();

    const renderOrderItem = ({ item }: { item: any }) => (
        <TouchableOpacity
            style={styles.orderCard}
            onPress={() => (navigation.navigate as any)('OrderDetails', { orderId: item._id })}
        >
            <View style={styles.orderHeader}>
                <Text style={styles.orderDate}>
                    {new Date(item.createdAt).toLocaleDateString()}
                </Text>
                <Text style={[styles.status, getStatusStyle(item.status)]}>
                    {item.status.replace('_', ' ')}
                </Text>
            </View>
            <View style={styles.orderDetails}>
                <Text style={styles.orderTotal}>₹{item.total}</Text>
                <Text style={styles.itemCount}>{item.items.length} items</Text>
            </View>
            {item.type === 'delivery' && (
                <View style={styles.deliveryInfo}>
                    <MapPin size={14} color="#6b7280" style={{ marginRight: 4 }} />
                    <Text style={styles.address} numberOfLines={1}>
                        {item.deliveryAddress?.street}
                    </Text>
                </View>
            )}
        </TouchableOpacity>
    );

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'delivered': return { color: '#16a34a' };
            case 'cancelled': return { color: '#ef4444' };
            default: return { color: '#ea580c' };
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
            <View style={styles.header}>
                <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{user?.name?.charAt(0) || 'U'}</Text>
                </View>
                <Text style={styles.name}>{user?.name}</Text>
                <Text style={styles.email}>{user?.email}</Text>

                <TouchableOpacity style={styles.logoutButton} onPress={logout}>
                    <Text style={styles.logoutText}>Sign Out</Text>
                </TouchableOpacity>
            </View>

            <TouchableOpacity
                style={styles.notificationBanner}
                onPress={() => (navigation.navigate as any)('Notifications')}
            >
                <Bell size={20} color="#ea580c" />
                <Text style={styles.notificationText}>View Notifications</Text>
                <ChevronRight size={20} color="#9ca3af" />
            </TouchableOpacity>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Order History</Text>
                <FlatList
                    data={orders}
                    renderItem={renderOrderItem}
                    keyExtractor={item => item._id}
                    contentContainerStyle={styles.list}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={
                        <Text style={styles.emptyText}>No orders yet</Text>
                    }
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#ea580c']} />
                    }
                />
            </View>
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
        backgroundColor: '#fff',
        padding: 20,
        paddingTop: 60,
        alignItems: 'center',
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb',
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#fff7ed',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    avatarText: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#ea580c',
    },
    name: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1f2937',
    },
    email: {
        fontSize: 14,
        color: '#6b7280',
        marginBottom: 16,
    },
    logoutButton: {
        paddingHorizontal: 20,
        paddingVertical: 8,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#ef4444',
    },
    logoutText: {
        color: '#ef4444',
        fontWeight: '600',
    },
    notificationBanner: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        padding: 16,
        marginHorizontal: 20,
        marginTop: 20,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    notificationText: {
        flex: 1,
        marginLeft: 12,
        fontSize: 16,
        fontWeight: '600',
        color: '#1f2937',
    },
    section: {
        flex: 1,
        padding: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1f2937',
        marginBottom: 16,
    },
    list: {
        paddingBottom: 20,
    },
    orderCard: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    orderHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    orderDate: {
        fontSize: 14,
        color: '#6b7280',
    },
    status: {
        fontSize: 14,
        fontWeight: '600',
        textTransform: 'uppercase',
    },
    orderDetails: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    orderTotal: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#1f2937',
    },
    itemCount: {
        fontSize: 14,
        color: '#6b7280',
    },
    deliveryInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 8,
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: '#f3f4f6',
    },
    address: {
        fontSize: 12,
        color: '#6b7280',
        flex: 1,
    },
    emptyText: {
        textAlign: 'center',
        color: '#9ca3af',
        marginTop: 40,
    },
});

export default ProfileScreen;
