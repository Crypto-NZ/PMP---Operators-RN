import { View, Image, Text, Alert, FlatList, ActivityIndicator, Pressable, Platform, Modal } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useState, forwardRef, useImperativeHandle } from 'react';
import { Button } from './ui/Button';
import { FontAwesome, Ionicons } from '@expo/vector-icons';
import { AuthActions } from '@/lib/auth';
import { poster } from '@/lib/api';
import { LinearGradient } from 'expo-linear-gradient';

interface PhotoGalleryProps {
  jobId: string;
  existingPhotos?: any[]; // Photos from backend
  onRefresh?: () => void; // Callback to refresh job data after upload
}

export interface PhotoGalleryHandle {
    setCategory: (category: 'before' | 'after') => void;
}

export const PhotoGallery = forwardRef<PhotoGalleryHandle, PhotoGalleryProps>(({ jobId, existingPhotos = [], onRefresh }, ref) => {
  const [pendingImages, setPendingImages] = useState<string[]>([]);
  const [category, setCategory] = useState<'before' | 'after'>('before');
  const [uploading, setUploading] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<any | null>(null);
  const { getSecret } = AuthActions();

  useImperativeHandle(ref, () => ({
      setCategory
  }));

  // Filter existing photos
  const currentCategoryPhotos = existingPhotos.filter(p => p.category.toLowerCase() === category);

  const getImageUrl = (path: string) => {
      if (!path) return null;
      if (path.startsWith('http')) return path;
      return `https://deliveredtoyou-media.s3.ap-southeast-2.amazonaws.com/${path}`;
  };

  const pickImage = async (useCamera: boolean) => {
    try {
        if (useCamera) {
            // Continuous camera mode - automatic
            const permission = await ImagePicker.requestCameraPermissionsAsync();
            if (!permission.granted) {
                Alert.alert("Permission Required", "Camera access is needed to take photos.");
                return;
            }

            const newPhotos: string[] = [];

            // Keep opening camera until user cancels
            while (true) {
                const result = await ImagePicker.launchCameraAsync({
                    mediaTypes: 'images',
                    quality: 0.5,
                });

                if (!result.canceled) {
                    newPhotos.push(result.assets[0].uri);
                    // Camera will automatically reopen for next photo
                } else {
                    // User cancelled - we're done
                    break;
                }
            }

            if (newPhotos.length > 0) {
                // Auto-upload immediately (don't add to pending first)
                setUploading(true);
                try {
                    const secret = await getSecret();
                    const formData = new FormData();
                    
                    formData.append("id", secret || "");
                    formData.append("job_id", jobId);
                    formData.append("action", "job_images_upload");
                    formData.append("category", category);
                    formData.append("show", "false");

                    newPhotos.forEach((uri, index) => {
                        const filename = uri.split('/').pop() || `photo_${index}.jpg`;
                        const match = /\.(\w+)$/.exec(filename);
                        const type = match ? `image/${match[1]}` : `image/jpeg`;
                        
                        // @ts-ignore
                        formData.append("images", { uri, name: filename, type });
                    });

                    await poster("https://app.doneright.co.nz/api/get_operators_job_details/", formData);
                    
                    Alert.alert("Success", `${newPhotos.length} photo(s) uploaded successfully!`);
                    if (onRefresh) onRefresh();

                } catch (e) {
                    console.error("Upload error:", e);
                    Alert.alert("Error", "Failed to upload photos");
                    // Only add to pending if upload failed
                    setPendingImages(prev => [...prev, ...newPhotos]);
                } finally {
                    setUploading(false);
                }
            }
        } else {
            // Library mode - already supports multiple selection
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: 'images',
                quality: 0.5,
                allowsMultipleSelection: true
            });

            if (!result.canceled) {
                const newUris = result.assets.map(asset => asset.uri);
                setPendingImages(prev => [...prev, ...newUris]);
            }
        }
    } catch (e) {
        Alert.alert("Error", "Failed to pick image");
    }
  };

  const handleUpload = async () => {
      if (pendingImages.length === 0) return;

      setUploading(true);
      try {
          const secret = await getSecret();
          const formData = new FormData();
          
          formData.append("id", secret || "");
          formData.append("job_id", jobId);
          formData.append("action", "job_images_upload");
          formData.append("category", category);
          formData.append("show", "false");

          pendingImages.forEach((uri, index) => {
              const filename = uri.split('/').pop() || `photo_${index}.jpg`;
              const match = /\.(\w+)$/.exec(filename);
              const type = match ? `image/${match[1]}` : `image/jpeg`;
              
              // @ts-ignore: FormData expects fetch specific file object logic in RN
              formData.append("images", { uri, name: filename, type });
          });

          await poster("https://app.doneright.co.nz/api/get_operators_job_details/", formData);
          
          Alert.alert("Success", "Photos uploaded successfully!");
          setPendingImages([]);
          if (onRefresh) onRefresh();

      } catch (e) {
          console.error("Upload error:", e);
          Alert.alert("Error", "Failed to upload photos");
      } finally {
          setUploading(false);
      }
  };

  const handleDelete = async () => {
    if (!selectedPhoto) return;

    Alert.alert(
        "Delete Photo",
        "Are you sure you want to delete this photo? This action cannot be undone.",
        [
            { text: "Cancel", style: "cancel" },
            {
                text: "Delete",
                style: "destructive",
                onPress: async () => {
                    setUploading(true);
                    try {
                        const secret = await getSecret();
                        const formData = new FormData();
                        
                        formData.append("id", secret || "");
                        formData.append("job_id", jobId);
                        formData.append("action", "job_images_delete");
                        formData.append("photo_id", selectedPhoto.id);

                        await poster("https://app.doneright.co.nz/api/get_operators_job_details/", formData);
                        
                        Alert.alert("Success", "Photo deleted successfully");
                        setSelectedPhoto(null);
                        if (onRefresh) onRefresh();
                    } catch (e) {
                        console.error("Delete error:", e);
                        Alert.alert("Error", "Failed to delete photo");
                    } finally {
                        setUploading(false);
                    }
                }
            }
        ]
    );
  };

  return (
    <View className="mt-2 text-slate-900">
      {/* Category Slider */}
      <View className="flex-row mb-8 bg-slate-100/80 p-1.5 rounded-2xl border border-slate-100">
          {(['before', 'after'] as const).map((cat) => (
              <Pressable 
                  key={cat}
                  onPress={() => setCategory(cat)}
                  style={{
                      flex: 1,
                      paddingVertical: 12,
                      alignItems: 'center',
                      borderRadius: 12,
                      backgroundColor: category === cat ? '#ffffff' : 'transparent',
                      borderColor: category === cat ? '#f1f5f9' : 'transparent',
                      borderWidth: category === cat ? 1 : 0,
                      shadowColor: '#000',
                      shadowOffset: { width: 0, height: 1 },
                      shadowOpacity: category === cat ? 0.05 : 0,
                      shadowRadius: 1,
                      elevation: category === cat ? 1 : 0,
                  }}
              >
                  <Text className={`font-bold text-xs uppercase tracking-widest ${category === cat ? 'text-slate-900' : 'text-slate-400'}`}>
                      {cat} Photos
                  </Text>
              </Pressable>
          ))}
      </View>

      {/* Upload Buttons */}
      <View className="flex-row gap-4 mb-8">
           <Pressable 
                onPress={() => pickImage(true)}
                style={{
                    flex: 1,
                    backgroundColor: '#0f172a',
                    paddingVertical: 16,
                    borderRadius: 16,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    shadowColor: '#e2e8f0',
                    shadowOffset: { width: 0, height: 4 },
                    shadowOpacity: 0.5,
                    shadowRadius: 8,
                    elevation: 4
                }}
           >
                <FontAwesome name="camera" size={16} color="white" />
                <Text className="text-white font-bold ml-2.5">Take Photo</Text>
           </Pressable>
           
           <Pressable 
                onPress={() => pickImage(false)}
                style={{
                    flex: 1,
                    backgroundColor: '#ffffff',
                    borderWidth: 2,
                    borderColor: '#f1f5f9',
                    paddingVertical: 16,
                    borderRadius: 16,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}
           >
                <FontAwesome name="image" size={16} color="#64748b" />
                <Text className="text-slate-600 font-bold ml-2.5">Gallery</Text>
           </Pressable>
      </View>

      {/* Pending Uploads */}
      {pendingImages.length > 0 && (
          <View className="mb-8 p-5 bg-indigo-50/50 rounded-[24px] border border-indigo-100 shadow-sm">
              <View className="flex-row justify-between items-center mb-4">
                  <Text className="text-xs font-bold text-indigo-400 uppercase tracking-widest">Ready to Upload</Text>
                  <View className="bg-indigo-100 px-2 py-0.5 rounded-md">
                      <Text className="text-indigo-600 text-[10px] font-bold">{pendingImages.length}</Text>
                  </View>
              </View>
              
              <FlatList
                  data={pendingImages}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(_, index) => index.toString()}
                  renderItem={({ item }) => (
                      <View className="mr-3 relative">
                          <Image source={{ uri: item }} className="w-20 h-20 rounded-2xl bg-slate-200 border-2 border-white shadow-sm" />
                          <Pressable 
                              onPress={() => setPendingImages(prev => prev.filter(img => img !== item))}
                              style={{
                                  position: 'absolute',
                                  top: -8,
                                  right: -8,
                                  backgroundColor: '#f43f5e',
                                  width: 28,
                                  height: 28,
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  borderRadius: 14,
                                  borderWidth: 2,
                                  borderColor: '#ffffff',
                                  shadowColor: '#000',
                                  shadowOffset: { width: 0, height: 1 },
                                  shadowOpacity: 0.2,
                                  shadowRadius: 1,
                                  elevation: 2
                              }}
                          >
                              <FontAwesome name="times" size={12} color="white" />
                          </Pressable>
                      </View>
                  )}
              />
              <Button 
                title={uploading ? "Uploading..." : "Sync Photos"} 
                className="mt-5 shadow-lg shadow-indigo-200" 
                style={{ backgroundColor: '#4F46E5'}}
                onPress={handleUpload}
                disabled={uploading}
              />
          </View>
      )}

      {/* Existing Photos Grid */}
      <View>
        <View className="flex-row items-center justify-between mb-5 px-1">
            <Text className="text-slate-900 font-bold text-xl">Gallery</Text>
            <Text className="text-slate-400 font-bold text-xs uppercase tracking-wider">{currentCategoryPhotos.length} Photos</Text>
        </View>

        {currentCategoryPhotos.length === 0 ? (
            <View className="h-48 bg-slate-50/50 rounded-[24px] items-center justify-center border-2 border-dashed border-slate-200 mx-1">
                <View className="w-16 h-16 bg-slate-100 rounded-full items-center justify-center mb-3">
                    <FontAwesome name="image" size={24} color="#cbd5e1" />
                </View>
                <Text className="text-slate-400 font-bold text-sm">No {category} photos yet</Text>
                <Text className="text-slate-300 text-xs mt-1 font-medium">Upload new photos to see them here</Text>
            </View>
        ) : (
            <View className="flex-row flex-wrap gap-3">
                {currentCategoryPhotos.map((photo, index) => (
                    <Pressable 
                        key={index} 
                        onPress={() => setSelectedPhoto(photo)}
                        style={{
                            width: '48%',
                            aspectRatio: 0.8,
                            borderRadius: 24,
                            overflow: 'hidden',
                            backgroundColor: '#f1f5f9',
                            borderColor: '#f1f5f9',
                            borderWidth: 1,
                            position: 'relative'
                        }}
                    >
                        <Image 
                            source={{ uri: getImageUrl(photo.image) || undefined }} 
                            style={{ width: '100%', height: '100%' }}
                            resizeMode="cover"
                        />
                        <LinearGradient 
                            colors={['transparent', 'rgba(0,0,0,0.5)']} 
                            style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 48, justifyContent: 'flex-end', padding: 12 }}
                        >
                            <Text className="text-white/80 text-[10px] font-medium text-right">{photo.created_at ? new Date(photo.created_at).toLocaleDateString() : ''}</Text>
                        </LinearGradient>
                    </Pressable>
                ))}
            </View>
        )}
      </View>
      
      {/* Full Screen Image Modal */}
      <Modal visible={!!selectedPhoto} transparent={true} animationType="fade">
          <View style={{ flex: 1, backgroundColor: 'black', justifyContent: 'center', alignItems: 'center' }}>
             <Image 
                 source={{ uri: selectedPhoto ? getImageUrl(selectedPhoto.image) || undefined : undefined }} 
                 style={{ width: '100%', height: '90%' }} 
                 resizeMode="contain" 
             />
             
             {/* Close Button */}
             <Pressable 
                 onPress={() => setSelectedPhoto(null)} 
                 style={{ 
                     position: 'absolute', 
                     top: 50, 
                     right: 20, 
                     backgroundColor: 'rgba(50,50,50,0.8)', 
                     width: 44, 
                     height: 44, 
                     alignItems: 'center', 
                     justifyContent: 'center', 
                     borderRadius: 22 
                }}
             >
                 <Ionicons name="close" size={28} color="white" />
             </Pressable>

             {/* Delete Button */}
             <Pressable 
                 onPress={handleDelete}
                 style={{ 
                     position: 'absolute', 
                     bottom: 40, 
                     alignSelf: 'center',
                     backgroundColor: 'rgba(220, 38, 38, 0.9)', 
                     paddingHorizontal: 24,
                     paddingVertical: 12,
                     flexDirection: 'row',
                     alignItems: 'center',
                     borderRadius: 30,
                     borderWidth: 1,
                     borderColor: 'rgba(255,255,255,0.3)'
                }}
             >
                 <Ionicons name="trash-outline" size={20} color="white" style={{ marginRight: 8 }} />
                 <Text className="text-white font-bold">Delete Photo</Text>
             </Pressable>
          </View>
      </Modal>
    </View>
  );
});
