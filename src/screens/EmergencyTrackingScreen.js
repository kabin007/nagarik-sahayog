import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Dimensions } from 'react-native';
import ScreenWrapper from '../components/ScreenWrapper';
import { COLORS, SHADOWS } from '../constants/theme';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

const EmergencyTrackingScreen = ({ route, navigation }) => {
    const { serviceName } = route.params || { serviceName: 'Emergency' };
    const [status, setStatus] = useState('Finding nearest unit...');
    const [eta, setEta] = useState(null);

    useEffect(() => {
        // Simulate finding a unit
        const timer1 = setTimeout(() => {
            setStatus('Unit dispatched');
            setEta('10 mins');
        }, 2000);

        const timer2 = setTimeout(() => {
            setStatus('Arriving');
            setEta('5 mins');
        }, 5000);

        return () => {
            clearTimeout(timer1);
            clearTimeout(timer2);
        };
    }, []);

    return (
        <ScreenWrapper>
            <View style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color={COLORS.text} />
                    </TouchableOpacity>
                    <Text style={styles.title}>{serviceName} Tracking</Text>
                </View>

                {/* Map Placeholder */}
                <View style={[styles.mapContainer, SHADOWS.medium]}>
                    <Image
                        source={{ uri: 'https://via.placeholder.com/400x400/e0e0e0/808080?text=Map+View' }}
                        style={styles.mapImage}
                    />
                    <View style={styles.pinContainer}>
                        <MaterialIcons name="location-on" size={40} color={COLORS.danger} />
                    </View>

                    {/* Unit Icon moving simulation (static for now) */}
                    <View style={styles.unitContainer}>
                        <View style={styles.unitIconBg}>
                            <MaterialIcons name="local-police" size={24} color={COLORS.white} />
                        </View>
                    </View>
                </View>

                {/* Status Card */}
                <View style={[styles.statusCard, SHADOWS.large]}>
                    <View style={styles.statusHeader}>
                        <Text style={styles.statusTitle}>{status}</Text>
                        {eta && <Text style={styles.etaText}>ETA: {eta}</Text>}
                    </View>

                    <View style={styles.driverInfo}>
                        <Image source={{ uri: 'https://randomuser.me/api/portraits/men/32.jpg' }} style={styles.driverImage} />
                        <View>
                            <Text style={styles.driverName}>Officer Ram Kumar</Text>
                            <Text style={styles.vehicleInfo}>Unit #402 • Ba 2 Jha 1234</Text>
                        </View>
                        <TouchableOpacity style={styles.callDriverButton}>
                            <Ionicons name="call" size={24} color={COLORS.primary} />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.timeline}>
                        <View style={[styles.timelineDot, { backgroundColor: COLORS.success }]} />
                        <View style={[styles.timelineLine, { backgroundColor: COLORS.success }]} />
                        <View style={[styles.timelineDot, { backgroundColor: COLORS.success }]} />
                        <View style={[styles.timelineLine, { backgroundColor: eta ? COLORS.success : COLORS.textLight }]} />
                        <View style={[styles.timelineDot, { backgroundColor: eta ? COLORS.success : COLORS.textLight }]} />
                    </View>
                    <View style={styles.timelineLabels}>
                        <Text style={styles.timelineLabel}>Requested</Text>
                        <Text style={styles.timelineLabel}>Dispatched</Text>
                        <Text style={styles.timelineLabel}>Arrived</Text>
                    </View>
                </View>
            </View>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 20,
        position: 'absolute',
        top: 0,
        left: 0,
        zIndex: 10,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.surface,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 15,
        ...SHADOWS.small,
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: COLORS.text,
        backgroundColor: 'rgba(255,255,255,0.8)',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 8,
    },
    mapContainer: {
        flex: 1,
        backgroundColor: '#e0e0e0',
        justifyContent: 'center',
        alignItems: 'center',
    },
    mapImage: {
        width: '100%',
        height: '100%',
        resizeMode: 'cover',
    },
    pinContainer: {
        position: 'absolute',
    },
    unitContainer: {
        position: 'absolute',
        top: '40%',
        left: '40%',
    },
    unitIconBg: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.primary,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 2,
        borderColor: COLORS.white,
    },
    statusCard: {
        position: 'absolute',
        bottom: 0,
        width: '100%',
        backgroundColor: COLORS.surface,
        borderTopLeftRadius: 25,
        borderTopRightRadius: 25,
        padding: 25,
        paddingBottom: 40,
    },
    statusHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    statusTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    etaText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.primary,
    },
    driverInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 25,
        backgroundColor: COLORS.background,
        padding: 15,
        borderRadius: 15,
    },
    driverImage: {
        width: 50,
        height: 50,
        borderRadius: 25,
        marginRight: 15,
    },
    driverName: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    vehicleInfo: {
        fontSize: 14,
        color: COLORS.textLight,
    },
    callDriverButton: {
        marginLeft: 'auto',
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.surface,
        justifyContent: 'center',
        alignItems: 'center',
        ...SHADOWS.small,
    },
    timeline: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        marginBottom: 10,
    },
    timelineDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
    },
    timelineLine: {
        flex: 1,
        height: 2,
        marginHorizontal: 5,
    },
    timelineLabels: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 10,
    },
    timelineLabel: {
        fontSize: 12,
        color: COLORS.textLight,
    },
});

export default EmergencyTrackingScreen;
