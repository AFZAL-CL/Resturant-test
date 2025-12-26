import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, TextInput, Alert, ActivityIndicator, Modal, ScrollView } from 'react-native';
import { MapPin, LocateFixed, Map as MapIcon, X, ChevronRight } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import * as Location from 'expo-location';
import MapView, { Marker } from 'react-native-maps';

const AddressScreen = () => {
    const [address, setAddress] = useState('');
    const [houseNumber, setHouseNumber] = useState('');
    const [landmark, setLandmark] = useState('');
    const [coordinates, setCoordinates] = useState<{ lat: number; lng: number } | null>(null);
    const [locating, setLocating] = useState(false);
    const [showMap, setShowMap] = useState(false);
    const [mapRegion, setMapRegion] = useState({
        latitude: 28.6139,
        longitude: 77.2090,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
    });

    const navigation = useNavigation();

    useEffect(() => {
        getCurrentLocation();
    }, []);

    const getCurrentLocation = async () => {
        try {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') return;

            let location = await Location.getCurrentPositionAsync({});
            const { latitude, longitude } = location.coords;

            setCoordinates({ lat: latitude, lng: longitude });
            setMapRegion({
                latitude,
                longitude,
                latitudeDelta: 0.005,
                longitudeDelta: 0.005,
            });
        } catch (error) {
            console.log("Error getting location silently:", error);
        }
    };

    const handleLocateMe = async () => {
        setLocating(true);
        try {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission to access location was denied');
                return;
            }

            let location = await Location.getCurrentPositionAsync({});
            const { latitude, longitude } = location.coords;

            setCoordinates({ lat: latitude, lng: longitude });
            setMapRegion({
                latitude,
                longitude,
                latitudeDelta: 0.005,
                longitudeDelta: 0.005,
            });

            // Reverse geocoding
            let reverseGeocode = await Location.reverseGeocodeAsync({ latitude, longitude });

            if (reverseGeocode.length > 0) {
                const addr = reverseGeocode[0];
                const formattedAddress = `${addr.street || ''} ${addr.name || ''}, ${addr.city || ''}, ${addr.region || ''}, ${addr.postalCode || ''}`;
                setAddress(formattedAddress.trim());
            }

            Alert.alert('Location Found', 'Your location has been pinned.');
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Could not fetch location');
        } finally {
            setLocating(false);
        }
    };

    const handleMapPress = (e: any) => {
        const { latitude, longitude } = e.nativeEvent.coordinate;
        setCoordinates({ lat: latitude, lng: longitude });
        setMapRegion(prev => ({ ...prev, latitude, longitude }));
    };

    const confirmMapLocation = async () => {
        setShowMap(false);
        if (coordinates) {
            try {
                let reverseGeocode = await Location.reverseGeocodeAsync({
                    latitude: coordinates.lat,
                    longitude: coordinates.lng
                });

                if (reverseGeocode.length > 0) {
                    const addr = reverseGeocode[0];
                    const formattedAddress = `${addr.street || ''} ${addr.name || ''}, ${addr.city || ''}, ${addr.region || ''}, ${addr.postalCode || ''}`;
                    setAddress(formattedAddress.trim());
                }
            } catch (error) {
                console.log("Reverse geocode failed for map pin");
            }
        }
    };

    const handleNext = () => {
        if (!address.trim()) {
            Alert.alert('Address Required', 'Please enter your delivery address.');
            return;
        }

        const fullAddress = `${houseNumber ? houseNumber + ', ' : ''}${address}${landmark ? ', Near ' + landmark : ''}`;

        // Navigate to Payment Screen with address data
        (navigation.navigate as any)('Payment', {
            deliveryAddress: {
                street: fullAddress,
                coordinates: coordinates ? [coordinates.lat, coordinates.lng] : undefined
            }
        });
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Delivery Address</Text>
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Where should we deliver?</Text>

                    <View style={styles.rowInputs}>
                        <View style={[styles.inputContainer, { flex: 1, marginRight: 8 }]}>
                            <TextInput
                                style={styles.input}
                                placeholder="House / Flat No."
                                value={houseNumber}
                                onChangeText={setHouseNumber}
                            />
                        </View>
                        <View style={[styles.inputContainer, { flex: 1 }]}>
                            <TextInput
                                style={styles.input}
                                placeholder="Landmark (Optional)"
                                value={landmark}
                                onChangeText={setLandmark}
                            />
                        </View>
                    </View>

                    <View style={[styles.inputContainer, { marginTop: 12 }]}>
                        <MapPin size={20} color="#9ca3af" style={styles.inputIcon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Street / Area Address"
                            value={address}
                            onChangeText={setAddress}
                            multiline
                        />
                        <TouchableOpacity onPress={handleLocateMe} disabled={locating} style={{ padding: 4 }}>
                            {locating ? <ActivityIndicator size="small" color="#ea580c" /> : <LocateFixed size={20} color="#ea580c" />}
                        </TouchableOpacity>
                    </View>

                    <TouchableOpacity
                        style={styles.mapButton}
                        onPress={() => setShowMap(true)}
                    >
                        <MapIcon size={20} color="#fff" style={{ marginRight: 8 }} />
                        <Text style={styles.mapButtonText}>Select on Map</Text>
                    </TouchableOpacity>

                    {coordinates && <Text style={styles.locationText}>Location Pinned ✓</Text>}
                </View>
            </ScrollView>

            <View style={styles.bottomBar}>
                <TouchableOpacity
                    style={styles.nextButton}
                    onPress={handleNext}
                >
                    <Text style={styles.nextButtonText}>Proceed to Payment</Text>
                    <ChevronRight size={20} color="#fff" />
                </TouchableOpacity>
            </View>

            {/* Map Modal */}
            <Modal
                visible={showMap}
                animationType="slide"
                onRequestClose={() => setShowMap(false)}
            >
                <View style={styles.mapContainer}>
                    <View style={styles.mapHeader}>
                        <Text style={styles.mapTitle}>Pin Location</Text>
                        <TouchableOpacity onPress={() => setShowMap(false)}>
                            <X size={24} color="#000" />
                        </TouchableOpacity>
                    </View>
                    <MapView
                        style={styles.map}
                        region={mapRegion}
                        onRegionChangeComplete={setMapRegion}
                        onPress={handleMapPress}
                    >
                        {coordinates && (
                            <Marker
                                coordinate={{ latitude: coordinates.lat, longitude: coordinates.lng }}
                                title="Selected Location"
                            />
                        )}
                    </MapView>
                    <View style={styles.mapFooter}>
                        <Text style={styles.mapHint}>Tap on the map to select location</Text>
                        <TouchableOpacity style={styles.confirmButton} onPress={confirmMapLocation}>
                            <Text style={styles.confirmButtonText}>Confirm Location</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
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
    rowInputs: {
        flexDirection: 'row',
        marginBottom: 8,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        borderWidth: 1,
        borderColor: '#e5e7eb',
        borderRadius: 12,
        paddingHorizontal: 12,
    },
    inputIcon: {
        marginRight: 8,
    },
    input: {
        flex: 1,
        paddingVertical: 12,
        fontSize: 16,
    },
    locationText: {
        fontSize: 12,
        color: 'green',
        marginTop: 4,
        marginLeft: 4,
    },
    mapButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#2563eb',
        padding: 12,
        borderRadius: 12,
        marginTop: 12,
    },
    mapButtonText: {
        color: '#fff',
        fontWeight: '600',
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
    nextButton: {
        backgroundColor: '#ea580c',
        padding: 16,
        borderRadius: 12,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    nextButtonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        marginRight: 8,
    },
    mapContainer: {
        flex: 1,
        backgroundColor: '#fff',
    },
    mapHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        paddingTop: 50,
        borderBottomWidth: 1,
        borderBottomColor: '#e5e7eb',
    },
    mapTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    map: {
        flex: 1,
        width: '100%',
        height: '100%',
    },
    mapFooter: {
        padding: 20,
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#e5e7eb',
    },
    mapHint: {
        textAlign: 'center',
        color: '#6b7280',
        marginBottom: 12,
    },
    confirmButton: {
        backgroundColor: '#ea580c',
        padding: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    confirmButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default AddressScreen;
