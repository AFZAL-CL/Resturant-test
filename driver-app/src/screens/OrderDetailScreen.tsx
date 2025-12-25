import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Alert, ActivityIndicator, Image, Linking } from 'react-native';
import api from '../api/axios';
import { MapPin, Phone, DollarSign, Package, CheckCircle, Camera, Truck } from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';

const OrderDetailScreen = ({ route, navigation }: any) => {
    const { orderId } = route.params;
    const [order, setOrder] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [otp, setOtp] = useState('');
    const [verifying, setVerifying] = useState(false);
    const [uploading, setUploading] = useState(false);

    useEffect(() => {
        fetchOrderDetails();
    }, []);

    const fetchOrderDetails = async () => {
        try {
            const res = await api.get(`/orders/${orderId}`);
            setOrder(res.data);
        } catch (error) {
            console.error('Error fetching order details:', error);
            Alert.alert('Error', 'Failed to load order details');
            navigation.goBack();
        } finally {
            setLoading(false);
        }
    };

    const pickImage = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission needed', 'Camera permission is required to take proof photo.');
            return;
        }

        let result = await ImagePicker.launchCameraAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.5,
            base64: true,
        });

        if (!result.canceled && result.assets && result.assets.length > 0) {
            const asset = result.assets[0];
            const base64Img = `data:image/jpeg;base64,${asset.base64}`;
            confirmPickup(base64Img);
        }
    };

    const confirmPickup = async (base64Img: string) => {
        setUploading(true);
        try {
            await api.put(`/orders/${orderId}/status`, {
                status: 'picked_up',
                proofImage: base64Img
            });
            await fetchOrderDetails();
            Alert.alert('Success', 'Order picked up!');
        } catch (error: any) {
            console.error(error);
            Alert.alert('Error', error.response?.data?.message || 'Failed to update status');
        } finally {
            setUploading(false);
        }
    };

    const handleOutForDelivery = async () => {
        setUploading(true);
        try {
            await api.put(`/orders/${orderId}/status`, {
                status: 'out_for_delivery'
            });
            await fetchOrderDetails();
            Alert.alert('Success', 'Order is now out for delivery!');
        } catch (error: any) {
            Alert.alert('Error', error.response?.data?.message || 'Failed to update status');
        } finally {
            setUploading(false);
        }
    };

    const openNavigation = () => {
        if (order.deliveryAddress?.coordinates && order.deliveryAddress.coordinates.length === 2) {
            const [lat, lng] = order.deliveryAddress.coordinates;
            const url = `google.navigation:q=${lat},${lng}`;
            Linking.openURL(url).catch(err => console.error('An error occurred', err));
        } else {
            Alert.alert('No Location', 'Customer did not pin their location.');
        }
    };

    const handleRejectOrder = async () => {
        Alert.alert(
            'Reject Order',
            'Are you sure you want to reject this order? It will be assigned to another driver.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Reject',
                    style: 'destructive',
                    onPress: async () => {
                        setUploading(true);
                        try {
                            await api.post(`/delivery/jobs/${orderId}/reject`);
                            Alert.alert('Rejected', 'Order rejected successfully');
                            navigation.goBack();
                        } catch (error: any) {
                            Alert.alert('Error', error.response?.data?.message || 'Failed to reject order');
                        } finally {
                            setUploading(false);
                        }
                    }
                }
            ]
        );
    };

    const handleVerifyOtp = async () => {
        if (otp.length !== 4) {
            Alert.alert('Invalid OTP', 'Please enter a 4-digit OTP');
            return;
        }

        setVerifying(true);
        try {
            await api.post(`/delivery/jobs/${orderId}/verify-otp`, { otp });
            Alert.alert('Success', 'Delivery verified and completed!', [
                { text: 'OK', onPress: () => navigation.goBack() }
            ]);
        } catch (error: any) {
            Alert.alert('Verification Failed', error.response?.data?.message || 'Invalid OTP');
        } finally {
            setVerifying(false);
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
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.orderId}>Order #{order._id.slice(-6)}</Text>
                <Text style={[styles.status, order.status === 'out_for_delivery' && styles.statusOutForDelivery]}>
                    {order.status.replace(/_/g, ' ')}
                </Text>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Customer Details</Text>
                <View style={styles.row}>
                    <View style={styles.iconContainer}>
                        <MapPin size={20} color="#ea580c" />
                    </View>
                    <View style={styles.info}>
                        <Text style={styles.name}>{order.customerId?.name || 'Guest'}</Text>
                        <Text style={styles.address}>{order.deliveryAddress?.street}, {order.deliveryAddress?.city}</Text>
                        <Text style={styles.phone}>{order.customerId?.phone}</Text>
                    </View>
                </View>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Order Items</Text>
                {order.items.map((item: any, index: number) => (
                    <View key={index} style={styles.itemRow}>
                        <Text style={styles.itemQuantity}>{item.quantity}x</Text>
                        <Text style={styles.itemName}>{item.name}</Text>
                        <Text style={styles.itemPrice}>₹{item.price * item.quantity}</Text>
                    </View>
                ))}
                <View style={styles.divider} />
                <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>Total to Collect</Text>
                    <Text style={styles.totalAmount}>₹{order.total}</Text>
                </View>
            </View>

            {/* Action Buttons */}
            <View style={styles.actionSection}>
                {order.status === 'ready' && (
                    <>
                        <TouchableOpacity
                            style={styles.actionButton}
                            onPress={pickImage}
                            disabled={uploading}
                        >
                            {uploading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <>
                                    <Camera size={24} color="#fff" style={{ marginRight: 8 }} />
                                    <Text style={styles.actionButtonText}>Pick Up Order (Photo)</Text>
                                </>
                            )}
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.actionButton, styles.rejectButton]}
                            onPress={handleRejectOrder}
                            disabled={uploading}
                        >
                            <Text style={styles.actionButtonText}>Reject Order</Text>
                        </TouchableOpacity>
                    </>
                )}

                {order.status === 'picked_up' && (
                    <TouchableOpacity
                        style={styles.actionButton}
                        onPress={handleOutForDelivery}
                        disabled={uploading}
                    >
                        {uploading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <>
                                <Truck size={24} color="#fff" style={{ marginRight: 8 }} />
                                <Text style={styles.actionButtonText}>Start Delivery</Text>
                            </>
                        )}
                    </TouchableOpacity>
                )}

                {order.status === 'out_for_delivery' && order.deliveryAddress?.coordinates && (
                    <TouchableOpacity
                        style={[styles.actionButton, { backgroundColor: '#2563eb' }]} // Blue color
                        onPress={openNavigation}
                    >
                        <MapPin size={24} color="#fff" style={{ marginRight: 8 }} />
                        <Text style={styles.actionButtonText}>Navigate to Customer</Text>
                    </TouchableOpacity>
                )}
            </View>

            {order.status === 'out_for_delivery' && (
                <View style={styles.otpSection}>
                    <Text style={styles.otpTitle}>Complete Delivery</Text>
                    <Text style={styles.otpSubtitle}>Ask customer for 4-digit OTP</Text>

                    <View style={styles.otpInputContainer}>
                        <TextInput
                            style={styles.otpInput}
                            value={otp}
                            onChangeText={setOtp}
                            placeholder="0000"
                            keyboardType="number-pad"
                            maxLength={4}
                        />
                    </View>

                    <TouchableOpacity
                        style={styles.verifyButton}
                        onPress={handleVerifyOtp}
                        disabled={verifying}
                    >
                        {verifying ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.verifyButtonText}>Verify & Complete</Text>
                        )}
                    </TouchableOpacity>
                </View>
            )}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f3f4f6',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        backgroundColor: '#fff',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb',
    },
    orderId: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1f2937',
    },
    status: {
        fontSize: 16,
        color: '#ea580c',
        fontWeight: '600',
        marginTop: 4,
        textTransform: 'uppercase',
    },
    section: {
        backgroundColor: '#fff',
        marginTop: 16,
        padding: 20,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#374151',
        marginBottom: 16,
    },
    row: {
        flexDirection: 'row',
    },
    iconContainer: {
        width: 40,
        height: 40,
        backgroundColor: '#fff7ed',
        borderRadius: 20,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    info: {
        flex: 1,
    },
    name: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1f2937',
    },
    address: {
        fontSize: 14,
        color: '#6b7280',
        marginTop: 4,
        lineHeight: 20,
    },
    phone: {
        fontSize: 14,
        color: '#ea580c',
        marginTop: 4,
        fontWeight: '500',
    },
    itemRow: {
        flexDirection: 'row',
        marginBottom: 12,
        alignItems: 'center',
    },
    itemQuantity: {
        fontSize: 14,
        fontWeight: '600',
        color: '#ea580c',
        width: 30,
    },
    itemName: {
        flex: 1,
        fontSize: 14,
        color: '#374151',
    },
    itemPrice: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
    },
    divider: {
        height: 1,
        backgroundColor: '#e5e7eb',
        marginVertical: 16,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    totalLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: '#374151',
    },
    totalAmount: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#ea580c',
    },
    actionSection: {
        padding: 20,
        alignItems: 'center',
    },
    actionButton: {
        backgroundColor: '#ea580c',
        width: '100%',
        padding: 16,
        borderRadius: 12,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    rejectButton: {
        backgroundColor: '#ef4444', // Red
    },
    actionButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
    otpSection: {
        backgroundColor: '#fff',
        marginTop: 16,
        padding: 20,
        marginBottom: 40,
        alignItems: 'center',
    },
    otpTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1f2937',
    },
    otpSubtitle: {
        fontSize: 14,
        color: '#6b7280',
        marginTop: 4,
        marginBottom: 20,
    },
    otpInputContainer: {
        width: '100%',
        marginBottom: 20,
    },
    otpInput: {
        borderWidth: 2,
        borderColor: '#e5e7eb',
        borderRadius: 12,
        padding: 16,
        fontSize: 32,
        textAlign: 'center',
        letterSpacing: 8,
        fontWeight: 'bold',
        color: '#1f2937',
    },
    verifyButton: {
        backgroundColor: '#16a34a',
        width: '100%',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    verifyButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    statusOutForDelivery: {
        color: '#bc8a11',
    },
});

export default OrderDetailScreen;
