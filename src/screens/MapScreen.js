import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import PlatformMapView from '../components/PlatformMapView';
import ScreenWrapper from '../components/ScreenWrapper';
import { COLORS, SHADOWS } from '../constants/theme';

const { width, height } = Dimensions.get('window');
const ASPECT_RATIO = width / height;
const LATITUDE_DELTA = 0.0922;
const LONGITUDE_DELTA = LATITUDE_DELTA * ASPECT_RATIO;

const MapScreen = ({ route, navigation }) => {
    const { problemLocation, adminLocation, selectionMode, initialLocation } = route.params || {};

    const [region, setRegion] = useState({
        latitude: initialLocation?.latitude || 27.7172, // Default to Kathmandu
        longitude: initialLocation?.longitude || 85.3240,
        latitudeDelta: LATITUDE_DELTA,
        longitudeDelta: LONGITUDE_DELTA,
    });

    const [userLocation, setUserLocation] = useState(null);
    const [routeCoordinates, setRouteCoordinates] = useState([]);
    const [routeType, setRouteType] = useState('fastest');
    const [loading, setLoading] = useState(false);
    // Track center coordinate for selection
    const [selectedCoordinate, setSelectedCoordinate] = useState({
        latitude: initialLocation?.latitude || 27.7172,
        longitude: initialLocation?.longitude || 85.3240,
    });

    const defaultProblemLocation = {
        latitude: 27.7172,
        longitude: 85.3240,
        title: 'Problem Location'
    };

    const defaultAdminLocation = {
        latitude: 27.7221,
        longitude: 85.3123,
        title: 'Field Official Location'
    };

    const currentProblemLocation = problemLocation || defaultProblemLocation;
    const currentAdminLocation = adminLocation || defaultAdminLocation;

    // Helper function to get map markers
    const getMapMarkers = () => {
        return [
            {
                coordinate: {
                    latitude: currentProblemLocation.latitude,
                    longitude: currentProblemLocation.longitude,
                },
                title: currentProblemLocation.title || "Problem Location",
                description: "Location where the issue was reported",
                pinColor: COLORS.danger
            },
            {
                coordinate: {
                    latitude: currentAdminLocation.latitude,
                    longitude: currentAdminLocation.longitude,
                },
                title: currentAdminLocation.title || "Field Official",
                description: "Your current location",
                pinColor: COLORS.primary
            }
        ];
    };

    // Helper function to get map polylines
    const getMapPolylines = () => {
        if (routeCoordinates.length > 0) {
            return [
                {
                    coordinates: routeCoordinates,
                    strokeColor: routeType === 'fastest' ? COLORS.primary : COLORS.secondary,
                    strokeWidth: 5,
                    lineDashPattern: routeType === 'fastest' ? [] : [5, 5]
                }
            ];
        }
        return [];
    };



    // ... existing helpers ...

    const handleRegionChange = (newRegion) => {
        setRegion(newRegion);
        if (selectionMode) {
            setSelectedCoordinate({
                latitude: newRegion.latitude,
                longitude: newRegion.longitude,
            });
        }
    };

    const confirmSelection = () => {
        if (route.params?.onSelectLocation) {
            // We can't pass functions via navigation params easily in strict React Nav, 
            // but if we are in the same stack it might work, or we pass back via route params
            // Standard way: navigation.navigate({ name: 'CreateReport', params: { selectedLocation: ... }, merge: true })
            navigation.navigate('CreateReport', {
                selectedLocation: selectedCoordinate
            });
        } else {
            navigation.navigate('CreateReport', {
                selectedLocation: selectedCoordinate
            });
        }
    };

    // ... existing effects ...

    return (
        <ScreenWrapper>
            <View style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity
                        onPress={() => navigation.goBack()}
                        style={styles.backButton}
                    >
                        <Ionicons name="arrow-back" size={24} color={COLORS.text} />
                    </TouchableOpacity>
                    <Text style={styles.title}>{selectionMode ? "Select Location" : "Route to Problem"}</Text>
                </View>

                <View style={styles.mapContainer}>
                    <PlatformMapView
                        style={styles.map}
                        region={region}
                        onRegionChangeComplete={handleRegionChange}
                        // Only show markers/polylines if NOT in selection mode (or show specific ones)
                        markers={selectionMode ? [] : getMapMarkers()}
                        polylines={selectionMode ? [] : getMapPolylines()}
                    />

                    {selectionMode && (
                        <View style={styles.centerMarkerContainer} pointerEvents="none">
                            <Ionicons name="location" size={40} color={COLORS.danger} />
                        </View>
                    )}
                </View>

                {selectionMode ? (
                    <View style={styles.selectionFooter}>
                        <Text style={styles.selectionText}>
                            Lat: {selectedCoordinate.latitude.toFixed(4)}, Long: {selectedCoordinate.longitude.toFixed(4)}
                        </Text>
                        <TouchableOpacity style={styles.confirmButton} onPress={confirmSelection}>
                            <Text style={styles.confirmButtonText}>Confirm Location</Text>
                        </TouchableOpacity>
                    </View>
                ) : (
                    /* Existing Route Toggle & Info Panel */
                    <>
                        {/* ... existing route toggle UI ... */}
                        {/* Route Type Toggle */}
                        <View style={styles.routeToggleContainer}>
                            {/* ... copy existing toggle buttons ... */}
                            <TouchableOpacity
                                style={[
                                    styles.routeToggleButton,
                                    routeType === 'fastest' && styles.activeRouteButton
                                ]}
                                onPress={() => calculateRoute('fastest')}
                                disabled={loading}
                            >
                                <Text style={[
                                    styles.routeToggleText,
                                    routeType === 'fastest' && styles.activeRouteText
                                ]}>
                                    Fastest
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[
                                    styles.routeToggleButton,
                                    routeType === 'normal' && styles.activeRouteButton
                                ]}
                                onPress={() => calculateRoute('normal')}
                                disabled={loading}
                            >
                                <Text style={[
                                    styles.routeToggleText,
                                    routeType === 'normal' && styles.activeRouteText
                                ]}>
                                    Normal
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {/* Info Panel */}
                        <View style={[styles.infoPanel, SHADOWS.large]}>
                            {/* ... existing info panel content ... */}
                            <View style={styles.infoRow}>
                                <View style={styles.infoItem}>
                                    <View style={[styles.colorBox, { backgroundColor: COLORS.danger }]} />
                                    <Text style={styles.infoText}>Problem</Text>
                                </View>
                                <View style={styles.infoItem}>
                                    <View style={[styles.colorBox, { backgroundColor: COLORS.primary }]} />
                                    <Text style={styles.infoText}>You</Text>
                                </View>
                            </View>

                            <TouchableOpacity
                                style={styles.routeInfo}
                                onPress={toggleRouteType}
                                disabled={loading}
                            >
                                <Ionicons
                                    name={routeType === 'fastest' ? "speedometer" : "time"}
                                    size={20}
                                    color={routeType === 'fastest' ? COLORS.primary : COLORS.secondary}
                                />
                                <Text style={styles.routeInfoText}>
                                    {routeType === 'fastest' ? 'Fastest Route' : 'Normal Route'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </>
                )}
            </View>
        </ScreenWrapper >
    );
};

