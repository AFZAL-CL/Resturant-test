import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../context/AuthContext';
import LoginScreen from '../screens/LoginScreen';
import DashboardScreen from '../screens/DashboardScreen';
import OrdersScreen from '../screens/OrdersScreen';
import MenuScreen from '../screens/MenuScreen';
import UsersScreen from '../screens/UsersScreen';
import TablesScreen from '../screens/TablesScreen';
import OrderDetailsScreen from '../screens/OrderDetailsScreen';
import { LayoutDashboard, List, Utensils, LogOut, Users, Armchair } from 'lucide-react-native';
import { TouchableOpacity, View, ActivityIndicator } from 'react-native';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const AdminTabs = () => {
    const { logout } = useAuth();

    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                tabBarIcon: ({ color, size }) => {
                    if (route.name === 'Dashboard') {
                        return <LayoutDashboard color={color} size={size} />;
                    } else if (route.name === 'Orders') {
                        return <List color={color} size={size} />;
                    } else if (route.name === 'Menu') {
                        return <Utensils color={color} size={size} />;
                    } else if (route.name === 'Users') {
                        return <Users color={color} size={size} />;
                    } else if (route.name === 'Tables') {
                        return <Armchair color={color} size={size} />;
                    }
                    return null;
                },
                tabBarActiveTintColor: '#ea580c',
                tabBarInactiveTintColor: 'gray',
                headerRight: () => (
                    <TouchableOpacity onPress={logout} style={{ marginRight: 15 }}>
                        <LogOut color="#ef4444" size={24} />
                    </TouchableOpacity>
                ),
            })}
        >
            <Tab.Screen name="Dashboard" component={DashboardScreen} />
            <Tab.Screen name="Orders" component={OrdersScreen} />
            <Tab.Screen name="Menu" component={MenuScreen} />
            <Tab.Screen name="Tables" component={TablesScreen} />
            <Tab.Screen name="Users" component={UsersScreen} />
        </Tab.Navigator>
    );
};

const AppNavigator = () => {
    const { isAuthenticated, isLoading } = useAuth();

    if (isLoading) {
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color="#ea580c" />
            </View>
        );
    }

    return (
        <NavigationContainer>
            <Stack.Navigator screenOptions={{ headerShown: false }}>
                {isAuthenticated ? (
                    <>
                        <Stack.Screen name="AdminTabs" component={AdminTabs} />
                        <Stack.Screen name="OrderDetails" component={OrderDetailsScreen} />
                    </>
                ) : (
                    <Stack.Screen name="Login" component={LoginScreen} />
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
};

export default AppNavigator;
