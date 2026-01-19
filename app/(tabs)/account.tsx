import { View, Text, ScrollView, TextInput, Pressable, StyleSheet, Image, Alert } from 'react-native';
import { AuthActions } from '@/lib/auth';
import { Button } from '@/components/ui/Button';
import { useEffect, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';

export default function AccountScreen() {
    const { logout, getAdmin, storeAdmin } = AuthActions();
    const [admin, setAdmin] = useState<any>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        phone2: '',
        address_line1: '',
        address_line2: '',
        address_line3: '',
        suburb: '',
        city: '',
        postal_code: '',
    });
    const [originalData, setOriginalData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        phone2: '',
        address_line1: '',
        address_line2: '',
        address_line3: '',
        suburb: '',
        city: '',
        postal_code: '',
    });

    useEffect(() => {
        loadAdmin();
    }, []);

    useEffect(() => {
        // Check if form has changes
        const changed = JSON.stringify(formData) !== JSON.stringify(originalData);
        setHasChanges(changed);
    }, [formData, originalData]);

    const loadAdmin = async () => {
        const adminData = await getAdmin();
        setAdmin(adminData);
        if (adminData) {
            const data = {
                first_name: adminData.first_name || '',
                last_name: adminData.last_name || '',
                email: adminData.email || '',
                phone: adminData.phone || '',
                phone2: adminData.phone2 || '',
                address_line1: adminData.address_line1 || '',
                address_line2: adminData.address_line2 || '',
                address_line3: adminData.address_line3 || '',
                suburb: adminData.suburb || '',
                city: adminData.city || '',
                postal_code: adminData.postal_code || '',
            };
            setFormData(data);
            setOriginalData(data);
        }
    };

    const pickImage = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],
            quality: 0.8,
        });

        if (!result.canceled) {
            // TODO: Upload image to server
            Alert.alert('Photo Selected', 'Photo upload functionality coming soon!');
        }
    };

    const handleSave = async () => {
        // TODO: Save to backend API
        const updatedAdmin = { ...admin, ...formData };
        await storeAdmin(updatedAdmin);
        setAdmin(updatedAdmin);
        setOriginalData(formData);
        setHasChanges(false);
        setIsEditing(false);
        Alert.alert('Success', 'Profile updated successfully!');
    };

    const handleSignOut = async () => {
        if (hasChanges) {
            Alert.alert(
                'Unsaved Changes',
                'You have unsaved changes. Do you want to save before signing out?',
                [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Discard', style: 'destructive', onPress: logout },
                    { text: 'Save & Sign Out', onPress: async () => {
                        await handleSave();
                        logout();
                    }}
                ]
            );
        } else {
            logout();
        }
    };
    
    const getInitials = () => {
        const firstName = formData.first_name || admin?.username || 'O';
        const lastName = formData.last_name || '';
        return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
    };

    return (
        <View style={styles.container}>
            <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
                {/* Profile Header */}
                <View style={styles.header}>
                    <View style={styles.avatarContainer}>
                        <View style={styles.avatar}>
                            <Text style={styles.avatarText}>{getInitials()}</Text>
                        </View>
                        <Pressable style={styles.editAvatarButton}>
                            <Ionicons name="camera" size={16} color="white" />
                        </Pressable>
                    </View>
                    <Text style={styles.name}>
                        {formData.first_name || admin?.username || 'Operator'}
                    </Text>
                    <Text style={styles.email}>{formData.email || admin?.email || ''}</Text>
                    
                    <View style={styles.photoButtons}>
                        <Pressable onPress={pickImage} style={styles.photoButton}>
                            <Ionicons name="cloud-upload-outline" size={16} color="white" />
                            <Text style={styles.photoButtonText}>Update Photo</Text>
                        </Pressable>
                        <Pressable style={styles.clearPhotoButton}>
                            <Text style={styles.clearPhotoText}>Clear Photo</Text>
                        </Pressable>
                    </View>
                </View>

                {/* Personal Information */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Ionicons name="person" size={18} color="#1e293b" />
                        <Text style={styles.sectionTitle}>Personal Information</Text>
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>First Name</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.first_name}
                            onChangeText={(text) => setFormData({ ...formData, first_name: text })}
                            placeholder="Enter first name"
                            placeholderTextColor="#94a3b8"
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Last Name</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.last_name}
                            onChangeText={(text) => setFormData({ ...formData, last_name: text })}
                            placeholder="Enter last name"
                            placeholderTextColor="#94a3b8"
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Email Address</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.email}
                            onChangeText={(text) => setFormData({ ...formData, email: text })}
                            placeholder="demo@demo.com"
                            placeholderTextColor="#94a3b8"
                            keyboardType="email-address"
                            autoCapitalize="none"
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Phone Number</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.phone}
                            onChangeText={(text) => setFormData({ ...formData, phone: text })}
                            placeholder="Enter phone number"
                            placeholderTextColor="#94a3b8"
                            keyboardType="phone-pad"
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Phone Number 2</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.phone2}
                            onChangeText={(text) => setFormData({ ...formData, phone2: text })}
                            placeholder="Enter phone number"
                            placeholderTextColor="#94a3b8"
                            keyboardType="phone-pad"
                        />
                    </View>
                </View>

                {/* Address Information */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <Ionicons name="location" size={18} color="#1e293b" />
                        <Text style={styles.sectionTitle}>Address Information</Text>
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Address Line 1</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.address_line1}
                            onChangeText={(text) => setFormData({ ...formData, address_line1: text })}
                            placeholder="Street address"
                            placeholderTextColor="#94a3b8"
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Address Line 2</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.address_line2}
                            onChangeText={(text) => setFormData({ ...formData, address_line2: text })}
                            placeholder="Apartment, suite, etc. (optional)"
                            placeholderTextColor="#94a3b8"
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Address Line 3</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.address_line3}
                            onChangeText={(text) => setFormData({ ...formData, address_line3: text })}
                            placeholder="Apartment, suite, etc. (optional)"
                            placeholderTextColor="#94a3b8"
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Suburb</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.suburb}
                            onChangeText={(text) => setFormData({ ...formData, suburb: text })}
                            placeholder="Enter suburb"
                            placeholderTextColor="#94a3b8"
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>City</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.city}
                            onChangeText={(text) => setFormData({ ...formData, city: text })}
                            placeholder="Enter city"
                            placeholderTextColor="#94a3b8"
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>Postal Code</Text>
                        <TextInput
                            style={styles.input}
                            value={formData.postal_code}
                            onChangeText={(text) => setFormData({ ...formData, postal_code: text })}
                            placeholder="Enter postal code"
                            placeholderTextColor="#94a3b8"
                            keyboardType="numeric"
                        />
                    </View>
                </View>

                {/* Save Button - Only show if there are changes */}
                {hasChanges && (
                    <Pressable onPress={handleSave} style={styles.saveButton}>
                        <LinearGradient
                            colors={['#10b981', '#059669']}
                            style={styles.saveButtonGradient}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 1, y: 1 }}
                        />
                        <Ionicons name="checkmark-circle-outline" size={20} color="white" />
                        <Text style={styles.saveButtonText}>Save Changes</Text>
                    </Pressable>
                )}

                {/* Sign Out Button */}
                <Pressable onPress={handleSignOut} style={[styles.saveButton, styles.signOutButton]}>
                    <LinearGradient
                        colors={['#ef4444', '#dc2626']}
                        style={styles.saveButtonGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                    />
                    <Ionicons name="log-out-outline" size={20} color="white" />
                    <Text style={styles.saveButtonText}>Sign Out</Text>
                </Pressable>

                <View style={{ height: 40 }} />
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingBottom: 100,
    },
    header: {
        alignItems: 'center',
        paddingVertical: 40,
        paddingHorizontal: 24,
        backgroundColor: 'white',
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    avatarContainer: {
        position: 'relative',
        marginBottom: 16,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#3b82f6',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 3,
        borderColor: 'white',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    avatarText: {
        color: 'white',
        fontSize: 32,
        fontWeight: 'bold',
    },
    editAvatarButton: {
        position: 'absolute',
        bottom: 0,
        right: 0,
        backgroundColor: '#3b82f6',
        width: 28,
        height: 28,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: 'white',
    },
    name: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#0f172a',
        marginBottom: 4,
    },
    email: {
        fontSize: 14,
        color: '#64748b',
        marginBottom: 20,
    },
    photoButtons: {
        flexDirection: 'row',
        gap: 12,
    },
    photoButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#0000ff',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 8,
        gap: 8,
    },
    photoButtonText: {
        color: 'white',
        fontWeight: '600',
        fontSize: 14,
    },
    clearPhotoButton: {
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#e2e8f0',
        backgroundColor: 'white',
    },
    clearPhotoText: {
        color: '#64748b',
        fontWeight: '600',
        fontSize: 14,
    },
    section: {
        backgroundColor: 'white',
        marginTop: 16,
        paddingVertical: 24,
        paddingHorizontal: 20,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#f1f5f9',
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
        gap: 8,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#0f172a',
    },
    inputGroup: {
        marginBottom: 16,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#0f172a',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#f8fafc',
        borderWidth: 1,
        borderColor: '#e2e8f0',
        borderRadius: 8,
        paddingHorizontal: 16,
        paddingVertical: 12,
        fontSize: 14,
        color: '#0f172a',
    },
    saveButton: {
        marginHorizontal: 20,
        marginTop: 24,
        borderRadius: 12,
        overflow: 'hidden',
        shadowColor: '#ef4444',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 4,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        gap: 8,
    },
    saveButtonGradient: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
    },
    saveButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
    signOutButton: {
        marginTop: 12,
    },
});
