import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

interface LocationPickerProps {
    onLocationSelect: (lat: number, lng: number) => void;
    initialLat?: number;
    initialLng?: number;
}

const LocationMarker = ({ onLocationSelect, position }: { onLocationSelect: (lat: number, lng: number) => void, position: { lat: number, lng: number } | null }) => {
    const map = useMapEvents({
        click(e) {
            onLocationSelect(e.latlng.lat, e.latlng.lng);
        },
    });

    return position ? <Marker position={position} /> : null;
};

const MapUpdater = ({ center }: { center: [number, number] }) => {
    const map = useMapEvents({});
    useEffect(() => {
        map.flyTo(center, map.getZoom());
    }, [center, map]);
    return null;
};

const LocationPicker: React.FC<LocationPickerProps> = ({ onLocationSelect, initialLat = 28.6139, initialLng = 77.2090 }) => {
    const [position, setPosition] = useState<{ lat: number; lng: number } | null>(null);
    const [mapCenter, setMapCenter] = useState<[number, number]>([initialLat, initialLng]);

    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const { latitude, longitude } = pos.coords;
                    const newPos = { lat: latitude, lng: longitude };
                    setPosition(newPos);
                    setMapCenter([latitude, longitude]);
                    onLocationSelect(latitude, longitude);
                },
                (err) => {
                    console.error("Error getting location:", err);
                }
            );
        }
    }, []);

    const handleSelect = (lat: number, lng: number) => {
        setPosition({ lat, lng });
        onLocationSelect(lat, lng);
    };

    const handleLocateMe = () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (pos) => {
                    const { latitude, longitude } = pos.coords;
                    const newPos = { lat: latitude, lng: longitude };
                    setPosition(newPos);
                    setMapCenter([latitude, longitude]);
                    onLocationSelect(latitude, longitude);
                },
                (err) => {
                    alert("Could not get your location. Please enable location services.");
                }
            );
        }
    };

    return (
        <div className="relative h-64 w-full rounded-lg overflow-hidden border border-gray-300 z-0">
            <MapContainer center={mapCenter} zoom={15} scrollWheelZoom={false} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <LocationMarker onLocationSelect={handleSelect} position={position} />
                <MapUpdater center={mapCenter} />
            </MapContainer>
            <button
                type="button"
                onClick={handleLocateMe}
                className="absolute top-2 right-2 z-[1000] bg-white p-2 rounded shadow-md text-xs font-bold text-gray-700 hover:bg-gray-100"
            >
                Locate Me
            </button>
            <div className="text-xs text-gray-500 mt-1 text-center">Click on the map to pin your location</div>
        </div>
    );
};

export default LocationPicker;
