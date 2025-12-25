import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import api from '../api/axios';
import { Users, Armchair } from 'lucide-react-native';

const TablesScreen = () => {
    const [tables, setTables] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTables();
    }, []);

    const fetchTables = async () => {
        try {
            const res = await api.get('/tables');
            setTables(res.data);
        } catch (error) {
            console.error('Error fetching tables:', error);
        } finally {
            setLoading(false);
        }
    };

    const updateTableStatus = async (id: string, status: string) => {
        try {
            await api.put(`/tables/${id}`, { status });
            fetchTables();
        } catch (error) {
            Alert.alert('Error', 'Failed to update table status');
        }
    };

    const renderTableItem = ({ item }: { item: any }) => (
        <TouchableOpacity
            style={[styles.card, getStatusStyle(item.status)]}
            onPress={() => {
                if (item.status === 'occupied') {
                    Alert.alert('Clear Table', 'Mark this table as available?', [
                        { text: 'Cancel', style: 'cancel' },
                        { text: 'Yes', onPress: () => updateTableStatus(item._id, 'available') }
                    ]);
                } else {
                    Alert.alert('Occupy Table', 'Mark this table as occupied?', [
                        { text: 'Cancel', style: 'cancel' },
                        { text: 'Yes', onPress: () => updateTableStatus(item._id, 'occupied') }
                    ]);
                }
            }}
        >
            <View style={styles.iconContainer}>
                <Armchair size={32} color={item.status === 'occupied' ? '#ef4444' : '#16a34a'} />
            </View>
            <Text style={styles.tableNumber}>Table {item.number}</Text>
            <View style={styles.capacityRow}>
                <Users size={14} color="#6b7280" />
                <Text style={styles.capacityText}>{item.capacity} Seats</Text>
            </View>
            <Text style={[styles.statusText, { color: item.status === 'occupied' ? '#ef4444' : '#16a34a' }]}>
                {item.status.toUpperCase()}
            </Text>
        </TouchableOpacity>
    );

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'occupied': return { borderColor: '#ef4444', backgroundColor: '#fef2f2' };
            case 'reserved': return { borderColor: '#f59e0b', backgroundColor: '#fffbeb' };
            default: return { borderColor: '#16a34a', backgroundColor: '#f0fdf4' };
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
                <Text style={styles.title}>Table Management</Text>
            </View>
            <FlatList
                data={tables}
                renderItem={renderTableItem}
                keyExtractor={item => item._id}
                contentContainerStyle={styles.list}
                numColumns={2}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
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
        borderBottomWidth: 1,
        borderBottomColor: '#f3f4f6',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1f2937',
    },
    list: {
        padding: 16,
    },
    card: {
        flex: 1,
        margin: 8,
        padding: 16,
        borderRadius: 16,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 140,
    },
    iconContainer: {
        marginBottom: 12,
    },
    tableNumber: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1f2937',
        marginBottom: 4,
    },
    capacityRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        marginBottom: 8,
    },
    capacityText: {
        fontSize: 12,
        color: '#6b7280',
    },
    statusText: {
        fontSize: 12,
        fontWeight: 'bold',
    },
});

export default TablesScreen;
