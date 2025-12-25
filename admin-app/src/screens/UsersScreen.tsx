import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, Alert } from 'react-native';
import api from '../api/axios';
import { User, Shield, Trash2, Phone, Mail } from 'lucide-react-native';

const UsersScreen = () => {
    const [users, setUsers] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, driver, staff, customer

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await api.get('/users');
            setUsers(res.data);
        } catch (error) {
            console.error('Error fetching users:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = (id: string) => {
        Alert.alert('Delete User', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    try {
                        await api.delete(`/users/${id}`);
                        setUsers(prev => prev.filter(u => u._id !== id));
                    } catch (error) {
                        Alert.alert('Error', 'Failed to delete user');
                    }
                }
            }
        ]);
    };

    const filteredUsers = users.filter(u => filter === 'all' || u.role === filter);

    const renderUserItem = ({ item }: { item: any }) => (
        <View style={styles.card}>
            <View style={styles.header}>
                <View style={styles.userInfo}>
                    <Text style={styles.name}>{item.name}</Text>
                    <View style={[styles.roleBadge, getRoleStyle(item.role)]}>
                        <Text style={styles.roleText}>{item.role}</Text>
                    </View>
                </View>
                <TouchableOpacity onPress={() => handleDelete(item._id)}>
                    <Trash2 size={20} color="#ef4444" />
                </TouchableOpacity>
            </View>

            <View style={styles.details}>
                <View style={styles.detailRow}>
                    <Mail size={16} color="#6b7280" />
                    <Text style={styles.detailText}>{item.email}</Text>
                </View>
                {item.phone && (
                    <View style={styles.detailRow}>
                        <Phone size={16} color="#6b7280" />
                        <Text style={styles.detailText}>{item.phone}</Text>
                    </View>
                )}
            </View>

            {item.role === 'driver' && (
                <View style={styles.driverStats}>
                    <Text style={styles.statText}>
                        Status: <Text style={{ fontWeight: 'bold', color: item.driverDetails?.isAvailable ? '#16a34a' : '#ef4444' }}>
                            {item.driverDetails?.isAvailable ? 'Available' : 'Busy'}
                        </Text>
                    </Text>
                    <Text style={styles.statText}>Earnings: ₹{item.driverDetails?.earnings || 0}</Text>
                </View>
            )}
        </View>
    );

    const getRoleStyle = (role: string) => {
        switch (role) {
            case 'admin': return { backgroundColor: '#fee2e2', borderColor: '#ef4444' };
            case 'driver': return { backgroundColor: '#dbeafe', borderColor: '#3b82f6' };
            case 'staff': return { backgroundColor: '#fef3c7', borderColor: '#f59e0b' };
            default: return { backgroundColor: '#f3f4f6', borderColor: '#9ca3af' };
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
            <View style={styles.filterContainer}>
                {['all', 'driver', 'staff', 'customer'].map(f => (
                    <TouchableOpacity
                        key={f}
                        style={[styles.filterChip, filter === f && styles.activeFilter]}
                        onPress={() => setFilter(f)}
                    >
                        <Text style={[styles.filterText, filter === f && styles.activeFilterText]}>
                            {f.charAt(0).toUpperCase() + f.slice(1)}s
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            <FlatList
                data={filteredUsers}
                renderItem={renderUserItem}
                keyExtractor={item => item._id}
                contentContainerStyle={styles.list}
            />
        </View>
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
    filterContainer: {
        flexDirection: 'row',
        padding: 16,
        backgroundColor: '#fff',
        paddingTop: 60,
    },
    filterChip: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#f3f4f6',
        marginRight: 8,
    },
    activeFilter: {
        backgroundColor: '#ea580c',
    },
    filterText: {
        color: '#4b5563',
        fontWeight: '600',
    },
    activeFilterText: {
        color: '#fff',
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
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    userInfo: {
        flex: 1,
    },
    name: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1f2937',
        marginBottom: 4,
    },
    roleBadge: {
        alignSelf: 'flex-start',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 12,
        borderWidth: 1,
    },
    roleText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#374151',
        textTransform: 'uppercase',
    },
    details: {
        gap: 8,
    },
    detailRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    detailText: {
        color: '#6b7280',
        fontSize: 14,
    },
    driverStats: {
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#f3f4f6',
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    statText: {
        fontSize: 14,
        color: '#4b5563',
    },
});

export default UsersScreen;
