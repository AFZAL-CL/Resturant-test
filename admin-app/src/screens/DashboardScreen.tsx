import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import api from '../api/axios';
import { DollarSign, ShoppingBag, Users } from 'lucide-react-native';

const DashboardScreen = () => {
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            // Fetch analytics/stats. For now, we might need to create a simple endpoint or aggregate on client.
            // Let's assume we fetch orders and calculate locally for MVP if no endpoint exists.
            // Or use /analytics/dashboard if available.
            const res = await api.get('/analytics/dashboard?period=today');
            setStats(res.data);
        } catch (error) {
            console.error('Error fetching stats:', error);
            // Fallback mock data if endpoint fails (likely if analytics routes aren't fully set up for mobile)
            setStats({
                totalRevenue: 0,
                totalOrders: 0,
                activeOrders: 0
            });
        } finally {
            setLoading(false);
        }
    };

    const StatCard = ({ title, value, icon, color }: any) => (
        <View style={styles.card}>
            <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
                {icon}
            </View>
            <View>
                <Text style={styles.cardTitle}>{title}</Text>
                <Text style={[styles.cardValue, { color }]}>{value}</Text>
            </View>
        </View>
    );

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#ea580c" />
            </View>
        );
    }

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Dashboard</Text>
                <Text style={styles.subtitle}>Today's Overview</Text>
            </View>

            <View style={styles.grid}>
                <StatCard
                    title="Total Revenue"
                    value={`₹${stats?.totalRevenue || 0}`}
                    icon={<DollarSign size={24} color="#16a34a" />}
                    color="#16a34a"
                />
                <StatCard
                    title="Total Orders"
                    value={stats?.totalOrders || 0}
                    icon={<ShoppingBag size={24} color="#2563eb" />}
                    color="#2563eb"
                />
                <StatCard
                    title="Active Orders"
                    value={stats?.activeOrders || 0}
                    icon={<Users size={24} color="#ea580c" />}
                    color="#ea580c"
                />
            </View>
        </ScrollView>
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
        padding: 20,
        paddingTop: 60,
        backgroundColor: '#fff',
        marginBottom: 20,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#1f2937',
    },
    subtitle: {
        fontSize: 16,
        color: '#6b7280',
        marginTop: 4,
    },
    grid: {
        padding: 20,
        gap: 16,
    },
    card: {
        backgroundColor: '#fff',
        padding: 20,
        borderRadius: 16,
        flexDirection: 'row',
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
        marginRight: 16,
    },
    cardTitle: {
        fontSize: 14,
        color: '#6b7280',
        fontWeight: '600',
    },
    cardValue: {
        fontSize: 24,
        fontWeight: 'bold',
        marginTop: 4,
    },
});

export default DashboardScreen;
