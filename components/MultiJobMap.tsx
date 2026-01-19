import { View, Text, StyleSheet, Pressable, Modal } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { useEffect, useRef, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { GOOGLE_MAPS_API_KEY } from '@/lib/maps';
import { format } from 'date-fns';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

interface Job {
  id: string;
  number: string;
  address: string;
  lat: number;
  lng: number;
}

interface Shift {
  id: string;
  job__id: string;
  title: string;
  start_time: string;
  end_time: string;
}

interface CombinedShiftJob {
  shift: Shift;
  job: Job;
}

interface MultiJobMapProps {
  data: CombinedShiftJob[];
  userLat?: number;
  userLng?: number;
}

export const MultiJobMap = ({ data, userLat, userLng }: MultiJobMapProps) => {
  const mapRef = useRef<MapView>(null);
  const [selectedItem, setSelectedItem] = useState<CombinedShiftJob | null>(null);

  // Calculate initial region to fit all markers
  const getInitialRegion = () => {
    // If we have user location but no jobs, center on user
    if (data.length === 0 && userLat && userLng) {
      return {
        latitude: userLat,
        longitude: userLng,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      };
    }

    // If no data and no user location, default to NZ
    if (data.length === 0) {
      return {
        latitude: -36.848461,
        longitude: 174.763336,
        latitudeDelta: 0.1,
        longitudeDelta: 0.1,
      };
    }

    // Calculate bounds for all job locations
    const lats = data
      .filter(item => item.job.lat && item.job.lng)
      .map(item => item.job.lat);
    const lngs = data
      .filter(item => item.job.lat && item.job.lng)
      .map(item => item.job.lng);

    if (userLat && userLng) {
      lats.push(userLat);
      lngs.push(userLng);
    }

    if (lats.length === 0 || lngs.length === 0) {
      // Fallback if no valid coordinates
      return {
        latitude: userLat || -36.848461,
        longitude: userLng || 174.763336,
        latitudeDelta: 0.1,
        longitudeDelta: 0.1,
      };
    }

    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs);
    const maxLng = Math.max(...lngs);

    const centerLat = (minLat + maxLat) / 2;
    const centerLng = (minLng + maxLng) / 2;
    const deltaLat = (maxLat - minLat) * 1.5; // Add padding
    const deltaLng = (maxLng - minLng) * 1.5;

    return {
      latitude: centerLat,
      longitude: centerLng,
      latitudeDelta: Math.max(deltaLat, 0.02),
      longitudeDelta: Math.max(deltaLng, 0.02),
    };
  };

  const focusUser = () => {
    if (mapRef.current && userLat && userLng) {
      mapRef.current.animateToRegion({
        latitude: userLat,
        longitude: userLng,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      }, 1000);
    }
  };

  const fitAllMarkers = () => {
    if (mapRef.current && data.length > 0) {
      const coordinates = data
        .filter(item => item.job.lat && item.job.lng)
        .map(item => ({
          latitude: item.job.lat,
          longitude: item.job.lng,
        }));

      if (userLat && userLng) {
        coordinates.push({ latitude: userLat, longitude: userLng });
      }

      if (coordinates.length > 0) {
        mapRef.current.fitToCoordinates(coordinates, {
          edgePadding: { top: 100, right: 50, bottom: 300, left: 50 },
          animated: true,
        });
      }
    }
  };

  useEffect(() => {
    // Fit all markers when data changes
    const timer = setTimeout(() => {
      fitAllMarkers();
    }, 500);
    return () => clearTimeout(timer);
  }, [data]);

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={getInitialRegion()}
        showsUserLocation={false}
        showsMyLocationButton={false}
      >
        {/* Job Markers */}
        {data.map((item, index) => (
          item.job.lat && item.job.lng && (
            <Marker
              key={item.shift.id}
              coordinate={{ latitude: item.job.lat, longitude: item.job.lng }}
              onPress={() => setSelectedItem(item)}
            >
              <View style={styles.markerContainer}>
                <View style={styles.markerBadge}>
                  <Text style={styles.markerNumber}>{index + 1}</Text>
                </View>
                <Ionicons name="location" size={40} color="#ef4444" />
              </View>
            </Marker>
          )
        ))}

        {/* User Location Marker */}
        {userLat && userLng && (
          <Marker
            coordinate={{ latitude: userLat, longitude: userLng }}
            title="You"
            anchor={{ x: 0.5, y: 0.5 }}
          >
            <View style={styles.userMarker}>
              <View style={styles.userDot} />
            </View>
          </Marker>
        )}
      </MapView>

      {/* Floating Controls */}
      <View style={styles.controlsContainer}>
        <Pressable onPress={fitAllMarkers} style={styles.controlButton}>
          <Ionicons name="map-outline" size={22} color="#1e293b" />
        </Pressable>

        {userLat && userLng && (
          <Pressable onPress={focusUser} style={styles.focusUserButton}>
            <Ionicons name="navigate" size={22} color="white" />
          </Pressable>
        )}
      </View>

      {/* Bottom Info Card */}
      {selectedItem && (
        <View style={styles.infoCard}>
          <Pressable
            style={styles.infoCardClose}
            onPress={() => setSelectedItem(null)}
          >
            <Ionicons name="close" size={20} color="#64748b" />
          </Pressable>

          <View style={styles.infoCardHeader}>
            <View style={styles.jobNumberBadge}>
              <Text style={styles.jobNumberText}>#{selectedItem.job.number}</Text>
            </View>
            <Text style={styles.infoCardTitle} numberOfLines={1}>
              {selectedItem.shift.title}
            </Text>
          </View>

          <View style={styles.infoCardBody}>
            <View style={styles.infoRow}>
              <Ionicons name="location-outline" size={16} color="#64748b" />
              <Text style={styles.infoText} numberOfLines={1}>
                {selectedItem.job.address}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Ionicons name="calendar-outline" size={16} color="#64748b" />
              <Text style={styles.infoText}>
                {format(new Date(selectedItem.shift.start_time), 'MMM d, h:mm a')} - {format(new Date(selectedItem.shift.end_time), 'MMM d, h:mm a')}
              </Text>
            </View>
          </View>

          <Pressable
            style={styles.viewJobButton}
            onPress={() => {
              setSelectedItem(null);
              router.push(`/job/${selectedItem.job.id}`);
            }}
          >
            <LinearGradient
              colors={['#3b82f6', '#2563eb']}
              style={styles.viewJobButtonGradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />
            <Ionicons name="briefcase" size={18} color="white" />
            <Text style={styles.viewJobButtonText}>View Job Details</Text>
            <Ionicons name="arrow-forward" size={18} color="white" />
          </Pressable>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative',
  },
  map: {
    width: '100%',
    height: '100%',
  },
  markerContainer: {
    alignItems: 'center',
    position: 'relative',
  },
  markerBadge: {
    position: 'absolute',
    top: -5,
    backgroundColor: '#ef4444',
    borderRadius: 12,
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'white',
    zIndex: 10,
  },
  markerNumber: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  userMarker: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  userDot: {
    backgroundColor: '#3b82f6',
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 3,
    borderColor: 'white',
    shadowColor: 'black',
    shadowRadius: 4,
    shadowOpacity: 0.3,
  },
  controlsContainer: {
    position: 'absolute',
    right: 16,
    top: 120,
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
  },
  infoCard: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'white',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
  },
  infoCardClose: {
    position: 'absolute',
    top: 16,
    right: 16,
    zIndex: 10,
  },
  infoCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  jobNumberBadge: {
    backgroundColor: '#eff6ff',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  jobNumberText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#3b82f6',
  },
  infoCardTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  infoCardBody: {
    gap: 12,
    marginBottom: 16,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    color: '#64748b',
  },
  viewJobButton: {
    borderRadius: 12,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 8,
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  viewJobButtonGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  viewJobButtonText: {
    color: 'white',
    fontSize: 15,
    fontWeight: 'bold',
  },
});
