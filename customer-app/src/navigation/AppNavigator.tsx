import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../context/AuthContext';
import LoginScreen from '../screens/LoginScreen';
import HomeScreen from '../screens/HomeScreen';
import CartScreen from '../screens/CartScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ReservationScreen from '../screens/ReservationScreen';
import { Home, ShoppingCart, User, LogOut, Calendar } from 'lucide-react-native';
import { TouchableOpacity, View, ActivityIndicator } from 'react-native';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const CustomerTabs = () => {
    const { logout } = useAuth();

    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                tabBarIcon: ({ color, size }) => {
                    if (route.name === 'Home') {
                        return <Home color={color} size={size} />;
                    } else if (route.name === 'Cart') {
                        return <ShoppingCart color={color} size={size} />;
                    } else if (route.name === 'Book') {
                        return <Calendar color={color} size={size} />;
                    } else if (route.name === 'Profile') {
                        return <User color={color} size={size} />;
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
            <Tab.Screen name="Home" component={HomeScreen} />
            <Tab.Screen name="Cart" component={CartScreen} />
            <Tab.Screen name="Book" component={ReservationScreen} />
            <Tab.Screen name="Profile" component={ProfileScreen} />
        </Tab.Navigator>
    );
};

import NotificationsScreen from '../screens/NotificationsScreen';
import OrderDetailsScreen from '../screens/OrderDetailsScreen';

// ... imports

import RegisterScreen from '../screens/RegisterScreen';
import AddressScreen from '../screens/AddressScreen';
import PaymentScreen from '../screens/PaymentScreen';

// ... imports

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
                        <Stack.Screen name="CustomerTabs" component={CustomerTabs} />
                        <Stack.Screen name="OrderDetails" component={OrderDetailsScreen} />
                        <Stack.Screen name="Notifications" component={NotificationsScreen} />
                        <Stack.Screen name="Address" component={AddressScreen} />
                        <Stack.Screen name="Payment" component={PaymentScreen} />
                    </>
                ) : (
                    <>
                        <Stack.Screen name="Login" component={LoginScreen} />
                        <Stack.Screen name="Register" component={RegisterScreen} />
                    </>
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
};

export default AppNavigator;
