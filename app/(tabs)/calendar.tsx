import { View, Text, ScrollView, Pressable, StyleSheet, Modal } from 'react-native';
import { useState, useEffect } from 'react';
import { poster } from '@/lib/api';
import { AuthActions } from '@/lib/auth';
import { Ionicons } from '@expo/vector-icons';
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, addWeeks, subWeeks, addDays, startOfMonth, endOfMonth, isSameMonth, addMonths, subMonths, startOfDay, endOfDay } from 'date-fns';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';

interface Shift {
  id: string;
  job_id: string;
  title: string;
  start_time: string;
  end_time: string;
  created_at?: string;
  operator_id?: string;
  status?: string;
  notes?: string;
  operator__shift_color?: string;
  // Job details
  job_address?: string;
  job_description?: string;
  job_category?: string;
  job_number?: string;
  customer_name?: string;
}

type ViewMode = 'week' | 'day' | 'month';

export default function CalendarScreen() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>('week');
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedShift, setSelectedShift] = useState<Shift | null>(null);
  const [showShiftModal, setShowShiftModal] = useState(false);
  const { getSecret } = AuthActions();

  useEffect(() => {
    loadShifts();
  }, []);

  const loadShifts = async () => {
    try {
      const endpoint = "https://app.doneright.co.nz/api/get_shifts/";
      const secret = await getSecret();

      if (!secret) {
        setLoading(false);
        return;
      }

      const formData = new FormData();
      formData.append("id", secret);

      const data: any = await poster(endpoint, formData);
      
      console.log("Shifts API Response:", data);
      console.log("Shifts array:", data?.shifts);

      if (data && data.shifts) {
        setShifts(data.shifts);
      } else if (data && Array.isArray(data)) {
        // In case the response is directly an array
        setShifts(data);
      }
    } catch (error) {
      console.error("Failed to load shifts", error);
    } finally {
      setLoading(false);
    }
  };


  const getShiftsForDate = (date: Date): Shift[] => {
    const dayStart = startOfDay(date);
    const dayEnd = endOfDay(date);
    
    return shifts.filter(shift => {
      const shiftStart = new Date(shift.start_time);
      const shiftEnd = new Date(shift.end_time);
      
      // Include shift if it overlaps with this date at all
      // (starts before day ends AND ends after day starts)
      return shiftStart <= dayEnd && shiftEnd >= dayStart;
    });
  };

  const hasShiftsOnDate = (date: Date): boolean => {
    return getShiftsForDate(date).length > 0;
  };

  // Get the display start and end times for a shift on a specific day
  const getShiftDisplayTimes = (shift: Shift, viewDate: Date): { start: Date; end: Date } => {
    const shiftStart = new Date(shift.start_time);
    const shiftEnd = new Date(shift.end_time);
    const dayStart = startOfDay(viewDate);
    const dayEnd = endOfDay(viewDate);

    // If shift starts before this day, use start of day
    const displayStart = shiftStart < dayStart ? dayStart : shiftStart;
    
    // If shift ends after this day, use end of day
    const displayEnd = shiftEnd > dayEnd ? dayEnd : shiftEnd;

    return { start: displayStart, end: displayEnd };
  };

  const goToToday = () => {
    setCurrentDate(new Date());
    setSelectedDate(new Date());
  };

  const previousPeriod = () => {
    if (viewMode === 'week') {
      setCurrentDate(subWeeks(currentDate, 1));
    } else if (viewMode === 'day') {
      setCurrentDate(addDays(currentDate, -1));
      setSelectedDate(addDays(currentDate, -1));
    } else {
      setCurrentDate(subMonths(currentDate, 1));
    }
  };

  const nextPeriod = () => {
    if (viewMode === 'week') {
      setCurrentDate(addWeeks(currentDate, 1));
    } else if (viewMode === 'day') {
      setCurrentDate(addDays(currentDate, 1));
      setSelectedDate(addDays(currentDate, 1));
    } else {
      setCurrentDate(addMonths(currentDate, 1));
    }
  };

  const renderMonthView = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(currentDate);
    const calendarStart = startOfWeek(monthStart);
    const calendarEnd = endOfWeek(monthEnd);
    const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

    return (
      <View style={styles.monthGrid}>
        {/* Weekday Headers */}
        <View style={styles.weekdayRow}>
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, idx) => (
            <View key={idx} style={styles.weekdayCell}>
              <Text style={styles.weekdayText}>{day}</Text>
            </View>
          ))}
        </View>

        {/* Calendar Days */}
        <View style={styles.monthDaysGrid}>
          {days.map((day, index) => {
            const isCurrentMonth = isSameMonth(day, currentDate);
            const isToday = isSameDay(day, new Date());
            const hasShifts = hasShiftsOnDate(day);

            return (
              <Pressable
                key={index}
                style={[
                  styles.monthDayCell,
                  !isCurrentMonth && styles.monthDayCellOther,
                  isToday && styles.monthDayCellToday,
                ]}
                onPress={() => {
                  setSelectedDate(day);
                  setCurrentDate(day);
                  setViewMode('week');
                }}
              >
                <Text
                  style={[
                    styles.monthDayNumber,
                    !isCurrentMonth && styles.monthDayNumberOther,
                    isToday && styles.monthDayNumberToday,
                  ]}
                >
                  {format(day, 'd')}
                </Text>
                {hasShifts && (
                  <View style={styles.shiftDot} />
                )}
              </Pressable>
            );
          })}
        </View>
      </View>
    );
  };

  const renderWeekView = () => {
    const weekStart = startOfWeek(currentDate);
    const weekEnd = endOfWeek(currentDate);
    const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

    return (
      <ScrollView style={styles.weekView} showsVerticalScrollIndicator={false}>
        {weekDays.map((day, index) => {
          const dayShifts = getShiftsForDate(day);
          const isToday = isSameDay(day, new Date());

          return (
            <Pressable
              key={index}
              style={[styles.weekDayCard, isToday && styles.weekDayCardToday]}
              onPress={() => {
                setSelectedDate(day);
                setCurrentDate(day);
                setViewMode('day');
              }}
            >
              <View style={styles.weekDayHeader}>
                <Text style={styles.weekDayName}>{format(day, 'EEE')}</Text>
                <Text style={[styles.weekDayDate, isToday && styles.weekDayDateToday]}>
                  {format(day, 'd')}
                </Text>
              </View>

              {dayShifts.length > 0 ? (
                <View style={styles.weekShiftsContainer}>
                  {dayShifts.map((shift) => {
                    const displayTimes = getShiftDisplayTimes(shift, day);
                    return (
                    <Pressable
                      key={shift.id}
                      style={[styles.weekShiftCard, { borderLeftColor: shift.operator__shift_color || '#3b82f6' }]}
                      onPress={() => {
                        setSelectedShift(shift);
                        setShowShiftModal(true);
                      }}
                    >
                      <View style={styles.weekShiftTime}>
                        <Ionicons name="time-outline" size={14} color="#64748b" />
                        <Text style={styles.weekShiftTimeText}>
                          {format(displayTimes.start, 'h:mm a')}
                        </Text>
                      </View>
                      <Text style={styles.weekShiftTitle} numberOfLines={1}>
                        {shift.title}
                      </Text>
                      {shift.notes && (
                        <Text style={styles.weekShiftDescription} numberOfLines={2}>
                          {shift.notes}
                        </Text>
                      )}
                    </Pressable>
                  );
                  })}
                </View>
              ) : (
                <View style={styles.weekNoShifts}>
                  <Text style={styles.weekNoShiftsText}>No shifts</Text>
                </View>
              )}
            </Pressable>
          );
        })}
      </ScrollView>
    );
  };

  const renderDayView = () => {
    const dayShifts = getShiftsForDate(selectedDate);

    return (
      <ScrollView style={styles.dayView} showsVerticalScrollIndicator={false}>
        <View style={styles.dayHeader}>
          <Text style={styles.dayTitle}>{format(selectedDate, 'EEEE')}</Text>
          <Text style={styles.dayDate}>{format(selectedDate, 'MMMM d, yyyy')}</Text>
        </View>

        {dayShifts.length > 0 ? (
          <View style={styles.dayShiftsContainer}>
            {dayShifts.map((shift) => (
              <Pressable
                key={shift.id}
                style={styles.dayShiftCard}
                onPress={() => {
                  setSelectedShift(shift);
                  setShowShiftModal(true);
                }}
              >
                <View style={[styles.dayShiftColorBar, { backgroundColor: shift.operator__shift_color || '#3b82f6' }]} />
                
                <View style={styles.dayShiftContent}>
                  <View style={styles.dayShiftHeader}>
                    <Text style={styles.dayShiftTitle}>
                      {shift.title}
                    </Text>
                    <Ionicons name="chevron-forward" size={20} color="#94a3b8" />
                  </View>

                  <View style={styles.dayShiftTime}>
                    <Ionicons name="time" size={18} color="#64748b" />
                    <Text style={styles.dayShiftTimeText}>
                      {(() => {
                        const displayTimes = getShiftDisplayTimes(shift, selectedDate);
                        return `${format(displayTimes.start, 'h:mm a')} - ${format(displayTimes.end, 'h:mm a')}`;
                      })()}
                    </Text>
                  </View>

                  {shift.notes && (
                    <Text style={styles.dayShiftDescription}>{shift.notes}</Text>
                  )}

                  {shift.status && (
                    <View style={styles.dayShiftFooter}>
                      <View style={styles.dayShiftBadge}>
                        <Text style={styles.dayShiftBadgeText}>{shift.status}</Text>
                      </View>
                    </View>
                  )}
                </View>
              </Pressable>
            ))}
          </View>
        ) : (
          <View style={styles.dayNoShifts}>
            <Ionicons name="calendar-outline" size={64} color="#cbd5e1" />
            <Text style={styles.dayNoShiftsTitle}>No shifts scheduled</Text>
            <Text style={styles.dayNoShiftsText}>You have no shifts on this day</Text>
          </View>
        )}
      </ScrollView>
    );
  };

  const getHeaderTitle = () => {
    if (viewMode === 'month') {
      return format(currentDate, 'MMMM yyyy');
    } else if (viewMode === 'week') {
      const weekStart = startOfWeek(currentDate);
      const weekEnd = endOfWeek(currentDate);
      return `${format(weekStart, 'MMM d')} - ${format(weekEnd, 'MMM d, yyyy')}`;
    } else {
      return format(selectedDate, 'MMMM d, yyyy');
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.headerTitle}>Schedule</Text>
          <View style={styles.headerButtons}>
            <Pressable onPress={goToToday} style={styles.todayButton}>
              <Text style={styles.todayButtonText}>Today</Text>
            </Pressable>
          </View>
        </View>

        {/* View Mode Selector */}
        <View style={styles.viewModeSelector}>
          <Pressable
            style={[styles.viewModeButton, viewMode === 'month' && styles.viewModeButtonActive]}
            onPress={() => setViewMode('month')}
          >
            <Text style={[styles.viewModeText, viewMode === 'month' && styles.viewModeTextActive]}>
              Month
            </Text>
          </Pressable>
          <Pressable
            style={[styles.viewModeButton, viewMode === 'week' && styles.viewModeButtonActive]}
            onPress={() => setViewMode('week')}
          >
            <Text style={[styles.viewModeText, viewMode === 'week' && styles.viewModeTextActive]}>
              Week
            </Text>
          </Pressable>
          <Pressable
            style={[styles.viewModeButton, viewMode === 'day' && styles.viewModeButtonActive]}
            onPress={() => setViewMode('day')}
          >
            <Text style={[styles.viewModeText, viewMode === 'day' && styles.viewModeTextActive]}>
              Day
            </Text>
          </Pressable>
        </View>

        {/* Navigation */}
        <View style={styles.navigation}>
          <Pressable onPress={previousPeriod} style={styles.navButton}>
            <Ionicons name="chevron-back" size={24} color="#0f172a" />
          </Pressable>

          <Text style={styles.navTitle}>{getHeaderTitle()}</Text>

          <Pressable onPress={nextPeriod} style={styles.navButton}>
            <Ionicons name="chevron-forward" size={24} color="#0f172a" />
          </Pressable>
        </View>
      </View>

      {/* Content */}
      {viewMode === 'month' && renderMonthView()}
      {viewMode === 'week' && renderWeekView()}
      {viewMode === 'day' && renderDayView()}

      {/* Shift Detail Modal */}
      <Modal
        visible={showShiftModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowShiftModal(false)}
      >
        <View style={styles.modalOverlay}>
          <Pressable 
            style={styles.modalBackdrop} 
            onPress={() => setShowShiftModal(false)} 
          />
          <View style={styles.modalContent}>
            {selectedShift && (
              <>
                {/* Color Bar */}
                <View style={[styles.modalColorBar, { backgroundColor: selectedShift.operator__shift_color || '#3b82f6' }]} />

                {/* Header */}
                <View style={styles.modalHeader}>
                  <View style={styles.modalHeaderLeft}>
                    <Text style={styles.modalTitle}>{selectedShift.title}</Text>
                    {selectedShift.job_number && (
                      <Text style={styles.modalSubtitle}>Job #{selectedShift.job_number}</Text>
                    )}
                  </View>
                  <Pressable onPress={() => setShowShiftModal(false)} style={styles.modalCloseButton}>
                    <Ionicons name="close" size={24} color="#64748b" />
                  </Pressable>
                </View>

                <ScrollView style={styles.modalScroll} showsVerticalScrollIndicator={false}>
                  {/* Time */}
                  <View style={styles.modalSection}>
                    <View style={styles.modalSectionHeader}>
                      <Ionicons name="time" size={20} color="#64748b" />
                      <Text style={styles.modalSectionTitle}>Time</Text>
                    </View>
                    <Text style={styles.modalSectionText}>
                      {format(new Date(selectedShift.start_time), 'EEEE, MMMM d, yyyy')}
                      {format(new Date(selectedShift.start_time), 'yyyy-MM-dd') !== format(new Date(selectedShift.end_time), 'yyyy-MM-dd') && (
                        <Text> - {format(new Date(selectedShift.end_time), 'EEEE, MMMM d, yyyy')}</Text>
                      )}
                    </Text>
                    <Text style={styles.modalSectionText}>
                      {format(new Date(selectedShift.start_time), 'h:mm a')} - {format(new Date(selectedShift.end_time), 'h:mm a')}
                    </Text>
                  </View>

                  {/* Customer */}
                  {selectedShift.customer_name && (
                    <View style={styles.modalSection}>
                      <View style={styles.modalSectionHeader}>
                        <Ionicons name="person" size={20} color="#64748b" />
                        <Text style={styles.modalSectionTitle}>Customer</Text>
                      </View>
                      <Text style={styles.modalSectionText}>{selectedShift.customer_name}</Text>
                    </View>
                  )}

                  {/* Address */}
                  {selectedShift.job_address && (
                    <View style={styles.modalSection}>
                      <View style={styles.modalSectionHeader}>
                        <Ionicons name="location" size={20} color="#64748b" />
                        <Text style={styles.modalSectionTitle}>Location</Text>
                      </View>
                      <Text style={styles.modalSectionText}>{selectedShift.job_address}</Text>
                    </View>
                  )}

                  {/* Category */}
                  {selectedShift.job_category && (
                    <View style={styles.modalSection}>
                      <View style={styles.modalSectionHeader}>
                        <Ionicons name="pricetag" size={20} color="#64748b" />
                        <Text style={styles.modalSectionTitle}>Category</Text>
                      </View>
                      <Text style={styles.modalSectionText}>{selectedShift.job_category}</Text>
                    </View>
                  )}

                  {/* Description */}
                  {selectedShift.job_description && (
                    <View style={styles.modalSection}>
                      <View style={styles.modalSectionHeader}>
                        <Ionicons name="document-text" size={20} color="#64748b" />
                        <Text style={styles.modalSectionTitle}>Job Description</Text>
                      </View>
                      <Text style={styles.modalSectionText}>{selectedShift.job_description}</Text>
                    </View>
                  )}

                  {/* Notes */}
                  {selectedShift.notes && (
                    <View style={styles.modalSection}>
                      <View style={styles.modalSectionHeader}>
                        <Ionicons name="clipboard" size={20} color="#64748b" />
                        <Text style={styles.modalSectionTitle}>Notes</Text>
                      </View>
                      <Text style={styles.modalSectionText}>{selectedShift.notes}</Text>
                    </View>
                  )}

                  {/* Status */}
                  {selectedShift.status && (
                    <View style={styles.modalSection}>
                      <View style={styles.modalSectionHeader}>
                        <Ionicons name="flag" size={20} color="#64748b" />
                        <Text style={styles.modalSectionTitle}>Status</Text>
                      </View>
                      <View style={styles.modalStatusBadge}>
                        <Text style={styles.modalStatusText}>{selectedShift.status}</Text>
                      </View>
                    </View>
                  )}
                </ScrollView>

                {/* View Job Button - Always visible */}
                <Pressable
                  style={[styles.modalButton, !selectedShift.job_id && styles.modalButtonDisabled]}
                  onPress={() => {
                    if (selectedShift.job_id) {
                      setShowShiftModal(false);
                      router.push(`/job/${selectedShift.job_id}`);
                    }
                  }}
                  disabled={!selectedShift.job_id}
                >
                  <LinearGradient
                    colors={selectedShift.job_id 
                      ? [selectedShift.operator__shift_color || '#3b82f6', selectedShift.operator__shift_color || '#2563eb']
                      : ['#94a3b8', '#64748b']
                    }
                    style={styles.modalButtonGradient}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  />
                  <Ionicons name="briefcase" size={20} color="white" />
                  <Text style={styles.modalButtonText}>
                    {selectedShift.job_id ? 'View Job Details' : 'No Job Linked'}
                  </Text>
                  {selectedShift.job_id && <Ionicons name="arrow-forward" size={20} color="white" />}
                </Pressable>
              </>
            )}
          </View>
        </View>
      </Modal>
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
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  todayButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#eff6ff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#dbeafe',
  },
  todayButtonText: {
    color: '#3b82f6',
    fontWeight: '600',
    fontSize: 14,
  },
  viewModeSelector: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: '#f1f5f9',
    borderRadius: 10,
    padding: 4,
  },
  viewModeButton: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 8,
  },
  viewModeButtonActive: {
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  viewModeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  viewModeTextActive: {
    color: '#0f172a',
  },
  navigation: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  navButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  // Month View Styles
  monthGrid: {
    padding: 16,
  },
  weekdayRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  weekdayCell: {
    flex: 1,
    alignItems: 'center',
  },
  weekdayText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
  },
  monthDaysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  monthDayCell: {
    width: '14.28%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    marginBottom: 4,
  },
  monthDayCellOther: {
    opacity: 0.3,
  },
  monthDayCellToday: {
    backgroundColor: '#eff6ff',
    borderWidth: 2,
    borderColor: '#3b82f6',
  },
  monthDayNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f172a',
  },
  monthDayNumberOther: {
    color: '#94a3b8',
  },
  monthDayNumberToday: {
    color: '#3b82f6',
  },
  shiftDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#3b82f6',
    marginTop: 2,
  },
  // Week View Styles
  weekView: {
    flex: 1,
    padding: 16,
  },
  weekDayCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  weekDayCardToday: {
    borderColor: '#3b82f6',
    borderWidth: 2,
  },
  weekDayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f8fafc',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  weekDayName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
    textTransform: 'uppercase',
  },
  weekDayDate: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  weekDayDateToday: {
    color: '#3b82f6',
  },
  weekShiftsContainer: {
    padding: 12,
    gap: 8,
  },
  weekShiftCard: {
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 4,
  },
  weekShiftTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  weekShiftTimeText: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '600',
  },
  weekShiftTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 4,
  },
  weekShiftDescription: {
    fontSize: 13,
    color: '#64748b',
  },
  weekNoShifts: {
    padding: 20,
    alignItems: 'center',
  },
  weekNoShiftsText: {
    fontSize: 14,
    color: '#94a3b8',
  },
  // Day View Styles
  dayView: {
    flex: 1,
    padding: 16,
  },
  dayHeader: {
    marginBottom: 20,
  },
  dayTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 4,
  },
  dayDate: {
    fontSize: 16,
    color: '#64748b',
  },
  dayShiftsContainer: {
    gap: 12,
  },
  dayShiftCard: {
    backgroundColor: 'white',
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#f1f5f9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  dayShiftColorBar: {
    height: 4,
  },
  dayShiftContent: {
    padding: 16,
  },
  dayShiftHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  dayShiftTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0f172a',
    flex: 1,
  },
  dayShiftTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  dayShiftTimeText: {
    fontSize: 15,
    color: '#64748b',
    fontWeight: '600',
  },
  dayShiftDescription: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 20,
    marginBottom: 12,
  },
  dayShiftFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dayShiftBadge: {
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  dayShiftBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748b',
  },
  dayNoShifts: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  dayNoShiftsTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0f172a',
    marginTop: 16,
    marginBottom: 8,
  },
  dayNoShiftsText: {
    fontSize: 14,
    color: '#94a3b8',
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  modalContent: {
    backgroundColor: 'white',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    overflow: 'hidden',
  },
  modalColorBar: {
    height: 4,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  modalHeaderLeft: {
    flex: 1,
    marginRight: 16,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0f172a',
    marginBottom: 4,
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '600',
  },
  modalCloseButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f8fafc',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalScroll: {
    maxHeight: '100%',
  },
  modalSection: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  modalSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  modalSectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  modalSectionText: {
    fontSize: 15,
    color: '#0f172a',
    lineHeight: 22,
  },
  modalStatusBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#eff6ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  modalStatusText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#3b82f6',
    textTransform: 'capitalize',
  },
  modalButton: {
    marginHorizontal: 20,
    marginTop: 20,
    marginBottom: 40,
    borderRadius: 16,
    overflow: 'hidden',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  modalButtonGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
  },
  modalButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalButtonDisabled: {
    opacity: 0.5,
  },
});
