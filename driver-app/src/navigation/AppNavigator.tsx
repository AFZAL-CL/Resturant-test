import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../context/AuthContext';
import LoginScreen from '../screens/LoginScreen';
import HomeScreen from '../screens/HomeScreen';
import OrderDetailScreen from '../screens/OrderDetailScreen';
import OrderHistoryScreen from '../screens/OrderHistoryScreen';
import EarningsScreen from '../screens/EarningsScreen';
import { Home, DollarSign, LogOut, Clock } from 'lucide-react-native';
import { TouchableOpacity, View, ActivityIndicator } from 'react-native';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const HomeStack = createNativeStackNavigator();

const HomeStackNavigator = () => {
    return (
        <HomeStack.Navigator>
            <HomeStack.Screen
                name="Dashboard"
                component={HomeScreen}
                options={{ title: 'Active Orders' }}
            />
            <HomeStack.Screen
                name="OrderDetail"
                component={OrderDetailScreen}
                options={{ title: 'Order Details' }}
            />
        </HomeStack.Navigator>
    );
};

const AppTabs = () => {
    const { logout } = useAuth();

    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                tabBarIcon: ({ color, size }) => {
                    if (route.name === 'HomeTab') {
                        return <Home color={color} size={size} />;
                    } else if (route.name === 'History') {
                        return <Clock color={color} size={size} />;
                    } else if (route.name === 'Earnings') {
                        return <DollarSign color={color} size={size} />;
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
            <Tab.Screen
                name="HomeTab"
                component={HomeStackNavigator}
                options={{ headerShown: false, title: 'Home' }}
            />
            <Tab.Screen
                name="History"
                component={OrderHistoryScreen}
                options={{ title: 'Order History' }}
            />
            <Tab.Screen
                name="Earnings"
                component={EarningsScreen}
            />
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
                    <Stack.Screen name="App" component={AppTabs} />
                ) : (
                    <Stack.Screen name="Login" component={LoginScreen} />
                )}
            </Stack.Navigator>
        </NavigationContainer>
    );
};

export default AppNavigator;
