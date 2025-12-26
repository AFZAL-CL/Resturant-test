import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, ScrollView } from 'react-native';
import { useCart } from '../context/CartContext';
import { CreditCard, Banknote, CheckCircle } from 'lucide-react-native';
import api from '../api/axios';
import { useNavigation, useRoute } from '@react-navigation/native';

const PaymentScreen = () => {
    const { cart, cartTotal, clearCart } = useCart();
    const [loading, setLoading] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card'>('cash');
    const [branchId, setBranchId] = useState<string | null>(null);

    const navigation = useNavigation();
    const route = useRoute();
    const { deliveryAddress } = route.params as { deliveryAddress: any };

    useEffect(() => {
        fetchBranch();
    }, []);

    const fetchBranch = async () => {
        try {
            const res = await api.get('/branches');
            if (res.data.length > 0) {
                setBranchId(res.data[0]._id);
            }
        } catch (error) {
            console.error('Error fetching branch:', error);
        }
    };

    const handlePlaceOrder = async () => {
        if (!branchId) {
            Alert.alert('Error', 'No branch available. Please try again later.');
            return;
        }

        setLoading(true);
        try {
            // Mock Payment Processing
            if (paymentMethod === 'card') {
                await new Promise(resolve => setTimeout(resolve, 1500));
            }

            const orderData = {
                branchId,
                items: cart.map(item => ({
                    menuItemId: item._id,
                    name: item.name,
                    quantity: item.quantity,
                    price: item.price,
                    totalPrice: item.price * item.quantity
                })),
                type: 'delivery',
                deliveryAddress,
                paymentMethod,
                paymentStatus: paymentMethod === 'card' ? 'paid' : 'pending',
                subtotal: cartTotal,
                tax: cartTotal * 0.05,
                deliveryFee: 50,
                total: cartTotal + (cartTotal * 0.05) + 50
            };

            const res = await api.post('/orders', orderData);
            const orderId = (res.data as any)._id;

            Alert.alert('Success', 'Order placed successfully!', [
                {
                    text: 'OK', onPress: () => {
                        clearCart();
                        (navigation.navigate as any)('OrderDetails', { orderId });
                    }
                }
            ]);
        } catch (error: any) {
            console.error(error);
            Alert.alert('Error', error.response?.data?.message || 'Failed to place order');
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Payment & Review</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                {/* Order Summary */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Order Summary</Text>
                    <View style={styles.summaryCard}>
                        {cart.map((item) => (
                            <View key={item._id} style={styles.summaryItem}>
                                <Text style={styles.itemName}>{item.quantity}x {item.name}</Text>
                                <Text style={styles.itemPrice}>₹{item.price * item.quantity}</Text>
                            </View>
                        ))}
                        <View style={styles.divider} />
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Subtotal</Text>
                            <Text style={styles.summaryValue}>₹{cartTotal}</Text>
                        </View>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Delivery Fee</Text>
                            <Text style={styles.summaryValue}>₹50</Text>
                        </View>
                        <View style={styles.summaryRow}>
                            <Text style={styles.summaryLabel}>Tax (5%)</Text>
                            <Text style={styles.summaryValue}>₹{(cartTotal * 0.05).toFixed(2)}</Text>
                        </View>
                        <View style={[styles.summaryRow, styles.totalRow]}>
                            <Text style={styles.totalLabel}>Total</Text>
                            <Text style={styles.totalValue}>₹{(cartTotal + (cartTotal * 0.05) + 50).toFixed(2)}</Text>
                        </View>
                    </View>
                </View>

                {/* Payment Method */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Payment Method</Text>
                    <TouchableOpacity
                        style={[styles.paymentOption, paymentMethod === 'cash' && styles.selectedPayment]}
                        onPress={() => setPaymentMethod('cash')}
                    >
                        <Banknote size={24} color={paymentMethod === 'cash' ? '#ea580c' : '#6b7280'} />
                        <View style={styles.paymentInfo}>
                            <Text style={[styles.paymentText, paymentMethod === 'cash' && styles.selectedPaymentText]}>Cash on Delivery</Text>
                            <Text style={styles.paymentSubtext}>Pay when you receive the order</Text>
                        </View>
                        {paymentMethod === 'cash' && <CheckCircle size={20} color="#ea580c" />}
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.paymentOption, paymentMethod === 'card' && styles.selectedPayment]}
                        onPress={() => setPaymentMethod('card')}
                    >
                        <CreditCard size={24} color={paymentMethod === 'card' ? '#ea580c' : '#6b7280'} />
                        <View style={styles.paymentInfo}>
                            <Text style={[styles.paymentText, paymentMethod === 'card' && styles.selectedPaymentText]}>Credit/Debit Card</Text>
                            <Text style={styles.paymentSubtext}>Mock Payment Gateway</Text>
                        </View>
                        {paymentMethod === 'card' && <CheckCircle size={20} color="#ea580c" />}
                    </TouchableOpacity>
                </View>

                {/* Address Preview */}
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Delivering To</Text>
                    <View style={styles.addressCard}>
                        <Text style={styles.addressText}>{deliveryAddress.street}</Text>
                    </View>
                </View>
            </ScrollView>

            <View style={styles.bottomBar}>
                <TouchableOpacity
                    style={styles.payButton}
                    onPress={handlePlaceOrder}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.payButtonText}>
                            {paymentMethod === 'card' ? `Pay ₹${(cartTotal + (cartTotal * 0.05) + 50).toFixed(2)}` : 'Place Order'}
                        </Text>
                    )}
                </TouchableOpacity>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f9fafb',
    },
    header: {
        padding: 20,
        backgroundColor: '#fff',
        paddingTop: 60,
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1f2937',
    },
    content: {
        padding: 20,
        paddingBottom: 100,
    },
    section: {
        marginBottom: 24,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        marginBottom: 12,
        color: '#374151',
    },
    summaryCard: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    summaryItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    itemName: {
        fontSize: 14,
        color: '#374151',
    },
    itemPrice: {
        fontSize: 14,
        fontWeight: '500',
        color: '#1f2937',
    },
    divider: {
        height: 1,
        backgroundColor: '#e5e7eb',
        marginVertical: 12,
    },
    summaryRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    summaryLabel: {
        color: '#6b7280',
        fontSize: 14,
    },
    summaryValue: {
        color: '#1f2937',
        fontSize: 14,
        fontWeight: '500',
    },
    totalRow: {
        marginTop: 8,
        paddingTop: 8,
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
    paymentOption: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#fff',
        borderRadius: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#e5e7eb',
    },
    selectedPayment: {
        borderColor: '#ea580c',
        backgroundColor: '#fff7ed',
    },
    paymentInfo: {
        flex: 1,
        marginLeft: 12,
    },
    paymentText: {
        fontSize: 16,
        color: '#374151',
        fontWeight: '500',
    },
    selectedPaymentText: {
        color: '#ea580c',
        fontWeight: '600',
    },
    paymentSubtext: {
        fontSize: 12,
        color: '#6b7280',
        marginTop: 2,
    },
    addressCard: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        borderWidth: 1,
        borderColor: '#e5e7eb',
    },
    addressText: {
        color: '#374151',
        lineHeight: 20,
    },
    bottomBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        backgroundColor: '#fff',
        padding: 20,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 10,
    },
    payButton: {
        backgroundColor: '#ea580c',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    payButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
    },
});

export default PaymentScreen;
