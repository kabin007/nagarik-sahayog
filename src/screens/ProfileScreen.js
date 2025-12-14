import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import ScreenWrapper from '../components/ScreenWrapper';
import CustomButton from '../components/CustomButton';
import { COLORS, SHADOWS } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { USER } from '../data/dummy';

const ProfileScreen = () => {
    const { logout } = useAuth();
    const { t, locale, changeLanguage } = useLanguage();

    return (
        <ScreenWrapper>
            <View style={styles.container}>
                <View style={styles.header}>
                    <View style={[styles.avatarContainer, SHADOWS.medium]}>
                        <Image source={{ uri: 'https://via.placeholder.com/150' }} style={styles.avatar} />
                    </View>
                    <Text style={styles.name}>{USER.name}</Text>
                    <Text style={styles.phone}>{USER.phone}</Text>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Personal Information</Text>
                    <View style={styles.infoRow}>
                        <Text style={styles.label}>{t('address')}</Text>
                        <Text style={styles.value}>{USER.address}</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.label}>{t('idType')}</Text>
                        <Text style={styles.value}>{USER.idType}</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.label}>{t('idNumber')}</Text>
                        <Text style={styles.value}>{USER.idNumber}</Text>
                    </View>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>{t('language')}</Text>
                    <View style={styles.languageContainer}>
                        <TouchableOpacity
                            style={[styles.langButton, locale === 'en' && styles.activeLang]}
                            onPress={() => changeLanguage('en')}
                        >
                            <Text style={[styles.langText, locale === 'en' && styles.activeLangText]}>English</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.langButton, locale === 'ne' && styles.activeLang]}
                            onPress={() => changeLanguage('ne')}
                        >
                            <Text style={[styles.langText, locale === 'ne' && styles.activeLangText]}>नेपाली</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <CustomButton
                    title={t('logout')}
                    onPress={logout}
                    type="danger"
                    style={styles.logoutButton}
                />
            </View>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
    },
    header: {
        alignItems: 'center',
        marginBottom: 30,
    },
    avatarContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: COLORS.surface,
        padding: 3,
        marginBottom: 15,
    },
    avatar: {
        width: '100%',
        height: '100%',
        borderRadius: 50,
    },
    name: {
        fontSize: 24,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    phone: {
        fontSize: 16,
        color: COLORS.textLight,
    },
    section: {
        marginBottom: 30,
        backgroundColor: COLORS.surface,
        padding: 20,
        borderRadius: 15,
        ...SHADOWS.small,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
        marginBottom: 15,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
        paddingBottom: 10,
    },
    label: {
        color: COLORS.textLight,
        fontSize: 14,
    },
    value: {
        color: COLORS.text,
        fontSize: 14,
        fontWeight: '600',
    },
    languageContainer: {
        flexDirection: 'row',
        gap: 10,
    },
    langButton: {
        flex: 1,
        padding: 10,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: COLORS.primary,
        alignItems: 'center',
    },
    activeLang: {
        backgroundColor: COLORS.primary,
    },
    langText: {
        color: COLORS.primary,
        fontWeight: '600',
    },
    activeLangText: {
        color: COLORS.white,
    },
    logoutButton: {
        marginTop: 'auto',
    },
});

export default ProfileScreen;
