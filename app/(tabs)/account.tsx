import { View, Text, ScrollView, TextInput, Pressable, StyleSheet, Image, Alert } from 'react-native';
import { AuthActions } from '@/lib/auth';
import { poster } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { useEffect, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as ImagePicker from 'expo-image-picker';

export default function AccountScreen() {
    const { logout, getSecret } = AuthActions();
    const [operator, setOperator] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [hasChanges, setHasChanges] = useState(false);
    const [avatarUri, setAvatarUri] = useState<string | null>(null); // Local selected photo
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
        loadOperatorData();
    }, []);

    useEffect(() => {
        // Check if form has changes (including avatar)
        const changed = JSON.stringify(formData) !== JSON.stringify(originalData) || avatarUri !== null;
        setHasChanges(changed);
    }, [formData, originalData, avatarUri]);

    const loadOperatorData = async () => {
        try {
            const secret = await getSecret();
            if (!secret) {
                setLoading(false);
                return;
            }

            // Call the update_operator API with action "get"
            const formDataAPI = new FormData();
            formDataAPI.append("id", secret);
            formDataAPI.append("action", "get");

            const response: any = await poster("https://app.doneright.co.nz/api/update_operator/", formDataAPI);
            
            if (response && response.operator) {
                const operatorData = response.operator;
                
                setOperator(operatorData);
                
                // Use the correct field names from the API
                const data = {
                    first_name: operatorData.first_name || '',
                    last_name: operatorData.last_name || '',
                    email: operatorData.email || '',
                    phone: operatorData.phone_number || '', // API uses phone_number
                    phone2: operatorData.phone2 || '',
                    address_line1: operatorData.address_line_1 || '', // API uses address_line_1
                    address_line2: operatorData.address_line_2 || '', // API uses address_line_2
                    address_line3: operatorData.address_line_3 || '', // API uses address_line_3
                    suburb: operatorData.suburb || '',
                    city: operatorData.city || '',
                    postal_code: operatorData.post_code || '', // API uses post_code
                };
                
                setFormData(data);
                setOriginalData(data);
            } else {
                // No operator data in response
            }
        } catch (error) {
            console.error("Failed to load operator data:", error);
            Alert.alert("Error", "Failed to load your account information");
        } finally {
            setLoading(false);
        }
    };

    const handlePhotoSelection = () => {
        Alert.alert(
            "Update Photo",
            "Choose a photo source",
            [
                {
                    text: "Take Photo",
                    onPress: () => takePhoto(),
                },
                {
                    text: "Choose from Gallery",
                    onPress: () => pickFromGallery(),
                },
                {
                    text: "Cancel",
                    style: "cancel",
                },
            ]
        );
    };

    const takePhoto = async () => {
        try {
            const permission = await ImagePicker.requestCameraPermissionsAsync();
            if (!permission.granted) {
                Alert.alert("Permission Required", "Camera access is needed to take photos.");
                return;
            }

            const result = await ImagePicker.launchCameraAsync({
                mediaTypes: 'images',
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
            });

            if (!result.canceled && result.assets[0]) {
                setAvatarUri(result.assets[0].uri);
            }
        } catch (error) {
            console.error("Take photo error:", error);
            Alert.alert("Error", "Failed to take photo");
        }
    };

    const pickFromGallery = async () => {
        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: 'images',
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
            });

            if (!result.canceled && result.assets[0]) {
                setAvatarUri(result.assets[0].uri);
            }
        } catch (error) {
            console.error("Pick from gallery error:", error);
            Alert.alert("Error", "Failed to pick image");
        }
    };

    const handleClearPhoto = () => {
        Alert.alert(
            "Clear Photo",
            "Are you sure you want to remove your profile photo?",
            [
                { text: "Cancel", style: "cancel" },
                { 
                    text: "Clear", 
                    style: "destructive", 
                    onPress: () => {
                        setAvatarUri(null);
                    }
                }
            ]
        );
    };

    const handleSave = async () => {
        if (!operator) {
            Alert.alert("Error", "Operator data not loaded");
            return;
        }

        try {
            const secret = await getSecret();
            if (!secret) {
                Alert.alert("Error", "Authentication missing");
                return;
            }

            const formDataAPI = new FormData();
            formDataAPI.append("id", secret);
            formDataAPI.append("action", "update");
            formDataAPI.append("operator_id", operator.id);
            
            // Append all the form fields with correct backend field names
            formDataAPI.append("first_name", formData.first_name);
            formDataAPI.append("last_name", formData.last_name);
            formDataAPI.append("phone_number", formData.phone);
            formDataAPI.append("address_line_1", formData.address_line1);
            formDataAPI.append("address_line_2", formData.address_line2);
            formDataAPI.append("suburb", formData.suburb);
            formDataAPI.append("city", formData.city);
            formDataAPI.append("post_code", formData.postal_code);

            // Include avatar if one was selected
            if (avatarUri) {
                const filename = avatarUri.split('/').pop() || 'avatar.jpg';
                const match = /\.(\w+)$/.exec(filename);
                const type = match ? `image/${match[1]}` : `image/jpeg`;
                
                // @ts-ignore - React Native FormData accepts this format
                formDataAPI.append("avatar", {
                    uri: avatarUri,
                    name: filename,
                    type
                });
            }

            // Use XMLHttpRequest instead of fetch for file uploads
            const response = await new Promise((resolve, reject) => {
                const xhr = new XMLHttpRequest();
                
                xhr.onload = () => {
                    if (xhr.status >= 200 && xhr.status < 300) {
                        try {
                            const data = JSON.parse(xhr.responseText);
                            resolve(data);
                        } catch (e) {
                            reject(new Error('Invalid JSON response'));
                        }
                    } else {
                        reject(new Error(`Request failed with status ${xhr.status}`));
                    }
                };
                
                xhr.onerror = () => reject(new Error('Network request failed'));
                xhr.ontimeout = () => reject(new Error('Request timeout'));
                
                xhr.open('POST', 'https://app.doneright.co.nz/api/update_operator/');
                xhr.timeout = 30000;
                xhr.send(formDataAPI);
            });
            
            if (response && (response as any).success && (response as any).operator) {
                setOperator((response as any).operator);
                setOriginalData(formData);
                setAvatarUri(null);
                setHasChanges(false);
                setIsEditing(false);
                Alert.alert('Success', 'Profile updated successfully!');
                await loadOperatorData();
            } else {
                Alert.alert('Error', (response as any)?.message || 'Failed to update profile');
            }
        } catch (error: any) {
            console.error("Save error:", error);
            Alert.alert('Error', `Failed to update profile: ${error?.message || 'Network error'}`);
        }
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
        const firstName = formData.first_name || operator?.username || 'O';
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
                            {(avatarUri || operator?.avatar) ? (
                                <Image 
                                    source={{ uri: avatarUri || operator?.avatar }} 
                                    style={styles.avatarImage}
                                />
                            ) : (
                                <Text style={styles.avatarText}>{getInitials()}</Text>
                            )}
                        </View>
                        <Pressable style={styles.editAvatarButton}>
                            <Ionicons name="camera" size={16} color="white" />
                        </Pressable>
                    </View>
                    <Text style={styles.name}>
                        {formData.first_name || operator?.username || 'Operator'}
                    </Text>
                    <Text style={styles.email}>{formData.email || operator?.email || ''}</Text>
                    
                    <View style={styles.photoButtons}>
                        <Pressable onPress={handlePhotoSelection} style={styles.photoButton}>
                            <Ionicons name="cloud-upload-outline" size={16} color="white" />
                            <Text style={styles.photoButtonText}>Update Photo</Text>
                        </Pressable>
                        <Pressable onPress={handleClearPhoto} style={styles.clearPhotoButton}>
                            <Text style={styles.clearPhotoText}>Clear Photo</Text>
                        </Pressable>
                    </View>
                    {avatarUri && (
                        <Text style={styles.photoPreviewText}>Photo selected - save to upload</Text>
                    )}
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

            {/* Floating Save Button - Only show if there are changes */}
            {hasChanges && (
                <Pressable onPress={handleSave} style={styles.floatingSaveButton}>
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
    avatarImage: {
        width: '100%',
        height: '100%',
        borderRadius: 50,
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
    photoPreviewText: {
        fontSize: 12,
        color: '#10b981',
        fontWeight: '600',
        marginTop: 8,
        textAlign: 'center',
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
    floatingSaveButton: {
        position: 'absolute',
        bottom: 20,
        right: 20,
        borderRadius: 50,
        overflow: 'hidden',
        shadowColor: '#10b981',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
        elevation: 8,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 16,
        paddingHorizontal: 24,
        gap: 8,
        zIndex: 1000,
    },
});
