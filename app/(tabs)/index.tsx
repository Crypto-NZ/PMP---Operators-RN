import { View, Text, Pressable, StyleSheet } from 'react-native';
import { JobList } from '@/components/JobList';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';

export default function TabOneScreen() {
  const [showArchived, setShowArchived] = useState(false);

  return (
    <View style={styles.container}>
      {/* Toggle Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Jobs</Text>
        
        <View style={styles.headerRight}>
          {/* Back to Maps Button */}
          <Pressable
            style={styles.backButton}
            onPress={() => router.push('/(tabs)/maps')}
          >
            <Ionicons name="map" size={18} color="#3b82f6" />
          </Pressable>

          {/* Active/Archived Toggle */}
          <View style={styles.toggleContainer}>
            <Pressable
              style={[styles.toggleButton, !showArchived && styles.toggleButtonActive]}
              onPress={() => setShowArchived(false)}
            >
              <Ionicons 
                name="briefcase" 
                size={16} 
                color={!showArchived ? '#3b82f6' : '#64748b'} 
              />
              <Text style={[styles.toggleText, !showArchived && styles.toggleTextActive]}>
                Active
              </Text>
            </Pressable>

            <Pressable
              style={[styles.toggleButton, showArchived && styles.toggleButtonActive]}
              onPress={() => setShowArchived(true)}
            >
              <Ionicons 
                name="archive" 
                size={16} 
                color={showArchived ? '#3b82f6' : '#64748b'} 
              />
              <Text style={[styles.toggleText, showArchived && styles.toggleTextActive]}>
                Archived
              </Text>
            </Pressable>
          </View>
        </View>
      </View>

      {/* Job List */}
      <JobList showArchived={showArchived} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    backgroundColor: 'white',
    paddingTop: 16,
    paddingBottom: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  toggleContainer: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    borderRadius: 10,
    padding: 4,
  },
  toggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 6,
  },
  toggleButtonActive: {
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  toggleText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748b',
  },
  toggleTextActive: {
    color: '#3b82f6',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#eff6ff',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#dbeafe',
  },
});
