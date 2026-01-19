import { View, Text, StyleSheet, Pressable, ScrollView, Modal } from 'react-native';
import { useState, useEffect } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { MultiJobMap } from '@/components/MultiJobMap';
import { poster } from '@/lib/api';
import { AuthActions } from '@/lib/auth';
import { format, startOfDay, endOfDay } from 'date-fns';
import { router } from 'expo-router';
import * as Location from 'expo-location';

interface Job {
  id: string;
  number: string;
  address: string;
  lat: number;
  lng: number;
  status: string;
  scheduled_date: string;
  customer__user__first_name: string;
  customer__user__last_name: string;
}

interface Shift {
  id: string;
  job__id: string;
  title: string;
  start_time: string;
  end_time: string;
  status?: string;
}

interface CombinedShiftJob {
  shift: Shift;
  job: Job;
}

type DateFilter = 'today' | 'week' | 'all';

const filterOptions: { value: DateFilter; label: string; icon: string }[] = [
  { value: 'today', label: 'Today', icon: 'today' },
  { value: 'week', label: 'This Week', icon: 'calendar' },
  { value: 'all', label: 'All Shifts', icon: 'apps' },
];

export default function MapsScreen() {
  const [combinedData, setCombinedData] = useState<CombinedShiftJob[]>([]);
  const [filteredData, setFilteredData] = useState<CombinedShiftJob[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState<DateFilter>('today');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showJobList, setShowJobList] = useState(false);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const { getSecret } = AuthActions();

  useEffect(() => {
    loadShifts();
    getUserLocation();
  }, []);

  useEffect(() => {
    applyFilter();
  }, [combinedData, filterDate]);

  const getUserLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        // Silently fail - location is optional
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setUserLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
    } catch (error) {
      // Silently fail - location is optional, map will still work without it
      console.log('Location unavailable:', error);
    }
  };

  const loadShifts = async () => {
    try {
      const endpoint = "https://app.doneright.co.nz/api/get_operators_job_list/";
      const secret = await getSecret();

      if (!secret) {
        setLoading(false);
        return;
      }

      const formData = new FormData();
      formData.append("id", secret);
      formData.append("action", "jobs_list");

      const data: any = await poster(endpoint, formData);

      if (data && data.shifts && data.jobs) {
        // Combine shifts with their corresponding jobs
        const combined: CombinedShiftJob[] = data.shifts
          .map((shift: Shift) => {
            const job = data.jobs.find((j: Job) => j.id === shift.job__id);
            if (job) {
              return { shift, job };
            }
            return null;
          })
          .filter((item: CombinedShiftJob | null) => item !== null);

        setCombinedData(combined);
      }
    } catch (error) {
      console.error("Failed to load shifts", error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilter = () => {
    const now = new Date();
    const todayStart = startOfDay(now);
    const todayEnd = endOfDay(now);

    let filtered = combinedData;

    if (filterDate === 'today') {
      filtered = combinedData.filter(item => {
        if (!item.shift.start_time || !item.shift.end_time) return false;
        const shiftStart = new Date(item.shift.start_time);
        const shiftEnd = new Date(item.shift.end_time);
        
        // Include shift if it overlaps with today at all
        // (starts before today ends AND ends after today starts)
        return shiftStart <= todayEnd && shiftEnd >= todayStart;
      });
    } else if (filterDate === 'week') {
      const weekEnd = new Date(now);
      weekEnd.setDate(now.getDate() + 7);
      const weekEndOfDay = endOfDay(weekEnd);
      
      filtered = combinedData.filter(item => {
        if (!item.shift.start_time || !item.shift.end_time) return false;
        const shiftStart = new Date(item.shift.start_time);
        const shiftEnd = new Date(item.shift.end_time);
        
        // Include shift if it overlaps with this week at all
        return shiftStart <= weekEndOfDay && shiftEnd >= todayStart;
      });
    }

    setFilteredData(filtered);
  };

  const currentFilter = filterOptions.find(f => f.value === filterDate);

  return (
    <View style={styles.container}>
      {/* Floating Header */}
      <View style={styles.floatingHeader}>
        <View style={styles.headerLeft}>
          <Text style={styles.headerTitle}>Maps</Text>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>{filteredData.length}</Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          {/* Filter Dropdown Button */}
          <Pressable
            style={styles.filterDropdownButton}
            onPress={() => setShowFilterModal(true)}
          >
            <Ionicons name={currentFilter?.icon as any} size={16} color="#3b82f6" />
            <Text style={styles.filterDropdownText}>{currentFilter?.label}</Text>
            <Ionicons name="chevron-down" size={16} color="#64748b" />
          </Pressable>

          {/* Job List Button */}
          <Pressable
            style={styles.jobListButton}
            onPress={() => router.push('/(tabs)')}
          >
            <Ionicons name="list" size={20} color="white" />
          </Pressable>
        </View>
      </View>

      {/* Full Screen Map */}
      <View style={styles.mapContainer}>
        {filteredData.length > 0 || userLocation ? (
          <MultiJobMap
            data={filteredData}
            userLat={userLocation?.latitude}
            userLng={userLocation?.longitude}
          />
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="map-outline" size={64} color="#cbd5e1" />
            <Text style={styles.emptyStateTitle}>No shifts found</Text>
            <Text style={styles.emptyStateText}>
              {filterDate === 'today' 
                ? 'No shifts scheduled for today' 
                : 'No shifts to display'
              }
            </Text>
          </View>
        )}
      </View>

      {/* Filter Modal */}
      <Modal
        visible={showFilterModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowFilterModal(false)}
      >
        <Pressable 
          style={styles.modalOverlay}
          onPress={() => setShowFilterModal(false)}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Filter by Date</Text>
            
            {filterOptions.map((option) => (
              <Pressable
                key={option.value}
                style={[
                  styles.filterOption,
                  filterDate === option.value && styles.filterOptionActive
                ]}
                onPress={() => {
                  setFilterDate(option.value);
                  setShowFilterModal(false);
                }}
              >
                <View style={styles.filterOptionLeft}>
                  <Ionicons
                    name={option.icon as any}
                    size={20}
                    color={filterDate === option.value ? '#3b82f6' : '#64748b'}
                  />
                  <Text style={[
                    styles.filterOptionText,
                    filterDate === option.value && styles.filterOptionTextActive
                  ]}>
                    {option.label}
                  </Text>
                </View>
                {filterDate === option.value && (
                  <Ionicons name="checkmark" size={20} color="#3b82f6" />
                )}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  floatingHeader: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    zIndex: 10,
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  countBadge: {
    backgroundColor: '#eff6ff',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  countText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#3b82f6',
  },
  headerRight: {
    flexDirection: 'row',
    gap: 8,
  },
  filterDropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#dbeafe',
    gap: 6,
  },
  filterDropdownText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#3b82f6',
  },
  jobListButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#3b82f6',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  mapContainer: {
    flex: 1,
    backgroundColor: '#e2e8f0',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0f172a',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#94a3b8',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: 'white',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 16,
  },
  filterOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: '#f8fafc',
  },
  filterOptionActive: {
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#3b82f6',
  },
  filterOptionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  filterOptionText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#64748b',
  },
  filterOptionTextActive: {
    color: '#3b82f6',
    fontWeight: '600',
  },
});
