import { View, Text, ActivityIndicator, ScrollView, Linking, Alert, Pressable, Modal, StatusBar, Platform, TextInput, KeyboardAvoidingView, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState, useRef } from 'react';
import { poster } from '@/lib/api';
import { AuthActions } from '@/lib/auth';
import { Button } from '@/components/ui/Button';
import { JobMap } from '@/components/JobMap';
import { PhotoGallery, PhotoGalleryHandle } from '@/components/PhotoGallery';
import { TimerJob } from '@/components/TimerJob';
import { FontAwesome, Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';

type Tab = 'location' | 'photos' | 'activity';

export default function JobDetailsScreen() {
    const { id } = useLocalSearchParams();
    const [job, setJob] = useState<any>(null);
    const [photos, setPhotos] = useState<any[]>([]);
    const [comments, setComments] = useState<any[]>([]);
    const [admin, setAdmin] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<Tab>('location');
    const [note, setNote] = useState("");
    const [sendingNote, setSendingNote] = useState(false);
    
    // Timer & Modal State
    const [showStopModal, setShowStopModal] = useState(false);
    const [timerElapsed, setTimerElapsed] = useState(0);
    const [isTimerRunning, setIsTimerRunning] = useState(false);
    const [holdReason, setHoldReason] = useState("");
    const [showHoldInput, setShowHoldInput] = useState(false);
    
    // Helper ref to trigger timer start from parent
    const timerRef = useRef<any>(null);
    const photoGalleryRef = useRef<PhotoGalleryHandle>(null);
    const [userLocation, setUserLocation] = useState<Location.LocationObject | null>(null);

    useEffect(() => {
        (async () => {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                return;
            }

            let location = await Location.getCurrentPositionAsync({});
            setUserLocation(location);
        })();
    }, []);
    
    const { getSecret, getAdmin } = AuthActions();

    const loadData = async () => {
         try {
             const endpoint = `https://app.doneright.co.nz/api/get_operators_job_details/`;
             const secret = await getSecret();
             
             const adminData = await getAdmin();
             if (adminData) setAdmin(adminData);

             if (!secret) {
                 Alert.alert("Error", "Authentication missing. Please re-login.");
                 return;
             }

             const formData = new FormData();
             formData.append("id", secret);
             formData.append("job_id", Array.isArray(id) ? id[0] : id);
             formData.append("action", "job_details"); 

             const data: any = await poster(endpoint, formData); 
             
             if (data) {
                 const jobData = data.jobs && data.jobs.length > 0 ? data.jobs[0] : data.job;
                 if (jobData) {
                     setJob(jobData);
                 }
                 if (data.photos) setPhotos(data.photos);
                 if (data.comments) setComments(data.comments);
             }
         } catch (e) {
             console.error("Load Job Error:", e);
             Alert.alert("Error", "Failed to load job details");
         } finally {
             setLoading(false);
         }
    };

    useEffect(() => {
        loadData();
    }, [id]);

    const handleUpdateStatus = async (status: string, comment?: string, hours?: string) => {
        try {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            const secret = await getSecret();
            const formData = new FormData();
            formData.append("id", secret || "");
            formData.append("job_id", Array.isArray(id) ? id[0] : id);
            formData.append("action", "status_update"); 
            formData.append("status", status);
            
            if (hours) formData.append("hours", hours);

            if (status === 'heading over') {
                if (timerRef.current) {
                   await timerRef.current.start({ skipCallback: true });
                }
            }

            await poster("https://app.doneright.co.nz/api/get_operators_job_details/", formData);
            
            if (comment) {
                const commentData = new FormData();
                commentData.append("id", secret || "");
                commentData.append("job_id", Array.isArray(id) ? id[0] : id);
                commentData.append("action", "send_comment");
                commentData.append("comment", comment);
                commentData.append("send_email", "false");
                await poster("https://app.doneright.co.nz/api/get_operators_job_details/", commentData);
            }
            
            
            // Alert removed - status updates silently
            loadData();
            setShowStopModal(false);

        } catch (e) {
            console.error("Update Status Error:", e);
            Alert.alert("Error", "Failed to update status");
        }
    };

    const handleAddNote = async () => {
        if (!note.trim()) return;
        setSendingNote(true);
        try {
            const secret = await getSecret();
            const formData = new FormData();
            formData.append("id", secret || "");
            formData.append("job_id", Array.isArray(id) ? id[0] : id);
            formData.append("action", "send_comment");
            formData.append("comment", note);
            formData.append("send_email", "false");

            await poster("https://app.doneright.co.nz/api/get_operators_job_details/", formData);
            setNote("");
            loadData();
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        } catch (e) {
            Alert.alert("Error", "Failed to send note");
        } finally {
            setSendingNote(false);
        }
    };

    const getRoundedMinutes = (ms: number) => {
        const seconds = Math.floor(ms / 1000);
        const minutes = Math.floor(seconds / 60);
        const remainderSeconds = seconds % 60;
        return remainderSeconds >= 30 ? minutes + 1 : minutes;
    };

    const getHours = (ms: number) => {
        const minutes = getRoundedMinutes(ms);
        return (minutes / 60).toFixed(2);
    };
    
    const getDurationText = (ms: number) => {
        const totalMinutes = getRoundedMinutes(ms);
        const h = Math.floor(totalMinutes / 60);
        const m = totalMinutes % 60;
        if (h > 0) return `${h}h ${m}m`;
        return `${m}m`;
    };

    const openMaps = () => {
        Haptics.selectionAsync();
        if (job) {
             const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(job.address || "")}`;
             Linking.openURL(url);
        }
    };

    const formatDateSafe = (dateString: string) => {
        try {
            if (!dateString) return "Date not available";
            return format(new Date(dateString), 'EEE, MMM d • h:mm a');
        } catch (e) {
            return "Invalid Date";
        }
    };

    const themeColor = admin?.invoice_secondary_color || '#4F46E5';

    const handleTabPress = (tab: Tab) => {
        Haptics.selectionAsync();
        setActiveTab(tab);
    }
    
    const hasAfterPhotos = photos.some(p => p.category.toLowerCase() === 'after');

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={themeColor} />
            </View>
        );
    }

    if (!job) {
        return (
            <View style={styles.loadingContainer}>
                <Text style={styles.errorText}>Job not found</Text>
            </View>
        );
    }
    
    const isWorking = job?.status?.toLowerCase() === 'working';
    const isHeadingOver = job?.status?.toLowerCase() === 'heading over';
    const activeColor = isWorking ? '#10b981' : isHeadingOver ? '#0ea5e9' : themeColor;

    return (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            
            {/* Show header except when heading over AND on location tab */}
            {!(isHeadingOver && activeTab === 'location') && (
                <View style={styles.headerContainer}>
                    <LinearGradient
                        colors={[themeColor, '#1e293b']}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={styles.headerGradient}
                    />
                    <LinkHeader job={job} formatDateSafe={formatDateSafe} activeColor={activeColor} />
                </View>
            )}

            {/* Floating Tab Bar - Always show but style differently when heading over */}
            <View style={[styles.tabBar, isHeadingOver && activeTab === 'location' && styles.tabBarFloating]}>
                {(['location', 'photos', 'activity'] as Tab[]).map((t) => (
                    <Pressable 
                        key={t}
                        onPress={() => handleTabPress(t)}
                        style={[
                            styles.tab,
                            activeTab === t && styles.tabActive,
                            isHeadingOver && activeTab === 'location' && styles.tabCompact,
                            { opacity: activeTab === t ? 1 : 0.6 }
                        ]}
                    >
                        <Ionicons 
                            name={
                                t === 'location' ? (activeTab === t ? 'location' : 'location-outline') : 
                                t === 'photos' ? (activeTab === t ? 'images' : 'images-outline') : 
                                (activeTab === t ? 'albums' : 'albums-outline')
                            } 
                            size={isHeadingOver && activeTab === 'location' ? 24 : 22} 
                            color={activeTab === t ? themeColor : '#64748b'} 
                        />
                        {!(isHeadingOver && activeTab === 'location') && (
                            <Text style={[styles.tabText, activeTab === t && styles.tabTextActive]}>
                                {t}
                            </Text>
                        )}
                    </Pressable>
                ))}
            </View>

            <ScrollView 
                style={[styles.scrollView, isHeadingOver && activeTab === 'location' && styles.scrollViewFullScreen]} 
                contentContainerStyle={[styles.scrollContent, isHeadingOver && activeTab === 'location' && styles.scrollContentFullScreen]} 
                showsVerticalScrollIndicator={false}
            >
                {/* Location Tab */}
                {activeTab === 'location' && (
                    <View style={{ flex: 1 }}>
                        {isHeadingOver ? (
                            <View style={styles.fullScreenMapContainer}>
                                <JobMap 
                                    address={job.address} 
                                    latitude={job.lat} 
                                    longitude={job.lng} 
                                    userLat={userLocation?.coords.latitude}
                                    userLng={userLocation?.coords.longitude}
                                    isFullScreen={true}
                                />
                                
                                {/* Compact Destination Info */}
                                <View style={styles.compactDestinationBar}>
                                    <View style={styles.destinationInfo}>
                                        <Ionicons name="location" size={14} color={themeColor} />
                                        <Text style={styles.destinationText} numberOfLines={1}>{job.address}</Text>
                                    </View>
                                </View>

                                {/* Large Arrived Button */}
                                <View style={styles.arrivedButtonContainer}>
                                    <Pressable 
                                        onPress={() => {
                                            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
                                            handleUpdateStatus("working");
                                            setActiveTab('photos');
                                            setTimeout(() => photoGalleryRef.current?.setCategory('before'), 100);
                                        }}
                                        style={styles.arrivedButton}
                                    >
                                        <LinearGradient 
                                            colors={['#10b981', '#059669']} 
                                            style={styles.arrivedButtonGradient}
                                            start={{ x: 0, y: 0 }}
                                            end={{ x: 1, y: 1 }}
                                        />
                                        <View style={styles.arrivedButtonIcon}>
                                            <Ionicons name="checkmark-circle" size={32} color="white" />
                                        </View>
                                        <View style={styles.arrivedButtonText}>
                                            <Text style={styles.arrivedButtonTitle}>Arrived at Site</Text>
                                            <Text style={styles.arrivedButtonSubtitle}>TAP TO START JOB</Text>
                                        </View>
                                        <Ionicons name="arrow-forward" size={24} color="white" />
                                    </Pressable>
                                </View>
                            </View>
                        ) : (
                            <View>
                                {/* Address Card */}
                                <View style={styles.card}>
                                    <View style={styles.cardHeader}>
                                        <View style={styles.cardHeaderLeft}>
                                            <View style={styles.iconContainer}>
                                                <Ionicons name="navigate" size={20} color="#2563eb" />
                                            </View>
                                            <View>
                                                <Text style={styles.cardTitle}>Destination</Text>
                                                <Text style={styles.cardSubtitle}>SERVICE LOCATION</Text>
                                            </View>
                                        </View>
                                        <Pressable onPress={openMaps} style={styles.openMapsButton}>
                                            <Text style={[styles.openMapsText, { color: themeColor }]}>Open Maps</Text>
                                        </Pressable>
                                    </View>

                                    <View style={styles.mapContainer}>
                                        <JobMap 
                                            address={job.address} 
                                            latitude={job.lat} 
                                            longitude={job.lng} 
                                            isFullScreen={false}
                                        />
                                        <View style={styles.addressOverlay}>
                                            <Ionicons name="location" size={20} color={themeColor} />
                                            <Text style={styles.addressText} numberOfLines={2}>{job.address}</Text>
                                        </View>
                                    </View>
                                </View>
                                
                                {/* Action Buttons */}
                                <View>
                                    {job?.status?.toLowerCase() !== 'heading over' && job?.status?.toLowerCase() !== 'working' && job?.status?.toLowerCase() !== 'finished' && job?.status?.toLowerCase() !== 'lunch' && job?.status?.toLowerCase() !== 'awaiting return' && (
                                        <ActionButton 
                                            title="Start Travel" 
                                            subtitle="Notify & navigate to job"
                                            icon="car" 
                                            color="#0ea5e9" 
                                            onPress={() => handleUpdateStatus("heading over")} 
                                        />
                                    )}

                                    {(job?.status?.toLowerCase() === 'lunch' || job?.status?.toLowerCase() === 'awaiting return') && (
                                        <>
                                        <ActionButton 
                                            title="Resume Travel" 
                                            subtitle="Heading back to site"
                                            icon="car" 
                                            color="#0ea5e9" 
                                            onPress={() => {
                                                handleUpdateStatus("heading over");
                                                setTimeout(() => timerRef.current?.start(), 100);
                                            }} 
                                        />
                                        <ActionButton 
                                            title="Resume Work" 
                                            subtitle="Restart timer & work"
                                            icon="play" 
                                            color="#10b981" 
                                            onPress={() => {
                                                timerRef.current?.start();
                                                setActiveTab('activity');
                                            }} 
                                        />
                                        </>
                                    )}
                                    
                                    {job?.status?.toLowerCase() !== 'finished' && job?.status?.toLowerCase() !== 'heading over' && (
                                        <ActionButton 
                                            title="Finish Job" 
                                            subtitle="Complete the job"
                                            icon="flag" 
                                            color="#16a34a" 
                                            onPress={async () => {
                                                if (!hasAfterPhotos) {
                                                    Alert.alert("Missing Photos", "There are no after photos. Please upload photos.");
                                                    setActiveTab('photos');
                                                    setTimeout(() => photoGalleryRef.current?.setCategory('after'), 100);
                                                } else {
                                                    // Stop timer if running and get elapsed time
                                                    if (isTimerRunning && timerRef.current) {
                                                        // Trigger stop which will show the modal
                                                        await timerRef.current.stop();
                                                    } else {
                                                        // Timer not running, just finish the job
                                                        handleUpdateStatus("finished", "Job Finished");
                                                    }
                                                }
                                            }}
                                        />
                                    )}
                                </View>
                            </View>
                        )}
                    </View>
                )}

                {/* Photos Tab */}
                {activeTab === 'photos' && (
                    <View>
                        <PhotoGallery 
                            ref={photoGalleryRef}
                            jobId={job?.id} 
                            existingPhotos={photos} 
                            onRefresh={loadData}
                        />
                    </View>
                )}

                {/* Activity Tab */}
                <View style={{ display: activeTab === 'activity' ? 'flex' : 'none', flex: activeTab === 'activity' ? 1 : undefined }}>
                    {/* Timer - Hide for archived jobs */}
                    {!['finished', 'pending final payment', 'pending final approval', 'completed', 'paid operator', 'canceled', 'cancelled'].includes(job?.status?.toLowerCase()) && (
                        <TimerJob 
                            ref={timerRef}
                            jobId={job?.id} 
                            startJob={
                                !['finished', 'canceled', 'cancelled', 'completed', 'paid'].includes(job?.status?.toLowerCase()) && 
                                (isTimerRunning || job?.status?.toLowerCase() === 'working' || job?.status?.toLowerCase() === 'heading over')
                            } 
                            onStart={() => {
                                handleUpdateStatus("working");
                                setIsTimerRunning(true);
                            }}
                            onStop={(time) => {
                                setIsTimerRunning(false);
                                setTimerElapsed(time);
                                setShowStopModal(true);
                            }}
                            themeColor={themeColor}
                        />
                    )}

                        {/* Add Note Section */}
                        <View style={styles.noteCard}>
                            <Text style={styles.noteTitle}>Leave a Note</Text>
                            <View style={styles.noteInputContainer}>
                                <TextInput
                                    placeholder="Type your note here..."
                                    value={note}
                                    onChangeText={setNote}
                                    multiline
                                    style={styles.noteInput}
                                    textAlignVertical="top"
                                />
                            </View>
                            <Pressable 
                                onPress={handleAddNote}
                                disabled={sendingNote || !note.trim()}
                                style={[styles.noteButton, { backgroundColor: themeColor, opacity: !note.trim() ? 0.6 : 1 }]}
                            >
                                {sendingNote ? (
                                    <ActivityIndicator color="white" size="small" />
                                ) : (
                                    <Text style={styles.noteButtonText}>Post Note</Text>
                                )}
                            </Pressable>
                        </View>

                        {/* Activity Log */}
                        <View>
                            <View style={styles.activityHeader}>
                                <Text style={styles.activityTitle}>Activity Log</Text>
                                <View style={styles.activityBadge}>
                                    <Text style={styles.activityBadgeText}>{comments.length} Entries</Text>
                                </View>
                            </View>
                            
                            {comments && comments.length > 0 ? (
                                <View>
                                    {[...comments].reverse().map((comment, i) => (
                                        <View key={i} style={styles.timelineItem}>
                                            <View style={styles.timelineIndicator}>
                                                <View style={[styles.timelineDot, i === 0 && styles.timelineDotActive]} />
                                                {i !== comments.length - 1 && <View style={styles.timelineLine} />}
                                            </View>
                                            
                                            <View style={styles.commentCard}>
                                                <View style={styles.commentHeader}>
                                                    <View style={styles.commentHeaderLeft}>
                                                        <Text style={styles.commentType}>{comment.comment ? "Status Update" : "Note"}</Text>
                                                    </View>
                                                    <Text style={styles.commentDate}>{formatDateSafe(comment.created_at)}</Text>
                                                </View>
                                                <Text style={styles.commentText}>{comment.comment}</Text>
                                            </View>
                                        </View>
                                    ))}
                                </View>
                            ) : (
                                <View style={styles.emptyState}>
                                    <Ionicons name="time-outline" size={40} color="#cbd5e1" />
                                    <Text style={styles.emptyStateText}>No activity recorded yet</Text>
                                </View>
                            )}
                        </View>
                    </View>
            </ScrollView>

            {/* Stop Modal */}
            <Modal visible={showStopModal} transparent animationType="fade">
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <LinearGradient 
                            colors={['#ffffff', '#f8fafc']} 
                            style={styles.modalGradient}
                        />
                        
                        <Text style={styles.modalTitle}>Clock Out</Text>
                        <Text style={styles.modalSubtitle}>What would you like to do next?</Text>
                        <Text style={styles.modalDuration}>
                            Duration: {getDurationText(timerElapsed)}
                        </Text>
                        
                        {showHoldInput ? (
                            <View>
                                <Text style={styles.holdTitle}>Reason for Hold</Text>
                                <View style={styles.holdInputContainer}>
                                    <TextInput 
                                        value={holdReason}
                                        onChangeText={setHoldReason}
                                        placeholder="e.g. Traffic, Waiting for access..."
                                        style={styles.holdInput}
                                        multiline
                                        textAlignVertical="top"
                                        autoFocus
                                    />
                                </View>
                                <Pressable 
                                    onPress={() => {
                                        if (!holdReason.trim()) {
                                            Alert.alert("Required", "Please enter a reason.");
                                            return;
                                        }
                                        handleUpdateStatus(
                                            "awaiting return", 
                                            `${holdReason} - Duration: ${getDurationText(timerElapsed)}`, 
                                            getHours(timerElapsed)
                                        );
                                        setShowHoldInput(false);
                                        setHoldReason("");
                                    }}
                                    style={styles.holdSubmitButton}
                                >
                                    <Text style={styles.holdSubmitText}>Submit Hold</Text>
                                </Pressable>
                                <Pressable onPress={() => setShowHoldInput(false)} style={styles.modalCancelButton}>
                                    <Text style={styles.modalCancelText}>Back</Text>
                                </Pressable>
                            </View>
                        ) : (
                            <>
                                <View>
                                    <ModalOption 
                                        icon="cafe-outline" color="#f97316" title="Lunch Break" subtitle="Pause timer"
                                        onPress={() => handleUpdateStatus("lunch", `Paused for Lunch - Duration: ${getDurationText(timerElapsed)}`, getHours(timerElapsed))}
                                    />
                                    <ModalOption 
                                        icon="hourglass-outline" color="#eab308" title="Hold" subtitle="Awaiting return"
                                        onPress={() => setShowHoldInput(true)}
                                    />
                                    <ModalOption 
                                        icon="checkmark-done-circle" color="#16a34a" title="Finish Job" subtitle="Complete & log hours"
                                        onPress={() => {
                                            if (!hasAfterPhotos) {
                                                Alert.alert("Missing Photos", "There are no after photos. Please upload photos.");
                                                setActiveTab('photos');
                                                setShowStopModal(false);
                                                setTimeout(() => photoGalleryRef.current?.setCategory('after'), 100);
                                            } else {
                                                handleUpdateStatus("finished", `Job Finished - Duration: ${getDurationText(timerElapsed)}`, getHours(timerElapsed));
                                            }
                                        }}
                                    />
                                </View>
                                
                                <Pressable 
                                    onPress={() => {
                                        setShowStopModal(false);
                                        // Restart the timer since user cancelled
                                        timerRef.current?.start({ skipCallback: true });
                                        setIsTimerRunning(true);
                                    }} 
                                    style={styles.modalCancelButton}
                                >
                                    <Text style={styles.modalCancelText}>Cancel</Text>
                                </Pressable>
                            </>
                        )}
                    </View>
                </View>
            </Modal>
        </View>
        </KeyboardAvoidingView>
    );
}

const ActionButton = ({ title, subtitle, icon, color, onPress }: any) => (
    <Pressable 
        onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            onPress();
        }}
        style={[styles.actionButton, { backgroundColor: color }]}
    >
        <LinearGradient 
            colors={['rgba(255,255,255,0.25)', 'transparent']} 
            style={styles.actionButtonGradient} 
            start={{ x:0, y:0}} 
            end={{x:1, y:1}} 
        />
        <View style={styles.actionButtonIcon}>
            <Ionicons name={icon} size={28} color="white" />
        </View>
        <View style={{ flex: 1 }}>
            <Text style={styles.actionButtonTitle}>{title}</Text>
            <Text style={styles.actionButtonSubtitle}>{subtitle}</Text>
        </View>
        <View style={styles.actionButtonArrow}>
            <Ionicons name="arrow-forward" size={20} color="white" />
        </View>
    </Pressable>
);

const ModalOption = ({ icon, color, title, subtitle, onPress }: any) => (
    <Pressable onPress={onPress} style={styles.modalOption}>
        <View style={[styles.modalOptionIcon, { backgroundColor: `${color}15` }]}>
            <Ionicons name={icon} size={24} color={color} />
        </View>
        <View style={{ flex: 1 }}>
            <Text style={styles.modalOptionTitle}>{title}</Text>
            <Text style={styles.modalOptionSubtitle}>{subtitle}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="#cbd5e1" />
    </Pressable>
);

const LinkHeader = ({ job, formatDateSafe, activeColor }: any) => (
    <View style={styles.linkHeader}>
        <View style={{ flex: 1 }}>
            <View style={styles.linkHeaderTop}>
                <View style={styles.jobNumberBadge}>
                    <Text style={styles.jobNumberText}>
                        #{job?.number}
                    </Text>
                </View>
                <View style={styles.statusBadge}>
                    <View style={styles.statusDot} />
                    <Text style={styles.statusText}>{job?.status}</Text>
                </View>
            </View>
            
            <Text style={styles.customerName}>
                {(`${job?.customer__user__first_name} ${job?.customer__user__last_name}` || "Guest").split(' ')[0]}
            </Text>
            {(`${job?.customer__user__first_name} ${job?.customer__user__last_name}` || "Guest").split(' ').length > 1 && (
                 <Text style={styles.customerLastName}>
                    {(`${job?.customer__user__first_name} ${job?.customer__user__last_name}` || "Guest").split(' ').slice(1).join(' ')}
                </Text>
            )}
            
            <View style={styles.dateBadge}>
                 <Ionicons name="calendar" size={16} color="rgba(255,255,255,0.8)" />
                 <Text style={styles.dateText}>{formatDateSafe(job?.scheduled_date)}</Text>
            </View>
        </View>

        {/* Contact Buttons */}
        <View style={styles.headerContactButtons}>
            {job?.phone && (
                <Pressable 
                    onPress={() => Linking.openURL(`tel:${job?.phone}`)}
                    style={styles.headerContactButton}
                >
                    <Ionicons name="call" size={20} color="white" />
                </Pressable>
            )}
            {job?.customer__user__email && (
                <Pressable 
                    onPress={() => Linking.openURL(`mailto:${job?.customer__user__email}`)}
                    style={styles.headerContactButton}
                >
                    <Ionicons name="mail" size={20} color="white" />
                </Pressable>
            )}
        </View>
    </View>
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    loadingContainer: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'white',
    },
    errorText: {
        color: '#64748b',
    },
    headerContainer: {
        paddingTop: 48,
        paddingBottom: 32,
        paddingHorizontal: 24,
        borderBottomLeftRadius: 40,
        borderBottomRightRadius: 40,
        overflow: 'hidden',
        position: 'relative',
    },
    headerGradient: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
    },
    tabBar: {
        marginHorizontal: 20,
        marginTop: -32,
        backgroundColor: 'white',
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
        borderWidth: 1,
        borderColor: '#f1f5f9',
        flexDirection: 'row',
        padding: 6,
        alignItems: 'center',
        justifyContent: 'space-between',
        zIndex: 10,
    },
    tab: {
        flex: 1,
        paddingVertical: 14,
        alignItems: 'center',
        borderRadius: 12,
        backgroundColor: 'transparent',
    },
    tabActive: {
        backgroundColor: '#f8fafc',
        borderColor: '#f1f5f9',
        borderWidth: 1,
    },
    tabText: {
        fontSize: 10,
        fontWeight: 'bold',
        marginTop: 6,
        textTransform: 'uppercase',
        letterSpacing: 1.5,
        color: '#94a3b8',
    },
    tabTextActive: {
        color: '#0f172a',
    },
    tabBarFloating: {
        position: 'absolute',
        bottom: 40,
        left: 20,
        right: 20,
        marginTop: 0,
        zIndex: 100,
    },
    tabCompact: {
        paddingVertical: 12,
    },
    scrollView: {
        flex: 1,
        paddingTop: 24,
        paddingHorizontal: 24,
    },
    scrollViewFullScreen: {
        paddingTop: 0,
        paddingHorizontal: 0,
    },
    scrollContent: {
        paddingBottom: 100,
        flexGrow: 1,
    },
    scrollContentFullScreen: {
        paddingBottom: 0,
        flexGrow: 1,
    },
    linkHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        paddingTop: 16,
    },
    linkHeaderTop: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    jobNumberBadge: {
        backgroundColor: 'rgba(255,255,255,0.1)',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 8,
        marginRight: 12,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    jobNumberText: {
        color: 'rgba(255,255,255,0.9)',
        fontSize: 12,
        fontWeight: 'bold',
        letterSpacing: 2,
        textTransform: 'uppercase',
    },
    statusBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.3)',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.05)',
    },
    statusDot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#34d399',
        marginRight: 8,
    },
    statusText: {
        color: 'rgba(255,255,255,0.9)',
        fontSize: 12,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    customerName: {
        fontSize: 36,
        fontWeight: '900',
        color: 'white',
        letterSpacing: -0.5,
        lineHeight: 40,
        marginBottom: 4,
    },
    customerLastName: {
        fontSize: 24,
        fontWeight: '500',
        color: '#cbd5e1',
        letterSpacing: -0.5,
        lineHeight: 32,
    },
    dateBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 20,
        backgroundColor: 'rgba(255,255,255,0.05)',
        alignSelf: 'flex-start',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    dateText: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
        letterSpacing: -0.2,
    },
    // Map Mode Styles
    fullScreenMapContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: '#f3f4f6',
    },
    // Compact Destination Bar
    compactDestinationBar: {
        position: 'absolute',
        top: 16,
        left: 16,
        right: 16,
        backgroundColor: 'rgba(255,255,255,0.95)',
        borderRadius: 12,
        paddingVertical: 12,
        paddingHorizontal: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 3,
    },
    destinationInfo: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    destinationText: {
        marginLeft: 8,
        color: '#334155',
        fontWeight: '600',
        fontSize: 14,
        flex: 1,
    },
    // Arrived Button
    arrivedButtonContainer: {
        position: 'absolute',
        bottom: 100,
        left: 20,
        right: 20,
    },
    arrivedButton: {
        borderRadius: 20,
        overflow: 'hidden',
        shadowColor: '#10b981',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 8,
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 20,
        paddingHorizontal: 24,
    },
    arrivedButtonGradient: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
    },
    arrivedButtonIcon: {
        marginRight: 16,
    },
    arrivedButtonText: {
        flex: 1,
    },
    arrivedButtonTitle: {
        color: 'white',
        fontWeight: '900',
        fontSize: 20,
        marginBottom: 2,
    },
    arrivedButtonSubtitle: {
        color: 'rgba(255,255,255,0.9)',
        fontSize: 11,
        fontWeight: '700',
        letterSpacing: 1,
    },
    mapOverlay: {
        position: 'absolute',
        top: 16,
        left: 16,
        right: 64,
        backgroundColor: 'rgba(255,255,255,0.9)',
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.5)',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    mapOverlayTitle: {
        color: '#0f172a',
        fontWeight: 'bold',
        fontSize: 18,
        marginBottom: 4,
    },
    mapOverlaySubtitle: {
        color: '#64748b',
        fontSize: 10,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        letterSpacing: 1.5,
        marginBottom: 8,
    },
    mapOverlayAddress: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    mapOverlayAddressText: {
        marginLeft: 8,
        color: '#334155',
        fontWeight: '500',
        fontSize: 12,
        flex: 1,
    },
    mapButtonContainer: {
        position: 'absolute',
        bottom: 24,
        left: 24,
        right: 24,
    },
    // Card Styles
    card: {
        backgroundColor: 'white',
        borderRadius: 28,
        padding: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#f1f5f9',
        marginBottom: 20,
    },
    cardHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        paddingTop: 16,
        paddingBottom: 12,
    },
    cardHeaderLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconContainer: {
        backgroundColor: '#eff6ff',
        padding: 8,
        borderRadius: 16,
        marginRight: 12,
    },
    cardTitle: {
        color: '#0f172a',
        fontWeight: 'bold',
        fontSize: 18,
        lineHeight: 24,
    },
    cardSubtitle: {
        color: '#94a3b8',
        fontSize: 10,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 1.5,
    },
    openMapsButton: {
        backgroundColor: '#f8fafc',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#f1f5f9',
    },
    openMapsText: {
        fontWeight: 'bold',
        fontSize: 12,
    },
    mapContainer: {
        borderRadius: 24,
        overflow: 'hidden',
        height: 192,
        marginHorizontal: 4,
        marginBottom: 4,
        position: 'relative',
        backgroundColor: '#f8fafc',
        borderWidth: 1,
        borderColor: '#f1f5f9',
    },
    addressOverlay: {
        position: 'absolute',
        bottom: 12,
        left: 12,
        right: 12,
        backgroundColor: 'white',
        padding: 12,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#f1f5f9',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        flexDirection: 'row',
        alignItems: 'center',
    },
    addressText: {
        marginLeft: 8,
        color: '#334155',
        fontWeight: '500',
        fontSize: 12,
        flex: 1,
    },
    // Contact Card
    contactCard: {
        backgroundColor: 'white',
        borderRadius: 28,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#f1f5f9',
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    avatarContainer: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#f8fafc',
        borderWidth: 1,
        borderColor: '#f1f5f9',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        position: 'relative',
    },
    avatarText: {
        color: '#334155',
        fontWeight: '900',
        fontSize: 24,
    },
    avatarBadge: {
        position: 'absolute',
        bottom: -4,
        right: -4,
        backgroundColor: '#22c55e',
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        borderColor: 'white',
    },
    contactLabel: {
        fontSize: 10,
        fontWeight: 'bold',
        color: '#94a3b8',
        textTransform: 'uppercase',
        letterSpacing: 2,
        marginBottom: 2,
    },
    contactName: {
        color: '#0f172a',
        fontWeight: 'bold',
        fontSize: 18,
        lineHeight: 24,
        marginBottom: 2,
    },
    contactPhone: {
        color: '#64748b',
        fontSize: 14,
        fontWeight: '500',
    },
    callButton: {
        width: 48,
        height: 48,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    // Action Button
    actionButton: {
        width: '100%',
        paddingVertical: 20,
        paddingHorizontal: 24,
        borderRadius: 24,
        flexDirection: 'row',
        alignItems: 'center',
        position: 'relative',
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
        marginBottom: 20,
    },
    actionButtonGradient: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
    },
    actionButtonIcon: {
        width: 56,
        height: 56,
        borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.2)',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 20,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.1)',
    },
    actionButtonTitle: {
        color: 'white',
        fontWeight: '900',
        fontSize: 20,
        marginBottom: 2,
    },
    actionButtonSubtitle: {
        color: 'rgba(255,255,255,0.8)',
        fontSize: 12,
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    actionButtonArrow: {
        backgroundColor: 'rgba(255,255,255,0.1)',
        padding: 8,
        borderRadius: 16,
    },
    // Note Card
    noteCard: {
        backgroundColor: 'white',
        borderRadius: 28,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#f1f5f9',
        marginBottom: 24,
    },
    noteTitle: {
        color: '#0f172a',
        fontWeight: 'bold',
        fontSize: 18,
        marginBottom: 12,
    },
    noteInputContainer: {
        backgroundColor: '#f8fafc',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#e2e8f0',
        padding: 12,
        marginBottom: 12,
    },
    noteInput: {
        color: '#334155',
        fontSize: 16,
        height: 96,
    },
    noteButton: {
        paddingVertical: 12,
        borderRadius: 12,
        alignItems: 'center',
    },
    noteButtonText: {
        color: 'white',
        fontWeight: 'bold',
    },
    // Activity Log
    activityHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 20,
        paddingHorizontal: 4,
    },
    activityTitle: {
        color: '#0f172a',
        fontWeight: 'bold',
        fontSize: 18,
    },
    activityBadge: {
        backgroundColor: '#f1f5f9',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 16,
    },
    activityBadgeText: {
        color: '#64748b',
        fontSize: 12,
        fontWeight: 'bold',
    },
    timelineItem: {
        flexDirection: 'row',
        position: 'relative',
        marginBottom: 16,
    },
    timelineIndicator: {
        marginRight: 16,
        alignItems: 'center',
        width: 24,
    },
    timelineDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#e2e8f0',
        borderWidth: 3,
        borderColor: '#f8fafc',
    },
    timelineDotActive: {
        backgroundColor: 'white',
        borderColor: '#3b82f6',
        shadowColor: '#3b82f6',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.3,
        shadowRadius: 2,
    },
    timelineLine: {
        width: 2,
        flex: 1,
        backgroundColor: '#f1f5f9',
        marginVertical: 4,
        borderRadius: 1,
    },
    commentCard: {
        flex: 1,
        backgroundColor: 'white',
        padding: 16,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
        borderWidth: 1,
        borderColor: '#f1f5f9',
        marginBottom: 4,
    },
    commentHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 8,
    },
    commentHeaderLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    commentType: {
        color: '#0f172a',
        fontWeight: 'bold',
        fontSize: 14,
        marginRight: 8,
    },
    commentDate: {
        fontSize: 12,
        color: '#94a3b8',
        fontWeight: '600',
    },
    commentText: {
        color: '#64748b',
        fontSize: 14,
        lineHeight: 20,
        fontWeight: '500',
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 40,
        backgroundColor: 'white',
        borderRadius: 24,
        borderWidth: 2,
        borderStyle: 'dashed',
        borderColor: '#e2e8f0',
    },
    emptyStateText: {
        color: '#94a3b8',
        fontWeight: '500',
        marginTop: 12,
    },
    // Modal
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(15,23,42,0.8)',
        justifyContent: 'center',
        paddingHorizontal: 24,
    },
    modalContent: {
        backgroundColor: 'white',
        borderRadius: 32,
        padding: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.3,
        shadowRadius: 16,
        elevation: 8,
        overflow: 'hidden',
    },
    modalGradient: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
    },
    modalTitle: {
        fontSize: 24,
        fontWeight: '900',
        color: '#1e293b',
        textAlign: 'center',
        marginBottom: 8,
    },
    modalSubtitle: {
        color: '#64748b',
        textAlign: 'center',
        marginBottom: 32,
    },
    modalDuration: {
        color: '#94a3b8',
        fontWeight: 'bold',
        fontSize: 12,
        textAlign: 'center',
        marginTop: -16,
        marginBottom: 32,
        textTransform: 'uppercase',
        letterSpacing: 1.5,
    },
    holdTitle: {
        color: '#0f172a',
        fontWeight: 'bold',
        fontSize: 18,
        marginBottom: 8,
    },
    holdInputContainer: {
        backgroundColor: '#f8fafc',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#e2e8f0',
        padding: 12,
        marginBottom: 16,
    },
    holdInput: {
        color: '#334155',
        height: 80,
    },
    holdSubmitButton: {
        backgroundColor: '#f59e0b',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        shadowColor: '#f59e0b',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
        marginBottom: 8,
    },
    holdSubmitText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 18,
    },
    modalCancelButton: {
        marginTop: 24,
        paddingVertical: 16,
        alignItems: 'center',
    },
    modalCancelText: {
        color: '#94a3b8',
        fontWeight: 'bold',
    },
    modalOption: {
        backgroundColor: 'rgba(248,250,252,0.5)',
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#f1f5f9',
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
        marginBottom: 12,
    },
    modalOptionIcon: {
        width: 48,
        height: 48,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
    },
    modalOptionTitle: {
        color: '#0f172a',
        fontWeight: 'bold',
        fontSize: 18,
    },
    modalOptionSubtitle: {
        color: '#64748b',
        fontSize: 14,
        fontWeight: '500',
    },
    headerContactButtons: {
        flexDirection: 'row',
        gap: 8,
        alignItems: 'center',
    },
    headerContactButton: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: 'rgba(255,255,255,0.2)',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.3)',
    },
});
