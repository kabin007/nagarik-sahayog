import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { FlatList, Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import ScreenWrapper from '../components/ScreenWrapper';
import { COLORS, SHADOWS } from '../constants/theme';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect } from 'react';
import { Platform } from 'react-native';

import { useAuth } from '../context/AuthContext';

const API_URL = Platform.OS === 'web' ? 'http://localhost:8000/api' : 'http://10.0.2.2:8000/api';


const AdminDashboardScreen = ({ navigation }) => {
    const { logout, user } = useAuth();
    const [reports, setReports] = useState([]);
    const [staff, setStaff] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('ALL');
    const [selectedReport, setSelectedReport] = useState(null);
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [isMapView, setIsMapView] = useState(false);

    const [region, setRegion] = useState({
        latitude: 27.7172,
        longitude: 85.3240,
        latitudeDelta: 0.1,
        longitudeDelta: 0.1,
    });

    useEffect(() => {
        fetchReports();
        fetchStaff();
    }, []);

    const fetchReports = async () => {
        setLoading(true);
        try {
            const token = await AsyncStorage.getItem('userToken');
            const response = await fetch(`${API_URL}/reports/`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (response.ok) {
                setReports(data);
            }
        } catch (error) {
            console.error('Error fetching reports:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchStaff = async () => {
        try {
            const token = await AsyncStorage.getItem('userToken');
            const response = await fetch(`${API_URL}/auth/staff/`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (response.ok) {
                setStaff(data);
            }
        } catch (error) {
            console.error('Error fetching staff:', error);
        }
    };

    const handleAssign = async (officialId) => {
        try {
            const token = await AsyncStorage.getItem('userToken');
            const response = await fetch(`${API_URL}/reports/${selectedReport.id}/assign/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ official_id: officialId })
            });

            if (response.ok) {
                alert("Assigned successfully!");
                setShowAssignModal(false);
                fetchReports(); // Refresh
            } else {
                const data = await response.json();
                alert(data.error || "Failed to assign");
            }
        } catch (error) {
            alert("Error connecting to server");
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'PENDING': return COLORS.danger;
            case 'ASSIGNED': return COLORS.secondary;
            case 'RESOLVED': return COLORS.primary;
            default: return COLORS.textLight;
        }
    };

    const filteredReports = filter === 'ALL'
        ? reports
        : reports.filter(r => r.status === filter);

    const renderItem = ({ item }) => {
        // The original category lookup is no longer strictly needed if category_name is directly available
        // const category = CATEGORIES.find(c => c.id === item.category); 

        return (
            <View style={[styles.card, SHADOWS.small]}>
                <Image source={{ uri: item.image || 'https://via.placeholder.com/150' }} style={styles.cardImage} />
                <View style={styles.cardContent}>
                    <View style={styles.cardHeader}>
                        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
                            <Text style={styles.statusText}>{item.status}</Text>
                        </View>
                        <Text style={styles.dateText}>{new Date(item.created_at).toLocaleDateString()}</Text>
                    </View>

                    <Text style={styles.title}>{item.title}</Text>
                    <Text style={styles.address} numberOfLines={1}>
                        <Ionicons name="location-outline" size={14} color={COLORS.textLight} /> {item.location_address || 'No address'}
                    </Text>

                    <View style={styles.actionRow}>
                        <View style={styles.categoryBadge}>
                            <Ionicons name="alert-circle" size={14} color={COLORS.primary} />
                            <Text style={[styles.categoryText, { color: COLORS.primary }]}>
                                {item.category_name}
                            </Text>
                        </View>

                        <View style={{ flexDirection: 'row', gap: 8 }}>
                            {item.status === 'PENDING' && (
                                <TouchableOpacity
                                    style={[styles.actionButton, { backgroundColor: COLORS.secondary }]}
                                    onPress={() => {
                                        setSelectedReport(item);
                                        setShowAssignModal(true);
                                    }}
                                >
                                    <Text style={styles.actionButtonText}>Assign</Text>
                                </TouchableOpacity>
                            )}

                            <TouchableOpacity
                                style={styles.actionButton}
                                onPress={() => navigation.navigate('MapScreen', {
                                    selectionMode: false,
                                    problemLocation: {
                                        latitude: item.latitude,
                                        longitude: item.longitude,
                                        title: item.title
                                    }
                                })}
                            >
                                <Text style={styles.actionButtonText}>View</Text>
                                <Ionicons name="arrow-forward" size={16} color={COLORS.white} />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>
        );
    };

    return (
        <ScreenWrapper>
            <View style={styles.container}>
                <View style={styles.header}>
                    <Text style={styles.headerTitle}>
                        {user?.role === 'SUPER_ADMIN' ? 'Super Admin Panel' : 'Department Dashboard'}
                    </Text>
                    <View style={{ flexDirection: 'row', gap: 12 }}>
                        <TouchableOpacity onPress={() => navigation.navigate('CreateStaff')}>
                            <Ionicons name="person-add" size={24} color={COLORS.primary} />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.mapViewButton, isMapView && { backgroundColor: COLORS.primary }]}
                            onPress={() => setIsMapView(!isMapView)}
                        >
                            <Ionicons name={isMapView ? "list" : "map"} size={22} color={isMapView ? COLORS.white : COLORS.primary} />
                        </TouchableOpacity>
                        <TouchableOpacity onPress={logout} style={styles.mapViewButton}>
                            <Ionicons name="log-out-outline" size={22} color={COLORS.danger} />
                        </TouchableOpacity>
                    </View>
                </View>
                <View style={styles.statsSummary}>
                    <View style={[styles.statBox, { borderLeftColor: COLORS.danger }]}>
                        <Text style={styles.statCount}>{reports.filter(r => r.status === 'PENDING').length}</Text>
                        <Text style={styles.statLabel}>Pending</Text>
                    </View>
                    <View style={[styles.statBox, { borderLeftColor: COLORS.secondary }]}>
                        <Text style={styles.statCount}>{reports.filter(r => r.status === 'ASSIGNED').length}</Text>
                        <Text style={styles.statLabel}>Assigned</Text>
                    </View>
                    <View style={[styles.statBox, { borderLeftColor: COLORS.primary }]}>
                        <Text style={styles.statCount}>{reports.filter(r => r.status === 'RESOLVED').length}</Text>
                        <Text style={styles.statLabel}>Resolved</Text>
                    </View>
                </View>

                {/* Filter Bar */}
                <View style={styles.filterContainer}>
                    {['ALL', 'PENDING', 'ASSIGNED', 'RESOLVED'].map((f) => (
                        <TouchableOpacity
                            key={f}
                            style={[styles.filterTab, filter === f && styles.activeFilterTab]}
                            onPress={() => setFilter(f)}
                        >
                            <Text style={[styles.filterText, filter === f && styles.activeFilterText]}>
                                {f}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {isMapView ? (
                    <View style={{ flex: 1 }}>
                        <MapRenderer
                            style={{ flex: 1 }}
                            region={region}
                            onRegionChangeComplete={setRegion}
                            markers={filteredReports.map(report => ({
                                coordinate: { latitude: report.latitude, longitude: report.longitude },
                                title: report.title,
                                description: `Status: ${report.status}`,
                                pinColor: report.status === 'PENDING' ? 'red' :
                                    report.status === 'ASSIGNED' ? 'blue' : 'green'
                            }))}
                        />
                    </View>
                ) : (
                    <FlatList
                        data={filteredReports}
                        renderItem={renderItem}
                        keyExtractor={item => item.id}
                        contentContainerStyle={styles.listContent}
                        showsVerticalScrollIndicator={false}
                    />
                )}

                <Modal
                    visible={showAssignModal}
                    transparent
                    animationType="slide"
                    onRequestClose={() => setShowAssignModal(false)}
                >
                    <View style={styles.modalOverlay}>
                        <View style={styles.modalContent}>
                            <View style={styles.modalHeader}>
                                <Text style={styles.modalTitle}>Assign Official</Text>
                                <TouchableOpacity onPress={() => setShowAssignModal(false)}>
                                    <Ionicons name="close" size={24} color={COLORS.text} />
                                </TouchableOpacity>
                            </View>

                            <Text style={styles.modalSubtitle}>Report: {selectedReport?.title}</Text>

                            <FlatList
                                data={staff}
                                keyExtractor={item => item.id}
                                renderItem={({ item }) => (
                                    <TouchableOpacity
                                        style={styles.staffItem}
                                        onPress={() => handleAssign(item.id)}
                                    >
                                        <View>
                                            <Text style={styles.staffName}>{item.first_name}</Text>
                                            <Text style={styles.staffPhone}>{item.phone}</Text>
                                        </View>
                                        <Ionicons name="add-circle" size={24} color={COLORS.primary} />
                                    </TouchableOpacity>
                                )}
                                ListEmptyComponent={<Text style={styles.emptyText}>No officials in your department</Text>}
                            />
                        </View>
                    </View>
                </Modal>
            </View>
        </ScreenWrapper>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: COLORS.background,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        backgroundColor: COLORS.white,
        ...SHADOWS.small,
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    mapViewButton: {
        padding: 8,
        backgroundColor: COLORS.surface,
        borderRadius: 8,
    },
    statsSummary: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingTop: 15,
        gap: 12,
    },
    statBox: {
        flex: 1,
        backgroundColor: COLORS.white,
        padding: 12,
        borderRadius: 12,
        borderLeftWidth: 4,
        ...SHADOWS.small,
    },
    statCount: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    statLabel: {
        fontSize: 10,
        color: COLORS.textLight,
        textTransform: 'uppercase',
        marginTop: 2,
    },
    filterContainer: {
        flexDirection: 'row',
        paddingHorizontal: 20,
        paddingVertical: 15,
        gap: 10,
    },
    filterTab: {
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 20,
        backgroundColor: COLORS.surface,
        borderWidth: 1,
        borderColor: '#E0E0E0',
    },
    activeFilterTab: {
        backgroundColor: COLORS.primary,
        borderColor: COLORS.primary,
    },
    filterText: {
        fontSize: 12,
        fontWeight: '600',
        color: COLORS.textLight,
    },
    activeFilterText: {
        color: COLORS.white,
    },
    listContent: {
        padding: 20,
        paddingTop: 5,
    },
    card: {
        backgroundColor: COLORS.white,
        borderRadius: 15,
        marginBottom: 15,
        overflow: 'hidden',
        flexDirection: 'row',
        height: 140, // Fixed height for consistency
    },
    cardImage: {
        width: 120,
        height: '100%',
        backgroundColor: '#eee',
    },
    cardContent: {
        flex: 1,
        padding: 12,
        justifyContent: 'space-between',
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    statusBadge: {
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 4,
    },
    statusText: {
        color: COLORS.white,
        fontSize: 10,
        fontWeight: 'bold',
    },
    dateText: {
        fontSize: 12,
        color: COLORS.textLight,
    },
    title: {
        fontSize: 16,
        fontWeight: 'bold',
        color: COLORS.text,
        marginTop: 5,
        marginBottom: 2,
    },
    address: {
        fontSize: 12,
        color: COLORS.textLight,
        marginBottom: 8,
    },
    actionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    categoryBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    categoryText: {
        fontSize: 12,
        fontWeight: '600',
    },
    actionButton: {
        backgroundColor: COLORS.primary,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    actionButtonText: {
        color: COLORS.white,
        fontSize: 12,
        fontWeight: 'bold',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        backgroundColor: COLORS.white,
        borderTopLeftRadius: 30,
        borderTopRightRadius: 30,
        padding: 24,
        maxHeight: '80%',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 20,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: COLORS.text,
    },
    modalSubtitle: {
        fontSize: 14,
        color: COLORS.textLight,
        marginBottom: 20,
        fontStyle: 'italic',
    },
    staffItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 15,
        borderBottomWidth: 1,
        borderBottomColor: '#eee',
    },
    staffName: {
        fontSize: 16,
        fontWeight: '600',
        color: COLORS.text,
    },
    staffPhone: {
        fontSize: 14,
        color: COLORS.textLight,
    },
    emptyText: {
        textAlign: 'center',
        color: COLORS.textLight,
        marginTop: 20,
    }
});

export default AdminDashboardScreen;
