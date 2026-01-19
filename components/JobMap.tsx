import { View, StyleSheet, Dimensions, Platform, Pressable } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, Polyline } from 'react-native-maps';
import MapViewDirections from 'react-native-maps-directions';
import { useEffect, useRef } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { GOOGLE_MAPS_API_KEY } from '@/lib/maps';

interface MapProps {
    address: string;
    latitude?: number;
    longitude?: number;
    userLat?: number;
    userLng?: number;
    isFullScreen?: boolean;
}

export const JobMap = ({ address, latitude, longitude, userLat, userLng, isFullScreen }: MapProps) => {
    const mapRef = useRef<MapView>(null);

    // Default to NZ center if no coords
    const initialRegion = {
        latitude: latitude || -36.848461,
        longitude: longitude || 174.763336,
        latitudeDelta: 0.02,
        longitudeDelta: 0.02,
    };

    const fitRoute = () => {
        if (mapRef.current && userLat && userLng && latitude && longitude) {
            mapRef.current.fitToCoordinates([
                { latitude: userLat, longitude: userLng },
                { latitude: latitude, longitude: longitude }
            ], {
                edgePadding: { top: 100, right: 50, bottom: 100, left: 50 },
                animated: true,
            });
        }
    };

    const focusUser = () => {
        if (mapRef.current && userLat && userLng) {
            mapRef.current.animateToRegion({
                latitude: userLat,
                longitude: userLng,
                latitudeDelta: 0.005,
                longitudeDelta: 0.005,
            }, 1000);
        }
    };

    useEffect(() => {
        fitRoute();
    }, [userLat, userLng, latitude, longitude]);

    return (
        <View style={isFullScreen ? styles.containerFullScreen : styles.containerNormal}>
            {latitude && longitude ? (
                <MapView
                    ref={mapRef}
                    provider={PROVIDER_GOOGLE}
                    style={styles.map}
                    initialRegion={initialRegion}
                    showsUserLocation={false} 
                    showsMyLocationButton={false}
                >
                    <Marker
                        coordinate={{ latitude, longitude }}
                        title={address}
                    >
                         <View style={{ alignItems: 'center' }}>
                            <Ionicons name="location" size={40} color="#ef4444" />
                        </View>
                    </Marker>
                    
                    {userLat && userLng && (
                        <>
                         <Marker
                            coordinate={{ latitude: userLat, longitude: userLng }}
                            title="You"
                            anchor={{ x: 0.5, y: 0.5 }}
                        >
                            <View style={{ alignItems: 'center', justifyContent: 'center' }}>
                                <View style={{ backgroundColor: '#3b82f6', width: 24, height: 24, borderRadius: 12, borderWidth: 3, borderColor: 'white', shadowColor: 'black', shadowRadius: 4, shadowOpacity: 0.3 }} />
                            </View>
                        </Marker>

                        <MapViewDirections
                            origin={{ latitude: userLat, longitude: userLng }}
                            destination={{ latitude, longitude }}
                            apikey={GOOGLE_MAPS_API_KEY}
                            strokeWidth={4}
                            strokeColor="#3b82f6"
                            optimizeWaypoints={true}
                            onReady={result => {
                                mapRef.current?.fitToCoordinates(result.coordinates, {
                                    edgePadding: { top: 100, right: 50, bottom: 100, left: 50 },
                                });
                            }}
                            onError={(errorMessage) => {
                                console.log('GOT AN ERROR', errorMessage);
                            }}
                        />
                        </>
                    )}
                </MapView>
            ) : (
                <View style={styles.placeholder}>
                    {/* Placeholder */}
                </View>
            )}

            {/* Floating Controls - Only show in full screen mode */}
            {isFullScreen && userLat && userLng && (
                <View style={styles.controlsContainer}>
                    <Pressable 
                        onPress={fitRoute}
                        style={styles.controlButton}
                    >
                        <Ionicons name="map-outline" size={22} color="#1e293b" />
                    </Pressable>

                    <Pressable 
                        onPress={focusUser}
                        style={styles.focusUserButton}
                    >
                        <Ionicons name="navigate" size={22} color="white" />
                    </Pressable>
                </View>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    map: {
        width: '100%',
        height: '100%',
    },
    containerFullScreen: {
        flex: 1,
        width: '100%',
        backgroundColor: '#f3f4f6',
        position: 'relative',
    },
    containerNormal: {
        height: 256,
        width: '100%',
        borderRadius: 12,
        overflow: 'hidden',
        marginVertical: 16,
        backgroundColor: '#f3f4f6',
        position: 'relative',
    },
    placeholder: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    controlsContainer: {
        position: 'absolute',
        right: 16,
        top: 80,
        alignItems: 'flex-end',
        gap: 12,
    },
    controlButton: {
        width: 48,
        height: 48,
        backgroundColor: 'white',
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
        borderWidth: 1,
        borderColor: '#f1f5f9',
        marginBottom: 12,
    },
    focusUserButton: {
        width: 48,
        height: 48,
        backgroundColor: '#3b82f6',
        borderRadius: 24,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#3b82f6',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
        borderWidth: 1,
        borderColor: '#60a5fa',
        marginBottom: 12,
    },
});

