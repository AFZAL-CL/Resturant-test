import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, RefreshControl, ScrollView } from 'react-native';
import api from '../api/axios';
import { DollarSign, TrendingUp, Package } from 'lucide-react-native';

const EarningsScreen = () => {
    const [earnings, setEarnings] = useState({ totalEarnings: 0, todayEarnings: 0, completedDeliveries: 0 });
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchEarnings = async () => {
        try {
            const res = await api.get('/driver/earnings');
            setEarnings(res.data);
        } catch (error) {
            console.error('Error fetching earnings:', error);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchEarnings();
    }, []);

    const onRefresh = () => {
        setRefreshing(true);
        fetchEarnings();
    };

    return (
        <ScrollView
            style={styles.container}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
            <View style={styles.header}>
                <Text style={styles.headerTitle}>My Earnings</Text>
            </View>

            <View style={styles.mainCard}>
                <Text style={styles.mainCardLabel}>Total Earnings</Text>
                <Text style={styles.mainCardAmount}>₹{earnings.totalEarnings}</Text>
            </View>

            <View style={styles.statsGrid}>
                <View style={styles.statCard}>
                    <View style={[styles.iconContainer, { backgroundColor: '#dcfce7' }]}>
                        <TrendingUp size={24} color="#16a34a" />
                    </View>
                    <Text style={styles.statValue}>₹{earnings.todayEarnings}</Text>
                    <Text style={styles.statLabel}>Today's Earnings</Text>
                </View>

                <View style={styles.statCard}>
                    <View style={[styles.iconContainer, { backgroundColor: '#dbeafe' }]}>
                        <Package size={24} color="#2563eb" />
                    </View>
                    <Text style={styles.statValue}>{earnings.completedDeliveries}</Text>
                    <Text style={styles.statLabel}>Completed Deliveries</Text>
                </View>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f3f4f6',
    },
    header: {
        padding: 20,
        backgroundColor: '#fff',
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1f2937',
    },
    mainCard: {
        margin: 20,
        backgroundColor: '#ea580c',
        borderRadius: 16,
        padding: 24,
        alignItems: 'center',
        shadowColor: '#ea580c',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
    },
    mainCardLabel: {
        color: 'rgba(255, 255, 255, 0.9)',
        fontSize: 14,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 1,
        marginBottom: 8,
    },
    mainCardAmount: {
        color: '#fff',
        fontSize: 40,
        fontWeight: 'bold',
    },
    statsGrid: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        justifyContent: 'space-between',
    },
    statCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        width: '48%',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    iconContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
    },
    statValue: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1f2937',
        marginBottom: 4,
    },
    statLabel: {
        fontSize: 12,
        color: '#6b7280',
        textAlign: 'center',
    },
});

export default EarningsScreen;
