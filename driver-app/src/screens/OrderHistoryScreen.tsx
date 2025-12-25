import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, RefreshControl, Modal } from 'react-native';
import api from '../api/axios';
import { Clock, MapPin, User, Calendar, X } from 'lucide-react-native';

const OrderHistoryScreen = () => {
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [selectedImage, setSelectedImage] = useState<string | null>(null);

    const fetchHistory = async () => {
        try {
            const res = await api.get('/driver/orders?type=history');
            setOrders(res.data);
        } catch (error) {
            console.error('Error fetching history:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchHistory();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchHistory();
    };

    const formatDate = (dateString: string) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleString();
    };

    const renderItem = ({ item }: { item: any }) => (
        <View style={styles.card}>
            <View style={styles.header}>
                <Text style={styles.orderId}>Order #{item._id.slice(-6)}</Text>
                <View style={[styles.badge, { backgroundColor: '#dcfce7' }]}>
                    <Text style={[styles.badgeText, { color: '#166534' }]}>{item.status}</Text>
                </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.section}>
                <View style={styles.row}>
                    <User size={16} color="#6b7280" />
                    <Text style={styles.text}>{item.customerId?.name || item.guestInfo?.name || 'Guest'}</Text>
                </View>
                <View style={styles.row}>
                    <MapPin size={16} color="#6b7280" />
                    <Text style={styles.text} numberOfLines={2}>
                        {typeof item.deliveryAddress === 'string'
                            ? item.deliveryAddress
                            : item.deliveryAddress?.street || 'No address'}
                    </Text>
                </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Timeline</Text>
                <View style={styles.timelineRow}>
                    <View style={styles.timelineItem}>
                        <Text style={styles.timelineLabel}>Picked Up</Text>
                        <Text style={styles.timelineTime}>{formatDate(item.deliveryDetails?.pickedUpAt)}</Text>
                    </View>
                    <View style={styles.timelineItem}>
                        <Text style={styles.timelineLabel}>Delivered</Text>
                        <Text style={styles.timelineTime}>{formatDate(item.deliveryDetails?.deliveredAt)}</Text>
                    </View>
                </View>
            </View>

            {item.deliveryDetails?.proofImage && (
                <>
                    <View style={styles.divider} />
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Proof of Pickup</Text>
                        <TouchableOpacity onPress={() => setSelectedImage(item.deliveryDetails.proofImage)}>
                            <Image
                                source={{ uri: item.deliveryDetails.proofImage }}
                                style={styles.thumbnail}
                            />
                        </TouchableOpacity>
                    </View>
                </>
            )}
        </View>
    );

    return (
        <View style={styles.container}>
            <FlatList
                data={orders}
                renderItem={renderItem}
                keyExtractor={item => item._id}
                contentContainerStyle={styles.listContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                ListEmptyComponent={
                    !loading ? (
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>No completed orders yet</Text>
                        </View>
                    ) : null
                }
            />

            <Modal visible={!!selectedImage} transparent={true} animationType="fade">
                <View style={styles.modalContainer}>
                    <TouchableOpacity style={styles.closeButton} onPress={() => setSelectedImage(null)}>
                        <X color="#fff" size={30} />
                    </TouchableOpacity>
                    {selectedImage && (
                        <Image
                            source={{ uri: selectedImage }}
                            style={styles.fullImage}
                            resizeMode="contain"
                        />
                    )}
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f3f4f6',
    },
    listContent: {
        padding: 16,
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    orderId: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#111827',
    },
    badge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    badgeText: {
        fontSize: 12,
        fontWeight: '600',
        textTransform: 'capitalize',
    },
    divider: {
        height: 1,
        backgroundColor: '#e5e7eb',
        marginVertical: 12,
    },
    section: {
        gap: 8,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 4,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    text: {
        fontSize: 14,
        color: '#4b5563',
        flex: 1,
    },
    timelineRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    timelineItem: {
        flex: 1,
    },
    timelineLabel: {
        fontSize: 12,
        color: '#6b7280',
        marginBottom: 2,
    },
    timelineTime: {
        fontSize: 14,
        color: '#111827',
        fontWeight: '500',
    },
    thumbnail: {
        width: 80,
        height: 80,
        borderRadius: 8,
        backgroundColor: '#e5e7eb',
    },
    emptyContainer: {
        padding: 40,
        alignItems: 'center',
    },
    emptyText: {
        color: '#6b7280',
        fontSize: 16,
    },
    modalContainer: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.9)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    fullImage: {
        width: '100%',
        height: '80%',
    },
    closeButton: {
        position: 'absolute',
        top: 40,
        right: 20,
        zIndex: 1,
        padding: 10,
    }
});

export default OrderHistoryScreen;