const styles = StyleSheet.create({
    // ... existing styles ...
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
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        borderRadius: 20,
        margin: 10,
        ...SHADOWS.medium,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: COLORS.surface,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 10,
    },
    title: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    mapContainer: {
        flex: 1,
        position: 'relative',
    },
    map: {
        flex: 1,
    },
    centerMarkerContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 5,
        marginBottom: 40, // Offset for pin point
    },
    selectionFooter: {
        position: 'absolute',
        bottom: 30,
        left: 20,
        right: 20,
        backgroundColor: COLORS.surface,
        padding: 20,
        borderRadius: 15,
        alignItems: 'center',
        ...SHADOWS.large,
    },
    selectionText: {
        marginBottom: 15,
        color: COLORS.textLight,
        fontSize: 14,
    },
    confirmButton: {
        backgroundColor: COLORS.primary,
        paddingVertical: 12,
        paddingHorizontal: 30,
        borderRadius: 25,
        width: '100%',
        alignItems: 'center',
    },
    confirmButtonText: {
        color: COLORS.white,
        fontSize: 16,
        fontWeight: 'bold',
    },
    // ... rest of existing styles ...
    routeToggleContainer: {
        position: 'absolute',
        top: 20,
        right: 20,
        flexDirection: 'row',
        backgroundColor: COLORS.surface,
        borderRadius: 25,
        overflow: 'hidden',
        ...SHADOWS.medium,
    },
    routeToggleButton: {
        paddingVertical: 10,
        paddingHorizontal: 15,
    },
    activeRouteButton: {
        backgroundColor: COLORS.primary,
    },
    routeToggleText: {
        color: COLORS.textLight,
        fontWeight: '600',
        fontSize: 14,
    },
    activeRouteText: {
        color: COLORS.white,
    },
    infoPanel: {
        position: 'absolute',
        bottom: 20,
        left: 20,
        right: 20,
        backgroundColor: COLORS.surface,
        borderRadius: 15,
        padding: 15,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        marginBottom: 10,
    },
    infoItem: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    colorBox: {
        width: 12,
        height: 12,
        borderRadius: 6,
        marginRight: 8,
    },
    infoText: {
        fontSize: 14,
        color: COLORS.text,
    },
    routeInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    routeInfoText: {
        fontSize: 14,
        color: COLORS.text,
        marginLeft: 8,
        fontWeight: '600',
    },
});

export default MapScreen;