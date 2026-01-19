import { View, Text, FlatList, RefreshControl, ActivityIndicator, TextInput, Pressable, StyleSheet, Modal, ScrollView } from 'react-native';
import { useState, useEffect, useMemo } from 'react';
import { poster } from '@/lib/api';
import { JobCard, Job } from './JobCard';
import { AuthActions } from '@/lib/auth';
import { Ionicons } from '@expo/vector-icons';

interface JobListProps {
  showArchived?: boolean;
}

type SortOption = 'date_asc' | 'date_desc' | 'status' | 'customer' | 'number';
type FilterStatus = string;

export const JobList = ({ showArchived = false }: JobListProps) => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('date_desc');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [statusOptions, setStatusOptions] = useState<{ value: string; label: string; color: string }[]>([
    { value: 'all', label: 'All Jobs', color: '#64748b' },
  ]);
  const { getSecret } = AuthActions();

  // Generate consistent color for a string using hash
  const stringToColor = (str: string): string => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    
    // Generate vibrant colors
    const colors = [
      '#ef4444', '#f97316', '#f59e0b', '#eab308', '#84cc16',
      '#22c55e', '#10b981', '#14b8a6', '#06b6d4', '#0ea5e9',
      '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#d946ef',
      '#ec4899', '#f43f5e'
    ];
    
    return colors[Math.abs(hash) % colors.length];
  };

  // Fetch status options from backend
  const loadStatusOptions = async () => {
    try {
      const endpoint = "https://app.doneright.co.nz/api/get_operators_job_list/";
      const secret = await getSecret();

      if (!secret) return;

      const formData = new FormData();
      formData.append("id", secret);
      formData.append("action", showArchived ? "archived" : "jobs_list");

      const data: any = await poster(endpoint, formData);
      
      if (data && data.status) {
        // Map backend status choices to our format with consistent colors
        const mappedStatuses = data.status.map((status: any) => ({
          value: status.value || status.name || status,
          label: status.label || status.name || status,
          color: stringToColor(status.value || status.name || status),
        }));

        setStatusOptions([
          { value: 'all', label: 'All Jobs', color: '#64748b' },
          ...mappedStatuses
        ]);
      }
    } catch (error) {
      console.error("Failed to load status options", error);
      // Fallback to default statuses if API fails
      setStatusOptions([
        { value: 'all', label: 'All Jobs', color: '#64748b' },
        { value: 'published', label: 'Published', color: '#eab308' },
        { value: 'heading over', label: 'Heading Over', color: '#0ea5e9' },
        { value: 'working', label: 'Working', color: '#10b981' },
        { value: 'in_progress', label: 'In Progress', color: '#3b82f6' },
        { value: 'completed', label: 'Completed', color: '#22c55e' },
        { value: 'finished', label: 'Finished', color: '#16a34a' },
        { value: 'cancelled', label: 'Cancelled', color: '#ef4444' },
      ]);
    }
  };

  const loadJobs = async () => {
    try {
      const endpoint = "https://app.doneright.co.nz/api/get_operators_job_list/";
      const secret = await getSecret();

      if (!secret) {
          console.error("No secret ID found");
          setLoading(false);
          return;
      }
      
      const formData = new FormData();
      formData.append("id", secret);
      formData.append("action", showArchived ? "archived" : "jobs_list");

      const data: any = await poster(endpoint, formData); 
      console.log(data)
      if (data && data.jobs) {
          setJobs(data.jobs);
      }
    } catch (error) {
      console.error("Failed to load jobs", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadJobs();
    loadStatusOptions();
  }, [showArchived]);

  const onRefresh = () => {
    setRefreshing(true);
    loadJobs();
  };

  // Search function - searches all fields in the job object
  const searchJobs = (job: Job, query: string): boolean => {
    if (!query) return true;
    
    const searchLower = query.toLowerCase();
    
    // Convert entire job object to searchable string
    const jobString = JSON.stringify(job).toLowerCase();
    
    // Also search specific fields for better matching
    const searchableFields = [
      job.number,
      job.customer__user__first_name,
      job.customer__user__last_name,
      job.address,
      job.status,
      job.description,
      job.operator_name,
      job.scheduled_date,
    ].filter(Boolean).join(' ').toLowerCase();
    
    return jobString.includes(searchLower) || searchableFields.includes(searchLower);
  };

  // Filter by status
  const filterJobs = (job: Job): boolean => {
    if (filterStatus === 'all') return true;
    return job.status?.toLowerCase() === filterStatus.toLowerCase();
  };

  // Sort jobs
  const sortJobs = (a: Job, b: Job): number => {
    switch (sortBy) {
      case 'date_asc':
        return new Date(a.scheduled_date).getTime() - new Date(b.scheduled_date).getTime();
      case 'date_desc':
        return new Date(b.scheduled_date).getTime() - new Date(a.scheduled_date).getTime();
      case 'status':
        return (a.status || '').localeCompare(b.status || '');
      case 'customer':
        const nameA = `${a.customer__user__first_name} ${a.customer__user__last_name}`;
        const nameB = `${b.customer__user__first_name} ${b.customer__user__last_name}`;
        return nameA.localeCompare(nameB);
      case 'number':
        return (a.number || '').localeCompare(b.number || '');
      default:
        return 0;
    }
  };

  // Apply all filters, search, and sorting
  const filteredAndSortedJobs = useMemo(() => {
    return jobs
      .filter(job => searchJobs(job, searchQuery))
      .filter(filterJobs)
      .sort(sortJobs);
  }, [jobs, searchQuery, filterStatus, sortBy]);

  if (loading && !refreshing) {
    return <ActivityIndicator style={styles.loader} size="large" color="#4F46E5" />;
  }

  const sortOptions: { value: SortOption; label: string; icon: string }[] = [
    { value: 'date_desc', label: 'Newest First', icon: 'arrow-down' },
    { value: 'date_asc', label: 'Oldest First', icon: 'arrow-up' },
    { value: 'customer', label: 'Customer A-Z', icon: 'person' },
    { value: 'number', label: 'Job Number', icon: 'list' },
    { value: 'status', label: 'Status', icon: 'flag' },
  ];

  return (
    <View style={styles.container}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchInputWrapper}>
          <Ionicons name="search" size={20} color="#94a3b8" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search jobs, customers, addresses..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#94a3b8"
          />
          {searchQuery.length > 0 && (
            <Pressable onPress={() => setSearchQuery('')} style={styles.clearButton}>
              <Ionicons name="close-circle" size={20} color="#94a3b8" />
            </Pressable>
          )}
        </View>
        
        <Pressable onPress={() => setShowFilters(true)} style={styles.filterButton}>
          <Ionicons name="options" size={20} color="#4F46E5" />
          {(filterStatus !== 'all' || sortBy !== 'date_desc') && (
            <View style={styles.filterBadge} />
          )}
        </Pressable>
      </View>

      {/* Active Filters Display */}
      {(filterStatus !== 'all' || sortBy !== 'date_desc') && (
        <View style={styles.activeFilters}>
          {filterStatus !== 'all' && (
            <View style={styles.filterChip}>
              <Text style={styles.filterChipText}>
                {statusOptions.find(s => s.value === filterStatus)?.label.toUpperCase()}
              </Text>
              <Pressable onPress={() => setFilterStatus('all')}>
                <Ionicons name="close" size={14} color="#64748b" />
              </Pressable>
            </View>
          )}
          {sortBy !== 'date_desc' && (
            <View style={styles.filterChip}>
              <Text style={styles.filterChipText}>
                {sortOptions.find(s => s.value === sortBy)?.label}
              </Text>
            </View>
          )}
        </View>
      )}

      {/* Results Count */}
      <View style={styles.resultsCount}>
        <Text style={styles.resultsText}>
          {filteredAndSortedJobs.length} {filteredAndSortedJobs.length === 1 ? 'job' : 'jobs'}
        </Text>
      </View>

      {/* Job List */}
      <FlatList
        data={filteredAndSortedJobs}
        renderItem={({ item }) => <JobCard job={item} />}
        keyExtractor={(item) => item.id.toString()}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="briefcase-outline" size={64} color="#cbd5e1" />
            <Text style={styles.emptyText}>
              {searchQuery ? 'No jobs match your search' : 'No jobs found'}
            </Text>
            {searchQuery && (
              <Pressable onPress={() => setSearchQuery('')} style={styles.clearSearchButton}>
                <Text style={styles.clearSearchText}>Clear Search</Text>
              </Pressable>
            )}
          </View>
        }
        contentContainerStyle={styles.listContent}
      />

      {/* Filter Modal */}
      <Modal
        visible={showFilters}
        transparent
        animationType="slide"
        onRequestClose={() => setShowFilters(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable style={styles.modalBackdrop} onPress={() => setShowFilters(false)} />
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Filter & Sort</Text>
              <Pressable onPress={() => setShowFilters(false)}>
                <Ionicons name="close" size={24} color="#64748b" />
              </Pressable>
            </View>

            <ScrollView 
              style={styles.modalScroll}
              showsVerticalScrollIndicator={false}
            >
              {/* Sort Options */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Sort By</Text>
                {sortOptions.map((option) => (
                  <Pressable
                    key={option.value}
                    onPress={() => setSortBy(option.value)}
                    style={[
                      styles.option,
                      sortBy === option.value && styles.optionActive
                    ]}
                  >
                    <View style={styles.optionLeft}>
                      <Ionicons 
                        name={option.icon as any} 
                        size={20} 
                        color={sortBy === option.value ? '#4F46E5' : '#64748b'} 
                      />
                      <Text style={[
                        styles.optionText,
                        sortBy === option.value && styles.optionTextActive
                      ]}>
                        {option.label}
                      </Text>
                    </View>
                    {sortBy === option.value && (
                      <Ionicons name="checkmark" size={20} color="#4F46E5" />
                    )}
                  </Pressable>
                ))}
              </View>

              {/* Filter by Status */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Filter by Status</Text>
                {statusOptions.map((option) => (
                  <Pressable
                    key={option.value}
                    onPress={() => setFilterStatus(option.value)}
                    style={[
                      styles.option,
                      filterStatus === option.value && styles.optionActive
                    ]}
                  >
                    <View style={styles.optionLeft}>
                      <View style={[styles.statusDot, { backgroundColor: option.color }]} />
                      <Text style={[
                        styles.optionText,
                        filterStatus === option.value && styles.optionTextActive
                      ]}>
                        {option.label.toUpperCase()}
                      </Text>
                    </View>
                    {filterStatus === option.value && (
                      <Ionicons name="checkmark" size={20} color="#4F46E5" />
                    )}
                  </Pressable>
                ))}
              </View>

              {/* Reset Button */}
              <Pressable
                onPress={() => {
                  setSortBy('date_desc');
                  setFilterStatus('all');
                  setShowFilters(false);
                }}
                style={styles.resetButton}
              >
                <Text style={styles.resetButtonText}>Reset All Filters</Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  loader: {
    marginTop: 32,
  },
  searchContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    gap: 12,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  searchInputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 14,
    color: '#0f172a',
  },
  clearButton: {
    padding: 4,
  },
  filterButton: {
    width: 48,
    height: 48,
    backgroundColor: '#eff6ff',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#dbeafe',
    position: 'relative',
  },
  filterBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4F46E5',
  },
  activeFilters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 6,
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
  },
  resultsCount: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  resultsText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  listContent: {
    paddingBottom: 100,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 16,
    color: '#94a3b8',
    marginTop: 16,
    textAlign: 'center',
  },
  clearSearchButton: {
    marginTop: 16,
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#4F46E5',
    borderRadius: 8,
  },
  clearSearchText: {
    color: 'white',
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 40,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  modalScroll: {
    maxHeight: '100%',
  },
  section: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: '#f8fafc',
  },
  optionActive: {
    backgroundColor: '#eff6ff',
    borderWidth: 1,
    borderColor: '#dbeafe',
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  optionText: {
    fontSize: 15,
    color: '#64748b',
    fontWeight: '500',
  },
  optionTextActive: {
    color: '#4F46E5',
    fontWeight: '600',
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  resetButton: {
    marginHorizontal: 20,
    marginTop: 20,
    paddingVertical: 14,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  resetButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#64748b',
  },
});
