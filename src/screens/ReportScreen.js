import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert } from 'react-native';
import ScreenWrapper from '../components/ScreenWrapper';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';
import { COLORS, SHADOWS } from '../constants/theme';
import { useLanguage } from '../context/LanguageContext';
import { Ionicons } from '@expo/vector-icons';

const ReportScreen = ({ navigation }) => {
    const { t } = useLanguage();
    const [description, setDescription] = useState('');
    const [location, setLocation] = useState('Fetching location...');
    const [image, setImage] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Mock location fetching
    React.useEffect(() => {
        setTimeout(() => {
            setLocation('27.7172° N, 85.3240° E (Kathmandu)');
        }, 1500);
    }, []);

    const handleImagePick = () => {
        // Mock image picker
        setImage('https://via.placeholder.com/300');
    };

    const handleSubmit = () => {
        if (!description) {
            Alert.alert('Error', 'Please provide a description');
            return;
        }
        setIsSubmitting(true);
        setTimeout(() => {
            setIsSubmitting(false);
            Alert.alert('Success', 'Report submitted successfully', [
                { text: 'OK', onPress: () => navigation.goBack() }
            ]);
        }, 2000);
    };

    return (
        <ScreenWrapper>
            <ScrollView contentContainerStyle={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.title}>{t('reportIssue')}</Text>
                </View>

                <View style={styles.form}>
                    <View style={styles.locationCard}>
                        <Ionicons name="location" size={24} color={COLORS.primary} />
                        <Text style={styles.locationText}>{location}</Text>
                    </View>

                    <TouchableOpacity style={styles.imageUpload} onPress={handleImagePick}>
                        {image ? (
                            <Image source={{ uri: image }} style={styles.uploadedImage} />
                        ) : (
                            <View style={styles.uploadPlaceholder}>
                                <Ionicons name="camera" size={40} color={COLORS.textLight} />
                                <Text style={styles.uploadText}>{t('attachMedia')}</Text>
                            </View>
                        )}
                    </TouchableOpacity>

                    <CustomInput
                        label={t('description')}
                        placeholder="Describe the issue..."
                        value={description}
                        onChangeText={setDescription}
                        multiline
                    />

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
        marginBottom: 20,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    form: {
        gap: 20,
    },
    locationCard: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#E8F6F3',
        padding: 15,
        borderRadius: 12,
        gap: 10,
    },
    locationText: {
        color: COLORS.primary,
        fontWeight: '600',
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
