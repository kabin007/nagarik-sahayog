import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import CustomButton from '../components/CustomButton';
import CustomInput from '../components/CustomInput';
import ScreenWrapper from '../components/ScreenWrapper';
import { CATEGORIES } from '../constants/categories';
import { COLORS } from '../constants/theme';
import { useLanguage } from '../context/LanguageContext';

const ReportScreen = ({ navigation, route }) => {
    const { t } = useLanguage();
    const [description, setDescription] = useState('');
    const [location, setLocation] = useState(null);
    const [locationAddress, setLocationAddress] = useState('');
    const [isFetchingLocation, setIsFetchingLocation] = useState(false);
    const [image, setImage] = useState(null);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Verify selected location from MapScreen
    useEffect(() => {
        if (route.params?.selectedLocation) {
            setLocation(route.params.selectedLocation);
            // Reverse geocode the selected location to get address
            reverseGeocode(route.params.selectedLocation);
        }
    }, [route.params?.selectedLocation]);

    const reverseGeocode = async (coords) => {
        try {
            const result = await Location.reverseGeocodeAsync(coords);
            if (result.length > 0) {
                const addr = result[0];
                const addressString = `${addr.name || ''} ${addr.street || ''}, ${addr.city || ''}`;
                setLocationAddress(addressString.trim() || "Selected Location");
            }
        } catch (error) {
            console.log('Reverse geocoding failed', error);
            setLocationAddress(`${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`);
        }
    };

    const getCurrentLocation = async () => {
        setIsFetchingLocation(true);
        try {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert('Permission denied', 'Permission to access location was denied');
                return;
            }

            let loc = await Location.getCurrentPositionAsync({});
            setLocation(loc.coords);
            reverseGeocode(loc.coords);
        } catch (error) {
            Alert.alert('Error', 'Could not fetch location');
        } finally {
            setIsFetchingLocation(false);
        }
    };

    const pickImage = async () => {
        // No permissions request is necessary for launching the image library
        let result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.5,
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
        }
    };

    const takePhoto = async () => {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission needed', 'Camera permission is required to take photos');
            return;
        }

        let result = await ImagePicker.launchCameraAsync({
            allowsEditing: true,
            aspect: [4, 3],
            quality: 0.5,
        });

        if (!result.canceled) {
            setImage(result.assets[0].uri);
        }
    };

    const handleImageAction = () => {
        if (Platform.OS === 'web') {
            pickImage();
        } else {
            Alert.alert('Upload Photo', 'Choose an option', [
                { text: 'Camera', onPress: takePhoto },
                { text: 'Gallery', onPress: pickImage },
                { text: 'Cancel', style: 'cancel' }
            ]);
        }
    };

    const handleSubmit = () => {
        if (!location) {
            Alert.alert('Error', 'Please select a location');
            return;
        }
        if (!selectedCategory) {
            Alert.alert('Error', 'Please select a category');
            return;
        }
        if (!description) {
            Alert.alert('Error', 'Please provide a description');
            return;
        }

        setIsSubmitting(true);
        // Simulate API call
        setTimeout(() => {
            setIsSubmitting(false);
            Alert.alert('Success', 'Report submitted successfully!', [
                { text: 'OK', onPress: () => navigation.goBack() }
            ]);
        }, 2000);
    };

    const openMapSelection = () => {
        navigation.navigate('MapScreen', {
            selectionMode: true,
            initialLocation: location,
            // Param to indicate we are coming from report screen
        });
    };

    return (
        <ScreenWrapper>
            <ScrollView contentContainerStyle={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.closeButton}>
                        <Ionicons name="close" size={24} color={COLORS.text} />
                    </TouchableOpacity>
                    <Text style={styles.title}>{t('reportIssue')}</Text>
                </View>

                <View style={styles.form}>
                    {/* Location Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Location</Text>
                        <View style={styles.locationContainer}>
                            {location ? (
                                <View style={styles.locationInfo}>
                                    <Ionicons name="location" size={24} color={COLORS.primary} />
                                    <View style={{ flex: 1, marginLeft: 10 }}>
                                        <Text style={styles.addressText}>{locationAddress || "Location Selected"}</Text>
                                        <Text style={styles.coordsText}>{location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}</Text>
                                    </View>
                                    <TouchableOpacity onPress={() => setLocation(null)} style={{ padding: 5 }}>
                                        <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
                                    </TouchableOpacity>
                                </View>
                            ) : (
                                <Text style={styles.placeholderText}>No location selected</Text>
                            )}

                            <View style={styles.locationButtons}>
                                <TouchableOpacity
                                    style={[styles.locationBtn, styles.gpsBtn]}
                                    onPress={getCurrentLocation}
                                    disabled={isFetchingLocation}
                                >
                                    {isFetchingLocation ? (
                                        <ActivityIndicator size="small" color={COLORS.white} />
                                    ) : (
                                        <>
                                            <Ionicons name="navigate" size={18} color={COLORS.white} />
                                            <Text style={styles.gpsBtnText}>Use Current Location</Text>
                                        </>
                                    )}
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={[styles.locationBtn, styles.mapBtn]}
                                    onPress={openMapSelection}
                                >
                                    <Ionicons name="map" size={18} color={COLORS.primary} />
                                    <Text style={styles.mapBtnText}>Select on Map</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>

                    {/* Category Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>{t('category') || 'Category'}</Text>
                        <View style={styles.categoryGrid}>
                            {CATEGORIES.map((category) => (
                                <TouchableOpacity
                                    key={category.id}
                                    style={[
                                        styles.categoryButton,
                                        selectedCategory === category.id && { backgroundColor: category.color, borderColor: category.color }
                                    ]}
                                    onPress={() => setSelectedCategory(category.id)}
                                >
                                    <Ionicons
                                        name={category.icon}
                                        size={24}
                                        color={selectedCategory === category.id ? COLORS.white : category.color}
                                    />
                                    <Text style={[
                                        styles.categoryText,
                                        selectedCategory === category.id && styles.selectedCategoryText,
                                        { color: selectedCategory === category.id ? COLORS.white : COLORS.text }
                                    ]}>
                                        {category.name}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </View>

                    {/* Image Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Photo Evidence</Text>
                        <TouchableOpacity style={styles.imageUpload} onPress={handleImageAction}>
                            {image ? (
                                <Image source={{ uri: image }} style={styles.uploadedImage} />
                            ) : (
                                <View style={styles.uploadPlaceholder}>
                                    <Ionicons name="camera" size={40} color={COLORS.textLight} />
                                    <Text style={styles.uploadText}>{t('attachMedia')}</Text>
                                </View>
                            )}
                        </TouchableOpacity>
                    </View>

                    {/* Description Section */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>{t('description')}</Text>
                        <CustomInput
                            placeholder="Describe the issue in detail..."
                            value={description}
                            onChangeText={setDescription}
                            multiline
                            style={{ height: 100, textAlignVertical: 'top' }}
                        />
                    </View>

                    <CustomButton
                        title={t('submitReport')}
                        onPress={handleSubmit}
                        isLoading={isSubmitting}
                    />
                </View>
            </ScrollView>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        padding: 20,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    closeButton: {
        marginRight: 15,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    form: {
        gap: 24,
    },
    section: {
        gap: 10,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.text,
        marginLeft: 4,
    },
    locationContainer: {
        backgroundColor: COLORS.surface,
        borderRadius: 12,
        padding: 15,
        borderWidth: 1,
        borderColor: '#eee',
    },
    locationInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 15,
        paddingBottom: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    addressText: {
        fontWeight: '600',
        color: COLORS.text,
        fontSize: 14,
    },
    coordsText: {
        color: COLORS.textLight,
        fontSize: 12,
    },
    placeholderText: {
        color: COLORS.textLight,
        fontStyle: 'italic',
        textAlign: 'center',
        marginBottom: 15,
    },
    locationButtons: {
        flexDirection: 'row',
        gap: 10,
    },
    locationBtn: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
        borderRadius: 8,
        gap: 6,
    },
    gpsBtn: {
        backgroundColor: COLORS.primary,
    },
    mapBtn: {
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: COLORS.primary,
    },
    gpsBtnText: {
        color: COLORS.white,
        fontWeight: '600',
        fontSize: 13,
    },
    mapBtnText: {
        color: COLORS.primary,
        fontWeight: '600',
        fontSize: 13,
    },
    categoryGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    categoryButton: {
        width: '48%',
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        marginBottom: 10,
        backgroundColor: COLORS.surface,
        borderColor: '#eee',
        // Shadow for depth
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    categoryText: {
        marginLeft: 8,
        fontSize: 13,
        fontWeight: '500',
        flex: 1,
    },
    selectedCategoryText: {
        color: COLORS.white,
        fontWeight: 'bold',
    },
    imageUpload: {
        height: 200,
        backgroundColor: COLORS.surface,
        borderRadius: 15,
        overflow: 'hidden',
        borderWidth: 1,
        borderColor: '#E0E0E0',
        borderStyle: 'dashed',
        justifyContent: 'center',
        alignItems: 'center',
    },
    uploadedImage: {
        width: '100%',
        height: '100%',
    },
    uploadPlaceholder: {
        alignItems: 'center',
    },
    uploadText: {
        marginTop: 10,
        color: COLORS.textLight,
    },
});

export default ReportScreen;
